import { describe, it, expect } from 'vitest';
import { createBattle, playerAction, enemyTurn, canUse } from '../src/systems/battle.js';

const low = () => 0;
const high = () => 0.999;

describe('battle', () => {
  it('nilai awal sesuai spec', () => {
    const s = createBattle('begal', low);
    expect(s.player).toMatchObject({ hp: 30, maxHp: 30, jimatLeft: 2 });
    expect(s.enemy).toMatchObject({ hp: 20, maxHp: 20, atkMin: 3, atkMax: 5 });
    expect(s.turn).toBe('player');
    const p = createBattle('prajurit_latih', low);
    expect(p.enemy).toMatchObject({ hp: 28, atkMin: 4, atkMax: 6 });
  });

  it('serang memberi damage 6 sampai 8', () => {
    expect(playerAction(createBattle('begal', low), 'serang').state.enemy.hp).toBe(14);
    expect(playerAction(createBattle('begal', high), 'serang').state.enemy.hp).toBe(12);
  });

  it('serang membuat giliran pindah ke musuh', () => {
    expect(playerAction(createBattle('begal', low), 'serang').state.turn).toBe('enemy');
  });

  it('tidak memutasi state lama', () => {
    const s = createBattle('begal', low);
    playerAction(s, 'serang');
    expect(s.enemy.hp).toBe(20);
  });

  it('ilusi membuat serangan musuh berikutnya meleset', () => {
    const after = enemyTurn(playerAction(createBattle('begal', high), 'ilusi').state);
    expect(after.player.hp).toBe(30);
    expect(after.turn).toBe('player');
  });

  it('ilusi dua kali berturut-turut ditolak dan giliran tidak habis', () => {
    const s1 = enemyTurn(playerAction(createBattle('begal', low), 'ilusi').state);
    const r = playerAction(s1, 'ilusi');
    expect(r.ok).toBe(false);
    expect(r.state.turn).toBe('player');
    expect(canUse(s1, 'ilusi')).toBe(false);
  });

  it('jimat memulihkan 10 HP tanpa melewati maksimum', () => {
    const s = createBattle('begal', low);
    s.player.hp = 25;
    const r = playerAction(s, 'jimat');
    expect(r.state.player.hp).toBe(30);
    expect(r.state.player.jimatLeft).toBe(1);
  });

  it('jimat ditolak saat HP penuh', () => {
    const r = playerAction(createBattle('begal', low), 'jimat');
    expect(r.ok).toBe(false);
    expect(r.state.player.jimatLeft).toBe(2);
  });

  it('jimat ketiga ditolak', () => {
    let s = createBattle('begal', low);
    s.player.hp = 5;
    s = enemyTurn(playerAction(s, 'jimat').state);
    s.player.hp = 5;
    s = enemyTurn(playerAction(s, 'jimat').state);
    s.player.hp = 5;
    const r = playerAction(s, 'jimat');
    expect(r.ok).toBe(false);
    expect(r.state.player.jimatLeft).toBe(0);
    expect(canUse(s, 'jimat')).toBe(false);
  });

  it('aksi di luar giliran pemain ditolak', () => {
    const s = playerAction(createBattle('begal', low), 'serang').state;
    expect(playerAction(s, 'serang').ok).toBe(false);
  });

  it('musuh kalah saat HP habis', () => {
    const s = createBattle('begal', low);
    s.enemy.hp = 5;
    expect(playerAction(s, 'serang').state.turn).toBe('won');
  });

  it('Roro kalah saat HP habis', () => {
    const s = playerAction(createBattle('begal', high), 'serang').state;
    s.player.hp = 3;
    expect(enemyTurn(s).turn).toBe('lost');
  });

  it('begal bisa dikalahkan dalam 3 sampai 5 kali serang', () => {
    for (const rng of [low, high]) {
      let s = createBattle('begal', rng);
      let hits = 0;
      while (s.turn !== 'won' && hits < 10) {
        s = playerAction(s, 'serang').state;
        hits += 1;
        if (s.turn === 'enemy') s = enemyTurn(s);
      }
      expect(s.turn).toBe('won');
      expect(hits).toBeGreaterThanOrEqual(3);
      expect(hits).toBeLessThanOrEqual(5);
    }
  });

  it('prajurit latih yang bertahan menerima setengah damage', () => {
    let s = createBattle('prajurit_latih', low);
    s = playerAction(s, 'serang').state; // 28 - 6 = 22
    s = enemyTurn(s); // rng 0 < 0.25 => bertahan
    expect(s.enemy.guarding).toBe(true);
    s = playerAction(s, 'serang').state;
    expect(s.enemy.hp).toBe(19);
  });
});
