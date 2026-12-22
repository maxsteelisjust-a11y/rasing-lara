// Lara's Bakery, the rules (docs/TOWN_PLAN.md §5): is it open, how many stars, today's special, who comes in and what they order, what a tray earns. Numbers =
// ECONOMY.bakery, pieces + star needs = data/bakery.js, customers = data/townsfolk.js, visitors = systems/guests.js. Only reads and writes `state`, so plain
// Node can play it (tools/test_bakery.mjs). Coins, energy and friendship of a finished shift are given in systems/bakeryShift.js; the screen is ui/shift.js.
import { state } from '../core/state.js';
import { canUse } from '../core/content.js';
import { ECONOMY } from '../data/economy.js';
import { FINDS } from '../data/loot.js';
import { PIECES, STARS, HOURS, EXTRA_FROM, EXTRA_CHANCE, GUEST_CHANCE, BERRY, BERRY_PIECE, SURPRISES, SURPRISE_CHANCE, CAP } from '../data/bakery.js';
import { FOLK } from '../data/townsfolk.js';
import { guests } from './guests.js';

const E = ECONOMY.bakery;
const pick = (list, random) => list[Math.floor(random() * list.length)];
function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
const cupWon = (cup) => Object.values(state.cups).some((rec) => (rec?.[cup]?.best || 0) >= ECONOMY.cups.winRosettes);
const meets = {
  shifts: (n) => state.bakery.shifts >= n,
  skill: ({ skill, level }) => (state.skills[skill]?.level || 0) >= level,
  cup: cupWon,
};
const sameTray = (a, b) => a.length === b.length && a.every((id) => b.includes(id));

export const bakery = {
  stars: () => state.bakery.stars,
  /** What the numbers go by: a first shift is worked like 1 star. */
  rank: () => Math.max(1, state.bakery.stars),

  // ---- the job -------------------------------------------------------------------------------
  /** She may work here: Pierrot's scene in town has played (and is not owed again). */
  hiring: () => state.meetings.done.includes('pierrot') && !state.meetings.again.includes('pierrot'),
  hired: () => state.bakery.shifts > 0,
  /** Paid shifts left today. */
  left: () => E.perDay - (state.bakery.day === state.clock.day ? state.bakery.today : 0),
  /** Why no shift can start now: 'sold' | 'shut' | 'asleep' | 'tired', or null. */
  blocked() {
    const m = state.clock.minutes;
    if (this.left() <= 0) return 'sold';
    if (m < HOURS[0] || m >= HOURS[1]) return 'shut';
    if (state.lara.activity === 'sleeping') return 'asleep';
    return state.lara.needs.energy < E.energyMin ? 'tired' : null;
  },
  /** The sign on the door. */
  doorOpen() { return !['sold', 'shut'].includes(this.blocked()); },

  // ---- stars ---------------------------------------------------------------------------------
  /** The next star: { n, points (needed), ask, met: { points, need } }, or null at the top. */
  next() {
    const i = state.bakery.stars, s = STARS[i];
    if (!s) return null;
    return { n: i + 1, points: E.points[i], ask: s.ask, opens: s.opens, met: { points: state.bakery.points >= E.points[i], need: this.needMet(i) } };
  },
  needMet: (i) => Object.entries(STARS[i].need).every(([k, v]) => meets[k](v)),
  /** Take every star that is earned now (never one back). Returns the new star, or 0. */
  promote() {
    const before = state.bakery.stars;
    for (let n = this.next(); n && n.met.points && n.met.need; n = this.next()) state.bakery.stars++;
    if (state.bakery.stars >= CAP.stars && !state.bag.accessories.includes(CAP.id)) state.bag.accessories.push(CAP.id);
    return state.bakery.stars > before ? state.bakery.stars : 0;
  },

  // ---- shelf + special -----------------------------------------------------------------------
  pieces(kind) { return Object.keys(PIECES).filter((id) => PIECES[id].kind === kind && PIECES[id].star <= this.rank()); },
  /** Today's special: the same one all day, never yesterday's. */
  special(random = Math.random) {
    const s = state.bakery.special;
    if (s.day !== state.clock.day) {
      const open = [...this.pieces('base'), ...this.pieces('topping')].filter((id) => id !== s.id);
      state.bakery.special = { day: state.clock.day, id: pick(open, random), berry: false };
    }
    return state.bakery.special;
  },
  canBerry() { const s = this.special(); return !s.berry && s.id !== BERRY_PIECE && canUse(FINDS[BERRY], 'cook') && (state.bag.finds[BERRY] || 0) > 0; },
  /** One wild berry from her digs makes everything with berries a second special today. */
  useBerry() {
    if (!this.canBerry()) return false;
    if (!--state.bag.finds[BERRY]) delete state.bag.finds[BERRY];
    state.bakery.special.berry = true;
    return true;
  },
  /** Does this order have a special of the day in it? */
  isSpecial(want) { const s = this.special(); return want.includes(s.id) || (s.berry && want.includes(BERRY_PIECE)); },

  // ---- a shift -------------------------------------------------------------------------------
  /** One order: a base, a topping, sometimes one more. must = a piece it has to hold. */
  order(who, must = null, random = Math.random) {
    const f = FOLK[who] || {}, tops = this.pieces('topping');
    const base = PIECES[must]?.kind === 'base' ? must : pick(this.pieces('base'), random);
    const first = PIECES[must]?.kind === 'topping' ? must : pick(tops, random);
    const want = [base, first], more = tops.filter((id) => id !== first);
    if (f.greedy || (this.rank() >= EXTRA_FROM && random() < EXTRA_CHANCE)) want.push(pick(more, random));
    if (f.extra) want.push(f.extra);
    return want;
  },

  /** The whole shift: { customers: [{ who, guest, want }], surprise: null | { id, at (customer number) } }. */
  plan(random = Math.random) {
    const n = E.customers[this.rank() - 1], s = this.special(random);
    const who = guests.forShift(random).filter(() => random() < GUEST_CHANCE).map((id) => ({ who: id, guest: true }));
    const folk = shuffle(Object.keys(FOLK), random), seen = (id) => state.bakery.last.includes(id);
    folk.sort((a, b) => seen(a) - seen(b));   // the ones who came last time only fill the gaps
    while (who.length < n) who.push({ who: folk.shift(), guest: false });
    shuffle(who, random);
    const customers = who.map((c) => ({ ...c, want: this.order(c.who, null, random) }));
    // The specials are always asked for at least once.
    for (const id of [s.id, s.berry && BERRY_PIECE].filter(Boolean)) {
      if (customers.some((c) => c.want.includes(id))) continue;
      const c = pick(customers, random);
      c.want = this.order(c.who, id, random);
    }
    const surprise = this.hired() && random() < SURPRISE_CHANCE ? { id: pick(Object.keys(SURPRISES), random), at: Math.floor(random() * n) } : null;
    return { customers, surprise };
  },

  /** What a tray is worth: { stars, right, coins, tip }. touch = the short step's score 0..1. */
  judge({ who, want }, tray, touch) {
    const right = sameTray(want, tray);
    const stars = !right ? E.stars.wrong : touch >= E.goodTouch ? E.stars.great : E.stars.right;
    let tip = E.tip[stars] * (this.isSpecial(want) ? 2 : 1);
    if (right && FOLK[who]?.gag === 'tip') tip += E.huskTip;
    return { stars, right, coins: E.pay[this.rank() - 1], tip };
  },

  /** A shift's rating = its star points: the average over everybody who was meant to come, 1 to 3. */
  rating: (served, planned) => Math.min(3, Math.max(1, Math.round(served.reduce((t, s) => t + s.stars, 0) / planned))),
};
