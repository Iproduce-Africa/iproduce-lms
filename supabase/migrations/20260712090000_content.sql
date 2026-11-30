-- iProduce content domain: categories, courses, enrollments, activity events.
-- Run in the Supabase SQL Editor after the profiles migrations.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

-- Staff check reused by RLS policies and admin RPCs.
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role from public.profiles where id = auth.uid())
      in ('admin', 'superadmin'),
    false
  )
$$;

revoke all on function public.is_staff() from public;
grant execute on function public.is_staff() to authenticated;

-- Generic updated_at maintenance.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Categories (reference data)
-- ---------------------------------------------------------------------------

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

drop policy if exists "Categories are viewable by authenticated" on public.categories;
create policy "Categories are viewable by authenticated"
  on public.categories
  for select
  to authenticated
  using (true);

drop policy if exists "Categories are managed by staff" on public.categories;
create policy "Categories are managed by staff"
  on public.categories
  for all
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

insert into public.categories (slug, name)
values
  ('agriculture', 'Agriculture'),
  ('business', 'Business'),
  ('technology', 'Technology'),
  ('management', 'Management'),
  ('sustainable-development', 'Sustainable Development')
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Courses
-- ---------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'course_status' and n.nspname = 'public'
  ) then
    create type public.course_status as enum ('draft', 'published');
  end if;
end $$;

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  instructor_name text not null default '',
  category_id uuid references public.categories (id) on delete set null,
  status public.course_status not null default 'draft',
  thumbnail_url text,
  -- Maintained by trigger on enrollments; denormalized for cheap list views.
  enrollment_count integer not null default 0,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists courses_status_idx on public.courses (status);
create index if not exists courses_category_idx on public.courses (category_id);
create index if not exists courses_created_at_idx on public.courses (created_at desc);

alter table public.courses enable row level security;

drop policy if exists "Published courses are viewable" on public.courses;
create policy "Published courses are viewable"
  on public.courses
  for select
  to authenticated
  using (status = 'published' or public.is_staff());

drop policy if exists "Courses are managed by staff" on public.courses;
create policy "Courses are managed by staff"
  on public.courses
  for all
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

drop trigger if exists courses_set_updated_at on public.courses;
create trigger courses_set_updated_at
  before update on public.courses
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Enrollments
-- ---------------------------------------------------------------------------

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  progress numeric(5, 2) not null default 0 check (progress >= 0 and progress <= 100),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create index if not exists enrollments_course_idx on public.enrollments (course_id);
create index if not exists enrollments_user_idx on public.enrollments (user_id);

alter table public.enrollments enable row level security;

drop policy if exists "Enrollments are viewable by owner or staff" on public.enrollments;
create policy "Enrollments are viewable by owner or staff"
  on public.enrollments
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_staff());

drop policy if exists "Users can enroll themselves" on public.enrollments;
create policy "Users can enroll themselves"
  on public.enrollments
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own enrollment" on public.enrollments;
create policy "Users can update their own enrollment"
  on public.enrollments
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove their own enrollment" on public.enrollments;
create policy "Users can remove their own enrollment"
  on public.enrollments
  for delete
  to authenticated
  using (auth.uid() = user_id);

drop trigger if exists enrollments_set_updated_at on public.enrollments;
create trigger enrollments_set_updated_at
  before update on public.enrollments
  for each row
  execute function public.set_updated_at();

-- Keep courses.enrollment_count in sync. Security definer so learners'
-- enrollment writes may update the counter despite staff-only course RLS.
create or replace function public.sync_course_enrollment_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.courses
    set enrollment_count = enrollment_count + 1
    where id = new.course_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.courses
    set enrollment_count = greatest(enrollment_count - 1, 0)
    where id = old.course_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists enrollments_sync_course_count on public.enrollments;
create trigger enrollments_sync_course_count
  after insert or delete on public.enrollments
  for each row
  execute function public.sync_course_enrollment_count();

-- ---------------------------------------------------------------------------
-- Activity events (engagement heatmap, active-learner stats)
-- ---------------------------------------------------------------------------

create table if not exists public.activity_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null default 'lesson_view',
  occurred_at timestamptz not null default now()
);

create index if not exists activity_events_occurred_idx
  on public.activity_events (occurred_at);
create index if not exists activity_events_user_occurred_idx
  on public.activity_events (user_id, occurred_at);

alter table public.activity_events enable row level security;

drop policy if exists "Activity is viewable by owner or staff" on public.activity_events;
create policy "Activity is viewable by owner or staff"
  on public.activity_events
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_staff());

drop policy if exists "Users can record their own activity" on public.activity_events;
create policy "Users can record their own activity"
  on public.activity_events
  for insert
  to authenticated
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Admin RPCs (staff-gated, single round-trip aggregates)
-- ---------------------------------------------------------------------------

create or replace function public.admin_dashboard_stats()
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
    'total_users',
      (select count(*) from profiles),
    'total_users_prev_week',
      (select count(*) from profiles
       where created_at <= now() - interval '7 days'),
    'active_learners',
      (select count(distinct user_id) from activity_events
       where occurred_at >= now() - interval '30 days'),
    'active_learners_prev',
      (select count(distinct user_id) from activity_events
       where occurred_at >= now() - interval '60 days'
         and occurred_at < now() - interval '30 days'),
    'completion_rate',
      coalesce((select round(avg(progress), 1) from enrollments), 0)
  )
  into result;

  return result;
end;
$$;

revoke all on function public.admin_dashboard_stats() from public;
grant execute on function public.admin_dashboard_stats() to authenticated;

-- Distinct active users per (ISO weekday, 2-hour bucket) over the last 28
-- days, normalized to 0–100 against the busiest bucket. Buckets are UTC.
create or replace function public.admin_engagement_heatmap()
returns table (day_index integer, hour_index integer, value integer)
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
  with buckets as (
    select
      (extract(isodow from occurred_at))::integer - 1 as d,
      floor(extract(hour from occurred_at) / 2)::integer as h,
      count(distinct user_id) as cnt
    from activity_events
    where occurred_at >= now() - interval '28 days'
    group by 1, 2
  )
  select
    d,
    h,
    round(cnt * 100.0 / greatest(max(cnt) over (), 1))::integer
  from buckets;
end;
$$;

revoke all on function public.admin_engagement_heatmap() from public;
grant execute on function public.admin_engagement_heatmap() to authenticated;
