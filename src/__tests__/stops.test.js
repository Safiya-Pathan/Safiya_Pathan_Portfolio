import { describe, it, expect } from 'vitest';
import { STOPS, stopIndexForProgress, progressForStop } from '../stops.js';

describe('camera stops', () => {
  it('has seven stops with positions and targets', () => {
    expect(STOPS).toHaveLength(7);
    for (const s of STOPS) {
      expect(s.pos).toHaveLength(3);
      expect(s.target).toHaveLength(3);
    }
  });

  it('maps scroll progress to the nearest stop, clamped', () => {
    expect(stopIndexForProgress(0)).toBe(0);
    expect(stopIndexForProgress(1)).toBe(6);
    expect(stopIndexForProgress(-1)).toBe(0);
    expect(stopIndexForProgress(2)).toBe(6);
    expect(stopIndexForProgress(0.49)).toBe(3);
  });

  it('maps a stop back to its scroll progress', () => {
    expect(progressForStop(0)).toBe(0);
    expect(progressForStop(3)).toBe(0.5);
    expect(progressForStop(6)).toBe(1);
  });
});
