import React from 'react';

// Renders a plain string with every "RESUME" in bold (used for labels that come from data).
export function boldResume(text) {
  if (typeof text !== 'string' || !text.includes('RESUME')) return text;
  return text.split(/(RESUME)/).map((part, i) => (part === 'RESUME' ? <strong key={i}>RESUME</strong> : part));
}
