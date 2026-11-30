-- iProduce certificates: per-course certificate templates + issued records.
-- Run in the Supabase SQL Editor after 20260712120000_assets.sql.

-- ---------------------------------------------------------------------------
-- Certificate templates (one per course; the admin-designed certificate)
-- ---------------------------------------------------------------------------

create table if not exists public.certificate_templates (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null unique references public.courses (id) on delete cascade,
  title text not null,
  description text not null default '',
  signatory_name text not null default '',
  signatory_title text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.certificate_templates enable row level security;

-- Learners need template details to render their earned certificates.
drop policy if exists "Certificate templates are viewable" on public.certificate_templates;
create policy "Certificate templates are viewable"
  on public.certificate_templates
  for select
  to authenticated
  using (true);

drop policy if exists "Certificate templates are managed by staff" on public.certificate_templates;
create policy "Certificate templates are managed by staff"
  on public.certificate_templates
  for all
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

drop trigger if exists certificate_templates_set_updated_at on public.certificate_templates;
create trigger certificate_templates_set_updated_at
  before update on public.certificate_templates
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Issued certificates (written when a learner earns one)
-- ---------------------------------------------------------------------------

create table if not exists public.issued_certificates (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.certificate_templates (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  credential_code text not null unique
    default ('IP-' || to_char(now(), 'YYYY') || '-'
      || upper(substr(md5(gen_random_uuid()::text), 1, 8))),
  issued_at timestamptz not null default now(),
  unique (template_id, user_id)
);

create index if not exists issued_certificates_template_idx
  on public.issued_certificates (template_id);
create index if not exists issued_certificates_user_idx
  on public.issued_certificates (user_id);

alter table public.issued_certificates enable row level security;

drop policy if exists "Issued certificates are viewable by owner or staff" on public.issued_certificates;
create policy "Issued certificates are viewable by owner or staff"
  on public.issued_certificates
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_staff());

-- Learner-side issuance will go through a security definer function; for
-- now staff can issue and revoke manually.
drop policy if exists "Issued certificates are managed by staff" on public.issued_certificates;
create policy "Issued certificates are managed by staff"
  on public.issued_certificates
  for all
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- Admin RPC: templates with course info and issued counts in one call
-- ---------------------------------------------------------------------------

create or replace function public.admin_certificate_templates()
returns table (
  id uuid,
  course_id uuid,
  course_title text,
  course_status public.course_status,
  title text,
  description text,
  signatory_name text,
  signatory_title text,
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
    (select count(*)::integer from issued_certificates i where i.template_id = t.id),
    t.created_at
  from certificate_templates t
  join courses c on c.id = t.course_id
  order by t.created_at desc;
end;
$$;

revoke all on function public.admin_certificate_templates() from public;
grant execute on function public.admin_certificate_templates() to authenticated;
