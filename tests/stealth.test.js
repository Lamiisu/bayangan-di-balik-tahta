import { describe, it, expect } from 'vitest';
import { inVisionCone, coneRange, resolveCaught } from '../src/systems/stealth.js';

const guard = { x: 100, y: 100, facing: 0, range: 160, fov: Math.PI / 2 };

describe('stealth', () => {
  it('titik di depan dalam jangkauan terlihat', () => {
    expect(inVisionCone(guard, { x: 200, y: 110 })).toBe(true);
  });
  it('titik di belakang tidak terlihat', () => {
    expect(inVisionCone(guard, { x: 40, y: 100 })).toBe(false);
  });
  it('titik di luar jangkauan tidak terlihat', () => {
    expect(inVisionCone(guard, { x: 300, y: 100 })).toBe(false);
  });
  it('titik di luar sudut pandang tidak terlihat', () => {
    expect(inVisionCone(guard, { x: 110, y: 200 })).toBe(false);
  });
  it('titik di balik rak tidak terlihat', () => {
    const walls = [{ x: 140, y: 80, w: 32, h: 40 }];
    expect(inVisionCone(guard, { x: 200, y: 100 }, walls)).toBe(false);
  });
  it('sudut menghadap kiri bekerja (wrap sudut)', () => {
    expect(inVisionCone({ ...guard, facing: Math.PI }, { x: 20, y: 95 })).toBe(true);
  });
  it('lilin padam mengecilkan jangkauan jadi 60%', () => {
    expect(coneRange(160, true)).toBe(96);
    expect(coneRange(160, false)).toBe(160);
  });
  it('ketahuan: kembali ke checkpoint dan item setelah checkpoint dikembalikan', () => {
    const state = {
      pos: { x: 500, y: 300 },
      inventory: ['pakaian_abdi', 'lontar'],
      pickedSinceCheckpoint: ['lontar'],
      flags: { lilin1: true },
      flagsSinceCheckpoint: ['lilin1'],
    };
    const result = resolveCaught(state, { x: 64, y: 64 });
    expect(result.pos).toEqual({ x: 64, y: 64 });
    expect(result.inventory).toEqual(['pakaian_abdi']);
    expect(result.restoreItems).toEqual(['lontar']);
    expect(result.pickedSinceCheckpoint).toEqual([]);
    expect(result.flags.lilin1).toBeUndefined();
    expect(state.inventory).toHaveLength(2);
  });
});
