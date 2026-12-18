-- Authoring access is limited to the instructor assigned to a course and platform admins.
create policy "Course instructors create assessments" on public.assessments
for insert to authenticated
with check (
  instructor_id = (select auth.uid())
  and exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = (select auth.uid()))
);

drop policy if exists "Course instructors update assessments" on public.assessments;
create policy "Course instructors update assessments" on public.assessments
for update to authenticated
using (
  instructor_id = (select auth.uid())
  or exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = (select auth.uid()))
  or public.has_platform_role('platform_admin'::public.platform_role)
)
with check (
  (
    instructor_id = (select auth.uid())
    or exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = (select auth.uid()))
    or public.has_platform_role('platform_admin'::public.platform_role)
  )
  and (
    status <> 'published'
    or (
      exists (select 1 from public.assessment_questions q where q.assessment_id = assessments.id)
      and not exists (
        select 1 from public.assessment_questions q
        where q.assessment_id = assessments.id
          and q.question_type in ('single_choice','multiple_choice','true_false')
          and not exists (select 1 from public.assessment_answer_keys k where k.question_id = q.id)
      )
    )
  )
);

create policy "Course instructors delete draft assessments" on public.assessments
for delete to authenticated
using (
  status = 'draft'
  and (
    instructor_id = (select auth.uid())
    or exists (select 1 from public.courses c where c.id = course_id and c.instructor_id = (select auth.uid()))
    or public.has_platform_role('platform_admin'::public.platform_role)
  )
);

create policy "Course instructors manage questions" on public.assessment_questions
for all to authenticated
using (
  exists (select 1 from public.assessments a where a.id = assessment_id and (a.instructor_id = (select auth.uid()) or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid())) or public.has_platform_role('platform_admin'::public.platform_role)))
)
with check (
  exists (select 1 from public.assessments a where a.id = assessment_id and a.status = 'draft' and (a.instructor_id = (select auth.uid()) or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid())) or public.has_platform_role('platform_admin'::public.platform_role)))
);

create policy "Course instructors manage answer keys" on public.assessment_answer_keys
for all to authenticated
using (
  exists (
    select 1 from public.assessment_questions q
    join public.assessments a on a.id = q.assessment_id
    where q.id = question_id
      and (a.instructor_id = (select auth.uid()) or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid())) or public.has_platform_role('platform_admin'::public.platform_role))
  )
)
with check (
  exists (
    select 1 from public.assessment_questions q
    join public.assessments a on a.id = q.assessment_id
    where q.id = question_id and a.status = 'draft'
      and (a.instructor_id = (select auth.uid()) or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid())) or public.has_platform_role('platform_admin'::public.platform_role))
  )
);
