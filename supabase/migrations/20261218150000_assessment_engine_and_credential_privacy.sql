-- Assessment engine foundation with strict separation of questions and answer keys.
create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  module_id uuid references public.course_modules(id) on delete set null,
  title text not null,
  description text,
  assessment_type text not null default 'practice' check (assessment_type in ('practice','graded','final')),
  status public.publication_status not null default 'draft',
  pass_percentage integer not null default 70 check (pass_percentage between 1 and 100),
  time_limit_minutes integer check (time_limit_minutes is null or time_limit_minutes between 1 and 600),
  max_attempts integer check (max_attempts is null or max_attempts between 1 and 100),
  randomize_questions boolean not null default false,
  instructor_id uuid references auth.users(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.assessment_questions (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  prompt_markdown text not null,
  question_type text not null check (question_type in ('single_choice','multiple_choice','true_false','short_answer')),
  options jsonb not null default '[]'::jsonb check (jsonb_typeof(options) = 'array'),
  points numeric(7,2) not null default 1 check (points > 0 and points <= 1000),
  explanation_markdown text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Correct answers are deliberately stored separately so learner-facing question queries
-- cannot expose answer keys through PostgREST.
create table if not exists public.assessment_answer_keys (
  question_id uuid primary key references public.assessment_questions(id) on delete cascade,
  correct_answer jsonb not null,
  grading_notes text,
  updated_at timestamptz not null default now()
);

create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete cascade,
  attempt_number integer not null check (attempt_number > 0),
  status text not null default 'in_progress' check (status in ('in_progress','submitted','graded','abandoned')),
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  graded_at timestamptz,
  score numeric(7,2) check (score is null or score >= 0),
  max_score numeric(7,2) check (max_score is null or max_score >= 0),
  percentage numeric(5,2) check (percentage is null or percentage between 0 and 100),
  passed boolean,
  unique (assessment_id,user_id,attempt_number)
);

create table if not exists public.assessment_responses (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.assessment_attempts(id) on delete cascade,
  question_id uuid not null references public.assessment_questions(id) on delete restrict,
  answer jsonb not null default 'null'::jsonb,
  saved_at timestamptz not null default now(),
  unique (attempt_id,question_id)
);

create index if not exists assessments_course_status_idx on public.assessments(course_id,status);
create index if not exists assessment_questions_assessment_order_idx on public.assessment_questions(assessment_id,sort_order);
create index if not exists assessment_attempts_user_assessment_idx on public.assessment_attempts(user_id,assessment_id,started_at desc);
create index if not exists assessment_responses_attempt_idx on public.assessment_responses(attempt_id);

alter table public.assessments enable row level security;
alter table public.assessment_questions enable row level security;
alter table public.assessment_answer_keys enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.assessment_responses enable row level security;

drop policy if exists "Assessment catalogue read" on public.assessments;
create policy "Published enrolled assessments read" on public.assessments
for select to authenticated
using (
  status = 'published'
  and exists (select 1 from public.enrollments e where e.course_id = assessments.course_id and e.user_id = (select auth.uid()))
  or instructor_id = (select auth.uid())
  or public.has_platform_role('platform_admin'::public.platform_role)
);

create policy "Assessment questions for eligible learners" on public.assessment_questions
for select to authenticated
using (
  exists (
    select 1 from public.assessments a
    where a.id = assessment_questions.assessment_id
      and (
        (a.status = 'published' and exists (
          select 1 from public.enrollments e where e.course_id = a.course_id and e.user_id = (select auth.uid())
        ))
        or a.instructor_id = (select auth.uid())
        or public.has_platform_role('platform_admin'::public.platform_role)
      )
  )
);

create policy "Assessment answer keys staff only" on public.assessment_answer_keys
for select to authenticated
using (
  exists (
    select 1 from public.assessment_questions q
    join public.assessments a on a.id = q.assessment_id
    where q.id = assessment_answer_keys.question_id
      and (a.instructor_id = (select auth.uid()) or public.has_platform_role('platform_admin'::public.platform_role))
  )
);

create policy "Learners read own attempts" on public.assessment_attempts
for select to authenticated
using (user_id = (select auth.uid()));

create policy "Enrolled learners start attempts" on public.assessment_attempts
for insert to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'in_progress'
  and exists (
    select 1 from public.assessments a
    join public.enrollments e on e.course_id = a.course_id
    where a.id = assessment_attempts.assessment_id
      and a.status = 'published'
      and e.user_id = (select auth.uid())
  )
);

create policy "Learners read own responses" on public.assessment_responses
for select to authenticated
using (
  exists (select 1 from public.assessment_attempts a where a.id = assessment_responses.attempt_id and a.user_id = (select auth.uid()))
);

create policy "Learners save own in progress responses" on public.assessment_responses
for insert to authenticated
with check (
  exists (select 1 from public.assessment_attempts a where a.id = assessment_responses.attempt_id and a.user_id = (select auth.uid()) and a.status = 'in_progress')
  and exists (
    select 1 from public.assessment_questions q
    join public.assessments a on a.id = q.assessment_id
    where q.id = assessment_responses.question_id
      and a.status = 'published'
  )
);

create policy "Learners update own in progress responses" on public.assessment_responses
for update to authenticated
using (
  exists (select 1 from public.assessment_attempts a where a.id = assessment_responses.attempt_id and a.user_id = (select auth.uid()) and a.status = 'in_progress')
)
with check (
  exists (select 1 from public.assessment_attempts a where a.id = assessment_responses.attempt_id and a.user_id = (select auth.uid()) and a.status = 'in_progress')
);

-- Publicly readable credential rows were previously too permissive.
-- Public verification will be provided through a narrow opaque-token endpoint later.
drop policy if exists "Credential owner or public verification read" on public.credentials;
drop policy if exists "Own credentials read" on public.credentials;
create policy "Credential owner read" on public.credentials
for select to authenticated
using (user_id = (select auth.uid()) or public.has_platform_role('platform_admin'::public.platform_role));
