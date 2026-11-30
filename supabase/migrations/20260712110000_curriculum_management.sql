-- iProduce curriculum, commerce, and management domain.
-- Run in the Supabase SQL Editor after 20260712090000_content.sql.

-- ---------------------------------------------------------------------------
-- Profiles: management fields
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists department text not null default 'General',
  add column if not exists flagged boolean not null default false;

-- ---------------------------------------------------------------------------
-- Courses: pricing + publish settings (course builder)
-- ---------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'pricing_type' and n.nspname = 'public'
  ) then
    create type public.pricing_type as enum ('free', 'paid');
  end if;
end $$;

alter table public.courses
  add column if not exists pricing_type public.pricing_type not null default 'free',
  add column if not exists price numeric(10, 2),
  add column if not exists discount_price numeric(10, 2),
  add column if not exists discount_starts_at timestamptz,
  add column if not exists discount_ends_at timestamptz,
  add column if not exists public_listing boolean not null default true,
  add column if not exists search_indexing boolean not null default false,
  add column if not exists show_enrolled_count boolean not null default false,
  add column if not exists allow_enrollment boolean not null default true,
  add column if not exists issue_certificate boolean not null default true,
  add column if not exists max_students integer not null default 0,
  add column if not exists published_at timestamptz;

-- ---------------------------------------------------------------------------
-- Modules & lessons (curriculum)
-- ---------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'lesson_type' and n.nspname = 'public'
  ) then
    create type public.lesson_type as enum ('video', 'pdf', 'quiz', 'text');
  end if;
end $$;

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists modules_course_idx on public.modules (course_id, position);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules (id) on delete cascade,
  title text not null,
  type public.lesson_type not null,
  position integer not null default 0,
  meta text not null default '',
  description text not null default '',
  video_url text not null default '',
  asset_url text not null default '',
  quiz_questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists lessons_module_idx on public.lessons (module_id, position);

alter table public.modules enable row level security;
alter table public.lessons enable row level security;

drop policy if exists "Modules follow course visibility" on public.modules;
create policy "Modules follow course visibility"
  on public.modules
  for select
  to authenticated
  using (
    public.is_staff()
    or exists (
      select 1 from public.courses c
      where c.id = course_id and c.status = 'published'
    )
  );

drop policy if exists "Modules are managed by staff" on public.modules;
create policy "Modules are managed by staff"
  on public.modules
  for all
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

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
      join public.courses c on c.id = m.course_id
      where m.id = module_id and c.status = 'published'
    )
  );

drop policy if exists "Lessons are managed by staff" on public.lessons;
create policy "Lessons are managed by staff"
  on public.lessons
  for all
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

drop trigger if exists modules_set_updated_at on public.modules;
create trigger modules_set_updated_at
  before update on public.modules
  for each row
  execute function public.set_updated_at();

drop trigger if exists lessons_set_updated_at on public.lessons;
create trigger lessons_set_updated_at
  before update on public.lessons
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Purchases (revenue analytics; written by future checkout flow)
-- ---------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'purchase_kind' and n.nspname = 'public'
  ) then
    create type public.purchase_kind as enum ('subscription', 'course', 'certification');
  end if;
end $$;

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid references public.courses (id) on delete set null,
  kind public.purchase_kind not null,
  amount numeric(10, 2) not null check (amount >= 0),
  created_at timestamptz not null default now()
);

create index if not exists purchases_created_idx on public.purchases (created_at);

alter table public.purchases enable row level security;

drop policy if exists "Purchases are viewable by owner or staff" on public.purchases;
create policy "Purchases are viewable by owner or staff"
  on public.purchases
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_staff());

drop policy if exists "Users can record their own purchases" on public.purchases;
create policy "Users can record their own purchases"
  on public.purchases
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Quiz attempts (avg quiz score analytics; written by learner quiz flow)
-- ---------------------------------------------------------------------------

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  score numeric(5, 2) not null check (score >= 0 and score <= 100),
  created_at timestamptz not null default now()
);

create index if not exists quiz_attempts_created_idx on public.quiz_attempts (created_at);

alter table public.quiz_attempts enable row level security;

drop policy if exists "Quiz attempts are viewable by owner or staff" on public.quiz_attempts;
create policy "Quiz attempts are viewable by owner or staff"
  on public.quiz_attempts
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_staff());

drop policy if exists "Users can record their own quiz attempts" on public.quiz_attempts;
create policy "Users can record their own quiz attempts"
  on public.quiz_attempts
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Audit logs (anomalous/system activity)
-- ---------------------------------------------------------------------------

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  user_label text not null,
  event_type text not null,
  status text not null default 'success' check (status in ('flagged', 'success')),
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_created_idx on public.audit_logs (created_at desc);

alter table public.audit_logs enable row level security;

drop policy if exists "Audit logs are viewable by staff" on public.audit_logs;
create policy "Audit logs are viewable by staff"
  on public.audit_logs
  for select
  to authenticated
  using (public.is_staff());

-- Log role changes (made via SQL editor / service role) to the audit trail.
create or replace function public.log_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    insert into public.audit_logs (actor_id, user_label, event_type, status)
    values (
      auth.uid(),
      coalesce(nullif(new.full_name, ''), new.email)
        || ' (' || upper(left(new.id::text, 8)) || ')',
      'Role changed: ' || old.role || ' → ' || new.role,
      'success'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_log_role_change on public.profiles;
create trigger profiles_log_role_change
  after update on public.profiles
  for each row
  execute function public.log_profile_role_change();

-- ---------------------------------------------------------------------------
-- Storage: course thumbnails
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('course-thumbnails', 'course-thumbnails', true)
on conflict (id) do nothing;

drop policy if exists "Course thumbnails are publicly readable" on storage.objects;
create policy "Course thumbnails are publicly readable"
  on storage.objects
  for select
  using (bucket_id = 'course-thumbnails');

drop policy if exists "Staff can upload course thumbnails" on storage.objects;
create policy "Staff can upload course thumbnails"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'course-thumbnails' and public.is_staff());

drop policy if exists "Staff can update course thumbnails" on storage.objects;
create policy "Staff can update course thumbnails"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'course-thumbnails' and public.is_staff());

drop policy if exists "Staff can delete course thumbnails" on storage.objects;
create policy "Staff can delete course thumbnails"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'course-thumbnails' and public.is_staff());

-- ---------------------------------------------------------------------------
-- Management RPCs
-- ---------------------------------------------------------------------------

create or replace function public.admin_user_management_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_staff() then
    raise exception 'Admin access required';
  end if;

  select jsonb_build_object(
    'total_learners',
      (select count(*) from profiles where role = 'learner'),
    'total_learners_prev_week',
      (select count(*) from profiles
       where role = 'learner' and created_at <= now() - interval '7 days'),
    'avg_progress',
      coalesce((select round(avg(progress), 1) from enrollments), 0),
    'active_now',
      (select count(distinct user_id) from activity_events
       where occurred_at >= now() - interval '15 minutes'),
    'needs_review',
      (select count(*) from profiles where role = 'learner' and flagged),
    'retention_rate',
      coalesce((
        select round(
          count(distinct a.user_id) * 100.0 / greatest(count(distinct p.id), 1), 1)
        from profiles p
        left join activity_events a
          on a.user_id = p.id and a.occurred_at >= now() - interval '30 days'
        where p.role = 'learner' and p.created_at <= now() - interval '30 days'
      ), 0),
    'new_registrations_week',
      (select count(*) from profiles
       where role = 'learner' and created_at >= now() - interval '7 days')
  )
  into result;

  return result;
end;
$$;

revoke all on function public.admin_user_management_stats() from public;
grant execute on function public.admin_user_management_stats() to authenticated;

create or replace function public.admin_managed_users()
returns table (
  id uuid,
  full_name text,
  email text,
  department text,
  role text,
  course_count integer,
  avg_progress integer,
  status text,
  created_at timestamptz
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
    p.department,
    initcap(p.role::text) as role,
    (select count(*)::integer from enrollments e where e.user_id = p.id),
    coalesce(
      (select round(avg(e.progress))::integer from enrollments e where e.user_id = p.id),
      0
    ),
    case
      when p.flagged then 'flagged'
      when exists (
        select 1 from activity_events a
        where a.user_id = p.id
          and a.occurred_at >= now() - interval '30 days'
      ) then 'active'
      else 'inactive'
    end,
    p.created_at
  from profiles p
  where p.role = 'learner'
  order by p.created_at desc;
end;
$$;

revoke all on function public.admin_managed_users() from public;
grant execute on function public.admin_managed_users() to authenticated;

create or replace function public.admin_staff_list()
returns table (
  id uuid,
  full_name text,
  email text,
  role public.user_role,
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
    p.role,
    (select max(a.occurred_at) from activity_events a where a.user_id = p.id)
  from profiles p
  where p.role in ('admin', 'superadmin')
  order by 5 desc nulls last;
end;
$$;

revoke all on function public.admin_staff_list() from public;
grant execute on function public.admin_staff_list() to authenticated;

-- ---------------------------------------------------------------------------
-- Analytics RPCs
-- ---------------------------------------------------------------------------

create or replace function public.admin_analytics_summary(range_days integer default 30)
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
  if not public.is_staff() then
    raise exception 'Admin access required';
  end if;

  select jsonb_build_object(
    'revenue',
      coalesce((select sum(amount) from purchases where created_at >= range_start), 0),
    'revenue_prev',
      coalesce((select sum(amount) from purchases
        where created_at >= prev_start and created_at < range_start), 0),
    'active_learners',
      (select count(distinct user_id) from activity_events where occurred_at >= range_start),
    'active_learners_prev',
      (select count(distinct user_id) from activity_events
        where occurred_at >= prev_start and occurred_at < range_start),
    'completions',
      (select count(*) from enrollments where completed_at >= range_start),
    'completions_prev',
      (select count(*) from enrollments
        where completed_at >= prev_start and completed_at < range_start),
    'avg_quiz_score',
      coalesce((select round(avg(score), 1) from quiz_attempts where created_at >= range_start), 0),
    'avg_quiz_score_prev',
      coalesce((select round(avg(score), 1) from quiz_attempts
        where created_at >= prev_start and created_at < range_start), 0),
    'revenue_by_kind',
      coalesce((
        select jsonb_object_agg(kind, total)
        from (
          select kind, sum(amount) as total
          from purchases
          where created_at >= range_start
          group by kind
        ) totals
      ), '{}'::jsonb)
  )
  into result;

  return result;
end;
$$;

revoke all on function public.admin_analytics_summary(integer) from public;
grant execute on function public.admin_analytics_summary(integer) to authenticated;

-- Distinct active users across four equal sub-windows of the range.
create or replace function public.admin_engagement_trend(range_days integer default 30)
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
  if not public.is_staff() then
    raise exception 'Admin access required';
  end if;

  return query
  select
    range_start + make_interval(secs => bucket_seconds * i),
    (
      select count(distinct a.user_id)::integer
      from activity_events a
      where a.occurred_at >= range_start + make_interval(secs => bucket_seconds * i)
        and a.occurred_at < range_start + make_interval(secs => bucket_seconds * (i + 1))
    )
  from generate_series(0, 3) as i;
end;
$$;

revoke all on function public.admin_engagement_trend(integer) from public;
grant execute on function public.admin_engagement_trend(integer) to authenticated;
