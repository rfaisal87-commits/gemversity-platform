const tracks = [
  { code: "01", name: "Diamond Fundamentals", category: "DIAMONDS", detail: "The 4Cs, quality factors and grading language", level: "FOUNDATION" },
  { code: "02", name: "Gold & Precious Metals", category: "GOLD", detail: "Purity, fineness, alloys and responsible disclosure", level: "FOUNDATION" },
  { code: "03", name: "Coloured Gemstones", category: "GEMSTONES", detail: "Identity, treatments, quality and care", level: "FOUNDATION" },
];

const domains = [
  ["Learn", "Structured courses, practical guides and expert-reviewed knowledge."],
  ["Discover", "Explore gold, diamonds, gemstones, pearls and jewellery."],
  ["Connect", "Build professional identity and find industry relationships."],
  ["Trade", "Move towards trusted business discovery and industry services."],
];

export default function Home() {
  return (
    <main>
      <header className="header">
        <a className="wordmark" href="/" aria-label="Gemversity home">
          <span className="mark">G</span><span>GEMVERSITY</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#academy">Academy</a>
          <a href="#library">Knowledge</a>
          <a href="#ecosystem">Ecosystem</a>
        </nav>
        <a className="header-cta" href="#academy">Explore learning</a>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">THE GLOBAL GEMS &amp; JEWELLERY ECOSYSTEM</p>
          <h1>One industry.<br /><em>Endless possibility.</em></h1>
          <p className="intro">A connected place to learn, develop professionally and discover the people and knowledge shaping the world of gems and jewellery.</p>
          <div className="actions">
            <a className="button primary" href="#academy">Explore the Academy</a>
            <a className="underlink" href="#ecosystem">Discover Gemversity</a>
          </div>
          <p className="microcopy">Knowledge without barriers. Accuracy without compromise.</p>
        </div>
        <div className="hero-visual" aria-label="Abstract faceted gemstone illustration">
          <div className="orbit orbit-a" /><div className="orbit orbit-b" />
          <svg className="gem" viewBox="0 0 440 440" role="img" aria-label="Faceted gemstone">
            <polygon points="220,34 354,112 390,246 220,406 50,246 86,112" fill="#d9d1c2" stroke="#9f8b68" strokeWidth="1.4" />
            <polygon points="220,34 286,112 220,246 154,112" fill="#f2eee5" stroke="#a9997e" />
            <polygon points="86,112 154,112 220,246 50,246" fill="#c4b69d" stroke="#a9997e" />
            <polygon points="286,112 354,112 390,246 220,246" fill="#b6a17f" stroke="#a9997e" />
            <polygon points="50,246 220,246 220,406" fill="#e7dfd1" stroke="#a9997e" />
            <polygon points="220,246 390,246 220,406" fill="#c7b797" stroke="#a9997e" />
            <polygon points="154,112 286,112 220,246" fill="#fffdf8" stroke="#a9997e" />
          </svg>
          <span className="visual-caption">KNOWLEDGE · CRAFT · TRUST</span>
        </div>
      </section>

      <section className="promise">
        <span>Learn the industry.</span><i />
        <span>Earn your credentials.</span><i />
        <span>Trade with confidence.</span>
      </section>

      <section className="section" id="academy">
        <div className="section-head">
          <div><p className="eyebrow">THE ACADEMY</p><h2>Knowledge that moves<br /><em>your career forward.</em></h2></div>
          <p className="section-summary">Start with the fundamentals. Build practical understanding. Keep learning as the industry evolves.</p>
        </div>
        <div className="track-grid">
          {tracks.map((track) => (
            <article className="track" key={track.code}>
              <p className="track-category">{track.category}</p>
              <div className="track-art">{track.category === "GOLD" ? "Au" : track.category === "DIAMONDS" ? "◇" : "◈"}</div>
              <h3>{track.name}</h3><p className="track-detail">{track.detail}</p>
              <div className="track-meta"><span>{track.level}</span><span>COURSE PREVIEW</span></div>
            </article>
          ))}
        </div>
      </section>

      <section className="library" id="library">
        <div><p className="eyebrow">THE KNOWLEDGE LIBRARY</p><h2>Clear answers.<br /><em>Credible sources.</em></h2></div>
        <p>Explore a growing reference library built around transparent sourcing, technical review and responsible explanations. Core knowledge is designed to remain accessible to everyone.</p>
      </section>

      <section className="section ecosystem" id="ecosystem">
        <div className="section-head"><div><p className="eyebrow">ONE CONNECTED ECOSYSTEM</p><h2>Every part of the<br /><em>industry has a place.</em></h2></div></div>
        <div className="domain-grid">
          {domains.map(([name, description], index) => (
            <article className="domain" key={name}><span>0{index + 1}</span><h3>{name}</h3><p>{description}</p></article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <a className="wordmark" href="/"><span className="mark">G</span><span>GEMVERSITY</span></a>
        <p>The Digital Ecosystem for the Global Gems &amp; Jewellery Industry</p>
        <small>Platform in development</small>
      </footer>
    </main>
  );
}
