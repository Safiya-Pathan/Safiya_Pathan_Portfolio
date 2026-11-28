import { describe, it, expect } from 'vitest';
import { profile, memories, hoverLines, projects, certificates } from '../content.js';

describe('content', () => {
  it('uses Safiya\'s personal email and venture link', () => {
    expect(profile.email).toBe('safiyagpathan1211@gmail.com');
    expect(profile.artistry).toBe('https://safiya-pathan.github.io/artistry-coded/');
  });

  it('lists every memory photo once', () => {
    const srcs = memories.map((m) => m.src);
    expect(new Set(srcs).size).toBe(srcs.length);
  });

  it('has a hover line for every story object in the spec', () => {
    const ids = ['dietCoke', 'miniMeow', 'bank', 'snomo', 'muffin', 'amber', 'cuddle', 'books', 'camera', 'whiteboard', 'niggen'];
    for (const id of ids) expect(hoverLines[id]?.line, id).toBeTruthy();
    expect(hoverLines.dietCoke.line).toBe('My reset button.');
    expect(hoverLines.miniMeow.line).toBe('Chief Happiness Officer.');
    expect(hoverLines.bank.line).toBe('The first lesson I learned about money.');
    expect(hoverLines.cuddle.line).toBe('Luck for difficult days.');
  });

  it('has projects and certificates with images', () => {
    expect(projects.length).toBeGreaterThanOrEqual(3);
    for (const c of certificates) expect(c.image).toMatch(/^\.\/images\//);
  });
});
