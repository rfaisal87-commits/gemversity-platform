import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import "../subpage.css";

export const metadata = {
  title: "Gems & Jewellery Academy",
  description: "Explore structured courses in diamond fundamentals, gemstone knowledge, gold purity and jewellery industry skills. Courses appear after academic review.",
  alternates: { canonical: "/academy" },
  openGraph: { title: "Gems & Jewellery Academy | Gemversity", description: "Structured learning pathways for diamonds, coloured gemstones, gold and the jewellery industry.", url: "/academy", type: "website" },
};

export default async function AcademyPage() {
  const supabase = await createClient();
  const { data: courses, error } = await supabase
    .from("courses")
    .select("id,slug,title,summary,subject_area,level,language_code")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  return (
    <main className="subpage">
      <header className="header">
        <Link className="wordmark" href="/"><span className="mark">G</span><span>GEMVERSITY</span></Link>
        <nav aria-label="Main navigation"><Link href="/academy">Academy</Link><Link href="/knowledge">Knowledge</Link><Link href="/#ecosystem">Ecosystem</Link></nav>
        <Link className="header-cta" href="/dashboard">My learning</Link>
      </header>
      <section className="subpage-hero">
        <p className="eyebrow">GEMVERSITY ACADEMY</p>
        <h1>Build knowledge.<br /><em>Grow with confidence.</em></h1>
        <p>Structured learning for every stage of a career in gems and jewellery. Course availability and content are shown from the live learning catalogue.</p>
      </section>
      <section className="section">
        <div className="section-head"><div><p className="eyebrow">PUBLISHED COURSES</p><h2>Start with the<br /><em>essentials.</em></h2></div><p className="section-summary">Each published course will carry defined learning outcomes, sources and review information.</p></div>
        {error ? <p className="catalogue-empty">The course catalogue is temporarily unavailable. Please try again shortly.</p> :
          courses?.length ? <div className="track-grid">{courses.map((course) => (
            <article className="track" key={course.id}>
              <p className="track-category">{course.subject_area}</p><div className="track-art" aria-hidden="true">◇</div>
              <h3>{course.title}</h3><p className="track-detail">{course.summary || "Course information will be published with the approved learning materials."}</p>
              <div className="track-meta"><span>{course.level} · {course.language_code.toUpperCase()}</span><span>COURSE</span></div>
              <Link className="course-link" href={`/academy/${course.slug}`}>View course details</Link>
            </article>
          ))}</div> : <div className="catalogue-empty"><h3>The Academy is being prepared.</h3><p>New courses will appear here after their content and assessments pass academic review. We will not publish placeholder lessons as approved learning material.</p></div>}
      </section>
      <section className="library"><div><p className="eyebrow">OUR LEARNING STANDARD</p><h2>Accuracy is part<br /><em>of the curriculum.</em></h2></div><p>Technical courses require learning objectives, cited sources, reviewer details and a review date. Competency credentials require controlled assessment and verification; course participation alone is not professional certification.</p></section>
    </main>
  );
}
