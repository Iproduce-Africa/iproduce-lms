-- Include profile avatar URLs in admin roster RPCs.

drop function if exists public.admin_staff_list();

create function public.admin_staff_list()
returns table (
  id uuid,
  full_name text,
  email text,
  role public.user_role,
  last_active_at timestamptz,
  admin_permissions jsonb,
  suspended boolean,
  avatar_url text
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
    p.suspended,
    p.avatar_url
  from profiles p
  where p.role in ('admin', 'superadmin')
  order by 5 desc nulls last;
end;
$$;

revoke all on function public.admin_staff_list() from public;
grant execute on function public.admin_staff_list() to authenticated;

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
  suspended boolean,
  avatar_url text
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
    p.suspended,
    p.avatar_url
  from profiles p
  where p.role = 'learner'
  order by p.created_at desc;
end;
$$;

revoke all on function public.admin_managed_users() from public;
grant execute on function public.admin_managed_users() to authenticated;
