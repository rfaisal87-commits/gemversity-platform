const tracks = [
  { code: "01", name: "Diamond Fundamentals", category: "DIAMONDS", detail: "The 4Cs, quality factors and grading language", level: "FOUNDATION", symbol: "◇" },
  { code: "02", name: "Gold & Precious Metals", category: "GOLD", detail: "Purity, fineness, alloys and responsible disclosure", level: "FOUNDATION", symbol: "Au" },
  { code: "03", name: "Coloured Gemstones", category: "GEMSTONES", detail: "Identity, treatments, quality and care", level: "FOUNDATION", symbol: "◈" },
];

const domains = [
  ["01", "Learn", "Structured courses, practical guides and expert-reviewed knowledge."],
  ["02", "Discover", "Explore gold, diamonds, gemstones, pearls and jewellery."],
  ["03", "Identify", "Understand gemological testing, grading and laboratory resources."],
  ["04", "Source", "Find the people and businesses behind materials and supply."],
  ["05", "Manufacture", "Explore design, CAD, production, costing and quality control."],
  ["06", "Trade", "Build towards trusted sourcing, RFQs and business exchange."],
  ["07", "Retail", "Connect product knowledge with customer experience and commerce."],
  ["08", "Create", "Support bespoke design, repair, redesign and made-to-order work."],
  ["09", "Connect", "Develop professional identity, skills and industry relationships."],
  ["10", "Intelligence", "Access research, market context and practical industry tools."],
  ["11", "Operate", "Discover workflows and software for jewellery businesses."],
  ["12", "Protect", "Promote provenance, disclosure, verification and trust."],
];

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gemversity | Learn Diamonds, Gemstones, Gold & Jewellery",
  description: "A global learning and knowledge ecosystem for the gems and jewellery industry. Explore diamond education, gemstone fundamentals, gold purity and professional resources.",
  alternates: { canonical: "/" },
  openGraph: { title: "Gemversity | Learn Diamonds, Gemstones, Gold & Jewellery", description: "Explore structured gems and jewellery education, technical knowledge and professional resources.", url: "/", type: "website" },
};

export default function Home() {
  return (
    <main>
      <header className="header">
        <a className="wordmark" href="/" aria-label="Gemversity home">
          <span className="mark">G</span><span>GEMVERSITY</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="/academy">Academy</a>
          <a href="/knowledge">Knowledge</a>
          <a href="#ecosystem">Ecosystem</a>
        </nav>
        <div className="header-actions">
          <a className="signin-link" href="/login">Sign in</a>
          <a className="header-cta" href="/academy">Explore learning <span>↗</span></a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> THE GLOBAL GEMS &amp; JEWELLERY ECOSYSTEM</p>
          <h1>Where an industry<br />comes <em>together.</em></h1>
          <p className="intro">A connected digital institution for the people, knowledge and businesses shaping the world of gems and jewellery.</p>
          <div className="actions">
            <a className="button primary" href="/academy">Explore the Academy <span>↗</span></a>
            <a className="underlink" href="#ecosystem">Discover the ecosystem</a>
          </div>
          <div className="hero-proof"><span className="proof-dot" /> BUILT ON KNOWLEDGE, CRAFT &amp; TRUST</div>
        </div>
        <div className="hero-visual" aria-label="Abstract faceted gemstone illustration">
          <div className="visual-index">GEMVERSITY / 001</div>
          <div className="orbit orbit-a" /><div className="orbit orbit-b" />
          <svg className="gem" viewBox="0 0 440 440" role="img" aria-label="Faceted gemstone">
            <defs><linearGradient id="gemTop" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f4eee2"/><stop offset="1" stopColor="#b7a27e"/></linearGradient><linearGradient id="gemSide" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d9c8a7"/><stop offset="1" stopColor="#8e7959"/></linearGradient></defs>
            <polygon points="220,34 354,112 390,246 220,406 50,246 86,112" fill="#d9d1c2" stroke="#9f8b68" strokeWidth="1.4" />
            <polygon points="220,34 286,112 220,246 154,112" fill="url(#gemTop)" stroke="#a9997e" />
            <polygon points="86,112 154,112 220,246 50,246" fill="#c4b69d" stroke="#a9997e" />
            <polygon points="286,112 354,112 390,246 220,246" fill="#a99470" stroke="#a9997e" />
            <polygon points="50,246 220,246 220,406" fill="#e7dfd1" stroke="#a9997e" />
            <polygon points="220,246 390,246 220,406" fill="url(#gemSide)" stroke="#a9997e" />
            <polygon points="154,112 286,112 220,246" fill="#fffdf8" stroke="#a9997e" />
          </svg>
          <span className="visual-caption">KNOWLEDGE <i /> CRAFT <i /> TRUST</span>
        </div>
      </section>

      <section className="promise">
        <span>Learn the industry.</span><i />
        <span>Earn your credentials.</span><i />
        <span>Trade with confidence.</span>
      </section>

      <section className="section" id="academy">
        <div className="section-head">
          <div><p className="eyebrow">01 / THE ACADEMY</p><h2>Knowledge that moves<br /><em>your career forward.</em></h2></div>
          <div className="section-aside"><p>Start with the fundamentals. Build practical understanding. Keep learning as the industry evolves.</p><a href="/academy" className="text-link">Explore all learning paths <span>↗</span></a></div>
        </div>
        <div className="track-grid">
          {tracks.map((track) => (
            <a className="track" href="/academy" key={track.code}>
              <div className="track-top"><p className="track-category">{track.category}</p><span className="track-code">{track.code}</span></div>
              <div className="track-art">{track.symbol}</div>
              <h3>{track.name}</h3><p className="track-detail">{track.detail}</p>
              <div className="track-meta"><span>{track.level}</span><span>VIEW PATH <b>↗</b></span></div>
            </a>
          ))}
        </div>
      </section>

      <section className="library" id="library">
        <div className="library-mark">G<span>.</span></div>
        <div><p className="eyebrow">02 / THE KNOWLEDGE LIBRARY</p><h2>Clear answers.<br /><em>Credible sources.</em></h2></div>
        <div className="library-copy"><p>Explore a growing reference library built around transparent sourcing, technical review and responsible explanations. Core knowledge is designed to remain accessible to everyone.</p><a className="button light" href="/knowledge">Explore the library <span>↗</span></a></div>
      </section>

      <section className="section ecosystem" id="ecosystem">
        <div className="section-head">
          <div><p className="eyebrow">03 / ONE CONNECTED ECOSYSTEM</p><h2>Every discipline.<br /><em>One shared platform.</em></h2></div>
          <div className="section-aside"><p>From the first lesson to trusted trade, Gemversity is designed to connect the complete industry journey.</p></div>
        </div>
        <div className="domain-grid">
          {domains.map(([code, name, description]) => (
            <article className="domain" key={code}><span className="domain-number">{code}</span><div><h3>{name}</h3><p>{description}</p></div><span className="domain-cross">↗</span></article>
          ))}
        </div>
      </section>

      <section className="principles">
        <p className="eyebrow">THE GEMVERSITY STANDARD</p>
        <div className="principle-grid">
          <article><span>01</span><h3>Accuracy before volume</h3><p>Technical knowledge is built around traceable sources, expert review and transparent corrections.</p></article>
          <article><span>02</span><h3>Open access to knowledge</h3><p>Core learning resources are designed to be accessible across markets, devices and bandwidth conditions.</p></article>
          <article><span>03</span><h3>Trust by design</h3><p>Credentials, business identities and product information must be clear about what is verified.</p></article>
        </div>
      </section>

      <footer className="footer">
        <a className="wordmark" href="/"><span className="mark">G</span><span>GEMVERSITY</span></a>
        <p>The Digital Ecosystem for the Global Gems &amp; Jewellery Industry</p>
        <div><a href="/academy">Academy</a><a href="/knowledge">Knowledge</a><a href="/login">Sign in</a></div>
        <small>Platform in development</small>
      </footer>
    </main>
  );
}
