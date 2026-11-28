// Camera stops through the studio, in scroll order. Layout follows docs/superpowers/specs/studio-reference.webp.
// Room: floor y=0, back wall z=-3.5 (window on its left half), right wall x=4.5, left wall x=-4.5.
export const STOPS = [
  { id: 'arrival', label: 'Arrive', focus: null, pos: [0.7, 1.72, 4.7], target: [-0.05, 1.45, -2.6] },
  { id: 'desk', label: 'Projects', focus: 'projects', pos: [0.7, 1.55, -0.6], target: [0.55, 1.18, -3.3] },
  { id: 'shelf', label: 'About me', focus: 'about', pos: [0.75, 2.2, -0.75], target: [0.85, 2.42, -3.4] },
  { id: 'tablet', label: 'Artistry Coded', focus: 'artistry', pos: [-2.3, 1.78, -1.05], target: [-2.6, 0.95, -3.15] },
  { id: 'wall', label: 'Achievements', focus: 'achievements', pos: [1.35, 1.62, -0.85], target: [4.5, 1.55, -0.85] },
  { id: 'memories', label: 'Memories', focus: 'memories', pos: [1.45, 1.95, 1.25], target: [4.5, 2.05, 1.25] },
  { id: 'drawer', label: 'RESUME & contact', focus: 'contact', pos: [2.35, 1.35, -1.15], target: [3.05, 0.62, -3.0] }
];

const last = STOPS.length - 1;

export function stopIndexForProgress(p) {
  const clamped = Math.min(1, Math.max(0, p));
  return Math.round(clamped * last);
}

export function progressForStop(i) {
  return Math.min(last, Math.max(0, i)) / last;
}
