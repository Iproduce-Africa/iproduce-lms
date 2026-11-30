-- iProduce admin profile fields + platform settings store.
-- Run in the Supabase SQL Editor after 20260712140000_certificate_designs.sql.

-- ---------------------------------------------------------------------------
-- Profiles: extended profile fields (settings → profile tab)
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists job_title text not null default '',
  add column if not exists phone text not null default '',
  add column if not exists location text not null default '',
  add column if not exists bio text not null default '';

-- ---------------------------------------------------------------------------
-- App settings (key/value store for platform-wide preferences)
-- ---------------------------------------------------------------------------

create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.app_settings enable row level security;

drop policy if exists "App settings are managed by staff" on public.app_settings;
create policy "App settings are managed by staff"
  on public.app_settings
  for all
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

drop trigger if exists app_settings_set_updated_at on public.app_settings;
create trigger app_settings_set_updated_at
  before update on public.app_settings
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Admin profile overview RPC (aggregates for the profile page)
-- ---------------------------------------------------------------------------

create or replace function public.admin_profile_overview()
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
    'total_courses', (select count(*) from courses),
    'published_courses', (select count(*) from courses where status = 'published'),
    'active_students',
      (select count(distinct user_id) from activity_events
       where occurred_at >= now() - interval '30 days'),
    'certificates_issued', (select count(*) from issued_certificates),
    'completion_rate',
      coalesce((select round(avg(progress), 1) from enrollments), 0),
    'total_enrollments',
      coalesce((select sum(enrollment_count) from courses), 0),
    'departments', coalesce((
      select jsonb_agg(row_to_json(d))
      from (
        select
          cat.name,
          cat.slug,
          count(c.id)::integer as courses,
          count(distinct nullif(c.instructor_name, ''))::integer as instructors,
          coalesce(sum(c.enrollment_count), 0)::integer as enrollments,
          count(c.id) filter (where c.status = 'published')::integer as published_courses
        from categories cat
        left join courses c on c.category_id = cat.id
        group by cat.id, cat.name, cat.slug
        order by count(c.id) desc, cat.name
        limit 4
      ) d
    ), '[]'::jsonb)
  )
  into result;

  return result;
end;
$$;

revoke all on function public.admin_profile_overview() from public;
grant execute on function public.admin_profile_overview() to authenticated;
