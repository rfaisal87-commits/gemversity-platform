-- Harden privileged assessment RPCs against search_path shadowing.
-- SECURITY DEFINER is retained because learner RLS must not grant direct writes
-- to attempts or grading outcomes. Identity and enrolment checks remain mandatory.
create or replace function public.start_assessment_attempt(p_assessment_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_assessment public.assessments%rowtype;
  v_attempt_count integer;
  v_attempt_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext(auth.uid()::text),
    pg_catalog.hashtext(p_assessment_id::text)
  );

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
set search_path = ''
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

  select pg_catalog.coalesce(pg_catalog.sum(q.points),0),
         pg_catalog.coalesce(pg_catalog.sum(case
           when q.question_type in ('single_choice','multiple_choice','true_false')
             and r.answer = k.correct_answer then q.points
           else 0 end),0),
         pg_catalog.coalesce(pg_catalog.bool_or(q.question_type = 'short_answer'),false)
    into v_total,v_score,v_manual
  from public.assessment_questions q
  left join public.assessment_answer_keys k on k.question_id = q.id
  left join public.assessment_responses r on r.question_id = q.id and r.attempt_id = p_attempt_id
  where q.assessment_id = v_attempt.assessment_id;

  if v_total = 0 then raise exception 'Assessment has no questions'; end if;

  if not v_manual then
    v_percentage := pg_catalog.round((v_score / v_total) * 100, 2);
    v_passed := v_percentage >= v_pass_mark;
  end if;

  update public.assessment_attempts
  set status = 'submitted',
      submitted_at = pg_catalog.now(),
      graded_at = case when v_manual then null else pg_catalog.now() end,
      score = v_score,
      max_score = v_total,
      percentage = v_percentage,
      passed = v_passed,
      requires_manual_review = v_manual
  where id = p_attempt_id;

  return pg_catalog.jsonb_build_object(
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
