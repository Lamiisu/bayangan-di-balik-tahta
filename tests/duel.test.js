import { describe, it, expect } from 'vitest';
import { createDuel, duelAction } from '../src/systems/duel.js';
import { ACCUSATIONS } from '../src/data/dialog.js';

describe('duel kata-kata', () => {
  it('mulai dengan amarah 100 dan 6 giliran', () => {
    const d = createDuel();
    expect(d).toMatchObject({ amarah: 100, turnsLeft: 6, status: 'ongoing' });
    expect(d.accusation.id).toBe(ACCUSATIONS[0].id);
  });

  it('aksi yang cocok mengurangi 30', () => {
    const d = createDuel();
    expect(duelAction(d, d.accusation.weakTo).amarah).toBe(70);
  });

  it('aksi yang tidak cocok mengurangi 10', () => {
    const d = createDuel();
    const wrong = ['jujur', 'lontar', 'mohon'].find((a) => a !== d.accusation.weakTo);
    expect(duelAction(d, wrong).amarah).toBe(90);
  });

  it('kalah jika 6 giliran habis', () => {
    let d = createDuel();
    for (let i = 0; i < 6; i += 1) {
      const wrong = ['jujur', 'lontar', 'mohon'].find((a) => a !== d.accusation.weakTo);
      d = duelAction(d, wrong);
    }
    expect(d.status).toBe('lost');
  });

  it('menang dengan 4 aksi yang cocok', () => {
    let d = createDuel();
    for (let i = 0; i < 4; i += 1) d = duelAction(d, d.accusation.weakTo);
    expect(d.status).toBe('won');
    expect(d.amarah).toBe(0);
  });

  it('aksi setelah selesai tidak mengubah state', () => {
    let d = createDuel();
    for (let i = 0; i < 4; i += 1) d = duelAction(d, d.accusation.weakTo);
    expect(duelAction(d, 'jujur')).toBe(d);
  });

  it('setiap tuduhan punya weakTo yang valid', () => {
    expect(ACCUSATIONS).toHaveLength(6);
    ACCUSATIONS.forEach((a) => expect(['jujur', 'lontar', 'mohon']).toContain(a.weakTo));
  });
});
