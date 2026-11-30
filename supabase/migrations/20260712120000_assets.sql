-- iProduce document assets bucket (lesson PDFs and other course files).
-- Images are uploaded to Cloudinary, not Supabase Storage.
-- Run in the Supabase SQL Editor after 20260712110000_curriculum_management.sql.

insert into storage.buckets (id, name, public)
values ('course-assets', 'course-assets', true)
on conflict (id) do nothing;

drop policy if exists "Course assets are publicly readable" on storage.objects;
create policy "Course assets are publicly readable"
  on storage.objects
  for select
  using (bucket_id = 'course-assets');

drop policy if exists "Staff can upload course assets" on storage.objects;
create policy "Staff can upload course assets"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'course-assets' and public.is_staff());

drop policy if exists "Staff can update course assets" on storage.objects;
create policy "Staff can update course assets"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'course-assets' and public.is_staff());

drop policy if exists "Staff can delete course assets" on storage.objects;
create policy "Staff can delete course assets"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'course-assets' and public.is_staff());
