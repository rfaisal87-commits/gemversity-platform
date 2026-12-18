import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import "./dashboard.css";

export const metadata = { title: "My learning | Gemversity" };

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login?next=/dashboard");

  const [{ data: profile }, { data: enrolments, error: enrolmentError }] = await Promise.all([
    supabase.from("profiles").select("display_name,preferred_language,country_code").eq("id", user.id).maybeSingle(),
    supabase.from("enrollments").select("id,course_id,enrolled_at,completed_at,courses(title,slug,subject_area,level)").eq("user_id", user.id).order("enrolled_at", { ascending: false }),
  ]);

  const name = profile?.display_name?.trim() || user.email?.split("@")[0] || "Learner";
  const completed = (enrolments ?? []).filter((item) => item.completed_at).length;
  const active = (enrolments ?? []).length - completed;

  return (
    <main className="dashboard-shell">
      <header className="dashboard-header">
        <Link className="wordmark" href="/"><span className="mark">G</span><span>GEMVERSITY</span></Link>
        <nav><Link href="/academy">Academy</Link><Link href="/knowledge">Knowledge</Link><Link href="/">Home</Link></nav>
      </header>
      <section className="dashboard-welcome">
        <p className="eyebrow">YOUR LEARNING SPACE</p>
        <h1>Welcome back,<br /><em>{name}.</em></h1>
        <p>Your learning journey, course activity and professional development in one place.</p>
      </section>
      <section className="dashboard-stats" aria-label="Learning summary">
        <article><span>ENROLLED COURSES</span><strong>{enrolmentError ? "—" : enrolments?.length ?? 0}</strong></article>
        <article><span>IN PROGRESS</span><strong>{enrolmentError ? "—" : active}</strong></article>
        <article><span>COMPLETED</span><strong>{enrolmentError ? "—" : completed}</strong></article>
      </section>
      <section className="dashboard-content">
        <div className="dashboard-section-head"><div><p className="eyebrow">CONTINUE LEARNING</p><h2>Your courses</h2></div><Link href="/academy">Browse Academy ↗</Link></div>
        {enrolmentError ? <p className="dashboard-empty">Your learning records could not be loaded right now. Please refresh in a moment.</p> :
          enrolments?.length ? <div className="enrolment-list">{enrolments.map((item) => {
            const course = Array.isArray(item.courses) ? item.courses[0] : item.courses;
            return <article className="enrolment-card" key={item.id}><span>{course?.subject_area ?? "LEARNING PATH"}</span><h3>{course?.title ?? "Course"}</h3><p>{item.completed_at ? "Completed" : "Enrolled"} · {course?.level ?? "Foundation"}</p><Link href={course?.slug ? `/academy/${course.slug}` : "/academy"}>Open course ↗</Link></article>;
          })}</div> : <div className="dashboard-empty"><h3>Your learning journey starts here.</h3><p>You have not enrolled in a course yet. Explore the foundation pathways and choose where to begin.</p><Link className="dashboard-button" href="/academy">Explore the Academy</Link></div>}
      </section>
      <footer className="dashboard-footer"><span>Signed in as {user.email}</span><form action="/auth/signout" method="post"><button type="submit">Sign out</button></form></footer>
    </main>
  );
}
