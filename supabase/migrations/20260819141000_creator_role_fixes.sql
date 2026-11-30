-- Follow-up hardening for the creator role. Depends on
-- 20260819140100_creator_role.sql.
--
-- 1. Per-object storage ownership (creators could overwrite each other).
-- 2. The `creators` staff permission is enforced, not cosmetic.
-- 3. Creators are told when staff disable a course, and why.
-- 4. Signup-role promotion is service-role only.
-- 5. A daily quota for AI generation, since creators self-serve sign up.

-- ---------------------------------------------------------------------------
-- Staff permission helper: superadmins pass, admins need the grant.
-- ---------------------------------------------------------------------------

create or replace function public.has_admin_permission(perm text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (
      select case
        when p.role = 'superadmin' then true
        when p.role = 'admin'
          then coalesce(p.admin_permissions, '[]'::jsonb) ? perm
        else false
      end
      from public.profiles p
      where p.id = auth.uid()
    ),
    false
  )
$$;

revoke all on function public.has_admin_permission(text) from public;
grant execute on function public.has_admin_permission(text) to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: course media is owned by the uploader.
--
-- Paths are `<owner-uuid>/<prefix>/<file>`. Objects written before this
-- migration have no owner segment, so only staff can still modify them.
-- Public read is unchanged, so existing course content keeps working.
-- ---------------------------------------------------------------------------

create or replace function public.owns_storage_object(object_name text)
returns boolean
language sql
stable
set search_path = public, storage
as $$
  select (storage.foldername(object_name))[1] = auth.uid()::text
$$;

revoke all on function public.owns_storage_object(text) from public;
grant execute on function public.owns_storage_object(text) to authenticated;

drop policy if exists "Staff can upload course assets" on storage.objects;
drop policy if exists "Authors can upload course assets" on storage.objects;
create policy "Authors can upload course assets"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'course-assets'
    and (
      public.is_staff()
      or (public.is_creator() and public.owns_storage_object(name))
    )
  );

drop policy if exists "Staff can update course assets" on storage.objects;
drop policy if exists "Authors can update course assets" on storage.objects;
create policy "Authors can update course assets"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'course-assets'
    and (
      public.is_staff()
      or (public.is_creator() and public.owns_storage_object(name))
    )
  );

drop policy if exists "Staff can delete course assets" on storage.objects;
drop policy if exists "Authors can delete course assets" on storage.objects;
create policy "Authors can delete course assets"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'course-assets'
    and (
      public.is_staff()
      or (public.is_creator() and public.owns_storage_object(name))
    )
  );

drop policy if exists "Staff can upload course thumbnails" on storage.objects;
drop policy if exists "Authors can upload course thumbnails" on storage.objects;
create policy "Authors can upload course thumbnails"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'course-thumbnails'
    and (
      public.is_staff()
      or (public.is_creator() and public.owns_storage_object(name))
    )
  );

drop policy if exists "Staff can update course thumbnails" on storage.objects;
drop policy if exists "Authors can update course thumbnails" on storage.objects;
create policy "Authors can update course thumbnails"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'course-thumbnails'
    and (
      public.is_staff()
      or (public.is_creator() and public.owns_storage_object(name))
    )
  );

drop policy if exists "Staff can delete course thumbnails" on storage.objects;
drop policy if exists "Authors can delete course thumbnails" on storage.objects;
create policy "Authors can delete course thumbnails"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'course-thumbnails'
    and (
      public.is_staff()
      or (public.is_creator() and public.owns_storage_object(name))
    )
  );

-- ---------------------------------------------------------------------------
-- Staff creator tools now require the `creators` permission.
-- 20260819140100 backfilled it onto every existing admin, so this does not
-- lock anyone out.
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
  if not public.has_admin_permission('creators') then
    raise exception 'Creator management access required';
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

-- Disabling a course now notifies its author and records the reason.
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
declare
  owner_id uuid;
  owner_role public.user_role;
  course_title text;
  was_disabled boolean;
  clean_reason text := coalesce(nullif(btrim(reason), ''), 'No reason given.');
begin
  if not public.has_admin_permission('creators') then
    raise exception 'Creator management access required';
  end if;

  select admin_disabled into was_disabled
  from public.courses
  where id = target_course_id;

  update public.courses
  set
    admin_disabled = is_disabled,
    admin_disabled_reason = case when is_disabled then clean_reason else '' end
  where id = target_course_id
  returning created_by, title into owner_id, course_title;

  -- Only notify when the lock actually flipped, and only when the course
  -- has an author to notify.
  if owner_id is null or was_disabled is not distinct from is_disabled then
    return;
  end if;

  select role into owner_role from public.profiles where id = owner_id;

  insert into public.notifications (user_id, kind, title, message, href)
  values (
    owner_id,
    'course_moderation',
    case
      when is_disabled then 'Course disabled by an administrator'
      else 'Course re-enabled'
    end,
    case
      when is_disabled
        then course_title
             || ' was unpublished by an administrator. Reason: '
             || clean_reason
      else course_title
           || ' is no longer locked. Review it and publish again when ready.'
    end,
    case
      when owner_role = 'creator' then '/creator/courses/'
      else '/admin/courses/'
    end || target_course_id::text || '/edit'
  );
end;
$$;

revoke all on function public.admin_set_course_disabled(uuid, boolean, text) from public;
grant execute on function public.admin_set_course_disabled(uuid, boolean, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Signup-role promotion is service-role only.
--
-- The old `authenticated` grant let any learner promote themselves within
-- 15 minutes of signup. The OAuth callback runs on the server, so it can
-- pass the target id explicitly and call this with the service-role key.
-- ---------------------------------------------------------------------------

drop function if exists public.apply_intended_signup_role(text);

create or replace function public.apply_intended_signup_role(
  target_id uuid,
  desired text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if desired is distinct from 'creator' or target_id is null then
    return;
  end if;

  perform set_config('app.allow_role_change', 'true', true);
  update public.profiles
  set role = 'creator'
  where id = target_id
    and role = 'learner'
    and created_at > now() - interval '15 minutes';
  perform set_config('app.allow_role_change', 'false', true);
end;
$$;

revoke all on function public.apply_intended_signup_role(uuid, text) from public;
revoke all on function public.apply_intended_signup_role(uuid, text) from authenticated;
grant execute on function public.apply_intended_signup_role(uuid, text) to service_role;

-- ---------------------------------------------------------------------------
-- AI generation quota. Creators sign up unattended, so the course-builder
-- AI routes need a ceiling. Staff are exempt.
-- ---------------------------------------------------------------------------

create table if not exists public.ai_usage_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null default 'generate',
  created_at timestamptz not null default now()
);

create index if not exists ai_usage_events_user_created_idx
  on public.ai_usage_events (user_id, created_at desc);

alter table public.ai_usage_events enable row level security;
-- No policies: reachable only through the security-definer RPC below.

create or replace function public.claim_ai_generation(
  usage_kind text default 'generate',
  daily_limit integer default 60
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  used integer;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;

  if public.is_staff() then
    insert into public.ai_usage_events (user_id, kind)
    values (auth.uid(), usage_kind);
    return jsonb_build_object('allowed', true, 'remaining', null);
  end if;

  if not public.is_creator() then
    raise exception 'Author access required';
  end if;

  select count(*)::integer into used
  from public.ai_usage_events
  where user_id = auth.uid()
    and created_at >= now() - interval '24 hours';

  if used >= daily_limit then
    return jsonb_build_object('allowed', false, 'remaining', 0);
  end if;

  insert into public.ai_usage_events (user_id, kind)
  values (auth.uid(), usage_kind);

  return jsonb_build_object(
    'allowed', true,
    'remaining', daily_limit - used - 1
  );
end;
$$;

revoke all on function public.claim_ai_generation(text, integer) from public;
grant execute on function public.claim_ai_generation(text, integer) to authenticated;
