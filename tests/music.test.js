import { describe, it, expect } from 'vitest';
import { FLOW } from '../src/systems/flow.js';
import { MOODS, SCALES, moodForStep } from '../src/audio/music.js';
import { sfx, playMusic, toggleMute, isMuted, SFX_NAMES } from '../src/audio/sound.js';

describe('musik', () => {
  it('setiap langkah alur punya suasana musik', () => {
    FLOW.forEach((step) => expect(MOODS[moodForStep(step.id)], step.id).toBeDefined());
  });
  it('desa pakai slendro, arsip rahasia terasa tegang', () => {
    expect(moodForStep('level1')).toBe('desa');
    expect(moodForStep('level3')).toBe('mengendap');
    expect(MOODS.desa.scale).toBe('slendro');
  });
  it('semua nada melodi ada di tangga nadanya', () => {
    Object.entries(MOODS).forEach(([name, mood]) => {
      const size = SCALES[mood.scale].length;
      mood.melody.forEach((n) => {
        if (n === null) return;
        expect(Number.isInteger(n) && n >= 0 && n < size * 2, `${name}: ${n}`).toBe(true);
      });
      expect(mood.melody.length % 4, name).toBe(0);
    });
  });
});

describe('suara tanpa Web Audio (mis. di Node)', () => {
  it('sfx dan musik tidak melempar error', () => {
    expect(() => SFX_NAMES.forEach((n) => sfx(n))).not.toThrow();
    expect(() => playMusic('desa')).not.toThrow();
  });
  it('mute bisa di-toggle', () => {
    const before = isMuted();
    expect(toggleMute()).toBe(!before);
    expect(toggleMute()).toBe(before);
  });
});
