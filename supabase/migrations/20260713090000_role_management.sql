-- iProduce role management: controlled role changes from the admin UI.
-- Run in the Supabase SQL Editor after 20260712150000_profile_settings.sql.

-- The role-protection trigger normally blocks any client-initiated role
-- change. admin_set_user_role() sets a transaction-local flag that the
-- trigger honors, so role changes can ONLY flow through that function.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is not null
     and new.role is distinct from old.role
     and coalesce(current_setting('app.allow_role_change', true), 'false') <> 'true'
  then
    raise exception 'Role changes are not allowed from the client';
  end if;
  return new;
end;
$$;

create or replace function public.admin_set_user_role(
  target_id uuid,
  new_role public.user_role
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.current_user_role() is distinct from 'superadmin' then
    raise exception 'Only super admins can change roles';
  end if;

  if target_id = auth.uid() then
    raise exception 'You cannot change your own role';
  end if;

  perform set_config('app.allow_role_change', 'true', true);
  update public.profiles set role = new_role where id = target_id;
  perform set_config('app.allow_role_change', 'false', true);
end;
$$;

revoke all on function public.admin_set_user_role(uuid, public.user_role) from public;
grant execute on function public.admin_set_user_role(uuid, public.user_role) to authenticated;
