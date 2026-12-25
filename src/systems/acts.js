// Circus Acts, the rules (data/acts.js, numbers in ECONOMY.acts): which act is open and what it still waits for, paid shows a day, levels, and what a
// finished show is worth. Data and state only, so plain Node can test it (tools/test_acts.mjs). Playing one and paying it out: systems/actShow.js.
import { state } from '../core/state.js';
import { ACTS, ACT_TEXT as T } from '../data/acts.js';
import { ECONOMY } from '../data/economy.js';
import { GUESTS } from '../data/guests.js';
import { VISITORS, heartsOf } from '../data/visitors.js';
import { guests } from './guests.js';
import { whereabouts } from './whereabouts.js';

const E = ECONOMY.acts;
const CIRCUS = ['circus_gate', 'circus_stage'];
const FRESH = () => ({ day: 0, today: 0, friendDay: 0, best: ACTS.juggle.levels.map(() => 0) });

export const acts = {
  ids: () => Object.keys(ACTS),
  of(id) { return state.acts[id] || FRESH(); },

  /** Open once its friend qualifies by the guest rule. Returns null, or what is still missing: [{ met, text }]. */
  lock(id) {   // go = the way to what opens it (systems/wayTo.js)
    const { who } = ACTS[id], rule = GUESTS[who], f = state.friends[who];
    if (guests.earned(who)) return null;
    if (!f?.met) return [{ met: false, text: T.unmet, go: { friend: who } }];
    const hearts = heartsOf(f.points), stars = guests.stars();
    return [{ met: hearts >= rule.hearts, text: T.hearts(rule.hearts, VISITORS[who].name, hearts), go: { friend: who } }, { met: stars >= rule.stars, text: T.stars(rule.stars, stars), go: { shift: 'bakery' } }];
  },
  /** Nobody is in two places: only while the friend is at the circus can they be on the stage. Returns the hour they are back, or null. */
  away(id) { const { who } = ACTS[id], back = whereabouts.next(who, ...CIRCUS); return !back || back.from > state.clock.minutes ? whereabouts.time(back?.from ?? 0) : null; },

  left(id) { const a = this.of(id); return Math.max(0, E.perDay - (a.day === state.clock.day ? a.today : 0)); },
  tired: () => state.lara.needs.energy < E.energyMin,
  /** Is the next show a paid one? Otherwise it is for fun: no coins, no energy. */
  paid(id) { return this.left(id) > 0 && !this.tired(); },

  /** Levels are 0, 1, 2; the next one opens with 3 stars on the one before. */
  open(id, level) { return level === 0 || this.of(id).best[level - 1] >= 3; },
  coins: (level, stars) => E.coins[stars] + E.levelCoins * level,

  /** Write down a finished show. Returns { paid, coins, energy, gain, friend (friendship points, once a day), opened (a new level's name or null) }. */
  record(id, level, stars) {
    const a = (state.acts[id] ||= FRESH()), day = state.clock.day, paid = this.paid(id), had = this.open(id, level + 1);
    if (paid) { a.today = a.day === day ? a.today + 1 : 1; a.day = day; }
    const friend = a.friendDay === day ? 0 : E.friend;
    a.friendDay = day;
    a.best[level] = Math.max(a.best[level], stars);
    const next = ACTS[id].levels[level + 1];
    return { paid, coins: paid ? this.coins(level, stars) : 0, energy: paid ? -E.energy : 0, gain: paid ? E.gain : E.funGain, friend, opened: next && !had && this.open(id, level + 1) ? next : null };
  },
};
