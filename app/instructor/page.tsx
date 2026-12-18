import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InstructorWorkspace from "./instructor-workspace";
import "./instructor.css";

export const metadata = { title: "Instructor Workspace | Gemversity" };

export default async function InstructorPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/instructor");

  const { data: courses } = await supabase.from("courses")
    .select("id,title,slug,subject_area,status")
    .eq("instructor_id", user.id)
    .order("created_at", { ascending: false });

  const courseIds = (courses ?? []).map((course) => course.id);
  const { data: assessments } = courseIds.length
    ? await supabase.from("assessments").select("id,course_id,title,status,assessment_type,pass_percentage,created_at").in("course_id", courseIds).order("created_at", { ascending: false })
    : { data: [] };

  return <main className="instructor-shell">
    <header className="header"><Link className="wordmark" href="/"><span className="mark">G</span><span>GEMVERSITY</span></Link><nav><Link href="/academy">Academy</Link><Link href="/dashboard">My learning</Link><Link href="/instructor/reviews">Assessment review</Link></nav><Link className="header-cta" href="/">Home</Link></header>
    <section className="instructor-hero"><p className="eyebrow">FACULTY & CONTENT TEAM</p><h1>Instructor <em>workspace</em></h1><p>Build assessments, manage draft content and prepare learning experiences for academic review.</p></section>
    <section className="instructor-content"><InstructorWorkspace userId={user.id} courses={courses ?? []} initialAssessments={assessments ?? []} /></section>
  </main>;
}
