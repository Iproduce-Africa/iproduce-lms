-- iProduce certificate branding: per-certificate institution name, logo,
-- and signature (fall back to iProduce branding when unset).
-- Run in the Supabase SQL Editor after 20260713100000_storage_usage.sql.

alter table public.certificate_templates
  add column if not exists institution_name text not null default '',
  add column if not exists logo_url text,
  add column if not exists signature_url text;

-- Return type changes, so the function must be dropped first.
drop function if exists public.admin_certificate_templates();

create function public.admin_certificate_templates()
returns table (
  id uuid,
  course_id uuid,
  course_title text,
  course_status public.course_status,
  title text,
  description text,
  signatory_name text,
  signatory_title text,
  design text,
  colors jsonb,
  institution_name text,
  logo_url text,
  signature_url text,
  issued_count integer,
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
    t.id,
    t.course_id,
    c.title,
    c.status,
    t.title,
    t.description,
    t.signatory_name,
    t.signatory_title,
    t.design,
    t.colors,
    t.institution_name,
    t.logo_url,
    t.signature_url,
    (select count(*)::integer from issued_certificates i where i.template_id = t.id),
    t.created_at
  from certificate_templates t
  join courses c on c.id = t.course_id
  order by t.created_at desc;
end;
$$;

revoke all on function public.admin_certificate_templates() from public;
grant execute on function public.admin_certificate_templates() to authenticated;
