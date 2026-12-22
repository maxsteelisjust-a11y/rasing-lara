// The end of a bakery shift: what was really served is paid out (coins, tips, star points, energy, a little friendship for a visitor), the stars are
// counted again and it is all saved. Also gives a star that only waited for a lesson or a cup. Rules: systems/bakery.js, screen: ui/shift.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { ECONOMY } from '../data/economy.js';
import { bakery } from './bakery.js';
import { friends } from './friends.js';
import { needs } from './needs.js';
import { wallet } from './wallet.js';

const E = ECONOMY.bakery;
const sum = (list, key) => list.reduce((t, x) => t + x[key], 0);

/** Take a star that is earned now and tell everyone (toast + diary in ui/bakerySheet.js). Returns it, or 0. */
export function checkStars() {
  const star = bakery.promote();
  if (star) { bus.emit('bakery:star', star); bus.emit('save:now'); }
  return star;
}

/** served = [{ who, guest, stars, coins, tip }], planned = customers of the full shift, extra = coins on top (the goose's buttons).
 *  Nobody served = nothing happened. Returns { coins, tips, points, star, first, scenes: [{ id, list }] } (scenes = heart scenes reached). */
export function settle(served, planned, extra = 0) {
  if (!served.length) return null;
  const b = state.bakery, first = !b.shifts, points = bakery.rating(served, planned);
  const coins = sum(served, 'coins'), tips = sum(served, 'tip') + extra;
  const scenes = [];
  for (const { who, guest } of served) {
    if (!guest || b.served[who] === state.clock.day) continue;
    b.served[who] = state.clock.day;
    const list = friends.addPoints(who, E.friend);
    if (list.length) scenes.push({ id: who, list });
  }
  b.today = b.day === state.clock.day ? b.today + 1 : 1;
  b.day = state.clock.day;
  b.shifts++;
  b.points += points;
  b.last = served.filter((s) => !s.guest).map((s) => s.who);
  needs.add('energy', -E.energy);
  for (const [k, v] of Object.entries(E.gain)) needs.add(k, v);
  const star = checkStars();
  wallet.earn(coins + tips);
  bus.emit('bakery:shift', { first, coins, tips, points });
  bus.emit('save:now');
  return { coins, tips, points, star, first, scenes };
}

export function initBakery() {
  bus.on('skill:up', checkStars);
  bus.on('cup:won', checkStars);
  checkStars();
}
