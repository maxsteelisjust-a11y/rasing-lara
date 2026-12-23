// Meeting events (DESIGN §7.1, data/meetings.js): which meetings are waiting and whether their trigger is met, and what
// happens once one has played: the visitor is unlocked (they start visiting from today or tomorrow), a first heart, a few
// coins, their home pinned on the Map, a diary line. Each meeting plays once; one that is due waits until Daddy gets there.
// A meeting in state.meetings.again plays once more for a save that already knows its visitor: same scene, no second reward.
// Saved in state.meetings ({ done: [ids], again: [ids] }).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { wallet } from './wallet.js';
import { friends } from './friends.js';
import { places } from './places.js';
import { presentJob } from './presentJob.js';
import { MEETINGS, HOMES } from '../data/meetings.js';
import { VISITORS } from '../data/visitors.js';
import { seasons } from './seasons.js';
import { isOn, liveIds } from '../core/content.js';

export const meetings = {
  isDone(id) { return state.meetings.done.includes(id); },
  isAgain(id) { return state.meetings.again.includes(id); },

  /** Meetings that can still happen (not played and their visitor not met another way (`always`: met or not), or owed once more; never a locked one). */
  waiting() {
    return liveIds(MEETINGS).filter((id) => !MEETINGS[id].locked && isOn(VISITORS[MEETINGS[id].who])
      && (this.isAgain(id) || (!this.isDone(id) && (MEETINGS[id].always || !state.friends[MEETINGS[id].who]?.met))));
  },

  /** True when every condition of the trigger holds. ctx = { place, gate, prop } for the moment being checked. */
  ready(id, ctx = {}) {
    const t = MEETINGS[id].trigger;
    if (t.day && state.clock.day < t.day) return false;
    if (t.digs && (state.stats.digs || 0) < t.digs) return false;
    if (t.friend && friends.hearts(t.friend.id) < t.friend.hearts) return false;
    if (t.zone && t.zone !== (ctx.place ?? state.place)) return false;
    if (t.gate && t.gate !== ctx.gate) return false;
    if (t.prop && t.prop !== ctx.prop) return false;
    if (t.season && !seasons.active(t.season)) return false;
    if (t.offSeason && seasons.active(t.offSeason)) return false;
    return true;
  },

  /** Meetings in this zone that are due now (they show a "!" at their spot; one that waits for a tap on the TV shows it over the TV). */
  dueHere(place) { return this.waiting().filter((id) => { const t = MEETINGS[id].trigger; return t.zone === place && this.ready(id, { place, prop: t.prop }); }); },
  /** The meeting this blocked gate starts, if any. */
  forGate(to, place) { return this.waiting().find((id) => MEETINGS[id].trigger.gate && this.ready(id, { place, gate: to })) || null; },
  /** The meeting tapping this furniture action starts, if any. */
  forProp(tap, place) { return this.waiting().find((id) => MEETINGS[id].trigger.prop && this.ready(id, { place, prop: tap })) || null; },

  /** Their first quest starts by itself (result.quest). */
  startQuest(who) { if (friends.questState(who) === 'new') friends.accept(who); },

  /** The scene has played: apply its result. Returns { coins, scenes, again } (scenes = heart scenes reached, rare at 1 heart). */
  finish(id) {
    const m = MEETINGS[id], r = m.result || {};
    if (this.isAgain(id)) {
      state.meetings.again = state.meetings.again.filter((x) => x !== id);
      if (r.quest) this.startQuest(m.who);
      bus.emit('meeting:done', { id, note: m.again.note });
      bus.emit('save:now');
      return { coins: 0, scenes: [], again: true };
    }
    if (this.isDone(id)) return { coins: 0, scenes: [] };
    state.meetings.done.push(id);
    const scenes = [];
    for (const who of [r.unlock, r.also].filter(Boolean)) {
      const f = friends.of(who);
      f.met = true;
      f.from = state.clock.day + (r.from === 'tomorrow' ? 1 : 0);
      f.talkDay = state.clock.day;      // today's chat is the meeting itself
      scenes.push(...friends.addPoints(who, r.points || 0));
    }
    if (r.coins) wallet.earn(r.coins);
    if (r.acc && !state.bag.accessories.includes(r.acc)) state.bag.accessories.push(r.acc);
    if (r.quest) this.startQuest(m.who);
    if (r.job) presentJob.start();
    bus.emit('meeting:done', { id, note: r.note });
    bus.emit('save:now');
    return { coins: r.coins || 0, scenes };
  },

  /** Homes of the friends Lara has met (Map pins): [{ id, name, icon, zone, spot, note }]. */
  homes() {
    const found = state.meetings.done.map((id) => MEETINGS[id]?.result?.home).filter(Boolean);
    return [...new Set(found)].map((h) => ({ id: h, ...HOMES[h] }));   // two scenes may lead to one home (the Grinch's)
  },

  /** What the Friends page says about a visitor not met yet (hintNow = once their place is open). */
  hintFor(who) {
    const all = Object.values(MEETINGS).filter((x) => x.who === who || x.also === who), fits = (t) => (!t.season || seasons.active(t.season)) && !(t.offSeason && seasons.active(t.offSeason));
    const m = all.find((x) => fits(x.trigger)) || all[0];   // the Grinch: hired at Christmas, or the bench
    if (!m) return null;
    return (m.hintNow && places.open(m.trigger.zone) && m.hintNow) || m.hint;
  },
};
