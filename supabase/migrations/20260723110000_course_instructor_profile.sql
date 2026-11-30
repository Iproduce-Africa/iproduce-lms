-- Instructor / creator profile shown on the course page: profession line and
-- optional social profile links (facebook, x, linkedin, instagram, github,
-- youtube, website). instructor_name already exists on courses.

alter table public.courses
  add column if not exists instructor_profession text not null default '',
  add column if not exists instructor_socials jsonb not null default '{}'::jsonb;
