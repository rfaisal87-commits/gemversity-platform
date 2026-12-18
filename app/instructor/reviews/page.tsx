import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ReviewQueue from "./review-queue";
import "../instructor.css";
import "./review.css";

export const metadata = { title: "Assessment Review | Gemversity" };

export default async function InstructorReviewsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/instructor/reviews");

  const { data: courses } = await supabase.from("courses")
    .select("id,title")
    .eq("instructor_id", user.id);
  const courseIds = (courses ?? []).map((course) => course.id);

  const { data: assessments } = courseIds.length
    ? await supabase.from("assessments").select("id,title,course_id").in("course_id", courseIds)
    : { data: [] };
  const assessmentIds = (assessments ?? []).map((assessment) => assessment.id);

  const { data: attempts } = assessmentIds.length
    ? await supabase.from("assessment_attempts")
      .select("id,assessment_id,user_id,attempt_number,submitted_at,max_score")
      .in("assessment_id", assessmentIds)
      .eq("status", "submitted")
      .eq("requires_manual_review", true)
      .order("submitted_at", { ascending: true })
    : { data: [] };

  const attemptIds = (attempts ?? []).map((attempt) => attempt.id);
  const { data: responses } = attemptIds.length
    ? await supabase.from("assessment_responses").select("attempt_id,question_id,answer").in("attempt_id", attemptIds)
    : { data: [] };
  const questionIds = [...new Set((responses ?? []).map((response) => response.question_id))];
  const { data: questions } = questionIds.length
    ? await supabase.from("assessment_questions").select("id,prompt_markdown,points,assessment_id").in("id", questionIds)
    : { data: [] };

  const queue = (attempts ?? []).map((attempt) => ({
    ...attempt,
    assessment_title: assessments?.find((assessment) => assessment.id === attempt.assessment_id)?.title ?? "Assessment",
    course_title: courses?.find((course) => course.id === assessments?.find((assessment) => assessment.id === attempt.assessment_id)?.course_id)?.title ?? "Course",
    responses: (responses ?? []).filter((response) => response.attempt_id === attempt.id).map((response) => ({
      ...response,
      question: questions?.find((question) => question.id === response.question_id) ?? null,
    })),
  }));

  return <main className="instructor-shell">
    <header className="header"><Link className="wordmark" href="/"><span className="mark">G</span><span>GEMVERSITY</span></Link><nav><Link href="/academy">Academy</Link><Link href="/instructor">Workspace</Link></nav><Link className="header-cta" href="/instructor">Back to workspace</Link></header>
    <section className="instructor-hero"><p className="eyebrow">ACADEMIC QUALITY</p><h1>Assessment <em>review</em></h1><p>Review written learner responses, assign marks and provide constructive feedback.</p></section>
    <section className="instructor-content"><ReviewQueue initialQueue={queue} /></section>
  </main>;
}
