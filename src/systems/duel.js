import { ACCUSATIONS } from '../data/dialog.js';

// Duel kata-kata Level 4: menurunkan amarah Bandung lewat jawaban yang tepat.
const MATCH = 30;
const MISS = 10;

export const DUEL_ACTIONS = ['jujur', 'lontar', 'mohon'];

export const createDuel = () => ({
  amarah: 100,
  turnsLeft: ACCUSATIONS.length,
  index: 0,
  accusation: ACCUSATIONS[0],
  status: 'ongoing',
  lastMatch: null,
});

export const duelAction = (state, action) => {
  if (state.status !== 'ongoing' || !DUEL_ACTIONS.includes(action)) return state;
  const match = state.accusation.weakTo === action;
  const amarah = Math.max(0, state.amarah - (match ? MATCH : MISS));
  const turnsLeft = state.turnsLeft - 1;
  const index = state.index + 1;
  let status = 'ongoing';
  if (amarah <= 0) status = 'won';
  else if (turnsLeft <= 0) status = 'lost';
  return {
    amarah,
    turnsLeft,
    index,
    accusation: ACCUSATIONS[index % ACCUSATIONS.length],
    status,
    lastMatch: match,
  };
};
