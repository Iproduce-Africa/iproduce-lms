-- Allow anonymous visitors to browse the public course catalog.
-- Published + public_listing courses (and their category / module / lesson
-- metadata used by the catalog query) become readable to `anon`.
-- Authenticated learner/staff policies are unchanged.

-- ---------------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------------

drop policy if exists "Categories are publicly viewable" on public.categories;
create policy "Categories are publicly viewable"
  on public.categories
  for select
  to anon
  using (true);

-- ---------------------------------------------------------------------------
-- Courses
-- ---------------------------------------------------------------------------

drop policy if exists "Published public courses are publicly viewable" on public.courses;
create policy "Published public courses are publicly viewable"
  on public.courses
  for select
  to anon
  using (status = 'published' and public_listing = true);

-- ---------------------------------------------------------------------------
-- Modules / lessons (needed for catalog duration joins)
-- ---------------------------------------------------------------------------

drop policy if exists "Modules of public courses are publicly viewable" on public.modules;
create policy "Modules of public courses are publicly viewable"
  on public.modules
  for select
  to anon
  using (
    exists (
      select 1
      from public.courses c
      where c.id = course_id
        and c.status = 'published'
        and c.public_listing = true
    )
  );

drop policy if exists "Lessons of public courses are publicly viewable" on public.lessons;
create policy "Lessons of public courses are publicly viewable"
  on public.lessons
  for select
  to anon
  using (
    exists (
      select 1
      from public.modules m
      join public.courses c on c.id = m.course_id
      where m.id = module_id
        and c.status = 'published'
        and c.public_listing = true
    )
  );
