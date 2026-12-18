alter table public.assessment_attempts
  add column if not exists requires_manual_review boolean not null default false;

drop policy if exists "Enrolled learners start attempts" on public.assessment_attempts;

drop policy if exists "Learners save own in progress responses" on public.assessment_responses;
create policy "Learners save own in progress responses" on public.assessment_responses
for insert to authenticated
with check (
  exists (
    select 1 from public.assessment_attempts a
    join public.assessment_questions q on q.assessment_id = a.assessment_id
    join public.assessments x on x.id = a.assessment_id
    where a.id = assessment_responses.attempt_id
      and q.id = assessment_responses.question_id
      and a.user_id = (select auth.uid())
      and a.status = 'in_progress'
      and x.status = 'published'
  )
);

drop policy if exists "Learners update own in progress responses" on public.assessment_responses;
create policy "Learners update own in progress responses" on public.assessment_responses
for update to authenticated
using (
  exists (select 1 from public.assessment_attempts a where a.id = assessment_responses.attempt_id and a.user_id = (select auth.uid()) and a.status = 'in_progress')
)
with check (
  exists (
    select 1 from public.assessment_attempts a
    join public.assessment_questions q on q.assessment_id = a.assessment_id
    where a.id = assessment_responses.attempt_id
      and q.id = assessment_responses.question_id
      and a.user_id = (select auth.uid())
      and a.status = 'in_progress'
  )
);

create or replace function public.start_assessment_attempt(p_assessment_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $fn$
declare
  v_assessment public.assessments%rowtype;
  v_attempt_count integer;
  v_attempt_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  perform pg_advisory_xact_lock(hashtext(auth.uid()::text), hashtext(p_assessment_id::text));

  select * into v_assessment
  from public.assessments
  where id = p_assessment_id and status = 'published'
  for update;

  if not found then raise exception 'Assessment unavailable'; end if;

  if not exists (
    select 1 from public.enrollments
    where course_id = v_assessment.course_id and user_id = auth.uid()
  ) then
    raise exception 'Course enrolment required';
  end if;

  select count(*) into v_attempt_count
  from public.assessment_attempts
  where assessment_id = p_assessment_id and user_id = auth.uid();

  if v_assessment.max_attempts is not null and v_attempt_count >= v_assessment.max_attempts then
    raise exception 'Maximum attempts reached';
  end if;

  insert into public.assessment_attempts(assessment_id,user_id,attempt_number)
  values (p_assessment_id,auth.uid(),v_attempt_count + 1)
  returning id into v_attempt_id;

  return v_attempt_id;
end;
$fn$;

create or replace function public.submit_assessment_attempt(p_attempt_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $fn$
declare
  v_attempt public.assessment_attempts%rowtype;
  v_pass_mark integer;
  v_total numeric(9,2);
  v_score numeric(9,2);
  v_manual boolean;
  v_percentage numeric(5,2);
  v_passed boolean;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;

  select * into v_attempt
  from public.assessment_attempts
  where id = p_attempt_id and user_id = auth.uid()
  for update;

  if not found then raise exception 'Attempt not found'; end if;
  if v_attempt.status <> 'in_progress' then raise exception 'Attempt already submitted'; end if;

  select a.pass_percentage into v_pass_mark
  from public.assessments a where a.id = v_attempt.assessment_id;

  select coalesce(sum(q.points),0),
         coalesce(sum(case
           when q.question_type in ('single_choice','multiple_choice','true_false')
             and r.answer = k.correct_answer then q.points
           else 0 end),0),
         coalesce(bool_or(q.question_type = 'short_answer'),false)
    into v_total,v_score,v_manual
  from public.assessment_questions q
  left join public.assessment_answer_keys k on k.question_id = q.id
  left join public.assessment_responses r on r.question_id = q.id and r.attempt_id = p_attempt_id
  where q.assessment_id = v_attempt.assessment_id;

  if v_total = 0 then raise exception 'Assessment has no questions'; end if;

  if not v_manual then
    v_percentage := round((v_score / v_total) * 100, 2);
    v_passed := v_percentage >= v_pass_mark;
  end if;

  update public.assessment_attempts
  set status = 'submitted',
      submitted_at = now(),
      graded_at = case when v_manual then null else now() end,
      score = v_score,
      max_score = v_total,
      percentage = v_percentage,
      passed = v_passed,
      requires_manual_review = v_manual
  where id = p_attempt_id;

  return jsonb_build_object(
    'status','submitted',
    'score',v_score,
    'max_score',v_total,
    'percentage',v_percentage,
    'passed',v_passed,
    'requires_manual_review',v_manual
  );
end;
$fn$;

revoke all on function public.start_assessment_attempt(uuid) from public, anon;
revoke all on function public.submit_assessment_attempt(uuid) from public, anon;
grant execute on function public.start_assessment_attempt(uuid) to authenticated;
grant execute on function public.submit_assessment_attempt(uuid) to authenticated;
