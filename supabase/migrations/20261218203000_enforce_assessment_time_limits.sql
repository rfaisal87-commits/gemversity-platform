drop policy if exists "Learners save own in progress responses" on public.assessment_responses;
create policy "Learners save own in progress responses"
on public.assessment_responses
for insert to authenticated
with check (
  exists (
    select 1
    from public.assessment_attempts a
    join public.assessment_questions q on q.assessment_id = a.assessment_id
    join public.assessments x on x.id = a.assessment_id
    where a.id = attempt_id
      and q.id = question_id
      and a.user_id = (select auth.uid())
      and a.status = 'in_progress'
      and x.status = 'published'
      and (x.time_limit_minutes is null or a.started_at + pg_catalog.make_interval(mins => x.time_limit_minutes) > pg_catalog.now())
  )
);

drop policy if exists "Learners update own in progress responses" on public.assessment_responses;
create policy "Learners update own in progress responses"
on public.assessment_responses
for update to authenticated
using (
  exists (
    select 1
    from public.assessment_attempts a
    join public.assessments x on x.id = a.assessment_id
    where a.id = attempt_id
      and a.user_id = (select auth.uid())
      and a.status = 'in_progress'
      and (x.time_limit_minutes is null or a.started_at + pg_catalog.make_interval(mins => x.time_limit_minutes) > pg_catalog.now())
  )
)
with check (
  exists (
    select 1
    from public.assessment_attempts a
    join public.assessment_questions q on q.assessment_id = a.assessment_id
    join public.assessments x on x.id = a.assessment_id
    where a.id = attempt_id
      and q.id = question_id
      and a.user_id = (select auth.uid())
      and a.status = 'in_progress'
      and (x.time_limit_minutes is null or a.started_at + pg_catalog.make_interval(mins => x.time_limit_minutes) > pg_catalog.now())
  )
);
