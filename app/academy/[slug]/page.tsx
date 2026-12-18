import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import "../course.css";

type CoursePageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: CoursePageProps): Promise<Metadata> {\n  const { slug } = await params;\n  const supabase = await createClient();\n  const { data: course } = await supabase.from("courses").select("title,summary").eq("slug", slug).eq("status", "published").maybeSingle();\n  if (!course) return { title: "Course | Gemversity" };\n  return { title: `${course.title} | Gemversity Academy`, description: course.summary ?? "Explore professional gems and jewellery learning at Gemversity.", alternates: { canonical: `/academy/${slug}` }, openGraph: { title: `${course.title} | Gemversity Academy`, description: course.summary ?? "Professional gems and jewellery learning.", url: `/academy/${slug}`, type: "article" } };\n}

async function enrolInCourse(formData: FormData) {
  "use server";
  const slug = String(formData.get("slug") || "");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/academy/${slug}`)}`);

  const { data: course } = await supabase.from("courses").select("id,slug")
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (!course) redirect("/academy");

  const { error } = await supabase.from("enrollments").upsert(
    { user_id: user.id, course_id: course.id },
    { onConflict: "course_id,user_id", ignoreDuplicates: true }
  );
  if (error) redirect(`/academy/${slug}?enrolment=failed`);
  redirect(`/academy/${slug}?enrolled=1`);
}

export default async function CourseDetailPage({ params }: CoursePageProps) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: course } = await supabase.from("courses")
    .select("id,slug,title,summary,subject_area,level,language_code")
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (!course) notFound();

  const [{ data: enrollment }, { data: modules }] = await Promise.all([
    user ? supabase.from("enrollments").select("id,completed_at").eq("user_id", user.id).eq("course_id", course.id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("course_modules").select("id,title,description,sort_order").eq("course_id", course.id).order("sort_order"),
  ]);
  const { data: assessments } = user && enrollment
    ? await supabase.from("assessments").select("id,title,description,assessment_type,pass_percentage").eq("course_id", course.id).eq("status", "published").order("created_at")
    : { data: [] };

  const moduleIds = (modules || []).map((module) => module.id);
  const { data: lessons } = moduleIds.length
    ? await supabase.from("lessons").select("id,module_id,title,lesson_type,duration_minutes,learning_objectives,is_preview,sort_order").in("module_id", moduleIds).order("sort_order")
    : { data: [] };
  const lessonCount = lessons?.length ?? 0;

  return (
    <main className="course-page">
      <header className="header">
        <Link className="wordmark" href="/"><span className="mark">G</span><span>GEMVERSITY</span></Link>
        <nav aria-label="Main navigation"><Link href="/academy">Academy</Link><Link href="/knowledge">Knowledge</Link><Link href="/dashboard">My learning</Link></nav>
        <Link className="header-cta" href="/">Home</Link>
      </header>
      <section className="course-hero">
        <p className="eyebrow">{course.subject_area} · {course.level}</p>
        <h1>{course.title}</h1>
        <p>{course.summary}</p>
        <div className="course-facts"><span>{course.language_code.toUpperCase()}</span><span>{modules?.length ?? 0} modules</span><span>{lessonCount} accessible lessons</span></div>
        {enrollment ? <p className="enrolled-note">You are enrolled in this course. Your learning progress will appear in My Learning.</p> :
          <form action={enrolInCourse} className="enrol-form"><input type="hidden" name="slug" value={course.slug} /><button type="submit">Enrol in this course</button></form>}
      </section>
      <section className="course-content">
        <div><p className="eyebrow">COURSE CONTENT</p><h2>Learning <em>pathway</em></h2></div>
        {modules?.length ? <div className="module-list">{modules.map((module, index) => {
          const moduleLessons = (lessons || []).filter((lesson) => lesson.module_id === module.id);
          return <article className="module-card" key={module.id}><div className="module-number">{String(index + 1).padStart(2, "0")}</div><div><h3>{module.title}</h3>{module.description ? <p>{module.description}</p> : null}<ul>{moduleLessons.map((lesson) => <li key={lesson.id}>{lesson.is_preview || enrollment ? <Link href={`/academy/${slug}/lesson/${lesson.id}`}>{lesson.title}</Link> : <span>{lesson.title}</span>}<small>{lesson.is_preview ? "PREVIEW" : enrollment ? lesson.lesson_type.toUpperCase() : "ENROL TO UNLOCK"}{lesson.duration_minutes ? ` · ${lesson.duration_minutes} MIN` : ""}</small></li>)}</ul></div></article>;
        })}</div> : <p className="catalogue-empty">The learning modules are being prepared and will appear here after review.</p>}
      </section>
    </main>
  );
}
