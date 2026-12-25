// The rules of any job in town (docs/TOWN_PLAN.md §5): may she work now, today's special, who comes in and what they order, what a tray earns. One ShiftJob per job:
// systems/bakery.js (adds the stars) and systems/noodleBar.js; what a job looks like as data = data/shift.js. Pay, customers per shift, energy and the paid shifts
// a day are ECONOMY.bakery for all of them, and the day's shifts are counted together (state.bakery.day / today), so a second job never means more money. A job may keep some of them for itself (`keeps` in its data).
// Customers = FOLK in data/townsfolk.js, visitors = systems/guests.js, their twists = data/regulars.js. Only reads and writes `state`, so plain Node can play it
// (tools/test_bakery.mjs, tools/test_noodle.mjs). Coins, energy and friendship of a finished shift are given in systems/shiftPay.js; the screen is ui/shift.js.
import { state } from '../core/state.js';
import { ECONOMY } from '../data/economy.js';
import { EXTRA_FROM, EXTRA_CHANCE, GUEST_CHANCE, SURPRISE_CHANCE } from '../data/shift.js';
import { FOLK } from '../data/townsfolk.js';
import { REGULARS } from '../data/regulars.js';
import { guests } from './guests.js';

const E = ECONOMY.bakery;
const pick = (list, random) => list[Math.floor(random() * list.length)];
function shuffle(list, random) {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
const sameTray = (a, b) => a.length === b.length && a.every((id) => b.includes(id));

export class ShiftJob {
  constructor(def) { this.def = def; }
  /** The day this job counts on: a shift that began before midnight belongs to that day to its end (ui/shift.js sets `since`). */
  today() { return this.since ?? state.clock.day; }
  /** This job's own part of the save: { shifts, special, last, sign, … }. */
  get save() { return state[this.def.save]; }

  /** What running quests ask of this job: { visitor id: need } (only the bakery has any, systems/shiftPay.js). */
  wants() { return {}; }
  /** Somebody the door opens for alone, although there may be no shift left: their id, or null. */
  lateGuest() { return null; }
  /** What the numbers go by: the bakery's stars; a first shift is worked like 1 star. */
  rank() { return Math.max(1, state.bakery.stars); }

  // ---- the job -------------------------------------------------------------------------------
  hired() { return this.save.shifts > 0; }
  /** Paid shifts left today, all jobs together. */
  left() { return E.perDay - (state.bakery.day === this.today() ? state.bakery.today : 0); }
  inHours() { const m = state.clock.minutes, [from, to] = this.def.hours; return m >= from && m < to; }
  /** Why no shift can start now: 'sold' | 'kept' | 'shut' | 'asleep' | 'tired', or null. */
  blocked() {
    if (!this.lateGuest()) {
      if (this.left() <= 0) return this.soldWhy();
      if (!this.inHours()) return 'shut';
    }
    if (state.lara.activity === 'sleeping') return 'asleep';
    return state.lara.needs.energy < E.energyMin ? 'tired' : null;
  }
  /** Why there is no paid shift left: 'sold' (the day is used up) or 'kept' (the rest is another job's). */
  soldWhy() { return 'sold'; }
  /** The sign on the door. */
  doorOpen() { return !['sold', 'kept', 'shut'].includes(this.blocked()); }

  // ---- shelf + special -----------------------------------------------------------------------
  pieces(kind) { const P = this.def.pieces; return Object.keys(P).filter((id) => P[id].kind === kind && P[id].star <= this.rank()); }
  /** Today's special: the same one all day, never yesterday's. */
  special(random = Math.random) {
    const s = this.save.special;
    if (s.day !== this.today()) {
      const open = [...this.pieces('base'), ...this.pieces('topping')].filter((id) => id !== s.id);
      this.save.special = { day: this.today(), id: pick(open, random), berry: false };
    }
    return this.save.special;
  }
  /** Every piece that tips double today. */
  specials(random) { return [this.special(random).id]; }
  /** Does this order have a special of the day in it? */
  isSpecial(want) { return this.specials().some((id) => want.includes(id)); }

  // ---- a shift -------------------------------------------------------------------------------
  /** One order: a base, a topping, sometimes one more. must = a piece it has to hold. */
  order(who, must = null, random = Math.random) {
    const f = FOLK[who] || {}, P = this.def.pieces, tops = this.pieces('topping');
    const base = P[must]?.kind === 'base' ? must : pick(this.pieces('base'), random);
    const first = P[must]?.kind === 'topping' ? must : pick(tops, random);
    const want = [base, first], more = tops.filter((id) => id !== first);
    if (f.greedy || (this.rank() >= EXTRA_FROM && random() < EXTRA_CHANCE)) want.push(pick(more, random));
    if (f.extra) want.push(f.extra);
    return want;
  }

  /** A visitor at the counter: their order, shaped by their twist and by what a quest wants (need). */
  guestCustomer(who, need = null, random = Math.random) {
    const r = REGULARS[who] || {}, tops = this.pieces('topping');
    const want = need?.order ? [...need.order] : this.order(who, r.cheapest ? this.def.cheapest : null, random).slice(0, 2);
    const c = { who, guest: true, want };
    const spare = () => shuffle(tops.filter((id) => !want.includes(id)), random);
    if (r.twist === 'change') { c.drop = spare()[0]; if (c.drop) want.push(c.drop); }   // one thing too many: taken back at the counter
    if (r.twist === 'more') c.extras = spare().slice(0, r.more);                        // "and one more", one at a time
    return c;
  }

  /** The whole shift: { customers: [{ who, guest, want, … }], surprise: null | { id, at (customer number) }, late }. */
  plan(random = Math.random) {
    const late = this.lateGuest();
    if (late) return { customers: [this.guestCustomer(late, this.wants()[late], random)], surprise: null, late: true };
    const n = E.customers[this.rank() - 1], specials = this.specials(random), wants = this.wants();
    const asked = Object.keys(wants).filter((id) => wants[id].serve && !wants[id].from);   // a quest wants them served: they come if they may
    const who = guests.forShift(this.def.id, random, asked).filter((id) => asked.includes(id) || random() < GUEST_CHANCE).map((id) => ({ who: id, guest: true }));
    const folk = shuffle(Object.keys(FOLK), random), seen = (id) => this.save.last.includes(id);
    folk.sort((a, b) => seen(a) - seen(b));   // the ones who came last time only fill the gaps
    while (who.length < n) who.push({ who: folk.shift(), guest: false });
    shuffle(who, random);
    const customers = who.map((c) => (c.guest ? this.guestCustomer(c.who, wants[c.who], random) : { ...c, want: this.order(c.who, null, random) }));
    // The specials are always asked for at least once (by the townsfolk, so a regular's own order stays theirs).
    for (const id of specials) {
      if (customers.some((c) => c.want.includes(id))) continue;
      const folks = customers.filter((c) => !c.guest);
      if (folks.length) { const c = pick(folks, random); c.want = this.order(c.who, id, random); }
    }
    customers.sort((a, b) => !!wants[a.who]?.order - !!wants[b.who]?.order);   // a table for one: he stays until last
    return { customers, surprise: this.surprise(customers, wants, random), late: false };
  }

  /** At most one per shift; a quest may insist on the goose. */
  surprise(customers, wants, random = Math.random) {
    const S = this.def.surprises, anyone = () => Math.floor(random() * customers.length);
    if (Object.values(wants).some((need) => need.goose)) return { id: 'goose', at: anyone() };
    if (!this.hired() || random() >= SURPRISE_CHANCE) return null;
    const id = pick(Object.keys(S).filter((k) => !S[k].who || guests.may(S[k].who, this.def.id)), random);
    const at = id === 'juggle' ? customers.findIndex((c) => c.who !== S.juggle.who) : anyone();
    if (id === 'advert') customers[at].double = true;
    return { id, at };
  }

  /** What a tray is worth: { stars, right, coins, tip }. touch = the short step's score 0..1. */
  judge({ who, guest, want, double }, tray, touch) {
    const right = sameTray(want, tray);
    const stars = !right ? E.stars.wrong : touch >= E.goodTouch ? E.stars.great : E.stars.right;
    let tip = E.tip[stars] * (this.isSpecial(want) ? 2 : 1) * (double ? 2 : 1);
    const own = guest && REGULARS[who]?.tip;
    if (own && stars >= own.stars) tip *= own.x;
    if (right && FOLK[who]?.gag === 'tip') tip += E.huskTip;
    return { stars, right, coins: E.pay[this.rank() - 1], tip };
  }

  /** A shift's rating = its star points: the average over everybody who was meant to come, 1 to 3. */
  rating(served, planned) { return Math.min(3, Math.max(1, Math.round(served.reduce((t, s) => t + s.stars, 0) / planned))); }
}
