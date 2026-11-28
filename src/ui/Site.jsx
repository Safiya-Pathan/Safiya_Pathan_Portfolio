import React, { useState } from 'react';
import { ArrowCircle, ChevronUp } from './Icons.jsx';
import { motion } from 'framer-motion';
import { useStudio } from '../store.js';
import { profile, projects, experiences, certificates, skills, memories, memoryCategories, poem } from '../content.js';

// After the studio tour the page keeps scrolling into a regular website, with the room dimmed behind it.
const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }
};

function Section({ id, kicker, title, children }) {
  return (
    <motion.section id={id} className="site-section" {...reveal}>
      <p className="kicker">{kicker}</p>
      <h2>{title}</h2>
      {children}
    </motion.section>
  );
}

// Clicking the empty space around the content (not a card, link or text) returns to the studio.
const EMPTY = ['site', 'site-inner', 'site-section', 'site-hero', 'site-foot'];
function backToStudio(e) {
  if (!EMPTY.some((c) => e.target.classList?.contains(c))) return;
  window.scrollTo({ top: 0, behavior: useStudio.getState().reduced ? 'auto' : 'smooth' });
}

export default function Site() {
  const setPick = useStudio((s) => s.setPick);
  const [cat, setCat] = useState('All');
  const shown = memories.filter((m) => cat === 'All' || m.cat === cat);
  return (
    <main className="site" onClick={backToStudio}>
      <div className="site-inner">
        <motion.header className="site-hero" {...reveal}>
          <p className="kicker">Beyond the studio</p>
          <h1>
            The story, <em>in full.</em>
          </h1>
          <p className="lede">{profile.intro}</p>
        </motion.header>

        <Section id="about" kicker="About" title={<>Engineer. Speaker. <em>Builder of ideas.</em></>}>
          <div className="two-col">
            <div>
              <p className="lede">{profile.business}</p>
              <p className="lede">{profile.seeking}</p>
            </div>
            <dl className="facts">
              <div><dt>Studying</dt><dd>{profile.degree}</dd></div>
              <div><dt>Where</dt><dd>{profile.institution}</dd></div>
              <div><dt>When</dt><dd>{profile.years} · GPA {profile.gpa}</dd></div>
              <div><dt>Based in</dt><dd>{profile.place}</dd></div>
            </dl>
          </div>
          <ul className="skills grid3">
            {skills.map((s) => (
              <li key={s.name}>
                <strong>{s.name}</strong>
                <span>{s.note}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="work" kicker="Projects" title={<>Things I’ve <em>built.</em></>}>
          <div className="cards">
            {projects.map((p) => (
              <article key={p.id} className="card">
                <p className="tag">{p.tag} · {p.year}</p>
                <h3>{p.title}</h3>
                <p>{p.summary}</p>
                <ul className="points">
                  {p.points.map((x) => <li key={x}>{x}</li>)}
                </ul>
                <div className="chips">{p.tools.map((t) => <span key={t}>{t}</span>)}</div>
                {p.link && <a className="btn small" href={p.link} target="_blank" rel="noreferrer">Visit <ArrowCircle size={15} /></a>}
              </article>
            ))}
          </div>
        </Section>

        <Section id="leadership" kicker="Leadership & service" title={<>Rooms I’ve <em>spoken in.</em></>}>
          <ol className="timeline wide">
            {experiences.map((x) => (
              <li key={x.role}>
                <span className="y">{x.year}</span>
                <div>
                  <strong>{x.role}</strong>
                  <span className="place">{x.place}</span>
                  <p>{x.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="achievements" kicker="Achievements" title={<>Moments I <em>earned.</em></>}>
          <div className="cert-grid wide">
            {certificates.map((c) => (
              <button key={c.title} onClick={() => setPick({ image: c.image, title: c.title, sub: `${c.org} · ${c.year}`, file: c.file })}>
                <img src={c.image} alt={`${c.title} certificate`} loading="lazy" />
                <span>{c.title}</span>
                <small>{c.org} · {c.year}</small>
              </button>
            ))}
          </div>
        </Section>

        <Section id="artistry" kicker="My small venture" title={<>Artistry <em>Coded.</em></>}>
          <div className="venture">
            <img src="./images/artistry-coded-logo.png" alt="Artistry Coded logo" />
            <p className="lede">Handmade art I design, make, pack and ship myself. More than 50 deliveries so far, and every customer conversation handled personally.</p>
          </div>
          <a className="btn primary" href={profile.artistry} target="_blank" rel="noreferrer">Visit Artistry Coded <ArrowCircle size={16} /></a>
          <blockquote className="poem">
            <strong>{poem.title}</strong>
            {poem.lines.map((l) => <span key={l}>{l}</span>)}
          </blockquote>
        </Section>

        <Section id="memories" kicker="Memories" title={<>The little <em>things.</em></>}>
          <div className="filters">
            {memoryCategories.map((c) => (
              <button key={c} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>
            ))}
          </div>
          <div className="masonry wide">
            {shown.map((m) => (
              <button key={m.src} onClick={() => setPick({ image: m.src, title: m.title, sub: m.cat })}>
                <img src={m.src} alt={m.title} loading="lazy" />
                <span>{m.title}</span>
              </button>
            ))}
          </div>
        </Section>

        <Section id="contact" kicker="Say hello" title={<>Let’s build <em>something.</em></>}>
          <p className="lede">If you have a good problem in embedded systems, IoT, product, business development or marketing, I’d love to hear about it.</p>
          <div className="cta">
            <a className="btn primary" href={profile.gmail} target="_blank" rel="noreferrer">{profile.email}</a>
            <a className="btn" href={profile.resume} target="_blank" rel="noreferrer">Download <strong>RESUME</strong></a>
            <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowCircle size={15} /></a>
            <a className="btn" href={profile.github} target="_blank" rel="noreferrer">GitHub <ArrowCircle size={15} /></a>
            <a className="btn" href={profile.youtube} target="_blank" rel="noreferrer">YouTube <ArrowCircle size={15} /></a>
          </div>
        </Section>

        <footer className="site-foot">
          <span>© 2026 Safiya Pathan · Nagpur, India</span>
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to the studio <ChevronUp size={15} /></button>
        </footer>
      </div>
    </main>
  );
}
