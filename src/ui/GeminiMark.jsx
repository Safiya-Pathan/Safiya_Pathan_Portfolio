import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

// A small white zodiac wheel with the Gemini glyph at its centre (drawn here as SVG).
function Wheel() {
  const ticks = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);
  const stars = [
    [14, 13, 1.6], [33, 11, 1.2], [36, 30, 1.4], [12, 33, 1.1], [27, 37, 1.3], [9, 22, 0.9], [38, 20, 0.9]
  ];
  return (
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        <circle cx="24" cy="24" r="22" strokeWidth="1" opacity="0.9" />
        <circle cx="24" cy="24" r="17" strokeWidth="0.6" opacity="0.55" />
        {ticks.map((a, i) => (
          <line key={i} x1={24 + Math.cos(a) * 17} y1={24 + Math.sin(a) * 17} x2={24 + Math.cos(a) * 22} y2={24 + Math.sin(a) * 22} strokeWidth="0.6" opacity="0.55" />
        ))}
        {ticks.map((a, i) => (
          <circle key={'d' + i} cx={24 + Math.cos(a + Math.PI / 12) * 19.5} cy={24 + Math.sin(a + Math.PI / 12) * 19.5} r="0.7" fill="currentColor" stroke="none" opacity="0.7" />
        ))}
        {/* Gemini ♊: two pillars joined by curved bars */}
        <g strokeWidth="2" strokeLinecap="round">
          <path d="M15.5 15.5 Q24 19 32.5 15.5" />
          <path d="M15.5 32.5 Q24 29 32.5 32.5" />
          <line x1="20.2" y1="17.6" x2="20.2" y2="30.4" />
          <line x1="27.8" y1="17.6" x2="27.8" y2="30.4" />
        </g>
      </g>
      {stars.map(([x, y, r], i) => (
        <path key={i} d={`M${x} ${y - r * 2}L${x + r * 0.5} ${y - r * 0.5}L${x + r * 2} ${y}L${x + r * 0.5} ${y + r * 0.5}L${x} ${y + r * 2}L${x - r * 0.5} ${y + r * 0.5}L${x - r * 2} ${y}L${x - r * 0.5} ${y - r * 0.5}Z`} fill="currentColor" opacity="0.85" />
      ))}
    </svg>
  );
}

export default function GeminiMark() {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  useEffect(() => {
    if (!open) return;
    const close = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('pointerdown', close);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <span className="gemini" ref={ref}>
      <button className="gemini-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Gemini: show birthday">
        <Wheel />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="gemini-pop glass"
            role="status"
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.25 } }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.15 } }}
          >
            <span className="kicker">Born</span>
            <strong>28 May 2005</strong>
            <span>Gemini ♊ · an air sign</span>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
