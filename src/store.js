import { create } from 'zustand';

const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const lowEnd =
  typeof navigator !== 'undefined' &&
  (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.hardwareConcurrency || 8) <= 4);

export const TIMES = ['day', 'afternoon', 'sunset', 'night', 'midnight'];
export const SEASONS = ['spring', 'summer', 'monsoon', 'fall', 'winter'];

// Start from the visitor's own clock and the Indian calendar; both can be changed in the top bar.
const params = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();

function defaultTime() {
  if (TIMES.includes(params.get('time'))) return params.get('time');
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'day';
  if (h >= 11 && h < 16) return 'afternoon';
  if (h >= 16 && h < 19) return 'sunset';
  if (h >= 19 && h < 23) return 'night';
  return 'midnight';
}
function defaultSeason() {
  if (SEASONS.includes(params.get('season'))) return params.get('season');
  const m = new Date().getMonth(); // 0 = January
  if (m === 1 || m === 2) return 'spring';
  if (m >= 3 && m <= 5) return 'summer';
  if (m >= 6 && m <= 8) return 'monsoon';
  if (m === 9 || m === 10) return 'fall';
  return 'winter';
}


export const useStudio = create((set) => ({
  time: defaultTime(),
  setTime: (time) => set({ time }),
  season: defaultSeason(),
  setSeason: (season) => set({ season }),
  inSite: false, // scrolled past the studio tour into the website sections
  setInSite: (inSite) => set({ inSite }),
  hovered: null, // { id, title, line }
  setHovered: (hovered) => set({ hovered }),
  focus: null, // 'projects' | 'about' | 'achievements' | 'artistry' | 'memories' | 'contact'
  // The résumé drawer is open exactly while the contact panel is.
  setFocus: (focus) => set({ focus, hovered: null }),
  stop: 0,
  setStop: (stop) => set({ stop }),
  quality: lowEnd ? 'low' : 'high',
  setQuality: (quality) => set({ quality }),
  reduced,
  coins: 0,
  dropCoin: () => set((s) => ({ coins: s.coins + 1 })),
  ready: false,
  setReady: () => set({ ready: true }),
  pick: null, // a certificate or memory opened full size: { image, title, sub }
  setPick: (pick) => set({ pick })
}));
