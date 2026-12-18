drop policy if exists "Learners read own attempts" on public.assessment_attempts;
drop policy if exists "Instructors read course assessment attempts" on public.assessment_attempts;
create policy "Learners and instructors read assessment attempts" on public.assessment_attempts
for select to authenticated
using (
  user_id = (select auth.uid())
  or exists (
    select 1 from public.assessments a
    where a.id = assessment_id
      and (
        a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
);

drop policy if exists "Learners read own responses" on public.assessment_responses;
drop policy if exists "Instructors read course assessment responses" on public.assessment_responses;
create policy "Learners and instructors read assessment responses" on public.assessment_responses
for select to authenticated
using (
  exists (
    select 1 from public.assessment_attempts at
    where at.id = attempt_id
      and (
        at.user_id = (select auth.uid())
        or exists (
          select 1 from public.assessments a
          where a.id = at.assessment_id
            and (
              a.instructor_id = (select auth.uid())
              or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
              or public.has_platform_role('platform_admin'::public.platform_role)
            )
        )
      )
  )
);
