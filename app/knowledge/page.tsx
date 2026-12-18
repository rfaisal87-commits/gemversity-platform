import "../subpage.css";

const subjects = [
  { title: "Diamond knowledge", description: "Terminology, the 4Cs, grading concepts, treatments and disclosure.", tag: "DIAMONDS" },
  { title: "Gold knowledge", description: "Karat and fineness, alloys, hallmarking concepts and jewellery care.", tag: "GOLD" },
  { title: "Gemstone knowledge", description: "Gem materials, identification concepts, treatments and durability.", tag: "GEMSTONES" },
  { title: "Jewellery craft", description: "Design, manufacturing stages, setting, finishing and quality control.", tag: "MANUFACTURING" },
];

export const metadata = {
  title: "Knowledge Library | Gemversity",
  description: "A source-led reference library for the global gems and jewellery industry.",
};

export default function KnowledgePage() {
  return (
    <main className="subpage">
      <header className="header">
        <a className="wordmark" href="/"><span className="mark">G</span><span>GEMVERSITY</span></a>
        <nav aria-label="Main navigation"><a href="/academy">Academy</a><a href="/knowledge">Knowledge</a><a href="/#ecosystem">Ecosystem</a></nav>
        <a className="header-cta" href="/">Home</a>
      </header>
      <section className="subpage-hero">
        <p className="eyebrow">THE KNOWLEDGE LIBRARY</p>
        <h1>Explore with curiosity.<br /><em>Learn with confidence.</em></h1>
        <p>A free, growing reference library designed to make reliable gems and jewellery knowledge easier to access. Articles will show their sources, review status and last-reviewed date.</p>
      </section>
      <section className="section">
        <div className="section-head"><div><p className="eyebrow">SUBJECT COLLECTIONS</p><h2>Knowledge for the<br /><em>whole industry.</em></h2></div></div>
        <div className="track-grid">
          {subjects.map((subject) => <article className="track" key={subject.tag}>
            <p className="track-category">{subject.tag}</p><div className="track-art">◇</div>
            <h3>{subject.title}</h3><p className="track-detail">{subject.description}</p>
            <div className="track-meta"><span>EDITORIALLY REVIEWED CONTENT IN DEVELOPMENT</span></div>
          </article>)}
        </div>
      </section>
      <section className="library"><div><p className="eyebrow">TRANSPARENT BY DESIGN</p><h2>Sources matter.<br /><em>So does context.</em></h2></div><p>Dynamic information such as market prices, taxes and regulations will be dated and sourced. Technical articles will be versioned, reviewed and corrected transparently when standards or evidence change.</p></section>
    </main>
  );
}
