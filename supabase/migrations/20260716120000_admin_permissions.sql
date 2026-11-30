-- Per-admin capability grants (selected when inviting / editing staff).
-- Superadmins are treated as having every permission regardless of this column.

alter table public.profiles
  add column if not exists admin_permissions jsonb not null default '[]'::jsonb;

comment on column public.profiles.admin_permissions is
  'JSON array of admin permission ids granted to this staff user.';

-- Backfill existing staff with the full default grant set for their role.
update public.profiles
set admin_permissions = '["courses","certificates","learners","analytics","invite-learners","settings"]'::jsonb
where role = 'admin'
  and (admin_permissions is null or admin_permissions = '[]'::jsonb);

update public.profiles
set admin_permissions = '["courses","certificates","learners","analytics","invite-learners","settings","invite-admins","role-management"]'::jsonb
where role = 'superadmin'
  and (admin_permissions is null or admin_permissions = '[]'::jsonb);

-- Return type is changing (adds admin_permissions); CREATE OR REPLACE cannot alter OUT params.
drop function if exists public.admin_staff_list();

create function public.admin_staff_list()
returns table (
  id uuid,
  full_name text,
  email text,
  role public.user_role,
  last_active_at timestamptz,
  admin_permissions jsonb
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
    p.admin_permissions
  from profiles p
  where p.role in ('admin', 'superadmin')
  order by 5 desc nulls last;
end;
$$;

revoke all on function public.admin_staff_list() from public;
grant execute on function public.admin_staff_list() to authenticated;
