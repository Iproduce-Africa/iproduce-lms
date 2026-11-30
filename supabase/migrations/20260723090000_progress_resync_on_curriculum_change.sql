-- Keep enrollments.progress accurate when staff edit a course's curriculum.
--
-- The existing lesson_progress trigger only recomputes a learner's progress
-- when *they* complete or un-complete a lesson. When staff add or remove
-- lessons, every enrolled learner's percentage silently goes stale (e.g. a
-- learner stays at 100% after a new module is added). These triggers resync
-- all enrollments for the affected course whenever its lessons change.

-- Recomputes progress + completed_at for every enrollment in one course.
create or replace function public.recompute_course_progress(target_course uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  total_lessons integer;
begin
  if target_course is null then
    return;
  end if;

  select count(*) into total_lessons
  from lessons l
  join modules m on m.id = l.module_id
  where m.course_id = target_course;

  update enrollments e
  set
    progress = least(
      100,
      round(c.completed * 100.0 / greatest(total_lessons, 1), 2)
    ),
    completed_at = case
      when total_lessons > 0 and c.completed >= total_lessons
        then coalesce(e.completed_at, now())
      else null
    end
  from (
    select e2.id, count(lp.lesson_id) as completed
    from enrollments e2
    left join lesson_progress lp
      on lp.user_id = e2.user_id and lp.course_id = e2.course_id
    where e2.course_id = target_course
    group by e2.id
  ) c
  where c.id = e.id;
end;
$$;

-- Lessons added or removed directly: resolve the course via the module.
-- (For lessons cascade-deleted with their module, the module row is already
-- gone — the modules trigger below covers that case.)
create or replace function public.resync_progress_on_lesson_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_course uuid;
begin
  select m.course_id into target_course
  from modules m
  where m.id = coalesce(new.module_id, old.module_id);

  perform public.recompute_course_progress(target_course);
  return coalesce(new, old);
end;
$$;

drop trigger if exists lessons_resync_enrollment_progress on public.lessons;
create trigger lessons_resync_enrollment_progress
  after insert or delete on public.lessons
  for each row
  execute function public.resync_progress_on_lesson_change();

-- Module deletions (their lessons cascade away in the same statement).
create or replace function public.resync_progress_on_module_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.recompute_course_progress(old.course_id);
  return old;
end;
$$;

drop trigger if exists modules_resync_enrollment_progress on public.modules;
create trigger modules_resync_enrollment_progress
  after delete on public.modules
  for each row
  execute function public.resync_progress_on_module_delete();
