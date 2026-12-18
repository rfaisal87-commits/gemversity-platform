alter table public.assessment_attempts
  add column if not exists instructor_feedback text;

drop policy if exists "Instructors read course assessment attempts" on public.assessment_attempts;
create policy "Instructors read course assessment attempts" on public.assessment_attempts
for select to authenticated
using (
  exists (
    select 1 from public.assessments a
    where a.id = assessment_id
      and (
        a.instructor_id = (select auth.uid())
        or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = (select auth.uid()))
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
);

create or replace function public.grade_manual_assessment_attempt(
  p_attempt_id uuid,
  p_score numeric,
  p_feedback text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $fn$
declare
  v_attempt public.assessment_attempts%rowtype;
  v_pass_mark integer;
  v_pct numeric(5,2);
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;

  select at.* into v_attempt
  from public.assessment_attempts at
  join public.assessments a on a.id = at.assessment_id
  where at.id = p_attempt_id
    and (
      a.instructor_id = auth.uid()
      or exists (select 1 from public.courses c where c.id = a.course_id and c.instructor_id = auth.uid())
      or public.has_platform_role('platform_admin'::public.platform_role)
    )
  for update of at;

  if not found then raise exception 'Attempt not found or access denied'; end if;
  if v_attempt.status <> 'submitted' or not v_attempt.requires_manual_review then
    raise exception 'Attempt is not awaiting manual review';
  end if;
  if v_attempt.max_score is null or v_attempt.max_score <= 0 then
    raise exception 'Attempt has no valid maximum score';
  end if;
  if p_score < 0 or p_score > v_attempt.max_score then
    raise exception 'Score must be between zero and maximum score';
  end if;

  select pass_percentage into v_pass_mark
  from public.assessments where id = v_attempt.assessment_id;

  v_pct := pg_catalog.round((p_score / v_attempt.max_score) * 100, 2);

  update public.assessment_attempts
  set score = p_score,
      percentage = v_pct,
      passed = v_pct >= v_pass_mark,
      status = 'graded',
      graded_at = pg_catalog.now(),
      instructor_feedback = p_feedback
  where id = p_attempt_id;

  return pg_catalog.jsonb_build_object(
    'status','graded',
    'score',p_score,
    'max_score',v_attempt.max_score,
    'percentage',v_pct,
    'passed',v_pct >= v_pass_mark
  );
end;
$fn$;

revoke all on function public.grade_manual_assessment_attempt(uuid,numeric,text) from public, anon;
grant execute on function public.grade_manual_assessment_attempt(uuid,numeric,text) to authenticated;
