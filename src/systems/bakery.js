// Lara's Bakery, the rules (docs/TOWN_PLAN.md §5): is it open, how many stars, today's special, who comes in and what they order, what a tray earns. Numbers =
// ECONOMY.bakery, pieces + star needs = data/bakery.js, customers = data/townsfolk.js, visitors = systems/guests.js, their twists = data/regulars.js, what a
// running quest wants = bakery.wants (systems/bakeryShift.js plugs friends in). Only reads and writes `state`, so plain
// Node can play it (tools/test_bakery.mjs). Coins, energy and friendship of a finished shift are given in systems/bakeryShift.js; the screen is ui/shift.js.
import { state } from '../core/state.js';
import { canUse } from '../core/content.js';
import { ECONOMY } from '../data/economy.js';
import { FINDS } from '../data/loot.js';
import { PIECES, STARS, HOURS, EXTRA_FROM, EXTRA_CHANCE, GUEST_CHANCE, BERRY, BERRY_PIECE, SURPRISES, SURPRISE_CHANCE, CAP } from '../data/bakery.js';
import { FOLK } from '../data/townsfolk.js';
import { REGULARS } from '../data/regulars.js';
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
  /** What running quests ask of the bakery: { visitor id: need }. Plugged in by systems/bakeryShift.js. */
  wants: () => ({}),
  /** What the numbers go by: a first shift is worked like 1 star. */
  rank: () => Math.max(1, state.bakery.stars),

  // ---- the job -------------------------------------------------------------------------------
  /** She may work here: Pierrot's scene in town has played (and is not owed again). */
  hiring: () => state.meetings.done.includes('pierrot') && !state.meetings.again.includes('pierrot'),
  hired: () => state.bakery.shifts > 0,
  /** Paid shifts left today. */
  left: () => E.perDay - (state.bakery.day === state.clock.day ? state.bakery.today : 0),
  /** Somebody a quest wants served after closing time: the door opens just for them (not one of the day's shifts). Returns their id. */
  lateGuest() {
    if (state.clock.minutes < HOURS[1]) return null;
    return Object.entries(this.wants()).find(([id, need]) => need.afterHours && guests.earned(id))?.[0] || null;
  },
  /** Why no shift can start now: 'sold' | 'shut' | 'asleep' | 'tired', or null. */
  blocked() {
    const m = state.clock.minutes;
    if (!this.lateGuest()) {
      if (this.left() <= 0) return 'sold';
      if (m < HOURS[0] || m >= HOURS[1]) return 'shut';
    }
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

  /** A visitor at the counter: their order, shaped by their twist and by what a quest wants (need). */
  guestCustomer(who, need = null, random = Math.random) {
    const r = REGULARS[who] || {}, tops = this.pieces('topping');
    const want = need?.order ? [...need.order] : this.order(who, r.base || null, random).slice(0, 2);
    const c = { who, guest: true, want };
    const spare = () => shuffle(tops.filter((id) => !want.includes(id)), random);
    if (r.twist === 'change') { c.drop = spare()[0]; if (c.drop) want.push(c.drop); }   // one thing too many: taken back at the counter
    if (r.twist === 'more') c.extras = spare().slice(0, r.more);                        // "and one more", one at a time
    return c;
  },

  /** The whole shift: { customers: [{ who, guest, want, … }], surprise: null | { id, at (customer number) }, late }. */
  plan(random = Math.random) {
    const late = this.lateGuest();
    if (late) return { customers: [this.guestCustomer(late, null, random)], surprise: null, late: true };
    const n = E.customers[this.rank() - 1], s = this.special(random), wants = this.wants();
    const asked = Object.keys(wants).filter((id) => wants[id].serve && !wants[id].afterHours);   // a quest wants them served: they come if they may
    const who = guests.forShift(random, asked).filter((id) => asked.includes(id) || random() < GUEST_CHANCE).map((id) => ({ who: id, guest: true }));
    const folk = shuffle(Object.keys(FOLK), random), seen = (id) => state.bakery.last.includes(id);
    folk.sort((a, b) => seen(a) - seen(b));   // the ones who came last time only fill the gaps
    while (who.length < n) who.push({ who: folk.shift(), guest: false });
    shuffle(who, random);
    const customers = who.map((c) => (c.guest ? this.guestCustomer(c.who, wants[c.who], random) : { ...c, want: this.order(c.who, null, random) }));
    // The specials are always asked for at least once (by the townsfolk, so a regular's own order stays theirs).
    for (const id of [s.id, s.berry && BERRY_PIECE].filter(Boolean)) {
      if (customers.some((c) => c.want.includes(id))) continue;
      const folks = customers.filter((c) => !c.guest);
      if (folks.length) { const c = pick(folks, random); c.want = this.order(c.who, id, random); }
    }
    customers.sort((a, b) => !!wants[a.who]?.order - !!wants[b.who]?.order);   // a table for one: he stays until last
    return { customers, surprise: this.surprise(customers, wants, random), late: false };
  },

  /** At most one per shift; a quest may insist on the goose. */
  surprise(customers, wants, random = Math.random) {
    const anyone = () => Math.floor(random() * customers.length);
    if (Object.values(wants).some((need) => need.goose)) return { id: 'goose', at: anyone() };
    if (!this.hired() || random() >= SURPRISE_CHANCE) return null;
    const id = pick(Object.keys(SURPRISES).filter((k) => !SURPRISES[k].who || guests.may(SURPRISES[k].who)), random);
    const at = id === 'juggle' ? customers.findIndex((c) => c.who !== SURPRISES.juggle.who) : anyone();
    if (id === 'advert') customers[at].double = true;
    return { id, at };
  },

  /** What a tray is worth: { stars, right, coins, tip }. touch = the short step's score 0..1. */
  judge({ who, guest, want, double }, tray, touch) {
    const right = sameTray(want, tray);
    const stars = !right ? E.stars.wrong : touch >= E.goodTouch ? E.stars.great : E.stars.right;
    let tip = E.tip[stars] * (this.isSpecial(want) ? 2 : 1) * (double ? 2 : 1);
    const own = guest && REGULARS[who]?.tip;
    if (own && stars >= own.stars) tip *= own.x;
    if (right && FOLK[who]?.gag === 'tip') tip += E.huskTip;
    return { stars, right, coins: E.pay[this.rank() - 1], tip };
  },

  /** A shift's rating = its star points: the average over everybody who was meant to come, 1 to 3. */
  rating: (served, planned) => Math.min(3, Math.max(1, Math.round(served.reduce((t, s) => t + s.stars, 0) / planned))),
};
