-- Account actions: suspend flag + staff list / learner status updates.

alter table public.profiles
  add column if not exists suspended boolean not null default false;

comment on column public.profiles.suspended is
  'When true, the account is suspended and should be blocked from app access.';

create index if not exists profiles_suspended_idx
  on public.profiles (suspended)
  where suspended;

-- ---------------------------------------------------------------------------
-- admin_staff_list: include suspended
-- ---------------------------------------------------------------------------
drop function if exists public.admin_staff_list();

create function public.admin_staff_list()
returns table (
  id uuid,
  full_name text,
  email text,
  role public.user_role,
  last_active_at timestamptz,
  admin_permissions jsonb,
  suspended boolean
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
    (select max(a.occurred_at) from activity_events a where a.user_id = p.id),
    p.admin_permissions,
    p.suspended
  from profiles p
  where p.role in ('admin', 'superadmin')
  order by 5 desc nulls last;
end;
$$;

revoke all on function public.admin_staff_list() from public;
grant execute on function public.admin_staff_list() to authenticated;

-- ---------------------------------------------------------------------------
-- admin_managed_users: suspended takes priority in status
-- ---------------------------------------------------------------------------
drop function if exists public.admin_managed_users();

create function public.admin_managed_users()
returns table (
  id uuid,
  full_name text,
  email text,
  department text,
  role text,
  course_count integer,
  avg_progress integer,
  status text,
  created_at timestamptz,
  flagged boolean,
  suspended boolean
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
      when p.suspended then 'suspended'
      when p.flagged then 'flagged'
      when exists (
        select 1 from activity_events a
        where a.user_id = p.id
          and a.occurred_at >= now() - interval '30 days'
      ) then 'active'
      else 'inactive'
    end,
    p.created_at,
    p.flagged,
    p.suspended
  from profiles p
  where p.role = 'learner'
  order by p.created_at desc;
end;
$$;

revoke all on function public.admin_managed_users() from public;
grant execute on function public.admin_managed_users() to authenticated;

-- ---------------------------------------------------------------------------
-- Update permissions for an existing staff member (superadmin only)
-- ---------------------------------------------------------------------------
create or replace function public.admin_set_user_permissions(
  target_id uuid,
  new_permissions jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_role public.user_role;
  target_role public.user_role;
begin
  caller_role := public.current_user_role();
  if caller_role is distinct from 'superadmin' then
    raise exception 'Only super admins can edit permissions';
  end if;

  if target_id = auth.uid() then
    raise exception 'You cannot edit your own permissions here';
  end if;

  select role into target_role from public.profiles where id = target_id;
  if target_role is null then
    raise exception 'User not found';
  end if;

  if target_role not in ('admin', 'superadmin') then
    raise exception 'Permissions can only be set for administrators';
  end if;

  if jsonb_typeof(new_permissions) is distinct from 'array' then
    raise exception 'Permissions must be a JSON array';
  end if;

  update public.profiles
  set admin_permissions = new_permissions,
      updated_at = now()
  where id = target_id;
end;
$$;

revoke all on function public.admin_set_user_permissions(uuid, jsonb) from public;
grant execute on function public.admin_set_user_permissions(uuid, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Flag / unflag a learner (staff)
-- ---------------------------------------------------------------------------
create or replace function public.admin_set_user_flagged(
  target_id uuid,
  is_flagged boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  target_role public.user_role;
begin
  if not public.is_staff() then
    raise exception 'Admin access required';
  end if;

  if target_id = auth.uid() then
    raise exception 'You cannot flag your own account';
  end if;

  select role into target_role from public.profiles where id = target_id;
  if target_role is null then
    raise exception 'User not found';
  end if;

  if target_role is distinct from 'learner' then
    raise exception 'Only learners can be flagged';
  end if;

  update public.profiles
  set flagged = is_flagged,
      updated_at = now()
  where id = target_id;
end;
$$;

revoke all on function public.admin_set_user_flagged(uuid, boolean) from public;
grant execute on function public.admin_set_user_flagged(uuid, boolean) to authenticated;

-- ---------------------------------------------------------------------------
-- Suspend / unsuspend (profile flag). Auth ban is applied by the API route.
-- ---------------------------------------------------------------------------
create or replace function public.admin_set_user_suspended(
  target_id uuid,
  is_suspended boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_role public.user_role;
  target_role public.user_role;
  remaining_superadmins integer;
begin
  if not public.is_staff() then
    raise exception 'Admin access required';
  end if;

  if target_id = auth.uid() then
    raise exception 'You cannot suspend your own account';
  end if;

  select role into target_role from public.profiles where id = target_id;
  if target_role is null then
    raise exception 'User not found';
  end if;

  caller_role := public.current_user_role();

  if target_role in ('admin', 'superadmin') and caller_role is distinct from 'superadmin' then
    raise exception 'Only super admins can suspend administrators';
  end if;

  if target_role = 'superadmin' and is_suspended then
    select count(*)::integer into remaining_superadmins
    from public.profiles
    where role = 'superadmin'
      and id <> target_id
      and not suspended;

    if remaining_superadmins < 1 then
      raise exception 'Cannot suspend the last active super admin';
    end if;
  end if;

  update public.profiles
  set suspended = is_suspended,
      updated_at = now()
  where id = target_id;
end;
$$;

revoke all on function public.admin_set_user_suspended(uuid, boolean) from public;
grant execute on function public.admin_set_user_suspended(uuid, boolean) to authenticated;
