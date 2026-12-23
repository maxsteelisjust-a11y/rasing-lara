// Cooking and treats: cook a recipe (uses its ingredients, plays its cooking minigame, ALWAYS fills hunger
// to 100; stars only add the bonus, systems/rewards.js) and give Lara a snack or drink from the fridge
// (snacks stop at ECONOMY.snackUpTo, drinks fill thirst all the way). The room shows her eating ('lara:eat');
// the stove lights on 'cook:start'.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { needs } from './needs.js';
import { fridge } from './fridge.js';
import { play } from './rewards.js';
import { RECIPES } from '../data/recipes.js';
import { FOODS } from '../data/food.js';
import { canUse } from '../core/content.js';
import { ECONOMY } from '../data/economy.js';

/** Does Daddy know this recipe? The quests' favourites are hidden until one teaches them. */
export const knows = (id) => !RECIPES[id].learn || state.bag.recipes.includes(id);

/** Cook a recipe whose ingredients are in the fridge. Returns false if they are not (or a game is running). */
export function cook(id) {
  const r = RECIPES[id];
  if (!r || !knows(id) || !fridge.take(r.needs)) return false;
  const started = play(r.game, {
    first: '🍖 Tummy full!', gain: r.gain,
    onFinish: (stars) => {
      needs.add('hunger', 100);
      state.cooked[id] = Math.max(state.cooked[id] || 0, stars);
      bus.emit('cook:end', id);
      bus.emit('lara:eat', { meal: id, say: r.say });
    },
  });
  if (!started) { fridge.add(r.needs); return false; }
  bus.emit('cook:start', id);
  return true;
}

/** Give Lara a snack or a drink from the fridge. */
export function give(id) {
  const f = FOODS[id];
  if (!canUse(f, 'feed') || !fridge.take({ [id]: 1 })) return false;
  for (const [k, v] of Object.entries(f.gain || {})) {
    const room = k === 'hunger' ? Math.max(0, ECONOMY.snackUpTo - state.lara.needs.hunger) : v;
    if (room > 0) needs.add(k, Math.min(v, room));
  }
  bus.emit('lara:eat', { [f.kind]: id, say: f.say });
  bus.emit('save:now');
  return true;
}
