import React, { useEffect, useRef, useState } from 'react';
import { boldResume } from './Bold.jsx';
import { ChevronDown, ChevronLeft, ChevronRight, Menu, Close, Sun, CloudSun, Sunset, Moon, MoonStars, Flower, Rain, Leaf, Snowflake } from './Icons.jsx';
import { AnimatePresence, motion } from 'framer-motion';
import { useProgress } from '@react-three/drei';
import { STOPS, progressForStop, stopIndexForProgress } from '../stops.js';
import { useStudio, TIMES, SEASONS } from '../store.js';
import { trackMax, tourProgress } from '../scroll.js';
import GeminiMark from './GeminiMark.jsx';
import { profile } from '../content.js';
import Panels from './Panels.jsx';

const HINTS = {
  desk: 'Four projects live on the centre screen.',
  shelf: 'Plushies, books and the tools I work with.',
  tablet: 'My small venture, and the art behind it.',
  wall: 'Certificates and moments I earned.',
  memories: 'The people, the cats and the little things.',
  drawer: 'RESUME in the top drawer. Say hello.'
};

const TOUCH = typeof window !== 'undefined' && window.matchMedia?.('(hover: none)').matches;

export function scrollToStop(i, smooth = true) {
  const reduced = useStudio.getState().reduced;
  window.scrollTo({ top: progressForStop(i) * trackMax(), behavior: smooth && !reduced ? 'smooth' : 'auto' });
}

function scrollToSection(id) {
  useStudio.getState().setFocus(null);
  document.getElementById(id)?.scrollIntoView({ behavior: useStudio.getState().reduced ? 'auto' : 'smooth' });
}

function Loader() {
  const { progress } = useProgress();
  const ready = useStudio((s) => s.ready);
  const done = ready && progress >= 100;
  return (
    <AnimatePresence>
      {!done && (
        <motion.div className="loader" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.9, delay: 0.3 } }}>
          <p className="loader-kicker">✦ Inside Safiya’s World</p>
          <p className="loader-line">Turning on the lamps…</p>
          <div className="loader-bar">
            <i style={{ transform: `scaleX(${Math.max(0.04, progress / 100)})` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Tooltip() {
  const hovered = useStudio((s) => s.hovered);
  const focus = useStudio((s) => s.focus);
  const ref = useRef();
  useEffect(() => {
    const move = (e) => {
      if (!ref.current) return;
      const x = Math.min(e.clientX + 18, window.innerWidth - 260);
      const y = Math.min(e.clientY + 20, window.innerHeight - 90);
      ref.current.style.transform = `translate(${x}px, ${y}px)`;
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);
  return (
    <div ref={ref} className="tooltip-anchor" aria-hidden="true">
      <AnimatePresence>
        {hovered && !focus && (
          <motion.div
            key={hovered.id}
            className="tooltip glass"
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: 0.12, duration: 0.25 } }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
          >
            <strong>{hovered.title}</strong>
            <span>{boldResume(hovered.line)}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Rail() {
  const stop = useStudio((s) => s.stop);
  const inSite = useStudio((s) => s.inSite);
  if (inSite) return null;
  return (
    <nav className="rail" aria-label="Rooms of the studio">
      {STOPS.map((s, i) => (
        <button key={s.id} className={i === stop ? 'on' : ''} onClick={() => scrollToStop(i)} aria-current={i === stop ? 'step' : undefined}>
          <span className="rail-label">{boldResume(s.label)}</span>
          <i />
        </button>
      ))}
    </nav>
  );
}

function Intro() {
  const stop = useStudio((s) => s.stop);
  const focus = useStudio((s) => s.focus);
  const inSite = useStudio((s) => s.inSite);
  return (
    <AnimatePresence>
      {stop === 0 && !focus && !inSite && (
        <motion.section
          className="intro"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.9, delay: 0.3, ease: [0.2, 0.8, 0.2, 1] } }}
          exit={{ opacity: 0, y: -16, transition: { duration: 0.4 } }}
        >
          <p className="kicker">{profile.focus}</p>
          <h1>
            Safiya <em>Pathan</em>
          </h1>
          <p className="role">{profile.role} · {profile.place}</p>
          <p className="lede">{profile.intro}</p>
          <div className="cta">
            <button className="btn primary" onClick={() => scrollToStop(1)}>Step inside <ChevronDown size={16} /></button>
            <a className="btn" href={profile.resume} target="_blank" rel="noreferrer"><strong>RESUME</strong></a>
          </div>
          <p className="scroll-hint">Scroll to walk through the studio · {TOUCH ? 'tap' : 'hover'} anything</p>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

function Caption() {
  const stop = useStudio((s) => s.stop);
  const focus = useStudio((s) => s.focus);
  const setFocus = useStudio((s) => s.setFocus);
  const s = STOPS[stop];
  const inSite = useStudio((s) => s.inSite);
  return (
    <AnimatePresence mode="wait">
      {stop > 0 && !focus && !inSite && (
        <motion.div
          key={s.id}
          className="caption glass"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.35 } }}
          exit={{ opacity: 0, y: 8, transition: { duration: 0.2 } }}
        >
          <span className="count">
            {String(stop + 1).padStart(2, '0')} / {String(STOPS.length).padStart(2, '0')}
          </span>
          <h2>{boldResume(s.label)}</h2>
          <p>{boldResume(HINTS[s.id])}</p>
          <div className="caption-actions">
            <button className="btn primary small" onClick={() => setFocus(s.focus)}>
              Open <ChevronRight size={15} />
            </button>
            <span className="step-btns">
              <button className="step" onClick={() => scrollToStop(stop - 1)} aria-label="Previous stop"><ChevronLeft size={18} /></button>
              <button className="step" onClick={() => scrollToStop(Math.min(STOPS.length - 1, stop + 1))} aria-label="Next stop" disabled={stop === STOPS.length - 1}><ChevronRight size={18} /></button>
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const TIME_LABEL = {
  day: <><Sun size={15} /> Day</>,
  afternoon: <><CloudSun size={15} /> Afternoon</>,
  sunset: <><Sunset size={15} /> Sunset</>,
  night: <><Moon size={15} /> Night</>,
  midnight: <><MoonStars size={15} /> Midnight</>
};
const SEASON_LABEL = {
  spring: <><Flower size={15} /> Spring</>,
  summer: <><Sun size={15} /> Summer</>,
  monsoon: <><Rain size={15} /> Monsoon</>,
  fall: <><Leaf size={15} /> Fall</>,
  winter: <><Snowflake size={15} /> Winter</>
};

function Picker({ label, value, options, labels, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [open]);
  return (
    <div className="picker" ref={ref}>
      <button className="picker-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={`${label}: ${value}`}>
        {labels[value]} <ChevronDown size={13} className="caret" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul className="picker-menu glass" role="listbox" aria-label={label} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
            <li className="picker-title">{label}</li>
            {options.map((o) => (
              <li key={o}>
                <button role="option" aria-selected={o === value} className={o === value ? 'on' : ''} onClick={() => { onChange(o); setOpen(false); }}>
                  {labels[o]}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function TopBar() {
  const time = useStudio((s) => s.time);
  const season = useStudio((s) => s.season);
  const setTime = useStudio((s) => s.setTime);
  const setSeason = useStudio((s) => s.setSeason);
  const inSite = useStudio((s) => s.inSite);
  const [menu, setMenu] = useState(false);
  const go = (fn) => () => {
    setMenu(false);
    fn();
  };
  return (
    <header className={inSite ? 'topbar solid' : 'topbar'}>
      <div className="brand">
        <GeminiMark />
        <button className="brand-name" onClick={() => { useStudio.getState().setFocus(null); scrollToStop(0); }} aria-label="Back to the start of the studio">
          Inside Safiya’s World
        </button>
      </div>
      <nav className="top-links">
        <Picker label="Time of day" value={time} options={TIMES} labels={TIME_LABEL} onChange={setTime} />
        <Picker label="Season" value={season} options={SEASONS} labels={SEASON_LABEL} onChange={setSeason} />
        <span className="status"><i />{profile.status}</span>
        <button onClick={() => scrollToSection('about')}>About</button>
        <button onClick={() => scrollToSection('work')}>Work</button>
        <a href={profile.resume} target="_blank" rel="noreferrer"><strong>RESUME</strong></a>
        <button onClick={() => scrollToSection('contact')}>Contact</button>
        <button className="menu-btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label={menu ? 'Close menu' : 'Open menu'}>
          {menu ? <Close size={20} /> : <Menu size={20} />}
        </button>
      </nav>
      <AnimatePresence>
        {menu && (
          <motion.nav className="phone-menu glass" aria-label="Menu" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            <span className="status"><i />{profile.status}</span>
            <button onClick={go(() => scrollToSection('about'))}>About <ChevronRight size={16} /></button>
            <button onClick={go(() => scrollToSection('work'))}>Work <ChevronRight size={16} /></button>
            <a href={profile.resume} target="_blank" rel="noreferrer" onClick={() => setMenu(false)}><strong>RESUME</strong> <ChevronRight size={16} /></a>
            <button onClick={go(() => scrollToSection('contact'))}>Contact <ChevronRight size={16} /></button>
            <a href="./portfolio.html">Formal portfolio <ChevronRight size={16} /></a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

// Know when the visitor has scrolled past the tour into the website.
function useInSite() {
  useEffect(() => {
    const check = () => {
      const st = useStudio.getState();
      const inSite = window.scrollY > trackMax() + window.innerHeight * 0.15;
      if (inSite !== st.inSite) st.setInSite(inSite);
      const stop = stopIndexForProgress(tourProgress());
      if (stop !== st.stop) st.setStop(stop);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);
}

function useKeys() {
  useEffect(() => {
    const onKey = (e) => {
      const st = useStudio.getState();
      if (e.target.closest?.('input, textarea')) return;
      if (e.key === 'Escape') {
        // step back one level: photo, then panel, then zoom out to the whole room
        if (st.pick) st.setPick(null);
        else if (st.focus) st.setFocus(null);
        else if (st.inSite || st.stop > 0) scrollToStop(0);
        return;
      }
      if (st.focus || st.pick || st.inSite) return;
      if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) {
        e.preventDefault();
        scrollToStop(Math.min(STOPS.length - 1, st.stop + 1));
      } else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        scrollToStop(Math.max(0, st.stop - 1));
      } else if (/^[1-7]$/.test(e.key)) {
        scrollToStop(Number(e.key) - 1);
      } else if (e.key === 'Enter' && STOPS[st.stop].focus) {
        st.setFocus(STOPS[st.stop].focus);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}

// While a panel is open the page can't scroll; opening one also moves the scroll to its stop.
function useFocusScroll() {
  const focus = useStudio((s) => s.focus);
  useEffect(() => {
    if (focus) {
      const i = STOPS.findIndex((s) => s.focus === focus);
      if (i >= 0 && i !== useStudio.getState().stop) scrollToStop(i, false);
    }
    document.documentElement.classList.toggle('locked', !!focus);
  }, [focus]);
}

export default function Overlay() {
  useInSite();
  useKeys();
  useFocusScroll();
  return (
    <div className="overlay">
      <TopBar />
      <Intro />
      <Caption />
      <Rail />
      <Tooltip />
      <Panels />
      <Loader />
    </div>
  );
}
