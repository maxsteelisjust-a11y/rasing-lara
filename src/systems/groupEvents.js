// Get-togethers (data/groupEvents.js): when one can be held (enough close friends, the hour, some game days since the last one), who comes (every friend Lara has met, nobody else),
// the steps for exactly those friends, and what it gives: friendship for everyone there, coins the first time only.
// Data and state only, so plain Node can test it (tools/test_friend_rewards.mjs). Saved in state.events ({ movie: { day: the last one's game day, count, told: the invitation came } }).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { isOn, liveIds } from '../core/content.js';
import { GROUP_EVENTS, ASIDES } from '../data/groupEvents.js';
import { VISITORS, heartsOf } from '../data/visitors.js';
import { ECONOMY } from '../data/economy.js';
import { friends } from './friends.js';
import { wallet } from './wallet.js';
import { talks } from './talks.js';

const E = ECONOMY.groupEvents;
const list = (v) => (v === undefined ? [] : [v].flat());
/** The friends a step needs to be there: the one it is about, and its `if`. */
const needs = (s) => [s.say, s.actor, s.sprite?.actor, s.move, s.leave, s.mime, s.tumble, s.twirl, s.bonk].filter((id) => VISITORS[id]).concat(list(s.if));

export const groupEvents = {
  init() { bus.on('friend:heart', () => this.invite()); this.invite(true); },

  of(id) { return state.events[id] || { day: 0, count: 0, told: false }; },
  /** Everyone who comes: the friends Lara has met. */
  cast() { return liveIds(VISITORS).filter((id) => { const f = state.friends[id]; return !VISITORS[id].locked && !VISITORS[id].loner && f?.met && state.clock.day >= (f.from || 0); }); },
  /** How many close friends are still missing (0 = enough). */
  missing() { return Math.max(0, E.friends - this.cast().filter((id) => heartsOf(state.friends[id].points) >= E.hearts).length); },
  /** The first game day it can be held (again). */
  nextDay(id) { return Math.max(0, ...liveIds(GROUP_EVENTS).filter((x) => this.of(x).count).map((x) => this.of(x).day + (x === id ? E.every : E.apart))); },
  /** Can it be held today, at its hours? */
  ready(id) { return !this.missing() && state.clock.day >= this.nextDay(id); },
  /** The ones that can start in this place right now. */
  here(place) { const m = state.clock.minutes; return liveIds(GROUP_EVENTS).filter((id) => { const e = GROUP_EVENTS[id]; return e.place === place && m >= e.hours[0] && m < e.hours[1] && this.ready(id); }); },

  /** Enough close friends for the first time: one invitation per event (ui/partyNews.js shows it; quiet = the game just loaded). */
  invite(quiet = false) {
    if (this.missing()) return;
    const ids = liveIds(GROUP_EVENTS).filter((id) => !this.of(id).told);
    for (const id of ids) state.events[id] = { ...this.of(id), told: true };
    if (ids.length) bus.emit('party:invited', { ids, quiet });
  },

  /** The steps of the next one with these friends: seats handed out, everything about somebody who is not there left out. */
  steps(id, cast = this.cast()) {
    const e = GROUP_EVENTS[id], n = this.of(id).count, sitting = cast.filter((who) => who !== e.screen), out = [];
    for (const s of n ? e.again[(n - 1) % e.again.length] : e.first) {
      if (!needs(s).every((who) => cast.includes(who)) || list(s.unless).some((who) => cast.includes(who))) continue;
      if (s.seats) out.push(...sitting.map((who, i) => ({ actor: who, sprite: s.seats, at: e.seats[i].slice(0, 2), flip: !!e.seats[i][2], quick: true })));
      else if (s.everyone) out.push(...sitting.map((who) => ({ sprite: { actor: who, name: s.everyone }, quick: true })));
      else if (s.aside) { const fit = ASIDES.map((_, i) => i).filter((i) => ASIDES[i].every((l) => sitting.includes(l.say))); if (fit.length) out.push(...ASIDES[talks.fresh('asides', fit)]); }
      else if (s.toss) { const over = s.over.filter((who) => sitting.includes(who)); if (over.length > 1) out.push({ ...s, over }); }
      else out.push(s);
    }
    return out;
  },

  /** It has been held: written down, coins the first time, friendship for everyone there. Returns { coins, scenes: [[id, heart scenes reached]] }. */
  finish(id, cast = this.cast()) {
    const e = this.of(id), first = !e.count, coins = first ? E.coins : 0;
    state.events[id] = { day: state.clock.day, count: e.count + 1, told: true };
    if (coins) wallet.earn(coins);
    const scenes = cast.filter((who) => isOn(VISITORS[who])).map((who) => [who, friends.addPoints(who, first ? E.points : E.pointsAgain)]);
    bus.emit('party:over', { id, first });
    bus.emit('save:now');
    return { coins, first, scenes };
  },
};
