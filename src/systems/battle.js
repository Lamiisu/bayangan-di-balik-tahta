// Logika pertarungan bergiliran. Fungsi murni: setiap aksi mengembalikan state baru.

const ENEMIES = {
  begal: { name: 'Begal', hp: 20, atkMin: 3, atkMax: 5, guardChance: 0 },
  prajurit_latih: { name: 'Prajurit Latih', hp: 28, atkMin: 4, atkMax: 6, guardChance: 0.25 },
};

const PLAYER_MAX_HP = 30;
const ATTACK_MIN = 6;
const ATTACK_MAX = 8;
const JIMAT_HEAL = 10;

const roll = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));

const clone = (state) => ({
  ...state,
  player: { ...state.player },
  enemy: { ...state.enemy },
  log: [...state.log],
});

export const createBattle = (enemyId, rng = Math.random) => {
  const def = ENEMIES[enemyId];
  if (!def) throw new Error(`Musuh tidak dikenal: ${enemyId}`);
  return {
    rng,
    player: { hp: PLAYER_MAX_HP, maxHp: PLAYER_MAX_HP, jimatLeft: 2, lastAction: null, illusion: false },
    enemy: { id: enemyId, name: def.name, hp: def.hp, maxHp: def.hp, atkMin: def.atkMin, atkMax: def.atkMax, guardChance: def.guardChance, guarding: false },
    turn: 'player',
    log: [`${def.name} menghadang Roro!`],
  };
};

export const canUse = (state, action) => {
  if (state.turn !== 'player') return false;
  if (action === 'ilusi') return state.player.lastAction !== 'ilusi';
  if (action === 'jimat') return state.player.jimatLeft > 0 && state.player.hp < state.player.maxHp;
  return action === 'serang';
};

const reasonFor = (state, action) => {
  if (state.turn !== 'player') return 'Bukan giliran Roro.';
  if (action === 'ilusi') return 'Ilusi belum bisa dipakai lagi.';
  if (action === 'jimat') return state.player.jimatLeft <= 0 ? 'Jimat sudah habis.' : 'HP sudah penuh.';
  return 'Aksi tidak dikenal.';
};

export const playerAction = (state, action) => {
  if (!canUse(state, action)) return { state, ok: false, reason: reasonFor(state, action) };
  const next = clone(state);
  const { player, enemy } = next;

  if (action === 'serang') {
    let damage = roll(state.rng, ATTACK_MIN, ATTACK_MAX);
    if (enemy.guarding) damage = Math.floor(damage / 2);
    enemy.guarding = false;
    enemy.hp = Math.max(0, enemy.hp - damage);
    next.log.push(`Roro menyerang dengan keris. ${enemy.name} terkena ${damage} damage.`);
  } else if (action === 'ilusi') {
    player.illusion = true;
    next.log.push('Roro merapal ilusi. Bayangannya berlipat di mata lawan.');
  } else if (action === 'jimat') {
    const before = player.hp;
    player.hp = Math.min(player.maxHp, player.hp + JIMAT_HEAL);
    player.jimatLeft -= 1;
    next.log.push(`Roro menggenggam jimat ibunya. HP pulih ${player.hp - before}.`);
  }

  player.lastAction = action;
  next.turn = enemy.hp <= 0 ? 'won' : 'enemy';
  if (next.turn === 'won') next.log.push(`${enemy.name} menyerah!`);
  return { state: next, ok: true };
};

export const enemyTurn = (state) => {
  if (state.turn !== 'enemy') return state;
  const next = clone(state);
  const { player, enemy } = next;

  if (player.illusion) {
    player.illusion = false;
    next.log.push(`${enemy.name} menyerang bayangan. Serangannya meleset!`);
  } else if (enemy.guardChance > 0 && state.rng() < enemy.guardChance) {
    enemy.guarding = true;
    next.log.push(`${enemy.name} memasang kuda-kuda bertahan.`);
  } else {
    const damage = roll(state.rng, enemy.atkMin, enemy.atkMax);
    player.hp = Math.max(0, player.hp - damage);
    next.log.push(`${enemy.name} menyerang. Roro terkena ${damage} damage.`);
  }

  next.turn = player.hp <= 0 ? 'lost' : 'player';
  if (next.turn === 'lost') next.log.push('Roro terdesak...');
  return next;
};
