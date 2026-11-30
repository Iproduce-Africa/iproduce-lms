-- iProduce storage usage: real bytes stored across the app's buckets.
-- Run in the Supabase SQL Editor after 20260713090000_role_management.sql.

create or replace function public.admin_storage_usage()
returns bigint
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  total bigint;
begin
  if not public.is_staff() then
    raise exception 'Admin access required';
  end if;

  select coalesce(sum((s.metadata ->> 'size')::bigint), 0)
  into total
  from storage.objects s
  where s.bucket_id in ('course-assets', 'course-thumbnails');

  return total;
end;
$$;

revoke all on function public.admin_storage_usage() from public;
grant execute on function public.admin_storage_usage() to authenticated;
