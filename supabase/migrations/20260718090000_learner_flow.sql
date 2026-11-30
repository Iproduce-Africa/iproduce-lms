-- iProduce learner flow: per-lesson progress, favorites, cart, preferences.
-- Run in the Supabase SQL Editor after 20260716150000_admin_list_avatars.sql.

-- ---------------------------------------------------------------------------
-- Profiles: learner preference store (settings → notifications/preferences)
-- ---------------------------------------------------------------------------

alter table public.profiles
  add column if not exists preferences jsonb not null default '{}'::jsonb;

-- ---------------------------------------------------------------------------
-- Lesson progress (drives enrollments.progress via trigger)
-- ---------------------------------------------------------------------------

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create index if not exists lesson_progress_user_course_idx
  on public.lesson_progress (user_id, course_id);

alter table public.lesson_progress enable row level security;

drop policy if exists "Lesson progress viewable by owner or staff" on public.lesson_progress;
create policy "Lesson progress viewable by owner or staff"
  on public.lesson_progress
  for select
  to authenticated
  using (auth.uid() = user_id or public.is_staff());

drop policy if exists "Users can record their own lesson progress" on public.lesson_progress;
create policy "Users can record their own lesson progress"
  on public.lesson_progress
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.enrollments e
      where e.user_id = auth.uid() and e.course_id = lesson_progress.course_id
    )
  );

drop policy if exists "Users can remove their own lesson progress" on public.lesson_progress;
create policy "Users can remove their own lesson progress"
  on public.lesson_progress
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- Recompute the aggregate enrollment progress whenever per-lesson
-- completion changes. Security definer: learners can update only the
-- derived columns through this path, not arbitrary enrollment rows.
create or replace function public.sync_enrollment_progress()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_user uuid := coalesce(new.user_id, old.user_id);
  target_course uuid := coalesce(new.course_id, old.course_id);
  total_lessons integer;
  completed_lessons integer;
  next_progress numeric(5, 2);
begin
  select count(*) into total_lessons
  from lessons l
  join modules m on m.id = l.module_id
  where m.course_id = target_course;

  select count(*) into completed_lessons
  from lesson_progress lp
  where lp.user_id = target_user and lp.course_id = target_course;

  next_progress := least(
    100,
    round(completed_lessons * 100.0 / greatest(total_lessons, 1), 2)
  );

  update enrollments e
  set
    progress = next_progress,
    completed_at = case
      when total_lessons > 0 and completed_lessons >= total_lessons
        then coalesce(e.completed_at, now())
      else null
    end
  where e.user_id = target_user and e.course_id = target_course;

  return coalesce(new, old);
end;
$$;

drop trigger if exists lesson_progress_sync_enrollment on public.lesson_progress;
create trigger lesson_progress_sync_enrollment
  after insert or delete on public.lesson_progress
  for each row
  execute function public.sync_enrollment_progress();

-- ---------------------------------------------------------------------------
-- Favorites (wishlist)
-- ---------------------------------------------------------------------------

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create index if not exists favorites_user_idx on public.favorites (user_id);

alter table public.favorites enable row level security;

drop policy if exists "Favorites are managed by owner" on public.favorites;
create policy "Favorites are managed by owner"
  on public.favorites
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Cart
-- ---------------------------------------------------------------------------

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create index if not exists cart_items_user_idx on public.cart_items (user_id);

alter table public.cart_items enable row level security;

drop policy if exists "Cart items are managed by owner" on public.cart_items;
create policy "Cart items are managed by owner"
  on public.cart_items
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
