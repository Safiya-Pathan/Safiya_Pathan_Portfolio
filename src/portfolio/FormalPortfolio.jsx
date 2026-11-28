import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowCircle } from '../ui/Icons.jsx';
import { profile, projects, experiences, certificates, skills } from '../content.js';

// The formal portfolio: one professional, scrollable page opened from the studio's right monitor.
const NAV = [
  ['about', 'About'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['achievements', 'Achievements'],
  ['skills', 'Skills'],
  ['contact', 'Contact']
];

function useActiveSection() {
  const [active, setActive] = useState('about');
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    NAV.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);
  return active;
}

function Section({ id, num, title, children }) {
  return (
    <section id={id} className="f-section">
      <header className="f-section-head">
        <span className="f-num">{num}</span>
        <h2>{title}</h2>
      </header>
      {children}
    </section>
  );
}

export default function FormalPortfolio() {
  const active = useActiveSection();
  const [zoom, setZoom] = useState(null);

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setZoom(null);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);

  return (
    <div className="formal">
      <header className="f-top">
        <a className="f-brand" href="#about">Safiya Pathan</a>
        <nav aria-label="Sections">
          {NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={active === id ? 'on' : ''}>{label}</a>
          ))}
        </nav>
        <a className="f-back" href="./index.html"><ChevronLeft size={15} /> Back to the studio</a>
      </header>

      <main>
        {/* ---------- hero ---------- */}
        <section id="about" className="f-hero">
          <div className="f-hero-text">
            <p className="f-kicker">Formal portfolio</p>
            <h1>Safiya Pathan</h1>
            <p className="f-role">{profile.role} · {profile.place}</p>
            <p className="f-focus">{profile.focus}</p>
            <p className="f-summary">{profile.summary || profile.intro}</p>
            <p className="f-summary">{profile.business}</p>
            <div className="f-actions">
              <a className="f-btn dark" href={profile.gmail} target="_blank" rel="noreferrer">Get in touch</a>
              <a className="f-btn" href={profile.resume} target="_blank" rel="noreferrer">Download <strong>RESUME</strong></a>
              <span className="f-status"><i />{profile.status}</span>
            </div>
          </div>
          <figure className="f-portrait">
            <img src="./images/portrait-formal.webp" alt="Portrait of Safiya Pathan" />
          </figure>
          <dl className="f-facts">
            <div><dt>Degree</dt><dd>{profile.degree}</dd></div>
            <div><dt>Institution</dt><dd>{profile.institution}</dd></div>
            <div><dt>Years</dt><dd>{profile.years}</dd></div>
            <div><dt>GPA</dt><dd>{profile.gpa} / 10</dd></div>
          </dl>
        </section>

        {/* ---------- experience ---------- */}
        <Section id="experience" num="01" title="Leadership & experience">
          <ol className="f-timeline">
            {experiences.map((x) => (
              <li key={x.role}>
                <span className="f-year">{x.year}</span>
                <div>
                  <h3>{x.role}</h3>
                  <p className="f-org">{x.place}</p>
                  <p>{x.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        {/* ---------- projects ---------- */}
        <Section id="projects" num="02" title="Projects">
          <div className="f-projects">
            {projects.map((p) => (
              <article key={p.id} className="f-card">
                <p className="f-tag">{p.tag} · {p.year}</p>
                <h3>{p.title}</h3>
                <p className="f-lede">{p.summary}</p>
                <ul>{p.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                <p className="f-tools">{p.tools.join(' · ')}</p>
                {p.link && <a className="f-link" href={p.link} target="_blank" rel="noreferrer">Visit {p.title} <ArrowCircle size={16} /></a>}
              </article>
            ))}
          </div>
        </Section>

        {/* ---------- achievements ---------- */}
        <Section id="achievements" num="03" title="Achievements & certificates">
          <div className="f-certs">
            {certificates.map((c) => (
              <button key={c.title} className="f-cert" onClick={() => setZoom(c)}>
                <img src={c.image} alt={`${c.title} certificate`} loading="lazy" />
                <span className="f-cert-title">{c.title}</span>
                <span className="f-cert-org">{c.org} · {c.year}</span>
              </button>
            ))}
          </div>
        </Section>

        {/* ---------- skills ---------- */}
        <Section id="skills" num="04" title="Skills">
          <div className="f-skills">
            {skills.map((s) => (
              <div key={s.name}>
                <h3>{s.name}</h3>
                <p>{s.note}</p>
              </div>
            ))}
          </div>
          <div className="f-venture">
            <img src="./images/artistry-coded-logo.png" alt="Artistry Coded logo" />
            <div>
              <p className="f-tag">Venture</p>
              <h3>Artistry Coded</h3>
              <p>A handmade creative business I founded and run: design, making, packing and logistics, with 50+ deliveries and every customer conversation handled personally.</p>
              <a className="f-link" href={profile.artistry} target="_blank" rel="noreferrer">Visit Artistry Coded <ArrowCircle size={16} /></a>
            </div>
          </div>
        </Section>

        {/* ---------- contact ---------- */}
        <Section id="contact" num="05" title="Contact">
          <div className="f-contact">
            <p className="f-lede">{profile.seeking}</p>
            <ul>
              <li><span>Email</span><a href={profile.gmail} target="_blank" rel="noreferrer">{profile.email}</a></li>
              <li><span>LinkedIn</span><a href={profile.linkedin} target="_blank" rel="noreferrer">linkedin.com/in/safiyapathan12</a></li>
              <li><span>GitHub</span><a href={profile.github} target="_blank" rel="noreferrer">github.com/Safiya-Pathan</a></li>
              <li><span>YouTube</span><a href={profile.youtube} target="_blank" rel="noreferrer">@SafiyaTheGreat</a></li>
              <li><span>Location</span><p>{profile.place}</p></li>
            </ul>
          </div>
        </Section>
      </main>

      <footer className="f-foot">
        <span>© 2026 Safiya Pathan</span>
        <a href="./index.html">Explore Inside Safiya’s World <ChevronRight size={15} /></a>
      </footer>

      {zoom && (
        <div className="f-zoom" role="dialog" aria-label={zoom.title} onClick={() => setZoom(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={zoom.image} alt={zoom.title} />
            <figcaption>
              <strong>{zoom.title}</strong> · {zoom.org} · {zoom.year}
              {zoom.file && <a href={zoom.file} target="_blank" rel="noreferrer">Open PDF <ArrowCircle size={15} /></a>}
              <button onClick={() => setZoom(null)}>Close</button>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
