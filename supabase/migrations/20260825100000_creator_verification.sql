-- Creator verification workflow and creator-content write gates.
-- Existing creators intentionally start unsubmitted and must apply.

do $$
begin
  create type public.creator_verification_status as enum (
    'unsubmitted',
    'pending',
    'approved',
    'rejected'
  );
exception
  when duplicate_object then null;
end
$$;

alter table public.profiles
  add column if not exists creator_verification_status
    public.creator_verification_status not null default 'unsubmitted',
  add column if not exists creator_verified_at timestamptz,
  add column if not exists creator_verification_rejection_reason text not null default '';

create table if not exists public.creator_verification_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  organization_name text not null,
  address text not null,
  phone text not null,
  category_id uuid not null references public.categories (id),
  website_url text,
  linkedin_url text,
  facebook_url text,
  status public.creator_verification_status not null default 'pending'
    check (status <> 'unsubmitted'),
  rejection_reason text not null default '',
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles (id) on delete set null
);

create index if not exists creator_verification_requests_user_idx
  on public.creator_verification_requests (user_id, submitted_at desc);
create index if not exists creator_verification_requests_status_idx
  on public.creator_verification_requests (status, submitted_at desc);
create unique index if not exists creator_verification_one_pending_idx
  on public.creator_verification_requests (user_id)
  where status = 'pending';

alter table public.creator_verification_requests enable row level security;

drop policy if exists "Creators can view their verification requests"
  on public.creator_verification_requests;
create policy "Creators can view their verification requests"
  on public.creator_verification_requests
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "Creator managers can view verification requests"
  on public.creator_verification_requests;
create policy "Creator managers can view verification requests"
  on public.creator_verification_requests
  for select
  to authenticated
  using (public.has_admin_permission('creators'));

create or replace function public.protect_creator_verification_state()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (
    new.creator_verification_status is distinct from old.creator_verification_status
    or new.creator_verified_at is distinct from old.creator_verified_at
    or new.creator_verification_rejection_reason
      is distinct from old.creator_verification_rejection_reason
  ) and coalesce(
    current_setting('app.allow_creator_verification_change', true),
    'false'
  ) <> 'true' then
    raise exception 'Creator verification state can only be changed by the verification workflow';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_creator_verification on public.profiles;
create trigger profiles_protect_creator_verification
  before update on public.profiles
  for each row
  execute function public.protect_creator_verification_state();

create or replace function public.is_verified_creator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (
      select p.role = 'creator'
        and p.creator_verification_status = 'approved'
        and not p.suspended
      from public.profiles p
      where p.id = auth.uid()
    ),
    false
  )
$$;

revoke all on function public.is_verified_creator() from public;
grant execute on function public.is_verified_creator() to authenticated;

create or replace function public.is_author()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_staff() or public.is_verified_creator()
$$;

revoke all on function public.is_author() from public;
grant execute on function public.is_author() to authenticated;

create or replace function public.can_manage_owned_course(cid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_verified_creator()
    and exists (
      select 1
      from public.courses
      where id = cid and created_by = auth.uid()
    )
$$;

revoke all on function public.can_manage_owned_course(uuid) from public;
grant execute on function public.can_manage_owned_course(uuid) to authenticated;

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
  where id = target_user_id and role = 'creator';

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

-- PostgreSQL cannot replace a function when its OUT/return-table columns
-- change, so remove the previous roster signature before recreating it.
drop function if exists public.admin_creators_list();

create function public.admin_creators_list()
returns table (
  id uuid,
  full_name text,
  email text,
  avatar_url text,
  suspended boolean,
  created_at timestamptz,
  course_count integer,
  published_count integer,
  last_active_at timestamptz,
  verification_status public.creator_verification_status,
  verified_at timestamptz,
  rejection_reason text,
  verification_request_id uuid,
  organization_name text,
  address text,
  phone text,
  category_name text,
  website_url text,
  linkedin_url text,
  facebook_url text,
  verification_submitted_at timestamptz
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
    (select count(*)::integer from courses c where c.created_by = p.id),
    (
      select count(*)::integer from courses c
      where c.created_by = p.id
        and c.status = 'published'
        and not c.admin_disabled
    ),
    (select max(ae.occurred_at) from activity_events ae where ae.user_id = p.id),
    p.creator_verification_status,
    p.creator_verified_at,
    p.creator_verification_rejection_reason,
    latest.id,
    latest.organization_name,
    latest.address,
    latest.phone,
    cat.name,
    latest.website_url,
    latest.linkedin_url,
    latest.facebook_url,
    latest.submitted_at
  from profiles p
  left join lateral (
    select r.*
    from creator_verification_requests r
    where r.user_id = p.id
    order by r.submitted_at desc
    limit 1
  ) latest on true
  left join categories cat on cat.id = latest.category_id
  where p.role = 'creator'
  order by
    case when p.creator_verification_status = 'pending' then 0 else 1 end,
    coalesce(latest.submitted_at, p.created_at) desc;
end;
$$;

revoke all on function public.admin_creators_list() from public;
grant execute on function public.admin_creators_list() to authenticated;

-- Keep course reads unchanged so existing published courses remain live.
drop policy if exists "Courses are inserted by staff or owner" on public.courses;
create policy "Courses are inserted by staff or verified owner"
  on public.courses
  for insert
  to authenticated
  with check (
    public.is_staff()
    or (public.is_verified_creator() and created_by = auth.uid())
  );

drop policy if exists "Courses are updated by staff or owner" on public.courses;
create policy "Courses are updated by staff or verified owner"
  on public.courses
  for update
  to authenticated
  using (
    public.is_staff()
    or (public.is_verified_creator() and created_by = auth.uid())
  )
  with check (
    public.is_staff()
    or (public.is_verified_creator() and created_by = auth.uid())
  );

drop policy if exists "Courses are deleted by staff or owner" on public.courses;
create policy "Courses are deleted by staff or verified owner"
  on public.courses
  for delete
  to authenticated
  using (
    public.is_staff()
    or (public.is_verified_creator() and created_by = auth.uid())
  );

drop policy if exists "Modules are managed by staff or owner" on public.modules;
create policy "Modules are managed by staff or verified owner"
  on public.modules
  for all
  to authenticated
  using (public.is_staff() or public.can_manage_owned_course(course_id))
  with check (public.is_staff() or public.can_manage_owned_course(course_id));

drop policy if exists "Lessons are managed by staff or owner" on public.lessons;
create policy "Lessons are managed by staff or verified owner"
  on public.lessons
  for all
  to authenticated
  using (
    public.is_staff()
    or exists (
      select 1 from public.modules m
      where m.id = module_id
        and public.can_manage_owned_course(m.course_id)
    )
  )
  with check (
    public.is_staff()
    or exists (
      select 1 from public.modules m
      where m.id = module_id
        and public.can_manage_owned_course(m.course_id)
    )
  );

drop policy if exists "Authors can upload course assets" on storage.objects;
create policy "Verified authors can upload course assets"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'course-assets'
    and (
      public.is_staff()
      or (public.is_verified_creator() and public.owns_storage_object(name))
    )
  );

drop policy if exists "Authors can update course assets" on storage.objects;
create policy "Verified authors can update course assets"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'course-assets'
    and (
      public.is_staff()
      or (public.is_verified_creator() and public.owns_storage_object(name))
    )
  );

drop policy if exists "Authors can delete course assets" on storage.objects;
create policy "Verified authors can delete course assets"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'course-assets'
    and (
      public.is_staff()
      or (public.is_verified_creator() and public.owns_storage_object(name))
    )
  );

drop policy if exists "Authors can upload course thumbnails" on storage.objects;
create policy "Verified authors can upload course thumbnails"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'course-thumbnails'
    and (
      public.is_staff()
      or (public.is_verified_creator() and public.owns_storage_object(name))
    )
  );

drop policy if exists "Authors can update course thumbnails" on storage.objects;
create policy "Verified authors can update course thumbnails"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'course-thumbnails'
    and (
      public.is_staff()
      or (public.is_verified_creator() and public.owns_storage_object(name))
    )
  );

drop policy if exists "Authors can delete course thumbnails" on storage.objects;
create policy "Verified authors can delete course thumbnails"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'course-thumbnails'
    and (
      public.is_staff()
      or (public.is_verified_creator() and public.owns_storage_object(name))
    )
  );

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
  if not public.is_verified_creator() then
    raise exception 'Verified creator access required';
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
