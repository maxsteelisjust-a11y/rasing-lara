// The end of a bakery shift: what was really served is paid out (coins, tips, star points, energy, a little friendship for a visitor), the stars are
// counted again and it is all saved. Also gives a star that only waited for a lesson or a cup. Rules: systems/bakery.js, screen: ui/shift.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { ECONOMY } from '../data/economy.js';
import { REGULARS } from '../data/regulars.js';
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

/** served = [{ who, guest, stars, right, flawless, coins, tip }], planned = customers of the full shift. more = { extra: coins on top (the goose's buttons, the
 *  window), goosed: the goose was barked off, late: the after-closing visit (not one of the day's shifts) }. Nobody served = nothing happened.
 *  Returns { coins, tips, points, star, first, flower (Pierrot left a rose), scenes: [{ id, list }] (heart scenes reached), ready: [ids whose quest can be handed in here] }. */
export function settle(served, planned, { extra = 0, goosed = false, late = false } = {}) {
  if (!served.length) return null;
  const b = state.bakery, first = !b.shifts, points = bakery.rating(served, planned);
  const coins = sum(served, 'coins'), tips = sum(served, 'tip') + extra;
  const scenes = [];
  let flower = false;
  for (const s of served) {
    if (s.stars >= E.stars.great) friends.tally('great');
    if (!s.guest) continue;
    friends.tally('serve', { who: s.who, right: s.right, flawless: s.flawless, afterHours: late });
    if (b.served[s.who] === state.clock.day) continue;
    b.served[s.who] = state.clock.day;
    const gift = REGULARS[s.who]?.flower;
    if (gift && s.right && state.shop.curio) { state.bag.finds[gift] = (state.bag.finds[gift] || 0) + 1; flower = true; }   // once a day, once she has a bag of finds
    const list = friends.addPoints(s.who, E.friend);
    if (list.length) scenes.push({ id: s.who, list });
  }
  if (served.length === planned && !late && served.every((s) => s.right)) friends.tally('clean');
  if (goosed) friends.tally('goose');
  if (!late) {
    b.today = b.day === state.clock.day ? b.today + 1 : 1;
    b.day = state.clock.day;
    b.last = served.filter((s) => !s.guest).map((s) => s.who);
  }
  b.shifts++;
  b.points += points;
  needs.add('energy', -E.energy);
  for (const [k, v] of Object.entries(E.gain)) needs.add(k, v);
  const star = checkStars();
  wallet.earn(coins + tips);
  // Quests done at this counter: whoever was served (and Pierrot, who only guards the door).
  const here = served.filter((s) => s.guest).map((s) => s.who).concat(goosed ? ['pierrot'] : []);
  const ready = [...new Set(here)].filter((id) => friends.done(id));
  bus.emit('bakery:shift', { first, coins, tips, points });
  bus.emit('save:now');
  return { coins, tips, points, star, first, flower, scenes, ready };
}

export function initBakery() {
  bakery.wants = () => friends.wants();
  bus.on('skill:up', checkStars);
  bus.on('cup:won', checkStars);
  checkStars();
}
