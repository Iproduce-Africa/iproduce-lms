-- Optional Cloudinary-hosted supporting document for creator verification.
-- Accepted by the app as JPG, PNG, WEBP, or PDF.

alter table public.creator_verification_requests
  add column if not exists document_url text;

drop function if exists public.creator_submit_verification(
  text, text, text, uuid, text, text, text
);

create function public.creator_submit_verification(
  organization_name text,
  address text,
  phone text,
  category_id uuid,
  website_url text default null,
  linkedin_url text default null,
  facebook_url text default null,
  document_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  clean_organization text := btrim(coalesce(organization_name, ''));
  clean_address text := btrim(coalesce(address, ''));
  clean_phone text := btrim(coalesce(phone, ''));
  clean_website text := nullif(btrim(coalesce(website_url, '')), '');
  clean_linkedin text := nullif(btrim(coalesce(linkedin_url, '')), '');
  clean_facebook text := nullif(btrim(coalesce(facebook_url, '')), '');
  clean_document text := nullif(btrim(coalesce(document_url, '')), '');
  current_status public.creator_verification_status;
  new_request_id uuid;
begin
  if auth.uid() is null or not public.is_creator() then
    raise exception 'Creator access required';
  end if;

  select creator_verification_status into current_status
  from public.profiles
  where id = auth.uid()
  for update;

  if current_status = 'pending' then
    raise exception 'A verification request is already pending';
  elsif current_status = 'approved' then
    raise exception 'This creator is already verified';
  end if;

  if length(clean_organization) < 2 or length(clean_organization) > 160 then
    raise exception 'Enter a valid organization name';
  end if;
  if length(clean_address) < 5 or length(clean_address) > 300 then
    raise exception 'Enter a valid address';
  end if;
  if length(clean_phone) < 7 or length(clean_phone) > 30 then
    raise exception 'Enter a valid phone number';
  end if;
  if not exists (select 1 from public.categories c where c.id = $4) then
    raise exception 'Select a valid category';
  end if;
  if clean_website is not null and clean_website !~* '^https?://' then
    raise exception 'Website URL must start with http:// or https://';
  end if;
  if clean_linkedin is not null and clean_linkedin !~* '^https?://' then
    raise exception 'LinkedIn URL must start with http:// or https://';
  end if;
  if clean_facebook is not null and clean_facebook !~* '^https?://' then
    raise exception 'Facebook URL must start with http:// or https://';
  end if;
  if clean_document is not null
    and clean_document !~* '^https://res\.cloudinary\.com/' then
    raise exception 'Supporting document must be uploaded through Cloudinary';
  end if;

  insert into public.creator_verification_requests (
    user_id,
    organization_name,
    address,
    phone,
    category_id,
    website_url,
    linkedin_url,
    facebook_url,
    document_url
  )
  values (
    auth.uid(),
    clean_organization,
    clean_address,
    clean_phone,
    $4,
    clean_website,
    clean_linkedin,
    clean_facebook,
    clean_document
  )
  returning id into new_request_id;

  perform set_config('app.allow_creator_verification_change', 'true', true);
  update public.profiles
  set
    creator_verification_status = 'pending',
    creator_verification_rejection_reason = '',
    creator_verified_at = null
  where id = auth.uid();
  perform set_config('app.allow_creator_verification_change', 'false', true);

  insert into public.notifications (user_id, kind, title, message, href)
  select
    p.id,
    'creator_verification_pending',
    'Creator verification submitted',
    coalesce(nullif(requester.full_name, ''), requester.email)
      || ' submitted a creator verification request.',
    '/admin/creators'
  from public.profiles p
  cross join public.profiles requester
  where requester.id = auth.uid()
    and (
      p.role = 'superadmin'
      or (
        p.role = 'admin'
        and coalesce(p.admin_permissions, '[]'::jsonb) ? 'creators'
      )
    )
    and not p.suspended;

  return new_request_id;
end;
$$;

revoke all on function public.creator_submit_verification(
  text, text, text, uuid, text, text, text, text
) from public;
grant execute on function public.creator_submit_verification(
  text, text, text, uuid, text, text, text, text
) to authenticated;

-- The roster return type changes, so PostgreSQL requires a drop first.
drop function if exists public.admin_creators_list();

create function public.admin_creators_list()
returns table (
  id uuid,
  full_name text,
  email text,
  avatar_url text,
  suspended boolean,
  created_at timestamptz,
  course_count integer,
  published_count integer,
  last_active_at timestamptz,
  verification_status public.creator_verification_status,
  verified_at timestamptz,
  rejection_reason text,
  verification_request_id uuid,
  organization_name text,
  address text,
  phone text,
  category_name text,
  website_url text,
  linkedin_url text,
  facebook_url text,
  document_url text,
  verification_submitted_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.has_admin_permission('creators') then
    raise exception 'Creator management access required';
  end if;

  return query
  select
    p.id,
    p.full_name,
    p.email,
    p.avatar_url,
    p.suspended,
    p.created_at,
    (select count(*)::integer from courses c where c.created_by = p.id),
    (
      select count(*)::integer from courses c
      where c.created_by = p.id
        and c.status = 'published'
        and not c.admin_disabled
    ),
    (select max(ae.occurred_at) from activity_events ae where ae.user_id = p.id),
    p.creator_verification_status,
    p.creator_verified_at,
    p.creator_verification_rejection_reason,
    latest.id,
    latest.organization_name,
    latest.address,
    latest.phone,
    cat.name,
    latest.website_url,
    latest.linkedin_url,
    latest.facebook_url,
    latest.document_url,
    latest.submitted_at
  from profiles p
  left join lateral (
    select r.*
    from creator_verification_requests r
    where r.user_id = p.id
    order by r.submitted_at desc
    limit 1
  ) latest on true
  left join categories cat on cat.id = latest.category_id
  where p.role = 'creator'
  order by
    case when p.creator_verification_status = 'pending' then 0 else 1 end,
    coalesce(latest.submitted_at, p.created_at) desc;
end;
$$;

revoke all on function public.admin_creators_list() from public;
grant execute on function public.admin_creators_list() to authenticated;
