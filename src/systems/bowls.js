// Bowls (DESIGN §4.8): the food and water bowls only lift hunger / thirst up to ECONOMY.bowls.upTo, then stay
// empty until they refill by themselves (free, after refillMins game minutes). Full tummies come from the
// kitchen: cooked meals and fridge drinks. A bowl is known by its slot type ('food_bowl', 'water_bowl');
// SLOT_TYPES[type].fills says which need it tops up.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { DAY } from '../core/clock.js';
import { needs } from './needs.js';
import { SLOT_TYPES } from '../data/furniture.js';
import { ECONOMY } from '../data/economy.js';

const now = () => state.clock.day * DAY + state.clock.minutes;

export const bowls = {
  need: (type) => SLOT_TYPES[type]?.fills || null,

  full(type) { return now() >= (state.bowls[type] || 0); },

  /** Real minutes until an empty bowl refills (0 when full). */
  minsLeft(type) { return Math.max(0, Math.ceil(((state.bowls[type] || 0) - now()) / Math.max(1, state.settings.speed))); },

  /** True when a bowl would still do her good (her need is under the bowl's limit). */
  helps(type) { const k = this.need(type); return !!k && state.lara.needs[k] < ECONOMY.bowls.upTo - 1; },

  /** She eats / drinks it: the need rises to the limit and the bowl stays empty until it refills. */
  use(type) {
    const k = this.need(type);
    if (!k || !this.full(type)) return false;
    const gain = ECONOMY.bowls.upTo - state.lara.needs[k];
    if (gain > 0) needs.add(k, gain);
    state.bowls[type] = now() + ECONOMY.bowls.refillMins;
    bus.emit('bowl:changed', type);
    bus.emit('save:now');
    return true;
  },

  /** Call now and then: tells the room when a bowl has refilled. */
  tick() {
    for (const t of Object.keys(state.bowls)) {
      if (state.bowls[t] && this.full(t)) { state.bowls[t] = 0; bus.emit('bowl:changed', t); }
    }
  },
};
