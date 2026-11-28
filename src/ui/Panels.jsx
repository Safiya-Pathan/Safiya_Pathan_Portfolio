import React, { useState } from 'react';
import { ChevronLeft, ArrowCircle } from './Icons.jsx';
import { AnimatePresence, motion } from 'framer-motion';
import { useStudio } from '../store.js';
import { profile, projects, experiences, certificates, skills, memories, memoryCategories, poem } from '../content.js';

const ease = [0.2, 0.8, 0.2, 1];

function Close({ label = 'Back to the room' }) {
  const setFocus = useStudio((s) => s.setFocus);
  return (
    <button className="close" onClick={() => setFocus(null)} aria-label={label}>
      <ChevronLeft size={15} /> {label} <kbd>Esc</kbd>
    </button>
  );
}

// ---------- the monitor app ----------
function ProjectsApp() {
  const [sel, setSel] = useState(0);
  const p = projects[sel];
  return (
    <motion.div
      className="screen-app"
      role="dialog"
      aria-label="Projects"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1, transition: { duration: 0.5, delay: 0.35, ease } }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.25 } }}
    >
      <div className="app-bar">
        <span className="dots"><i /><i /><i /></span>
        <span>safiya — projects</span>
        <Close label="Room" />
      </div>
      <div className="app-body">
        <ul className="app-list">
          {projects.map((x, i) => (
            <li key={x.id}>
              <button className={i === sel ? 'on' : ''} onClick={() => setSel(i)}>
                <span className="tag">{x.tag}</span>
                <span className="t">{x.title}</span>
                <span className="y">{x.year}</span>
              </button>
            </li>
          ))}
        </ul>
        <AnimatePresence mode="wait">
          <motion.article key={p.id} className="app-detail" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.25 }}>
            <p className="kicker">{p.tag} · {p.year}</p>
            <h2>{p.title}</h2>
            <p className="lede">{p.summary}</p>
            <ul className="points">
              {p.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            <div className="chips">
              {p.tools.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            {p.link && (
              <a className="btn primary small" href={p.link} target="_blank" rel="noreferrer">
                Visit Artistry Coded <ArrowCircle size={16} />
              </a>
            )}
          </motion.article>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ---------- side panels ----------
function Side({ kicker, title, children }) {
  return (
    <motion.aside
      className="panel glass"
      role="dialog"
      aria-label={typeof title === 'string' ? title : kicker}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0, transition: { duration: 0.55, delay: 0.2, ease } }}
      exit={{ opacity: 0, x: 30, transition: { duration: 0.25 } }}
    >
      <Close />
      <p className="kicker">{kicker}</p>
      <h2>{title}</h2>
      <div className="panel-body">{children}</div>
    </motion.aside>
  );
}

function About() {
  return (
    <Side kicker="About me" title={<>Engineer. Speaker. <em>Artist.</em></>}>
      <p className="lede">{profile.intro}</p>
      <dl className="facts">
        <div><dt>Studying</dt><dd>{profile.degree}</dd></div>
        <div><dt>Where</dt><dd>{profile.institution}</dd></div>
        <div><dt>When</dt><dd>{profile.years} · GPA {profile.gpa}</dd></div>
        <div><dt>Looking for</dt><dd>{profile.seeking}</dd></div>
      </dl>
      <h3>Tools on the desk</h3>
      <ul className="skills">
        {skills.map((s) => (
          <li key={s.name}>
            <strong>{s.name}</strong>
            <span>{s.note}</span>
          </li>
        ))}
      </ul>
      <p className="note">The plushies are real: Mr. Muffin, Snomo and Amber on the shelf, and Cuddle on the rug, have kept me company through every deadline.</p>
    </Side>
  );
}

function Achievements() {
  const setPick = useStudio((s) => s.setPick);
  return (
    <Side kicker="Inspiration wall" title={<>Moments I <em>earned.</em></>}>
      <ol className="timeline">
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
      <h3>Certificates</h3>
      <div className="cert-grid">
        {certificates.map((c) => (
          <button key={c.title} onClick={() => setPick({ image: c.image, title: c.title, sub: `${c.org} · ${c.year}`, file: c.file })}>
            <img src={c.image} alt={`${c.title} certificate`} loading="lazy" />
            <span>{c.title}</span>
            <small>{c.org} · {c.year}</small>
          </button>
        ))}
      </div>
    </Side>
  );
}

function Artistry() {
  const setPick = useStudio((s) => s.setPick);
  const art = memories.filter((m) => m.cat === 'Art');
  return (
    <Side kicker="My small venture" title={<>Artistry <em>Coded.</em></>}>
      <div className="venture">
        <img src="./images/artistry-coded-logo.png" alt="Artistry Coded logo" />
        <p className="lede">Handmade art I design, make, pack and ship myself. More than 50 deliveries so far, and every customer conversation handled personally.</p>
      </div>
      <a className="btn primary" href={profile.artistry} target="_blank" rel="noreferrer">Visit Artistry Coded <ArrowCircle size={16} /></a>
      <h3>From the sketchbook</h3>
      <div className="thumbs">
        {art.map((m) => (
          <button key={m.src} onClick={() => setPick({ image: m.src, title: m.title, sub: 'Illustration' })}>
            <img src={m.src} alt={m.title} loading="lazy" />
          </button>
        ))}
      </div>
      <blockquote className="poem">
        <strong>{poem.title}</strong>
        {poem.lines.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </blockquote>
    </Side>
  );
}

function Memories() {
  const setPick = useStudio((s) => s.setPick);
  const [cat, setCat] = useState('All');
  const list = memories.filter((m) => cat === 'All' || m.cat === cat);
  return (
    <Side kicker="Memory wall" title={<>The little <em>things.</em></>}>
      <div className="filters" role="tablist">
        {memoryCategories.map((c) => (
          <button key={c} role="tab" aria-selected={c === cat} className={c === cat ? 'on' : ''} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="masonry">
        {list.map((m) => (
          <button key={m.src} onClick={() => setPick({ image: m.src, title: m.title, sub: m.cat })}>
            <img src={m.src} alt={m.title} loading="lazy" />
            <span>{m.title}</span>
          </button>
        ))}
      </div>
    </Side>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable: the Gmail link still works */
    }
  };
  return (
    <Side kicker="Top drawer" title={<>Let’s build <em>something.</em></>}>
      <p className="lede">I’m looking for internships in embedded systems, IoT, AI, software, research and product. If you have a good problem, I’d love to hear about it.</p>
      <a className="btn primary" href={profile.resume} target="_blank" rel="noreferrer">Download <strong>RESUME</strong> (PDF)</a>
      <ul className="contact">
        <li>
          <span>Email</span>
          <a href={profile.gmail} target="_blank" rel="noreferrer">{profile.email}</a>
          <button className="copy" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
        </li>
        <li><span>LinkedIn</span><a href={profile.linkedin} target="_blank" rel="noreferrer">in/safiyapathan12 <ArrowCircle size={15} /></a></li>
        <li><span>GitHub</span><a href={profile.github} target="_blank" rel="noreferrer">Safiya-Pathan <ArrowCircle size={15} /></a></li>
        <li><span>YouTube</span><a href={profile.youtube} target="_blank" rel="noreferrer">@SafiyaTheGreat <ArrowCircle size={15} /></a></li>
        <li><span>Venture</span><a href={profile.artistry} target="_blank" rel="noreferrer">Artistry Coded <ArrowCircle size={15} /></a></li>
        <li><span>Based in</span><p>{profile.place}</p></li>
      </ul>
    </Side>
  );
}

function Lightbox() {
  const pick = useStudio((s) => s.pick);
  const setPick = useStudio((s) => s.setPick);
  return (
    <AnimatePresence>
      {pick && (
        <motion.div className="lightbox" role="dialog" aria-label={pick.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPick(null)}>
          <motion.figure initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0, transition: { duration: 0.35, ease } }} onClick={(e) => e.stopPropagation()}>
            <img src={pick.image} alt={pick.title} />
            <figcaption>
              <strong>{pick.title}</strong>
              <span>{pick.sub}</span>
              {pick.file && (
                <a href={pick.file} target="_blank" rel="noreferrer">Open PDF <ArrowCircle size={15} /></a>
              )}
              <button onClick={() => setPick(null)}>Close <kbd>Esc</kbd></button>
            </figcaption>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const SIDE = { about: About, achievements: Achievements, artistry: Artistry, memories: Memories, contact: Contact };

export default function Panels() {
  const focus = useStudio((s) => s.focus);
  const SidePanel = SIDE[focus];
  return (
    <>
      <AnimatePresence mode="wait">
        {focus === 'projects' && <ProjectsApp key="projects" />}
        {SidePanel && <SidePanel key={focus} />}
      </AnimatePresence>
      <Lightbox />
    </>
  );
}
