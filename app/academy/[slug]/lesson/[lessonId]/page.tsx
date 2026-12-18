import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LessonProgress from "../lesson-progress";
import MarkdownContent from "../markdown-content";
import "../../../course.css";
import "../../../lesson.css";

type LessonPageProps = { params: Promise<{ slug: string; lessonId: string }> };

export async function generateMetadata({ params }: LessonPageProps): Promise<Metadata> {\n  const { slug, lessonId } = await params;\n  const supabase = await createClient();\n  const [{ data: course }, { data: lesson }] = await Promise.all([\n    supabase.from("courses").select("title").eq("slug", slug).eq("status", "published").maybeSingle(),\n    supabase.from("lessons").select("title,learning_objectives").eq("id", lessonId).maybeSingle(),\n  ]);\n  if (!course || !lesson) return { title: "Lesson | Gemversity" };\n  const description = Array.isArray(lesson.learning_objectives) ? lesson.learning_objectives.slice(0, 2).join(" ") : `A learning lesson in ${course.title}.` ;\n  return { title: `${lesson.title} | ${course.title}`, description, robots: { index: false, follow: false } };\n}

export default async function LessonPage({ params }: LessonPageProps) {
  const { slug, lessonId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: course } = await supabase.from("courses")
    .select("id,slug,title")
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (!course) notFound();

  const { data: lesson } = await supabase.from("lessons")
    .select("id,module_id,title,lesson_type,body_markdown,duration_minutes,learning_objectives,is_preview")
    .eq("id", lessonId).maybeSingle();
  if (!lesson) notFound();

  const { data: module } = await supabase.from("course_modules")
    .select("id,title,course_id")
    .eq("id", lesson.module_id).eq("course_id", course.id).maybeSingle();
  if (!module) notFound();

  const { data: enrollment } = user
    ? await supabase.from("enrollments").select("id").eq("user_id", user.id).eq("course_id", course.id).maybeSingle()
    : { data: null };

  if (!lesson.is_preview && !enrollment) {
    if (!user) redirect(`/login?next=${encodeURIComponent(`/academy/${slug}/lesson/${lessonId}`)}`);
    redirect(`/academy/${slug}`);
  }

  const learningObjectives = (lesson.learning_objectives ?? []) as string[];

  const { data: progress } = user && enrollment
    ? await supabase.from("lesson_progress").select("status,progress_percent").eq("lesson_id", lesson.id).eq("user_id", user.id).maybeSingle()
    : { data: null };

  return (
    <main className="course-page lesson-page">
      <header className="header">
        <Link className="wordmark" href="/"><span className="mark">G</span><span>GEMVERSITY</span></Link>
        <nav aria-label="Main navigation"><Link href="/academy">Academy</Link><Link href="/knowledge">Knowledge</Link><Link href="/dashboard">My learning</Link></nav>
        <Link className="header-cta" href={`/academy/${slug}`}>Course overview</Link>
      </header>
      <section className="lesson-hero">
        <Link className="lesson-back" href={`/academy/${slug}`}>Back to {course.title}</Link>
        <p className="eyebrow">{module.title} · {lesson.lesson_type.toUpperCase()}</p>
        <h1>{lesson.title}</h1>
        <div className="course-facts"><span>{lesson.duration_minutes ? `${lesson.duration_minutes} MINUTES` : "SELF-PACED"}</span><span>{lesson.is_preview ? "OPEN PREVIEW" : "ENROLLED LEARNING"}</span></div>
      </section>
      <section className="lesson-layout">
        <article className="lesson-main">
          {learningObjectives.length > 0 ? <section className="lesson-objectives"><p className="eyebrow">LEARNING OBJECTIVES</p><ul>{learningObjectives.map((objective) => <li key={objective}>{objective}</li>)}</ul></section> : null}
          {lesson.body_markdown?.trim()
            ? <div className="lesson-reading" aria-label="Lesson content"><MarkdownContent content={lesson.body_markdown} /></div>
            : <div className="lesson-content-pending"><p className="eyebrow">CONTENT IN PREPARATION</p><h2>This lesson is being prepared.</h2><p>Our academic team is developing and reviewing the learning material and its references before publication.</p></div>}
          {user && enrollment ? <LessonProgress lessonId={lesson.id} userId={user.id} initialStatus={progress?.status ?? "not_started"} initialPercent={progress?.progress_percent ?? 0} /> :
            <p className="lesson-preview-note">You are viewing an open preview. Enrol in the course to save your learning progress.</p>}
        </article>
        <aside className="lesson-sidebar"><p className="eyebrow">YOUR COURSE</p><h2>{course.title}</h2><p>{module.title}</p><Link className="course-link" href={`/academy/${slug}`}>View full learning pathway</Link></aside>
      </section>
    </main>
  );
}
