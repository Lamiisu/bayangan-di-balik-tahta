import { describe, it, expect } from 'vitest';
import { nextStep, FLOW, goTo } from '../src/systems/flow.js';

describe('flow', () => {
  it('urutan langkah sesuai desain', () => {
    expect(FLOW.map((s) => s.id)).toEqual([
      'title', 'intro', 'level1', 'cs01', 'level2', 'level3', 'cs02', 'level4', 'cs03', 'end',
    ]);
  });
  it('level1 diikuti cs01', () => {
    expect(nextStep('level1')).toEqual({ type: 'cutscene', id: 'cs01' });
  });
  it('level2 langsung ke level3', () => {
    expect(nextStep('level2')).toEqual({ type: 'level', id: 'level3' });
  });
  it('cs03 ke tamat', () => {
    expect(nextStep('cs03')).toEqual({ type: 'end', id: 'end' });
  });
  it('setelah tamat tidak ada langkah', () => {
    expect(nextStep('end')).toBeNull();
  });
  it('goTo dipanggil berkali-kali hanya memulai scene sekali', () => {
    const listeners = [];
    const started = [];
    const scene = {
      sys: {},
      cameras: { main: { fadeOut: () => {}, once: (_e, fn) => listeners.push(fn) } },
      scene: { start: (key, data) => started.push([key, data]) },
    };
    goTo(scene, 'title');
    goTo(scene, 'title');
    goTo(scene, 'title');
    listeners.forEach((fn) => fn());
    expect(started).toEqual([['Title', { id: 'title' }]]);
  });
});
