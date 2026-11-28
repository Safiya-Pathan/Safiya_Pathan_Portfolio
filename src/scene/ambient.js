// Shared, per-frame values that many objects read (kept out of React state on purpose).
// `cur` eases toward the preset for the chosen time of day and season, so switching is a smooth fade.
import * as THREE from 'three';

const c = (hex) => new THREE.Color(hex);

export const TIME_PRESETS = {
  day: { daylight: 1.6, sunY: 0.64, sunVis: 1, top: c('#6aa3e6'), hor: c('#d3e6f6'), glow: c('#fff4dc'), glowAmt: 0.55, sun: c('#fff0d6'), sunI: 1.6, amb: 0.5, lamp: 0.3, city: 0.04, stars: 0 },
  afternoon: { daylight: 1.2, sunY: 0.56, sunVis: 1, top: c('#5b8bd4'), hor: c('#ffd6a6'), glow: c('#ffcf8a'), glowAmt: 0.8, sun: c('#ffd29a'), sunI: 1.7, amb: 0.4, lamp: 0.45, city: 0.08, stars: 0 },
  sunset: { daylight: 0.15, sunY: 0.46, sunVis: 0.9, top: c('#54418c'), hor: c('#ff8c85'), glow: c('#ff9a70'), glowAmt: 0.9, sun: c('#ffae78'), sunI: 3.2, amb: 0.18, lamp: 1, city: 0.28, stars: 0 },
  night: { daylight: 0, sunY: 0.2, sunVis: 0, top: c('#141235'), hor: c('#3d2459'), glow: c('#9d90ff'), glowAmt: 0.25, sun: c('#8270d0'), sunI: 1.0, amb: 0.14, lamp: 1.35, city: 0.95, stars: 0.6 },
  midnight: { daylight: 0, sunY: 0.2, sunVis: 0, top: c('#05050f'), hor: c('#180f2c'), glow: c('#aab2ff'), glowAmt: 0.15, sun: c('#5c5ca8'), sunI: 0.55, amb: 0.1, lamp: 1.5, city: 0.55, stars: 1 }
};

export const SEASON_PRESETS = {
  spring: { sunDisc: 0, rain: 0, snow: 0, petals: 1, leaves: 0, clouds: 0.3, tint: c('#ffe3f0') },
  summer: { sunDisc: 1, rain: 0, snow: 0, petals: 0, leaves: 0, clouds: 0.12, tint: c('#fff1d6') },
  monsoon: { sunDisc: 0, rain: 1, snow: 0, petals: 0, leaves: 0, clouds: 0.9, tint: c('#cfd6e6') },
  fall: { sunDisc: 0, rain: 0, snow: 0, petals: 0, leaves: 1, clouds: 0.4, tint: c('#ffd9b0') },
  winter: { sunDisc: 0, rain: 0, snow: 1, petals: 0, leaves: 0, clouds: 0.55, tint: c('#e3ecff') }
};

const clone = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v?.isColor ? v.clone() : v]));

export const ambient = {
  cur: { ...clone(TIME_PRESETS.sunset), ...clone(SEASON_PRESETS.monsoon) },
  look: new THREE.Vector3(0.1, 1.25, -2) // where the camera is looking; depth of field focuses here
};

// Ease every value toward the presets; `k` is the blend for this frame (0..1).
export function blendAmbient(time, season, k) {
  const target = { ...TIME_PRESETS[time], ...SEASON_PRESETS[season] };
  for (const key in target) {
    const v = target[key];
    if (v.isColor) ambient.cur[key].lerp(v, k);
    else ambient.cur[key] += (v - ambient.cur[key]) * k;
  }
}
