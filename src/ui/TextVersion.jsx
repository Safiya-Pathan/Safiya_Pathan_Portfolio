import React from 'react';
import { ChevronLeft } from './Icons.jsx';
import { profile, projects, experiences, certificates, skills, memories, poem } from '../content.js';

// The whole portfolio as a plain, accessible page: for screen readers, no-WebGL browsers and printing.
export default function TextVersion({ noWebGL = false }) {
  return (
    <main className="text-version">
      <header>
        <p className="kicker">✦ Inside Safiya’s World · text version</p>
        <h1>{profile.name}</h1>
        <p className="role">{profile.role} · {profile.focus} · {profile.place}</p>
        <p>{profile.intro}</p>
        <p>
          {noWebGL ? 'This browser can’t show the 3D studio, so here is everything as text. ' : ''}
          {!noWebGL && <a href="#"><ChevronLeft size={15} /> Back to the 3D studio</a>}
        </p>
        <p className="links">
          <a href={profile.gmail} target="_blank" rel="noreferrer">{profile.email}</a> · <a href={profile.resume}><strong>RESUME</strong> (PDF)</a> · <a href={profile.linkedin}>LinkedIn</a> · <a href={profile.github}>GitHub</a> · <a href={profile.youtube}>YouTube</a> · <a href={profile.artistry}>Artistry Coded</a>
        </p>
      </header>

      <section>
        <h2>Education</h2>
        <p>{profile.degree}, {profile.institution}, {profile.years}. GPA {profile.gpa}.</p>
        <p>{profile.seeking}</p>
      </section>

      <section>
        <h2>Projects</h2>
        {projects.map((p) => (
          <article key={p.id}>
            <h3>{p.title} <small>{p.tag} · {p.year}</small></h3>
            <p>{p.summary}</p>
            <ul>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="tools">{p.tools.join(' · ')}</p>
            {p.link && <p><a href={p.link}>Visit Artistry Coded</a></p>}
          </article>
        ))}
      </section>

      <section>
        <h2>Leadership and service</h2>
        {experiences.map((x) => (
          <article key={x.role}>
            <h3>{x.role} <small>{x.place} · {x.year}</small></h3>
            <p>{x.note}</p>
          </article>
        ))}
      </section>

      <section>
        <h2>Certificates</h2>
        <ul className="certs">
          {certificates.map((c) => (
            <li key={c.title}>
              <a href={c.file || c.image}>{c.title}</a>, {c.org}, {c.year}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Skills</h2>
        <ul>{skills.map((s) => <li key={s.name}><strong>{s.name}:</strong> {s.note}</li>)}</ul>
      </section>

      <section>
        <h2>{poem.title}</h2>
        <p className="poem">{poem.lines.map((l) => <span key={l}>{l}<br /></span>)}</p>
      </section>

      <section>
        <h2>Memories</h2>
        <div className="grid">
          {memories.map((m) => (
            <figure key={m.src}>
              <img src={m.src} alt={m.title} loading="lazy" />
              <figcaption>{m.title}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </main>
  );
}
