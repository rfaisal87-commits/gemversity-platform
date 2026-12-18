drop policy if exists "Instructors read course assessment responses" on public.assessment_responses;
create policy "Instructors read course assessment responses" on public.assessment_responses
for select to authenticated
using (
  exists (
    select 1
    from public.assessment_attempts at
    join public.assessments a on a.id = at.assessment_id
    where at.id = attempt_id
      and (
        a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
);
