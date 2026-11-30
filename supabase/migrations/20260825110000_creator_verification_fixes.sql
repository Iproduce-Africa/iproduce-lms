-- Follow-up hardening for creator verification. Depends on
-- 20260825100000_creator_verification.sql.
--
-- 1. Approval could silently no-op and strand a creator forever.
-- 2. An approved verification could never be revoked.
-- 3. Role changes left stale verification state behind.
-- 4. The verification-change flag was never cleared inside the transaction.
-- 5. Creator read RPCs gated on `is_creator()`, not verification.
-- 6. Per-row profile lookups in the course-content policies.

-- ---------------------------------------------------------------------------
-- 4. Clearing the guard flag is now explicit, so the window in which the
--    verification columns are writable is exactly one statement wide.
-- ---------------------------------------------------------------------------

create or replace function public.creator_submit_verification(
  organization_name text,
  address text,
  phone text,
  category_id uuid,
  website_url text default null,
  linkedin_url text default null,
  facebook_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  clean_organization text := btrim(coalesce(organization_name, ''));
  clean_address text := btrim(coalesce(address, ''));
  clean_phone text := btrim(coalesce(phone, ''));
  clean_website text := nullif(btrim(coalesce(website_url, '')), '');
  clean_linkedin text := nullif(btrim(coalesce(linkedin_url, '')), '');
  clean_facebook text := nullif(btrim(coalesce(facebook_url, '')), '');
  current_status public.creator_verification_status;
  request_id uuid;
begin
  if auth.uid() is null or not public.is_creator() then
    raise exception 'Creator access required';
  end if;

  select creator_verification_status into current_status
  from public.profiles
  where id = auth.uid()
  for update;

  if current_status = 'pending' then
    raise exception 'A verification request is already pending';
  elsif current_status = 'approved' then
    raise exception 'This creator is already verified';
  end if;

  if length(clean_organization) < 2 or length(clean_organization) > 160 then
    raise exception 'Enter a valid organization name';
  end if;
  if length(clean_address) < 5 or length(clean_address) > 300 then
    raise exception 'Enter a valid address';
  end if;
  if length(clean_phone) < 7 or length(clean_phone) > 30 then
    raise exception 'Enter a valid phone number';
  end if;
  if not exists (select 1 from public.categories c where c.id = $4) then
    raise exception 'Select a valid category';
  end if;
  if clean_website is not null and clean_website !~* '^https?://' then
    raise exception 'Website URL must start with http:// or https://';
  end if;
  if clean_linkedin is not null and clean_linkedin !~* '^https?://' then
    raise exception 'LinkedIn URL must start with http:// or https://';
  end if;
  if clean_facebook is not null and clean_facebook !~* '^https?://' then
    raise exception 'Facebook URL must start with http:// or https://';
  end if;

  insert into public.creator_verification_requests (
    user_id,
    organization_name,
    address,
    phone,
    category_id,
    website_url,
    linkedin_url,
    facebook_url
  )
  values (
    auth.uid(),
    clean_organization,
    clean_address,
    clean_phone,
    $4,
    clean_website,
    clean_linkedin,
    clean_facebook
  )
  returning id into request_id;

  perform set_config('app.allow_creator_verification_change', 'true', true);
  update public.profiles
  set
    creator_verification_status = 'pending',
    creator_verification_rejection_reason = '',
    creator_verified_at = null
  where id = auth.uid();
  perform set_config('app.allow_creator_verification_change', 'false', true);

  insert into public.notifications (user_id, kind, title, message, href)
  select
    p.id,
    'creator_verification_pending',
    'Creator verification submitted',
    coalesce(nullif(requester.full_name, ''), requester.email)
      || ' submitted a creator verification request.',
    '/admin/creators'
  from public.profiles p
  cross join public.profiles requester
  where requester.id = auth.uid()
    and (
      p.role = 'superadmin'
      or (
        p.role = 'admin'
        and coalesce(p.admin_permissions, '[]'::jsonb) ? 'creators'
      )
    )
    and not p.suspended;

  return request_id;
end;
$$;

revoke all on function public.creator_submit_verification(
  text, text, text, uuid, text, text, text
) from public;
grant execute on function public.creator_submit_verification(
  text, text, text, uuid, text, text, text
) to authenticated;

-- ---------------------------------------------------------------------------
-- 1. A decision must never leave the request and the profile disagreeing.
--
-- The old `and role = 'creator'` filter meant a role change between submit
-- and review flipped the request to approved while the profile stayed
-- `pending`: the creator could not resubmit (still pending) and no pending
-- request was left for staff to act on. The decision now applies to the
-- profile unconditionally, and the whole call rolls back if that profile
-- has gone missing.
-- ---------------------------------------------------------------------------

create or replace function public.admin_review_creator_verification(
  request_id uuid,
  decision text,
  reason text default ''
)
returns table (creator_id uuid, creator_email text, creator_name text)
language plpgsql
security definer
set search_path = public
as $$
declare
  target_user_id uuid;
  target_email text;
  target_name text;
  clean_decision text := lower(btrim(coalesce(decision, '')));
  clean_reason text := btrim(coalesce(reason, ''));
begin
  if not public.has_admin_permission('creators') then
    raise exception 'Creator management access required';
  end if;
  if clean_decision not in ('approved', 'rejected') then
    raise exception 'Decision must be approved or rejected';
  end if;
  if clean_decision = 'rejected' and length(clean_reason) < 3 then
    raise exception 'A rejection reason is required';
  end if;

  select r.user_id, p.email, coalesce(nullif(p.full_name, ''), p.email)
  into target_user_id, target_email, target_name
  from public.creator_verification_requests r
  join public.profiles p on p.id = r.user_id
  where r.id = request_id and r.status = 'pending'
  for update of r;

  if target_user_id is null then
    raise exception 'Pending verification request not found';
  end if;

  update public.creator_verification_requests
  set
    status = clean_decision::public.creator_verification_status,
    rejection_reason = case when clean_decision = 'rejected' then clean_reason else '' end,
    reviewed_at = now(),
    reviewed_by = auth.uid()
  where id = request_id;

  perform set_config('app.allow_creator_verification_change', 'true', true);
  update public.profiles
  set
    creator_verification_status =
      clean_decision::public.creator_verification_status,
    creator_verified_at =
      case when clean_decision = 'approved' then now() else null end,
    creator_verification_rejection_reason =
      case when clean_decision = 'rejected' then clean_reason else '' end
  where id = target_user_id;

  if not found then
    raise exception 'The creator profile for this request no longer exists';
  end if;
  perform set_config('app.allow_creator_verification_change', 'false', true);

  insert into public.notifications (user_id, kind, title, message, href)
  values (
    target_user_id,
    'creator_verification_' || clean_decision,
    case
      when clean_decision = 'approved' then 'Creator verification approved'
      else 'Creator verification needs changes'
    end,
    case
      when clean_decision = 'approved'
        then 'Your creator account is verified. You can now use all creator tools.'
      else 'Your verification request was rejected. Reason: ' || clean_reason
    end,
    '/creator/dashboard'
  );

  insert into public.audit_logs (actor_id, user_label, event_type, status)
  values (
    auth.uid(),
    target_name,
    'Creator verification ' || clean_decision
      || case when clean_decision = 'rejected' then ': ' || clean_reason else '' end,
    'success'
  );

  return query select target_user_id, target_email, target_name;
end;
$$;

revoke all on function public.admin_review_creator_verification(uuid, text, text)
  from public;
grant execute on function public.admin_review_creator_verification(uuid, text, text)
  to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Verification can be withdrawn again.
--
-- Suspension takes the whole account offline and per-course disabling is
-- retail-scale; this is the proportionate lever between them. Request
-- history is left intact -- the profile is what gates writes, and the
-- creator applies again with a fresh request.
-- ---------------------------------------------------------------------------

create or replace function public.admin_revoke_creator_verification(
  target_user_id uuid,
  reason text
)
returns table (creator_id uuid, creator_email text, creator_name text)
language plpgsql
security definer
set search_path = public
as $$
declare
  found_email text;
  found_name text;
  current_status public.creator_verification_status;
  clean_reason text := btrim(coalesce(reason, ''));
begin
  if not public.has_admin_permission('creators') then
    raise exception 'Creator management access required';
  end if;
  if length(clean_reason) < 3 then
    raise exception 'A reason is required to withdraw verification';
  end if;

  select p.email,
         coalesce(nullif(p.full_name, ''), p.email),
         p.creator_verification_status
  into found_email, found_name, current_status
  from public.profiles p
  where p.id = target_user_id
  for update;

  if found_email is null then
    raise exception 'Creator not found';
  end if;
  if current_status is distinct from 'approved' then
    raise exception 'This creator is not currently verified';
  end if;

  perform set_config('app.allow_creator_verification_change', 'true', true);
  update public.profiles
  set
    creator_verification_status = 'rejected',
    creator_verified_at = null,
    creator_verification_rejection_reason = clean_reason
  where id = target_user_id;
  perform set_config('app.allow_creator_verification_change', 'false', true);

  insert into public.notifications (user_id, kind, title, message, href)
  values (
    target_user_id,
    'creator_verification_rejected',
    'Creator verification withdrawn',
    'Your creator verification was withdrawn. Reason: ' || clean_reason,
    '/creator/dashboard'
  );

  insert into public.audit_logs (actor_id, user_label, event_type, status)
  values (
    auth.uid(),
    found_name,
    'Creator verification withdrawn: ' || clean_reason,
    'flagged'
  );

  return query select target_user_id, found_email, found_name;
end;
$$;

revoke all on function public.admin_revoke_creator_verification(uuid, text)
  from public;
grant execute on function public.admin_revoke_creator_verification(uuid, text)
  to authenticated;

-- ---------------------------------------------------------------------------
-- 3. A role change resets verification.
--
-- Without this, demoting an approved creator to learner and promoting them
-- back re-granted verification with no second review. Any pending request
-- is cancelled at the same time, or the partial unique index would block
-- that account from ever applying again.
-- ---------------------------------------------------------------------------

create or replace function public.admin_set_user_role(
  target_id uuid,
  new_role public.user_role
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  previous_role public.user_role;
begin
  if public.current_user_role() is distinct from 'superadmin' then
    raise exception 'Only super admins can change roles';
  end if;

  if target_id = auth.uid() then
    raise exception 'You cannot change your own role';
  end if;

  select role into previous_role
  from public.profiles
  where id = target_id
  for update;

  if previous_role is null then
    raise exception 'User not found';
  end if;

  if previous_role is not distinct from new_role then
    return;
  end if;

  perform set_config('app.allow_role_change', 'true', true);
  perform set_config('app.allow_creator_verification_change', 'true', true);
  update public.profiles
  set
    role = new_role,
    creator_verification_status = 'unsubmitted',
    creator_verified_at = null,
    creator_verification_rejection_reason = ''
  where id = target_id;
  perform set_config('app.allow_creator_verification_change', 'false', true);
  perform set_config('app.allow_role_change', 'false', true);

  update public.creator_verification_requests
  set
    status = 'rejected',
    rejection_reason = 'Cancelled because the account role changed.',
    reviewed_at = now(),
    reviewed_by = auth.uid()
  where user_id = target_id and status = 'pending';
end;
$$;

revoke all on function public.admin_set_user_role(uuid, public.user_role) from public;
grant execute on function public.admin_set_user_role(uuid, public.user_role) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Creator read RPCs follow verification.
--
-- They return empty results rather than raising: the creator shell renders
-- the dashboard behind the verification overlay, and an exception here
-- would take out the page that hosts the application form.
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

  if not public.is_verified_creator() then
    return jsonb_build_object(
      'total_courses', 0,
      'published_courses', 0,
      'total_learners', 0,
      'total_learners_prev_week', 0,
      'completion_rate', 0
    );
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

  if not public.is_verified_creator() then
    return jsonb_build_object(
      'revenue', 0,
      'revenue_prev', 0,
      'active_learners', 0,
      'active_learners_prev', 0,
      'completions', 0,
      'completions_prev', 0,
      'avg_quiz_score', 0,
      'avg_quiz_score_prev', 0,
      'revenue_by_kind', '{}'::jsonb
    );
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
  verified boolean;
begin
  if not public.is_creator() then
    raise exception 'Creator access required';
  end if;

  -- Unverified creators still get the four buckets, all zero, so the chart
  -- renders empty instead of erroring behind the verification overlay.
  verified := public.is_verified_creator();

  return query
  with buckets as (
    select
      range_start + make_interval(secs => gs * bucket_seconds) as start_at
    from generate_series(0, 3) as gs
  )
  select
    b.start_at,
    case
      when not verified then 0
      else (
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
    end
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

  -- This is the one creator RPC that returns learner PII, so it stays shut
  -- until the account is verified.
  if not public.is_verified_creator() then
    return;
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
-- 6. Hoist the profile lookup out of the per-row policy check.
--
-- `can_manage_owned_course(m.course_id)` is correlated, so it ran once per
-- row, and every call re-read `profiles` through `is_verified_creator()`.
-- The course builder upserts an entire curriculum in one statement.
-- Splitting the uncorrelated half into `(select ...)` lets the planner
-- evaluate it once as an InitPlan and leaves ownership as an indexed join.
--
-- `modules_course_idx (course_id, position)` and `lessons_module_idx
-- (module_id, position)` from 20260712110000 already cover the lookups
-- those joins need, so no new index is required.
--
-- `can_manage_owned_course()` is left in place but no longer used by any
-- policy: it is correlated by design, which is the thing being undone here.
-- ---------------------------------------------------------------------------

drop policy if exists "Courses are inserted by staff or verified owner" on public.courses;
create policy "Courses are inserted by staff or verified owner"
  on public.courses
  for insert
  to authenticated
  with check (
    (select public.is_staff())
    or (
      (select public.is_verified_creator())
      and created_by = (select auth.uid())
    )
  );

drop policy if exists "Courses are updated by staff or verified owner" on public.courses;
create policy "Courses are updated by staff or verified owner"
  on public.courses
  for update
  to authenticated
  using (
    (select public.is_staff())
    or (
      (select public.is_verified_creator())
      and created_by = (select auth.uid())
    )
  )
  with check (
    (select public.is_staff())
    or (
      (select public.is_verified_creator())
      and created_by = (select auth.uid())
    )
  );

drop policy if exists "Courses are deleted by staff or verified owner" on public.courses;
create policy "Courses are deleted by staff or verified owner"
  on public.courses
  for delete
  to authenticated
  using (
    (select public.is_staff())
    or (
      (select public.is_verified_creator())
      and created_by = (select auth.uid())
    )
  );

drop policy if exists "Modules are managed by staff or verified owner" on public.modules;
create policy "Modules are managed by staff or verified owner"
  on public.modules
  for all
  to authenticated
  using (
    (select public.is_staff())
    or (
      (select public.is_verified_creator())
      and exists (
        select 1 from public.courses c
        where c.id = course_id and c.created_by = (select auth.uid())
      )
    )
  )
  with check (
    (select public.is_staff())
    or (
      (select public.is_verified_creator())
      and exists (
        select 1 from public.courses c
        where c.id = course_id and c.created_by = (select auth.uid())
      )
    )
  );

drop policy if exists "Lessons are managed by staff or verified owner" on public.lessons;
create policy "Lessons are managed by staff or verified owner"
  on public.lessons
  for all
  to authenticated
  using (
    (select public.is_staff())
    or (
      (select public.is_verified_creator())
      and exists (
        select 1
        from public.modules m
        join public.courses c on c.id = m.course_id
        where m.id = module_id and c.created_by = (select auth.uid())
      )
    )
  )
  with check (
    (select public.is_staff())
    or (
      (select public.is_verified_creator())
      and exists (
        select 1
        from public.modules m
        join public.courses c on c.id = m.course_id
        where m.id = module_id and c.created_by = (select auth.uid())
      )
    )
  );
