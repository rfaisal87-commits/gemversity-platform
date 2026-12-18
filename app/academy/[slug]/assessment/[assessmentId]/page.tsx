import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AssessmentRunner from "./assessment-runner";
import "../../../course.css";
import "../../../lesson.css";
import "./assessment.css";

type Props = { params: Promise<{ slug: string; assessmentId: string }> };

export const metadata = { title: "Assessment | Gemversity" };

export default async function AssessmentPage({ params }: Props) {
  const { slug, assessmentId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/academy/${slug}/assessment/${assessmentId}`)}`);

  const { data: course } = await supabase.from("courses").select("id,title,slug")
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (!course) notFound();

  const { data: assessment } = await supabase.from("assessments")
    .select("id,course_id,title,description,assessment_type,pass_percentage,time_limit_minutes,max_attempts")
    .eq("id", assessmentId).eq("course_id", course.id).eq("status", "published").maybeSingle();
  if (!assessment) notFound();

  const { data: enrollment } = await supabase.from("enrollments")
    .select("id")
    .eq("course_id", course.id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!enrollment) redirect(`/academy/${slug}`);

  const [{ data: questions }, { data: attempt }, { count: attemptCount }] = await Promise.all([
    supabase.from("assessment_questions").select("id,prompt_markdown,question_type,options,points,sort_order")
      .eq("assessment_id", assessment.id).order("sort_order"),
    supabase.from("assessment_attempts").select("id,status,started_at,percentage,passed,requires_manual_review,instructor_feedback")
      .eq("assessment_id", assessment.id).eq("user_id", user.id).order("attempt_number", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("assessment_attempts").select("id", { count: "exact", head: true })
      .eq("assessment_id", assessment.id).eq("user_id", user.id),
  ]);
  const remainingAttempts = assessment.max_attempts === null ? null : Math.max(0, assessment.max_attempts - (attemptCount ?? 0));

  const { data: responses } = attempt
    ? await supabase.from("assessment_responses").select("question_id,answer").eq("attempt_id", attempt.id)
    : { data: [] };
  const initialAnswers = Object.fromEntries((responses ?? []).map((response) => [response.question_id, response.answer]));

  return <main className="course-page assessment-page">
    <header className="header"><Link className="wordmark" href="/"><span className="mark">G</span><span>GEMVERSITY</span></Link><nav><Link href="/academy">Academy</Link><Link href="/dashboard">My learning</Link></nav><Link className="header-cta" href={`/academy/${slug}`}>Course overview</Link></header>
    <section className="lesson-hero"><Link className="lesson-back" href={`/academy/${slug}`}>Back to {course.title}</Link><p className="eyebrow">{assessment.assessment_type.toUpperCase()} ASSESSMENT</p><h1>{assessment.title}</h1><p>{assessment.description}</p><div className="course-facts"><span>{questions?.length ?? 0} QUESTIONS</span><span>PASS MARK {assessment.pass_percentage}%</span><span>{assessment.time_limit_minutes ? `${assessment.time_limit_minutes} MINUTES` : "UNTIMED"}</span></div></section>
    <section className="assessment-content"><AssessmentRunner assessmentId={assessment.id} questions={(questions ?? []) as any} timeLimitMinutes={assessment.time_limit_minutes} attempt={attempt as any} initialAnswers={initialAnswers} remainingAttempts={remainingAttempts} /></section>
  </main>;
}
