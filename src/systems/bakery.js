// Lara's Bakery (docs/TOWN_PLAN.md §5): a job like any other (systems/shiftJob.js) plus what only the bakery has: the stars, which are the town's progression, the wild
// berry and a guest after closing time. Star needs + pieces = data/bakery.js, points = ECONOMY.bakery, what a running quest wants = bakery.wants (systems/shiftPay.js
// plugs friends in). Only reads and writes `state` (tools/test_bakery.mjs).
import { state } from '../core/state.js';
import { canUse } from '../core/content.js';
import { ECONOMY } from '../data/economy.js';
import { FINDS } from '../data/loot.js';
import { BAKERY, STARS, BERRY, BERRY_PIECE, CAP } from '../data/bakery.js';
import { NOODLE_BAR, OPENS_AT } from '../data/noodleBar.js';
import { guests } from './guests.js';
import { ShiftJob } from './shiftJob.js';

const cupWon = (cup) => Object.values(state.cups).some((rec) => (rec?.[cup]?.best || 0) >= ECONOMY.cups.winRosettes);
const E = ECONOMY.bakery;
const meets = {
  shifts: (n) => state.bakery.shifts >= n,
  skill: ({ skill, level }) => (state.skills[skill]?.level || 0) >= level,
  cup: cupWon,
};

class Bakery extends ShiftJob {
  stars() { return state.bakery.stars; }
  /** She may work here: Pierrot's scene in town has played (and is not owed again). */
  hiring() { return state.meetings.done.includes('pierrot') && !state.meetings.again.includes('pierrot'); }
  /** Once the Noodle Bar is hiring it keeps a shift of the day for itself (`keeps` in data/noodleBar.js). */
  left() {
    const all = super.left();
    if (state.bakery.stars < OPENS_AT) return all;
    const evening = state.noodle.day === state.clock.day ? state.noodle.today : 0, here = E.perDay - all - evening;
    return Math.max(0, Math.min(all, E.perDay - NOODLE_BAR.keeps - here));
  }
  soldWhy() { return super.left() > 0 ? 'kept' : 'sold'; }
  /** Somebody a quest wants served, after closing time or in their own hour when the day's shifts are used up: the door opens just for them (not one of the day's shifts). Returns their id. */
  lateGuest() {
    const shut = state.clock.minutes >= this.def.hours[1];
    if (!shut && (this.left() > 0 || !this.inHours())) return null;
    return Object.entries(this.wants()).find(([id, need]) => need.serve && (shut ? need.afterHours && guests.earned(id) : !need.afterHours && guests.may(id, this.def.id)))?.[0] || null;
  }

  // ---- stars ---------------------------------------------------------------------------------
  /** The next star: { n, points (needed), ask, met: { points, need } }, or null at the top. */
  next() {
    const i = state.bakery.stars, s = STARS[i];
    if (!s) return null;
    return { n: i + 1, points: ECONOMY.bakery.points[i], ask: s.ask, opens: s.opens, met: { points: state.bakery.points >= ECONOMY.bakery.points[i], need: this.needMet(i) } };
  }
  needMet(i) { return Object.entries(STARS[i].need).every(([k, v]) => meets[k](v)); }
  /** Take every star that is earned now (never one back). Returns the new star, or 0. */
  promote() {
    const before = state.bakery.stars;
    for (let n = this.next(); n && n.met.points && n.met.need; n = this.next()) state.bakery.stars++;
    if (state.bakery.stars >= CAP.stars && !state.bag.accessories.includes(CAP.id)) state.bag.accessories.push(CAP.id);
    return state.bakery.stars > before ? state.bakery.stars : 0;
  }

  // ---- the wild berry ------------------------------------------------------------------------
  specials(random) { const s = this.special(random); return s.berry ? [s.id, BERRY_PIECE] : [s.id]; }
  canBerry() { const s = this.special(); return !s.berry && s.id !== BERRY_PIECE && canUse(FINDS[BERRY], 'cook') && (state.bag.finds[BERRY] || 0) > 0; }
  /** One wild berry from her digs makes everything with berries a second special today. */
  useBerry() {
    if (!this.canBerry()) return false;
    if (!--state.bag.finds[BERRY]) delete state.bag.finds[BERRY];
    state.bakery.special.berry = true;
    return true;
  }
}

export const bakery = new Bakery(BAKERY);
