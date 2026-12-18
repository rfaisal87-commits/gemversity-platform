-- Tighten assessment authoring: published questions and answer keys are immutable.
drop policy if exists "Course instructors manage questions" on public.assessment_questions;
drop policy if exists "Assessment questions for eligible learners" on public.assessment_questions;

create policy "Assessment questions read by learners and staff" on public.assessment_questions
for select to authenticated
using (
  exists (
    select 1 from public.assessments a
    where a.id = assessment_questions.assessment_id
      and (
        (a.status = 'published' and exists (
          select 1 from public.enrollments e
          where e.course_id = a.course_id and e.user_id = (select auth.uid())
        ))
        or a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
);

create policy "Instructors insert draft questions" on public.assessment_questions
for insert to authenticated
with check (
  exists (
    select 1 from public.assessments a
    where a.id = assessment_id and a.status = 'draft'
      and (
        a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
);

create policy "Instructors update draft questions" on public.assessment_questions
for update to authenticated
using (
  exists (
    select 1 from public.assessments a
    where a.id = assessment_id and a.status = 'draft'
      and (
        a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
)
with check (
  exists (
    select 1 from public.assessments a
    where a.id = assessment_id and a.status = 'draft'
      and (
        a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
);

create policy "Instructors delete draft questions" on public.assessment_questions
for delete to authenticated
using (
  exists (
    select 1 from public.assessments a
    where a.id = assessment_id and a.status = 'draft'
      and (
        a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
);

drop policy if exists "Course instructors manage answer keys" on public.assessment_answer_keys;
drop policy if exists "Assessment answer keys staff only" on public.assessment_answer_keys;

create policy "Assessment answer keys staff read" on public.assessment_answer_keys
for select to authenticated
using (
  exists (
    select 1 from public.assessment_questions q
    join public.assessments a on a.id = q.assessment_id
    where q.id = question_id
      and (
        a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
);

create policy "Instructors insert draft answer keys" on public.assessment_answer_keys
for insert to authenticated
with check (
  exists (
    select 1 from public.assessment_questions q
    join public.assessments a on a.id = q.assessment_id
    where q.id = question_id and a.status = 'draft'
      and (
        a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
);

create policy "Instructors update draft answer keys" on public.assessment_answer_keys
for update to authenticated
using (
  exists (
    select 1 from public.assessment_questions q
    join public.assessments a on a.id = q.assessment_id
    where q.id = question_id and a.status = 'draft'
      and (
        a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
)
with check (
  exists (
    select 1 from public.assessment_questions q
    join public.assessments a on a.id = q.assessment_id
    where q.id = question_id and a.status = 'draft'
      and (
        a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
);

create policy "Instructors delete draft answer keys" on public.assessment_answer_keys
for delete to authenticated
using (
  exists (
    select 1 from public.assessment_questions q
    join public.assessments a on a.id = q.assessment_id
    where q.id = question_id and a.status = 'draft'
      and (
        a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
);
