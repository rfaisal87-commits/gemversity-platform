drop policy if exists "Visible lessons read" on public.lessons;
create policy "Preview or enrolled lessons read"
on public.lessons for select to anon, authenticated
using (
  is_preview
  or exists (
    select 1 from public.course_modules m
    join public.courses c on c.id = m.course_id
    where m.id = lessons.module_id
      and (
        c.instructor_id = (select auth.uid())
        or public.has_platform_role('platform_admin'::public.platform_role)
        or exists (
          select 1 from public.enrollments e
          where e.course_id = c.id and e.user_id = (select auth.uid())
        )
      )
  )
);

drop policy if exists "Own progress insert" on public.lesson_progress;
create policy "Enrolled learner progress insert"
on public.lesson_progress for insert to authenticated
with check (
  user_id = (select auth.uid())
  and progress_percent between 0 and 100
  and last_position_seconds >= 0
  and exists (
    select 1 from public.lessons l
    join public.course_modules m on m.id = l.module_id
    join public.enrollments e on e.course_id = m.course_id
    where l.id = lesson_progress.lesson_id and e.user_id = (select auth.uid())
  )
);

drop policy if exists "Own progress update" on public.lesson_progress;
create policy "Enrolled learner progress update"
on public.lesson_progress for update to authenticated
using (user_id = (select auth.uid()))
with check (
  user_id = (select auth.uid())
  and progress_percent between 0 and 100
  and last_position_seconds >= 0
  and exists (
    select 1 from public.lessons l
    join public.course_modules m on m.id = l.module_id
    join public.enrollments e on e.course_id = m.course_id
    where l.id = lesson_progress.lesson_id and e.user_id = (select auth.uid())
  )
);
