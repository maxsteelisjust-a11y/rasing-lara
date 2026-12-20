// Cooking and treats: cook a recipe (uses its ingredients, plays its cooking minigame, ALWAYS fills hunger
// to 100; stars only add the bonus from ECONOMY.cookBonus) and give Lara a snack or drink from the fridge
// (snacks stop at ECONOMY.snackUpTo, drinks fill thirst all the way). The room shows her eating ('lara:eat');
// the stove lights on 'cook:start'.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { needs } from './needs.js';
import { fridge } from './fridge.js';
import { wallet } from './wallet.js';
import { startMinigame } from '../minigames/engine.js';
import { RECIPES } from '../data/recipes.js';
import { FOODS } from '../data/food.js';
import { NEEDS } from '../data/needs.js';
import { ECONOMY } from '../data/economy.js';

const bonusOf = (stars) => ECONOMY.cookBonus[stars] || ECONOMY.cookBonus[1];

/** Everything a dish adds besides a full tummy: its own extras plus the star bonus. */
function extras(r, stars) {
  const out = { ...(r.gain || {}) };
  for (const [k, v] of Object.entries(bonusOf(stars).gain || {})) out[k] = (out[k] || 0) + v;
  return out;
}

const gainWords = (gain) => Object.entries(gain).map(([k, v]) => `+${v} ${NEEDS[k]?.label || k}`).join(' · ');

/** Cook a recipe whose ingredients are in the fridge. Returns false if they are not (or a game is running). */
export function cook(id) {
  const r = RECIPES[id];
  if (!r || !fridge.take(r.needs)) return false;
  let served = false;
  const serve = (stars) => { if (!served) { served = true; finish(id, stars); } };
  const started = startMinigame(r.game, {
    rewards: (stars) => {
      const coins = bonusOf(stars).coins;
      return ['🍖 Tummy full!', gainWords(extras(r, stars)), coins ? `+${coins} 🪙` : ''].filter(Boolean);
    },
    onDone: ({ stars }) => serve(stars),
  });
  if (!started) { fridge.add(r.needs); return false; }
  bus.emit('cook:start', id);
  // A game that closes without a result (never expected) still feeds her: no game over.
  const off = bus.on('minigame:closed', (outcome) => { off(); if (!outcome) serve(1); });
  return true;
}

function finish(id, stars) {
  const r = RECIPES[id];
  needs.add('hunger', 100);
  for (const [k, v] of Object.entries(extras(r, stars))) needs.add(k, v);
  wallet.earn(bonusOf(stars).coins);
  state.cooked[id] = Math.max(state.cooked[id] || 0, stars);
  bus.emit('cook:end', id);
  bus.emit('lara:eat', { meal: id, say: r.say });
  bus.emit('save:now');
}

/** Give Lara a snack or a drink from the fridge. */
export function give(id) {
  const f = FOODS[id];
  if (!['snack', 'drink'].includes(f?.kind) || !fridge.take({ [id]: 1 })) return false;
  for (const [k, v] of Object.entries(f.gain || {})) {
    const room = k === 'hunger' ? Math.max(0, ECONOMY.snackUpTo - state.lara.needs.hunger) : v;
    if (room > 0) needs.add(k, Math.min(v, room));
  }
  bus.emit('lara:eat', { [f.kind]: id, say: f.say });
  bus.emit('save:now');
  return true;
}
