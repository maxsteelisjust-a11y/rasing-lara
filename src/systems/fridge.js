// The fridge: food in stock (state.fridge, ids from data/food.js), buying at the Market with coins and
// working out what a recipe still needs. A list is { id: count }, e.g. { egg: 1, milk: 1 }.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { ECONOMY } from '../data/economy.js';
import { wallet } from './wallet.js';

const entries = (list) => Object.entries(list || {});

export const fridge = {
  count: (id) => state.fridge[id] || 0,

  has(list) { return entries(list).every(([id, n]) => this.count(id) >= n); },

  add(list) {
    for (const [id, n] of entries(list)) state.fridge[id] = this.count(id) + n;
    bus.emit('fridge:changed');
  },

  /** Use food up (all or nothing). */
  take(list) {
    if (!this.has(list)) return false;
    for (const [id, n] of entries(list)) {
      state.fridge[id] -= n;
      if (state.fridge[id] <= 0) delete state.fridge[id];
    }
    bus.emit('fridge:changed');
    return true;
  },

  /** What is not in stock yet: { id: how many more }. */
  missing(list) {
    return Object.fromEntries(entries(list).map(([id, n]) => [id, n - this.count(id)]).filter(([, n]) => n > 0));
  },

  price: (id) => ECONOMY.prices[id] ?? 0,
  cost(list) { return entries(list).reduce((t, [id, n]) => t + this.price(id) * n, 0); },

  /** Buy food with coins (all or nothing). */
  buy(list) {
    if (!wallet.spend(this.cost(list))) return false;
    this.add(list);
    bus.emit('save:now');
    return true;
  },
};
