-- Creator role: ownership-scoped course management, signup, analytics,
-- and staff moderation. Depends on 20260819140000_add_creator_role.sql.

-- ---------------------------------------------------------------------------
-- Courses: origin + staff moderation lock
-- ---------------------------------------------------------------------------

alter table public.courses
  add column if not exists origin text not null default 'platform'
    check (origin in ('platform', 'creator')),
  add column if not exists admin_disabled boolean not null default false,
  add column if not exists admin_disabled_reason text not null default '',
  add column if not exists admin_disabled_at timestamptz,
  add column if not exists admin_disabled_by uuid references public.profiles (id)
    on delete set null;

create index if not exists courses_created_by_idx on public.courses (created_by);
create index if not exists courses_origin_idx on public.courses (origin);

-- ---------------------------------------------------------------------------
-- Role helpers (is_staff() stays admin | superadmin only)
-- ---------------------------------------------------------------------------

create or replace function public.is_creator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role from public.profiles where id = auth.uid()) = 'creator',
    false
  )
$$;

revoke all on function public.is_creator() from public;
grant execute on function public.is_creator() to authenticated;

create or replace function public.is_author()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_staff() or public.is_creator()
$$;

revoke all on function public.is_author() from public;
grant execute on function public.is_author() to authenticated;

create or replace function public.is_course_owner(cid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.courses
    where id = cid
      and created_by = auth.uid()
  )
$$;

revoke all on function public.is_course_owner(uuid) from public;
grant execute on function public.is_course_owner(uuid) to authenticated;

-- Courses stay hidden while their author account is suspended.
create or replace function public.course_owner_is_active(owner_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not exists (
    select 1
    from public.profiles p
    where p.id = owner_id
      and p.suspended
  )
$$;

revoke all on function public.course_owner_is_active(uuid) from public;
grant execute on function public.course_owner_is_active(uuid) to anon, authenticated;

create or replace function public.inactive_course_owner_ids(owner_ids uuid[])
returns uuid[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    array(
      select p.id
      from public.profiles p
      where p.id = any(owner_ids)
        and p.suspended
    ),
    '{}'::uuid[]
  )
$$;

revoke all on function public.inactive_course_owner_ids(uuid[]) from public;
grant execute on function public.inactive_course_owner_ids(uuid[]) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Signup: learner or creator only. Ignore any other intended_role.
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta_name text;
  intended text;
  assigned public.user_role;
begin
  meta_name := coalesce(
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    split_part(new.email, '@', 1)
  );

  intended := lower(coalesce(new.raw_user_meta_data ->> 'intended_role', ''));
  if intended = 'creator' then
    assigned := 'creator';
  else
    assigned := 'learner';
  end if;

  insert into public.profiles (id, email, full_name, role, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(meta_name, ''),
    assigned,
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Course insert/update: origin from owner role; staff-only disable lock
-- ---------------------------------------------------------------------------

create or replace function public.protect_course_moderation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  owner_role public.user_role;
begin
  if tg_op = 'INSERT' then
    if new.created_by is null then
      new.created_by := auth.uid();
    end if;

    select role into owner_role
    from public.profiles
    where id = new.created_by;

    if owner_role is not distinct from 'creator' then
      new.origin := 'creator';
    else
      new.origin := 'platform';
    end if;

    if not public.is_staff() then
      new.admin_disabled := false;
      new.admin_disabled_reason := '';
      new.admin_disabled_at := null;
      new.admin_disabled_by := null;
    end if;

    return new;
  end if;

  -- created_by and origin are immutable after insert.
  new.created_by := old.created_by;
  new.origin := old.origin;

  if public.is_staff() then
    if new.admin_disabled and not old.admin_disabled then
      new.status := 'draft';
      new.public_listing := false;
      new.published_at := null;
      new.admin_disabled_at := now();
      new.admin_disabled_by := auth.uid();
    end if;
    if not new.admin_disabled then
      new.admin_disabled_reason := coalesce(new.admin_disabled_reason, '');
      if old.admin_disabled then
        new.admin_disabled_at := null;
        new.admin_disabled_by := null;
        new.admin_disabled_reason := '';
      end if;
    end if;
    return new;
  end if;

  if new.admin_disabled is distinct from old.admin_disabled
     or new.admin_disabled_reason is distinct from old.admin_disabled_reason
     or new.admin_disabled_at is distinct from old.admin_disabled_at
     or new.admin_disabled_by is distinct from old.admin_disabled_by
  then
    raise exception 'Only staff can change course moderation status';
  end if;

  if old.admin_disabled and new.status = 'published' then
    raise exception 'This course is disabled by an administrator';
  end if;

  return new;
end;
$$;

drop trigger if exists courses_protect_moderation on public.courses;
create trigger courses_protect_moderation
  before insert or update on public.courses
  for each row
  execute function public.protect_course_moderation();

-- ---------------------------------------------------------------------------
-- Course RLS: published (and not disabled) for learners; owner + staff manage
-- ---------------------------------------------------------------------------

drop policy if exists "Published courses are viewable" on public.courses;
create policy "Published courses are viewable"
  on public.courses
  for select
  to authenticated
  using (
    (status = 'published' and not admin_disabled and public.course_owner_is_active(created_by))
    or public.is_staff()
    or created_by = auth.uid()
  );

drop policy if exists "Published public courses are publicly viewable" on public.courses;
create policy "Published public courses are publicly viewable"
  on public.courses
  for select
  to anon
  using (
    status = 'published'
    and public_listing = true
    and not admin_disabled
    and public.course_owner_is_active(created_by)
  );

drop policy if exists "Courses are managed by staff" on public.courses;
drop policy if exists "Courses are inserted by staff or owner" on public.courses;
drop policy if exists "Courses are updated by staff or owner" on public.courses;
drop policy if exists "Courses are deleted by staff or owner" on public.courses;

create policy "Courses are inserted by staff or owner"
  on public.courses
  for insert
  to authenticated
  with check (
    public.is_staff()
    or (public.is_creator() and created_by = auth.uid())
  );

create policy "Courses are updated by staff or owner"
  on public.courses
  for update
  to authenticated
  using (public.is_staff() or created_by = auth.uid())
  with check (public.is_staff() or created_by = auth.uid());

create policy "Courses are deleted by staff or owner"
  on public.courses
  for delete
  to authenticated
  using (public.is_staff() or created_by = auth.uid());

-- ---------------------------------------------------------------------------
-- Modules / lessons
-- ---------------------------------------------------------------------------

drop policy if exists "Modules follow course visibility" on public.modules;
create policy "Modules follow course visibility"
  on public.modules
  for select
  to authenticated
  using (
    public.is_staff()
    or public.is_course_owner(course_id)
    or exists (
      select 1 from public.courses c
      where c.id = course_id
        and c.status = 'published'
        and not c.admin_disabled
        and public.course_owner_is_active(c.created_by)
    )
  );

drop policy if exists "Modules of public courses are publicly viewable" on public.modules;
create policy "Modules of public courses are publicly viewable"
  on public.modules
  for select
  to anon
  using (
    exists (
      select 1
      from public.courses c
      where c.id = course_id
        and c.status = 'published'
        and c.public_listing = true
        and not c.admin_disabled
        and public.course_owner_is_active(c.created_by)
    )
  );

drop policy if exists "Modules are managed by staff" on public.modules;
create policy "Modules are managed by staff or owner"
  on public.modules
  for all
  to authenticated
  using (public.is_staff() or public.is_course_owner(course_id))
  with check (public.is_staff() or public.is_course_owner(course_id));

drop policy if exists "Lessons follow course visibility" on public.lessons;
create policy "Lessons follow course visibility"
  on public.lessons
  for select
  to authenticated
  using (
    public.is_staff()
    or exists (
      select 1
      from public.modules m
      where m.id = module_id
        and (
          public.is_course_owner(m.course_id)
          or exists (
            select 1 from public.courses c
            where c.id = m.course_id
              and c.status = 'published'
              and not c.admin_disabled
              and public.course_owner_is_active(c.created_by)
          )
        )
    )
  );

drop policy if exists "Lessons of public courses are publicly viewable" on public.lessons;
create policy "Lessons of public courses are publicly viewable"
  on public.lessons
  for select
  to anon
  using (
    exists (
      select 1
      from public.modules m
      join public.courses c on c.id = m.course_id
      where m.id = module_id
        and c.status = 'published'
        and c.public_listing = true
        and not c.admin_disabled
        and public.course_owner_is_active(c.created_by)
    )
  );

drop policy if exists "Lessons are managed by staff" on public.lessons;
create policy "Lessons are managed by staff or owner"
  on public.lessons
  for all
  to authenticated
  using (
    public.is_staff()
    or exists (
      select 1 from public.modules m
      where m.id = module_id and public.is_course_owner(m.course_id)
    )
  )
  with check (
    public.is_staff()
    or exists (
      select 1 from public.modules m
      where m.id = module_id and public.is_course_owner(m.course_id)
    )
  );

-- ---------------------------------------------------------------------------
-- Enrollments: course owners can see their learners; learners may only
-- enroll in listed, active courses.
-- ---------------------------------------------------------------------------

drop policy if exists "Users can enroll themselves" on public.enrollments;
create policy "Users can enroll themselves"
  on public.enrollments
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1
      from public.courses c
      where c.id = course_id
        and c.status = 'published'
        and not c.admin_disabled
        and public.course_owner_is_active(c.created_by)
    )
  );

drop policy if exists "Course owners can view enrollments" on public.enrollments;
create policy "Course owners can view enrollments"
  on public.enrollments
  for select
  to authenticated
  using (public.is_course_owner(course_id));

-- ---------------------------------------------------------------------------
-- Storage: staff or creators may manage course media
-- ---------------------------------------------------------------------------

drop policy if exists "Staff can upload course assets" on storage.objects;
create policy "Staff can upload course assets"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'course-assets' and public.is_author());

drop policy if exists "Staff can update course assets" on storage.objects;
create policy "Staff can update course assets"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'course-assets' and public.is_author());

drop policy if exists "Staff can delete course assets" on storage.objects;
create policy "Staff can delete course assets"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'course-assets' and public.is_author());

drop policy if exists "Staff can upload course thumbnails" on storage.objects;
create policy "Staff can upload course thumbnails"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'course-thumbnails' and public.is_author());

drop policy if exists "Staff can update course thumbnails" on storage.objects;
create policy "Staff can update course thumbnails"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'course-thumbnails' and public.is_author());

drop policy if exists "Staff can delete course thumbnails" on storage.objects;
create policy "Staff can delete course thumbnails"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'course-thumbnails' and public.is_author());

-- ---------------------------------------------------------------------------
-- Staff permission: creators
-- ---------------------------------------------------------------------------

update public.profiles
set admin_permissions = coalesce(admin_permissions, '[]'::jsonb) || '["creators"]'::jsonb
where role in ('admin', 'superadmin')
  and not coalesce(admin_permissions, '[]'::jsonb) ? 'creators';

-- ---------------------------------------------------------------------------
-- Creator RPCs
-- ---------------------------------------------------------------------------

create or replace function public.creator_dashboard_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_creator() then
    raise exception 'Creator access required';
  end if;

  select jsonb_build_object(
    'total_courses',
      (select count(*) from courses where created_by = auth.uid()),
    'published_courses',
      (select count(*) from courses
       where created_by = auth.uid()
         and status = 'published'
         and not admin_disabled),
    'total_learners',
      (select count(*) from enrollments e
       join courses c on c.id = e.course_id
       where c.created_by = auth.uid()),
    'total_learners_prev_week',
      (select count(*) from enrollments e
       join courses c on c.id = e.course_id
       where c.created_by = auth.uid()
         and e.created_at <= now() - interval '7 days'),
    'completion_rate',
      coalesce((
        select round(avg(e.progress), 1)
        from enrollments e
        join courses c on c.id = e.course_id
        where c.created_by = auth.uid()
      ), 0)
  )
  into result;

  return result;
end;
$$;

revoke all on function public.creator_dashboard_stats() from public;
grant execute on function public.creator_dashboard_stats() to authenticated;

create or replace function public.creator_analytics_summary(range_days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  range_start timestamptz := now() - make_interval(days => range_days);
  prev_start timestamptz := now() - make_interval(days => range_days * 2);
  result jsonb;
begin
  if not public.is_creator() then
    raise exception 'Creator access required';
  end if;

  select jsonb_build_object(
    'revenue',
      coalesce((
        select sum(p.amount) from purchases p
        join courses c on c.id = p.course_id
        where c.created_by = auth.uid() and p.created_at >= range_start
      ), 0),
    'revenue_prev',
      coalesce((
        select sum(p.amount) from purchases p
        join courses c on c.id = p.course_id
        where c.created_by = auth.uid()
          and p.created_at >= prev_start and p.created_at < range_start
      ), 0),
    'active_learners',
      (select count(distinct ae.user_id)
       from activity_events ae
       where ae.occurred_at >= range_start
         and ae.user_id in (
           select e.user_id from enrollments e
           join courses c on c.id = e.course_id
           where c.created_by = auth.uid()
         )),
    'active_learners_prev',
      (select count(distinct ae.user_id)
       from activity_events ae
       where ae.occurred_at >= prev_start and ae.occurred_at < range_start
         and ae.user_id in (
           select e.user_id from enrollments e
           join courses c on c.id = e.course_id
           where c.created_by = auth.uid()
         )),
    'completions',
      (select count(*) from enrollments e
       join courses c on c.id = e.course_id
       where c.created_by = auth.uid() and e.completed_at >= range_start),
    'completions_prev',
      (select count(*) from enrollments e
       join courses c on c.id = e.course_id
       where c.created_by = auth.uid()
         and e.completed_at >= prev_start and e.completed_at < range_start),
    'avg_quiz_score',
      coalesce((
        select round(avg(qa.score), 1)
        from quiz_attempts qa
        join lessons l on l.id = qa.lesson_id
        join modules m on m.id = l.module_id
        join courses c on c.id = m.course_id
        where c.created_by = auth.uid() and qa.created_at >= range_start
      ), 0),
    'avg_quiz_score_prev',
      coalesce((
        select round(avg(qa.score), 1)
        from quiz_attempts qa
        join lessons l on l.id = qa.lesson_id
        join modules m on m.id = l.module_id
        join courses c on c.id = m.course_id
        where c.created_by = auth.uid()
          and qa.created_at >= prev_start and qa.created_at < range_start
      ), 0),
    'revenue_by_kind',
      coalesce((
        select jsonb_object_agg(kind, total)
        from (
          select p.kind, sum(p.amount) as total
          from purchases p
          join courses c on c.id = p.course_id
          where c.created_by = auth.uid() and p.created_at >= range_start
          group by p.kind
        ) totals
      ), '{}'::jsonb)
  )
  into result;

  return result;
end;
$$;

revoke all on function public.creator_analytics_summary(integer) from public;
grant execute on function public.creator_analytics_summary(integer) to authenticated;

create or replace function public.creator_engagement_trend(range_days integer default 30)
returns table (bucket_start timestamptz, value integer)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  range_start timestamptz := now() - make_interval(days => range_days);
  bucket_seconds numeric := range_days * 86400.0 / 4;
begin
  if not public.is_creator() then
    raise exception 'Creator access required';
  end if;

  return query
  with buckets as (
    select
      range_start + make_interval(secs => gs * bucket_seconds) as start_at
    from generate_series(0, 3) as gs
  )
  select
    b.start_at,
    (
      select count(distinct ae.user_id)::integer
      from activity_events ae
      where ae.occurred_at >= b.start_at
        and ae.occurred_at < b.start_at + make_interval(secs => bucket_seconds)
        and ae.user_id in (
          select e.user_id from enrollments e
          join courses c on c.id = e.course_id
          where c.created_by = auth.uid()
        )
    )
  from buckets b
  order by b.start_at;
end;
$$;

revoke all on function public.creator_engagement_trend(integer) from public;
grant execute on function public.creator_engagement_trend(integer) to authenticated;

create or replace function public.creator_course_learners()
returns table (
  enrollment_id uuid,
  user_id uuid,
  full_name text,
  email text,
  avatar_url text,
  course_id uuid,
  course_title text,
  progress numeric,
  completed_at timestamptz,
  enrolled_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_creator() then
    raise exception 'Creator access required';
  end if;

  return query
  select
    e.id,
    p.id,
    p.full_name,
    p.email,
    p.avatar_url,
    c.id,
    c.title,
    e.progress,
    e.completed_at,
    e.created_at
  from enrollments e
  join courses c on c.id = e.course_id
  join profiles p on p.id = e.user_id
  where c.created_by = auth.uid()
  order by e.created_at desc;
end;
$$;

revoke all on function public.creator_course_learners() from public;
grant execute on function public.creator_course_learners() to authenticated;

-- ---------------------------------------------------------------------------
-- Staff: creators roster + disable a course
-- ---------------------------------------------------------------------------

create or replace function public.admin_creators_list()
returns table (
  id uuid,
  full_name text,
  email text,
  avatar_url text,
  suspended boolean,
  created_at timestamptz,
  course_count integer,
  published_count integer,
  last_active_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_staff() then
    raise exception 'Admin access required';
  end if;

  return query
  select
    p.id,
    p.full_name,
    p.email,
    p.avatar_url,
    p.suspended,
    p.created_at,
    (
      select count(*)::integer from courses c where c.created_by = p.id
    ) as course_count,
    (
      select count(*)::integer from courses c
      where c.created_by = p.id
        and c.status = 'published'
        and not c.admin_disabled
    ) as published_count,
    (
      select max(ae.occurred_at) from activity_events ae where ae.user_id = p.id
    ) as last_active_at
  from profiles p
  where p.role = 'creator'
  order by p.created_at desc;
end;
$$;

revoke all on function public.admin_creators_list() from public;
grant execute on function public.admin_creators_list() to authenticated;

create or replace function public.admin_set_course_disabled(
  target_course_id uuid,
  is_disabled boolean,
  reason text default ''
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_staff() then
    raise exception 'Admin access required';
  end if;

  update public.courses
  set
    admin_disabled = is_disabled,
    admin_disabled_reason = case when is_disabled then coalesce(reason, '') else '' end
  where id = target_course_id;
end;
$$;

revoke all on function public.admin_set_course_disabled(uuid, boolean, text) from public;
grant execute on function public.admin_set_course_disabled(uuid, boolean, text) to authenticated;

-- First-session OAuth: allow a brand-new learner profile to become creator
-- when signup started from the creator flow. Existing accounts are untouched.
create or replace function public.apply_intended_signup_role(desired text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if desired is distinct from 'creator' then
    return;
  end if;

  perform set_config('app.allow_role_change', 'true', true);
  update public.profiles
  set role = 'creator'
  where id = auth.uid()
    and role = 'learner'
    and created_at > now() - interval '15 minutes';
  perform set_config('app.allow_role_change', 'false', true);
end;
$$;

revoke all on function public.apply_intended_signup_role(text) from public;
grant execute on function public.apply_intended_signup_role(text) to authenticated;
