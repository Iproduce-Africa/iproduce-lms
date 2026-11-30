-- Add image lesson type + per-lesson duration (MM:SS) for curriculum totals.

do $$
begin
  if not exists (
    select 1
    from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    join pg_namespace n on n.oid = t.typnamespace
    where n.nspname = 'public'
      and t.typname = 'lesson_type'
      and e.enumlabel = 'image'
  ) then
    alter type public.lesson_type add value 'image';
  end if;
end $$;

alter table public.lessons
  add column if not exists duration text not null default '0:00';

comment on column public.lessons.duration is
  'Estimated lesson length as MM:SS (or M:SS). Used for curriculum total duration.';

-- Backfill video lessons that previously stored duration in meta.
update public.lessons
set duration = meta
where type = 'video'
  and meta ~ '^[0-9]+:[0-9]{1,2}$'
  and (duration is null or duration = '' or duration = '0:00');
