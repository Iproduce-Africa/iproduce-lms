-- Add superadmin role above admin.
-- Run in Supabase SQL Editor after the profiles migration.

alter type public.user_role add value if not exists 'superadmin';

-- Admins and superadmins can view all profiles.
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles
  for select
  to authenticated
  using (public.current_user_role() in ('admin', 'superadmin'));
