import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gemversity | The Global Gems & Jewellery Ecosystem",
  description: "Learn, develop professionally and connect with the global gems and jewellery industry through one trusted digital ecosystem.",
  alternates: { canonical: "/" },
  openGraph: { title: "Gemversity | The Global Gems & Jewellery Ecosystem", description: "Learn, develop professionally and connect with the global gems and jewellery industry.", url: "/", type: "website" },
};

const journeys = [
  { number: "01", title: "I want to learn", text: "Build knowledge in diamonds, gemstones, gold and jewellery.", action: "Explore the Academy", href: "/academy", label: "LEARNING" },
  { number: "02", title: "I work in the industry", text: "Develop professional knowledge, skills and credentials.", action: "Explore knowledge", href: "/knowledge", label: "PROFESSIONAL GROWTH" },
  { number: "03", title: "I run a jewellery business", text: "Discover the systems, practices and intelligence behind better operations.", action: "Explore the ecosystem", href: "#ecosystem", label: "BUSINESS" },
  { number: "04", title: "I want to connect", text: "Explore the wider world of sourcing, manufacturing, trade and industry networks.", action: "See what is inside", href: "#ecosystem", label: "INDUSTRY NETWORK" },
];

const learning = [
  { title: "Diamond Fundamentals", detail: "Understand diamond identity, the 4Cs and responsible terminology.", code: "DIAMONDS", mark: "D" },
  { title: "Gold Purity & Alloys", detail: "Explore karatage, fineness, jewellery alloys and assay principles.", code: "PRECIOUS METALS", mark: "Au" },
  { title: "Gemstone Fundamentals", detail: "Learn about gem materials, durability, treatments and disclosure.", code: "COLOURED GEMSTONES", mark: "G" },
];

const pillars = [
  { title: "Knowledge", text: "Courses, reference guides and technical learning.", links: "Academy · Knowledge Library" },
  { title: "Professional growth", text: "Skills, assessments, credentials and career development.", links: "Learning paths · Credentials" },
  { title: "Industry ecosystem", text: "Sourcing, manufacturing, retail, trade and services.", links: "Discover · Connect · Trade" },
  { title: "Intelligence & trust", text: "Research, business tools, provenance and responsible disclosure.", links: "Research · Tools · Verification" },
];

export default function Home() {
  return (
    <main className="home">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Gemversity home"><span className="brand-symbol">G</span><span className="brand-name">GEMVERSITY<small>THE GLOBAL GEMS & JEWELLERY ECOSYSTEM</small></span></a>
        <nav className="main-nav" aria-label="Main navigation"><a href="/academy">Academy</a><a href="/knowledge">Knowledge</a><a href="#ecosystem">Explore the industry</a></nav>
        <div className="nav-actions"><a className="nav-login" href="/login">Sign in</a><a className="nav-cta" href="/academy">Start exploring <span>↗</span></a></div>
      </header>

      <section className="home-hero">
        <div className="hero-content">
          <div className="hero-kicker"><span /> A NEW WAY TO EXPERIENCE THE INDUSTRY</div>
          <h1>The world of gems<br />and jewellery, <em>connected.</em></h1>
          <p className="hero-lede">One digital ecosystem to learn, grow professionally and connect with the people, knowledge and opportunities shaping our industry.</p>
          <div className="hero-buttons"><a className="btn btn-gold" href="/academy">Explore Gemversity <span>↗</span></a><a className="btn btn-outline" href="#how-it-works">How it works</a></div>
          <div className="hero-assurance"><span className="assurance-line" /> KNOWLEDGE FIRST. TRUST ALWAYS.</div>
        </div>
        <div className="hero-art" aria-label="Abstract faceted gemstone artwork">
          <div className="art-orbit art-orbit-one" /><div className="art-orbit art-orbit-two" />
          <div className="art-label art-label-top">GEMVERSITY / EST. FOR THE INDUSTRY</div>
          <svg viewBox="0 0 520 520" role="img" aria-label="A sculptural faceted gemstone">
            <defs><linearGradient id="stoneA" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#f4e8ca"/><stop offset="1" stopColor="#b18c4d"/></linearGradient><linearGradient id="stoneB" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d7c39b"/><stop offset="1" stopColor="#725d3d"/></linearGradient><linearGradient id="stoneC" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fff8e8"/><stop offset="1" stopColor="#c8ae7a"/></linearGradient></defs>
            <polygon points="260,34 405,116 450,270 260,476 70,270 115,116" fill="#bda77e" stroke="#e8d8b5" strokeWidth="2"/>
            <polygon points="260,34 333,116 260,270 187,116" fill="url(#stoneC)" stroke="#e9d8b5"/>
            <polygon points="115,116 187,116 260,270 70,270" fill="#d5c39f" stroke="#e9d8b5"/>
            <polygon points="333,116 405,116 450,270 260,270" fill="url(#stoneB)" stroke="#e9d8b5"/>
            <polygon points="70,270 260,270 260,476" fill="#eee2c9" stroke="#e9d8b5"/>
            <polygon points="260,270 450,270 260,476" fill="url(#stoneA)" stroke="#e9d8b5"/>
            <polygon points="187,116 333,116 260,270" fill="#fff9ec" stroke="#e9d8b5"/>
          </svg>
          <div className="art-label art-label-bottom">LEARN <i/> DISCOVER <i/> CONNECT</div>
        </div>
        <div className="hero-side-note">A GLOBAL PLATFORM<br/>FOR A CONNECTED INDUSTRY</div>
      </section>

      <section className="journey-section" id="how-it-works">
        <div className="section-intro"><div><p className="eyebrow">FIND YOUR WAY IN</p><h2>What brings you<br/><em>to Gemversity?</em></h2></div><p>Start with what you need today. Your journey can grow as your knowledge, career or business evolves.</p></div>
        <div className="journey-grid">
          {journeys.map((item) => <article className="journey-card" key={item.number}><div className="journey-top"><span>{item.number}</span><small>{item.label}</small></div><h3>{item.title}</h3><p>{item.text}</p><a href={item.href}>{item.action}<b>↗</b></a></article>)}
        </div>
      </section>

      <section className="learning-section">
        <div className="section-intro"><div><p className="eyebrow">THE GEMVERSITY ACADEMY</p><h2>Build knowledge.<br/><em>Build your future.</em></h2></div><div className="intro-action"><p>Clear learning pathways for the materials, skills and standards at the heart of the gems and jewellery world.</p><a href="/academy" className="underlined-link">Visit the Academy ↗</a></div></div>
        <div className="learning-grid">{learning.map((item, index) => <article className="learning-card" key={item.code}><div className="learning-visual"><span className="learning-number">0{index+1}</span><span className="learning-glyph">{item.mark}</span><span className="learning-code">{item.code}</span></div><div className="learning-copy"><p>{item.code}</p><h3>{item.title}</h3><span>{item.detail}</span><a href="/academy">Explore learning path <b>↗</b></a></div></article>)}</div>
        <div className="learning-note"><span className="note-mark">i</span><p>Courses are released only after their learning content and assessments complete the required academic review.</p></div>
      </section>

      <section className="ecosystem-section" id="ecosystem">
        <div className="ecosystem-heading"><p className="eyebrow">BEYOND EDUCATION</p><h2>One industry.<br/><em>Many connected worlds.</em></h2><p>Gemversity brings the industry's knowledge, people and business disciplines into one coherent digital environment.</p></div>
        <div className="pillar-list">{pillars.map((p,index)=><article className="pillar" key={p.title}><span>0{index+1}</span><div><h3>{p.title}</h3><p>{p.text}</p><small>{p.links}</small></div><b>↗</b></article>)}</div>
      </section>

      <section className="trust-section"><div className="trust-emblem">G</div><div><p className="eyebrow">THE GEMVERSITY PRINCIPLE</p><h2>Trust is not a feature.<br/><em>It is the foundation.</em></h2><p>Technical knowledge should be traceable. Credentials should mean exactly what they claim. Business information should be transparent. We are building the platform around those principles.</p></div><a href="/knowledge">Our knowledge standard ↗</a></section>

      <footer className="site-footer"><a className="brand footer-brand" href="/"><span className="brand-symbol">G</span><span className="brand-name">GEMVERSITY<small>THE GLOBAL GEMS & JEWELLERY ECOSYSTEM</small></span></a><p>Learn the industry. Earn your credentials. Trade with confidence.</p><div><a href="/academy">Academy</a><a href="/knowledge">Knowledge</a><a href="/login">Sign in</a></div><small>Platform in development</small></footer>
    </main>
  );
}
