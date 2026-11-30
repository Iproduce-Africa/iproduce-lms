-- Sequential progression: course authors choose whether learners must
-- complete lessons in order (locked until the previous one is done) or can
-- take them in any order. Default false = open/random order, matching the
-- behavior of all existing courses.

alter table public.courses
  add column if not exists sequential_progression boolean not null default false;
