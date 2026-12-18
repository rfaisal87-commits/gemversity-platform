import "../subpage.css";

const courses = [
  { area: "DIAMONDS", title: "Diamond Fundamentals", level: "Foundation", lessons: "8 learning units", summary: "Understand diamond identity, the 4Cs, proportion, finish, fluorescence and grading terminology." },
  { area: "GOLD", title: "Gold & Precious Metals", level: "Foundation", lessons: "7 learning units", summary: "Explore karat, fineness, hallmarking concepts, alloying, soldering terminology and responsible disclosure." },
  { area: "GEMSTONES", title: "Coloured Gemstone Essentials", level: "Foundation", lessons: "8 learning units", summary: "Learn gemstone identity, optical properties, treatments, durability, care and disclosure." },
];

export const metadata = {
  title: "Academy | Gemversity",
  description: "Explore foundational learning paths for the gems and jewellery industry.",
};

export default function AcademyPage() {
  return (
    <main className="subpage">
      <header className="header">
        <a className="wordmark" href="/"><span className="mark">G</span><span>GEMVERSITY</span></a>
        <nav aria-label="Main navigation"><a href="/academy">Academy</a><a href="/knowledge">Knowledge</a><a href="/#ecosystem">Ecosystem</a></nav>
        <a className="header-cta" href="/">Home</a>
      </header>
      <section className="subpage-hero">
        <p className="eyebrow">GEMVERSITY ACADEMY</p>
        <h1>Build knowledge.<br /><em>Grow with confidence.</em></h1>
        <p>Structured learning for every stage of a career in gems and jewellery. These initial course outlines are previews; reviewed lessons and assessments will be published only after academic approval.</p>
      </section>
      <section className="section">
        <div className="section-head"><div><p className="eyebrow">FOUNDATION PATHWAYS</p><h2>Start with the<br /><em>essentials.</em></h2></div><p className="section-summary">A clear learning path, defined outcomes and transparent course information.</p></div>
        <div className="track-grid">
          {courses.map((course) => <article className="track" key={course.title}>
            <p className="track-category">{course.area}</p><div className="track-art">◇</div>
            <h3>{course.title}</h3><p className="track-detail">{course.summary}</p>
            <div className="track-meta"><span>{course.level} · {course.lessons}</span><span>PREVIEW</span></div>
          </article>)}
        </div>
      </section>
      <section className="library"><div><p className="eyebrow">OUR LEARNING STANDARD</p><h2>Accuracy is part<br /><em>of the curriculum.</em></h2></div><p>Each technical course will carry learning objectives, cited sources, reviewer details and a review date. Competency credentials will require formal assessment and verification; course participation alone will not be represented as professional certification.</p></section>
    </main>
  );
}
