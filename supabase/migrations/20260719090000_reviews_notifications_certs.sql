-- iProduce learner domain completion: reviews, notifications, and
-- automatic certificate issuance on course completion.
-- Run in the Supabase SQL Editor after 20260718090000_learner_flow.sql.

-- ---------------------------------------------------------------------------
-- Reviews (course ratings)
-- ---------------------------------------------------------------------------

alter table public.courses
  add column if not exists rating_avg numeric(3, 2) not null default 0,
  add column if not exists rating_count integer not null default 0;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create index if not exists reviews_course_idx on public.reviews (course_id);

alter table public.reviews enable row level security;

drop policy if exists "Reviews are viewable by authenticated" on public.reviews;
create policy "Reviews are viewable by authenticated"
  on public.reviews
  for select
  to authenticated
  using (true);

-- Only enrolled learners may review, and only their own review.
drop policy if exists "Enrolled learners can write their own review" on public.reviews;
create policy "Enrolled learners can write their own review"
  on public.reviews
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.enrollments e
      where e.user_id = auth.uid() and e.course_id = reviews.course_id
    )
  );

drop policy if exists "Users can update their own review" on public.reviews;
create policy "Users can update their own review"
  on public.reviews
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own review" on public.reviews;
create policy "Users can delete their own review"
  on public.reviews
  for delete
  to authenticated
  using (auth.uid() = user_id);

drop trigger if exists reviews_set_updated_at on public.reviews;
create trigger reviews_set_updated_at
  before update on public.reviews
  for each row
  execute function public.set_updated_at();

-- Keep the denormalized course rating in sync. Security definer so
-- learner review writes can update staff-managed course rows.
create or replace function public.sync_course_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target uuid := coalesce(new.course_id, old.course_id);
begin
  update courses c
  set
    rating_avg = coalesce(
      (select round(avg(r.rating)::numeric, 2) from reviews r where r.course_id = target),
      0
    ),
    rating_count =
      (select count(*) from reviews r where r.course_id = target)
  where c.id = target;

  return coalesce(new, old);
end;
$$;

drop trigger if exists reviews_sync_course_rating on public.reviews;
create trigger reviews_sync_course_rating
  after insert or update or delete on public.reviews
  for each row
  execute function public.sync_course_rating();

-- ---------------------------------------------------------------------------
-- Notifications
-- ---------------------------------------------------------------------------

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null default 'general',
  title text not null,
  message text not null default '',
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_created_idx
  on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "Notifications are viewable by owner" on public.notifications;
create policy "Notifications are viewable by owner"
  on public.notifications
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Mark-as-read only; rows are created by security-definer triggers.
drop policy if exists "Users can update their own notifications" on public.notifications;
create policy "Users can update their own notifications"
  on public.notifications
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Welcome-to-the-course notification on enrollment.
create or replace function public.notify_on_enrollment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  course_title text;
begin
  select title into course_title from courses where id = new.course_id;

  insert into notifications (user_id, kind, title, message, href)
  values (
    new.user_id,
    'enrollment',
    'Enrolled successfully',
    'You''re enrolled in "' || coalesce(course_title, 'your new course')
      || '". Jump in whenever you''re ready.',
    '/learner/courses/' || new.course_id || '/learn'
  );

  return new;
end;
$$;

drop trigger if exists enrollments_notify on public.enrollments;
create trigger enrollments_notify
  after insert on public.enrollments
  for each row
  execute function public.notify_on_enrollment();

-- ---------------------------------------------------------------------------
-- Automatic certificate issuance on course completion
-- ---------------------------------------------------------------------------

-- One certificate per learner per template.
create unique index if not exists issued_certificates_unique_user_template
  on public.issued_certificates (template_id, user_id);

create or replace function public.issue_certificate_on_completion()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  template record;
  course_title text;
begin
  -- Only when the course transitions to completed.
  if new.completed_at is null or old.completed_at is not null then
    return new;
  end if;

  select ct.id, ct.title
  into template
  from certificate_templates ct
  join courses c on c.id = ct.course_id
  where ct.course_id = new.course_id
    and c.issue_certificate
  limit 1;

  if not found then
    return new;
  end if;

  insert into issued_certificates (template_id, user_id)
  values (template.id, new.user_id)
  on conflict (template_id, user_id) do nothing;

  -- Notify only on first issuance.
  if found then
    select title into course_title from courses where id = new.course_id;
    insert into notifications (user_id, kind, title, message, href)
    values (
      new.user_id,
      'certificate',
      'Certificate earned!',
      'Congratulations — you completed "' || coalesce(course_title, 'your course')
        || '" and earned the "' || template.title || '" certificate.',
      '/learner/certificates'
    );
  end if;

  return new;
end;
$$;

drop trigger if exists enrollments_issue_certificate on public.enrollments;
create trigger enrollments_issue_certificate
  after update on public.enrollments
  for each row
  execute function public.issue_certificate_on_completion();
