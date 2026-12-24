// Friends who come to the house (data/visits.js, numbers in ECONOMY.visits): when one may knock (once a game day, never in the first days, only from close enough friends, at an hour that suits
// them, while Lara is home, awake and free), who it is (whoever she has not seen for longest), how long they stay, and what it gives (a little friendship and fun, once a visit, no coins).
// Data and state only, so plain Node can test it (tools/test_visits.mjs). ui/visitSign.js knocks and tells what Lara is busy with, scenes/roomVisit.js plays the visit.
// Saved in state.visits: { day: of the last knock, who: { gojo: { asked: day of their last knock, seen: day of their last visit, n: visits } }, now: { who, v: version, until: game time, met, way } }.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { DAY, clock } from '../core/clock.js';
import { liveIds, isOn } from '../core/content.js';
import { VISITS } from '../data/visits.js';
import { VISITORS } from '../data/visitors.js';
import { HOUSE } from '../data/rooms.js';
import { ECONOMY } from '../data/economy.js';
import { friends } from './friends.js';
import { needs } from './needs.js';
import { whereabouts } from './whereabouts.js';
import { visitNow, castNow } from './atHome.js';

const V = ECONOMY.visits;
const gameNow = () => state.clock.day * DAY + state.clock.minutes;

export const visits = {
  fresh: false,   // they have only just been let in: they walk in through the door

  init() {
    bus.on('place:changed', (place) => { if (visitNow() && !HOUSE.includes(place)) this.end('left'); });
    if (visitNow() && (this.over() || !HOUSE.includes(state.place))) this.end('away');   // the hour passed while the game was closed
  },

  of(id) { return (state.visits.who[id] ||= { asked: 0, seen: 0, n: 0 }); },

  /** Is this friend at a loose end: not in town, not asleep? */
  free(id) { const now = whereabouts.at(id); return !!now && now.zone !== 'town' && now.why !== 'away'; },
  /** Would this friend come by now? */
  able(id) {
    const f = state.friends[id], v = VISITORS[id], def = VISITS[id], m = state.clock.minutes;
    if (id === 'grinch' && state.job.on && !state.job.done) return false;   // he and Max have a Christmas to steal
    return !!f?.met && isOn(v) && !v.locked && state.clock.day >= (f.from || 0) && friends.hearts(id) >= V.hearts && m >= def.hours[0] && m < def.hours[1] && this.free(id)
      && !HOUSE.some((room) => f.questOn && friends.quest(id)?.need.visit === room);   // a quest scene of theirs is waiting in the house: that comes first
  },
  /** The last game day Lara had anything to do with them. */
  lastSeen(id) { const f = state.friends[id], r = state.visits.who[id]; return Math.max(f.talkDay || 0, f.giftDay || 0, f.playDay || 0, r?.seen || 0, r?.asked || 0); },
  /** Who would come now, the ones she has not seen for longest. */
  next() {
    const ids = liveIds(VISITS).filter((id) => this.able(id)), oldest = Math.min(...ids.map((id) => this.lastSeen(id)));
    return ids.filter((id) => this.lastSeen(id) === oldest);
  },

  /** May somebody knock now? busy = everything Lara and Daddy are in the middle of (empty = free). */
  canKnock(busy = []) {
    return !busy.length && !state.visits.now && state.clock.day >= V.fromDay && state.visits.day < state.clock.day && !(state.job.turned && !state.job.done)   // the presents go home in the lounge: that scene comes first
      && HOUSE.includes(state.place) && state.lara.activity === 'awake' && !clock.isBedtime() && this.next().length > 0;
  },
  /** `minutes` of game time went by: who knocks now (or nobody). A knock comes about `every` minutes after one could. */
  roll(minutes, busy = [], random = Math.random) {
    if (!(minutes > 0) || !this.canKnock(busy) || random() >= 1 - Math.exp(-minutes / V.every)) return null;
    const ids = this.next(), id = ids[Math.floor(random() * ids.length)];
    state.visits.day = state.clock.day;
    this.of(id).asked = state.clock.day;
    bus.emit('save:now');
    return id;
  },

  /** Daddy lets them in. */
  letIn(id) {
    const r = this.of(id);
    state.visits.now = { who: id, v: r.n % VISITS[id].versions.length, until: gameNow() + V.stay, met: false, way: false };
    r.n++;
    r.seen = state.clock.day;
    this.fresh = true;
    bus.emit('visit:started', { id, room: VISITS[id].room });
    bus.emit('save:now');
  },

  /** Lara has run up to them: friendship and fun, once a visit. Returns [[friend, heart scenes reached]]. */
  meet() {
    const now = state.visits.now;
    if (!now || now.met) return [];
    now.met = true;
    needs.add('fun', V.fun);
    return castNow().map(({ who }) => [who, friends.addPoints(who, V.points)]);
  },

  /** Lara needs the potty: whoever is in the way there gets out of it, for the rest of the visit. True when somebody moves now. */
  makeWay() {
    const v = visitNow();
    if (!v?.version.way || v.now.way) return false;
    v.now.way = true;
    return true;
  },

  /** The hour is over. */
  over() { return !!state.visits.now && gameNow() >= state.visits.now.until; },
  /** They are gone. why = 'time' | 'left' (Daddy left the house) | 'away' (the game was closed). */
  end(why = 'time') {
    const v = visitNow();
    state.visits.now = null;
    this.fresh = false;
    if (v) bus.emit('visit:over', { id: v.who, why, note: v.version.note });
    bus.emit('save:now');
  },
};
