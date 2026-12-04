import { describe, it, expect } from 'vitest';
import { LEVELS, pickRule, currentObjective } from '../src/data/levels.js';
import { DIALOG } from '../src/data/dialog.js';
import { createBattle } from '../src/systems/battle.js';

const count = (map, ch) => map.join('').split(ch).length - 1;
const allSteps = (level) => [
  ...level.npcs.flatMap((n) => n.rules.flatMap((r) => r.steps)),
  ...level.items.flatMap((i) => i.steps ?? []),
  ...level.exit.flatMap((r) => r.steps),
  ...(level.startDialog ? [{ dialog: level.startDialog }] : []),
];
const solid = new Set(['#', 'T', 'H', 'R']);

describe('levels', () => {
  Object.values(LEVELS).forEach((level) => {
    describe(level.id, () => {
      it('ukuran peta 30x17 dan baris sama panjang', () => {
        expect(level.map).toHaveLength(17);
        level.map.forEach((row) => expect(row).toHaveLength(30));
      });
      it('tepat satu posisi awal P', () => {
        expect(count(level.map, 'P')).toBe(1);
      });
      it('satu pintu keluar, atau selesai lewat NPC', () => {
        const finishesByNpc = level.npcs.some((n) => n.rules.some((r) => r.steps.some((s) => s.finish)));
        expect(count(level.map, 'E') === 1 || finishesByNpc).toBe(true);
      });
      it('semua dialog yang dipakai ada', () => {
        allSteps(level).filter((s) => s.dialog).forEach((s) => expect(DIALOG[s.dialog], s.dialog).toBeDefined());
      });
      it('semua musuh battle dikenal', () => {
        allSteps(level).filter((s) => s.battle).forEach((s) => expect(() => createBattle(s.battle)).not.toThrow());
      });
      it('NPC, item, dan titik patroli tidak berada di tile padat', () => {
        const points = [
          ...level.npcs.map((n) => [n.tx, n.ty]),
          ...level.items.map((i) => [i.tx, i.ty]),
          ...level.guards.flatMap((g) => g.path),
        ];
        points.forEach(([x, y]) => expect(solid.has(level.map[y][x]), `${level.id} ${x},${y}`).toBe(false));
      });
    });
  });

  it('level1 butuh pakaian abdi untuk keluar', () => {
    expect(pickRule(LEVELS.level1.exit, {}).steps.some((s) => s.finish)).toBe(false);
    expect(pickRule(LEVELS.level1.exit, { pakaian_abdi: true }).steps.some((s) => s.finish)).toBe(true);
  });

  it('level3 butuh lontar untuk keluar', () => {
    expect(pickRule(LEVELS.level3.exit, {}).steps.some((s) => s.finish)).toBe(false);
    expect(pickRule(LEVELS.level3.exit, { lontar: true }).steps.some((s) => s.finish)).toBe(true);
  });

  it('bandung level2 baru menguji setelah tiga wakil selesai', () => {
    const bandung = LEVELS.level2.npcs.find((n) => n.id === 'bandung');
    expect(pickRule(bandung.rules, { wk1: true, wk2: true }).steps.some((s) => s.battle)).toBe(false);
    expect(pickRule(bandung.rules, { wk1: true, wk2: true, wk3: true }).steps.some((s) => s.battle)).toBe(true);
  });

  it('tujuan HUD berganti mengikuti flag', () => {
    const l1 = LEVELS.level1;
    expect(currentObjective(l1, {})).toBe('Dengarkan cerita warga desa');
    expect(currentObjective(l1, { talk_w1: true, talk_w2: true })).toBe('Tolong warga yang diganggu begal');
    expect(currentObjective(l1, { talk_w1: true, talk_w2: true, helped: true, pakaian_abdi: true })).toBe('Pergi ke gerbang desa (timur)');
  });

  it('teks CS01 sesuai naskah', () => {
    expect(DIALOG.cs01_s1.lines.map((l) => l.text)).toContain('Aku tidak bisa diam saja. Aku harus kembali.');
  });
});
