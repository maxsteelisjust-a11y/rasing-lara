// The single game state object. Everything that is saved lives here.
import { NEEDS } from '../data/needs.js';

export const SAVE_VERSION = 1;

export function freshState() {
  return {
    version: SAVE_VERSION,
    lara: {
      name: 'Lara',
      age: 'puppy',               // egg | puppy | young | grown | awakened
      needs: Object.fromEntries(Object.entries(NEEDS).map(([k, n]) => [k, n.start])),
      accessories: { neck: null, head: null, back: null },
    },
    daddy: { coins: 25, level: 1, xp: 0 },
    clock: { minutes: 8 * 60, day: 1, speed: 10 }, // game minutes since midnight; speed = game min per real min
    unlocked: { rooms: ['bedroom'] },
    lastSaved: Date.now(),
  };
}

export const state = freshState();

export function replaceState(next) {
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, next);
}
