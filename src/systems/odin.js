// Odin's days (data/odin.js, docs/REFINE_PLAN.md §11): which room of the house he is in, what he needs today (at most one thing a game day besides his food; not done = it has sorted itself out the next
// morning), which jokes he knows, and whether he ate. Nothing else in the game depends on him, and nothing is lost by leaving him to it. Data and state only, so plain Node can test it (tools/test_odin.mjs).
// Saved in state.odin: { room, day: planned last, next: { muddy: game day it comes again }, need: { id, from: game minute, done } | null, ill: 'tummy' | 'cold' last time, well: day he woke up well again,
// fed, bite, stared, thanked: game day of the last, sweet: day he was looked after, cares: how often, last: last two jokes, told: day of the last line in the diary, met }.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { clock } from '../core/clock.js';
import { settings } from '../core/settings.js';
import { pick } from '../core/random.js';
import { HOUSE } from '../data/rooms.js';
import { ODIN, CARE, CARE_FROM, FOOD, JOKES, LEARN_EVERY, EVENING } from '../data/odin.js';
import { needs } from './needs.js';

const today = () => state.clock.day;

export const odin = {
  before: null,        // the place Daddy was in before this one
  due: null,           // the care he is being taken to the bathroom for
  sleeps: false,       // it is night and everybody is asleep
  glad: false,         // Lara was out and has just come home

  init() {
    this.before = state.place;
    this.morning();
    bus.on('clock:newDay', () => this.morning());
    bus.on('place:changed', (place) => this.moved(place));
  },

  get on() { return settings.get('odin'); },
  here(place) { return this.on && state.odin.room === place; },
  /** The rooms next door. */
  doors(room) { const i = HOUSE.indexOf(room); return [HOUSE[i - 1], HOUSE[i + 1]].filter(Boolean); },
  /** Where he goes from here by himself. */
  wander(from) { return pick(this.doors(from)); },
  go(room) { state.odin.room = room; },

  /** Lara went somewhere else. Coming home she finds him by the door. */
  moved(place) {
    const from = this.before;
    this.before = place;
    if (!HOUSE.includes(place) || HOUSE.includes(from) || !this.on) return;
    if (this.ill()) return;
    this.glad = true;
    this.go(place);
  },

  // ---- what he needs ------------------------------------------------------------------------------
  /** A new game day: yesterday's care is over, done or not, and one new thing may come. */
  morning(random = Math.random) {
    const o = state.odin, day = today();
    if (o.day === day) return;
    if (!o.day) o.next = Object.fromEntries(Object.entries(CARE).map(([id, c]) => [id, day + c.first]));
    if (o.need?.id === 'poorly') o.well = day;
    o.need = null;
    o.day = day;
    const [id] = Object.keys(CARE).filter((k) => o.next[k] <= day).sort((a, b) => o.next[a] - o.next[b]);
    if (!id || !this.on) return;
    o.next[id] = day + CARE[id].every;
    if (id === 'poorly') { o.ill = o.ill === 'tummy' ? 'cold' : 'tummy'; o.room = 'lounge'; }
    o.need = { id, from: id === 'poorly' ? 0 : Math.round(CARE_FROM[0] + random() * (CARE_FROM[1] - CARE_FROM[0])), done: false };
  },

  /** In his blanket today (looked after or not). */
  ill() { return this.on && state.odin.need?.id === 'poorly'; },
  muddy() { const n = state.odin.need; return this.on && n?.id === 'muddy' && !n.done && state.clock.minutes >= n.from; },
  /** What a tap on him does now: a care of today, or null. Lara comes first, always. */
  need() {
    const n = state.odin.need;
    return this.on && n && !n.done && state.clock.minutes >= n.from && !clock.isBedtime() && state.lara.activity === 'awake' && !needs.lowest() ? n.id : null;
  },
  /** Daddy looked after him. Returns the joke he has learned from so much kindness, or null. */
  cared(id) {
    const o = state.odin;
    if (id === 'food') { if (o.fed === today()) return null; o.fed = today(); } else { if (o.need?.id !== id || o.need.done) return null; o.need.done = true; o.sweet = today(); }
    o.cares++;
    bus.emit('odin:cared', { id });
    bus.emit('save:now');
    return Object.keys(JOKES).find((j) => JOKES[j].from === o.cares) || null;
  },

  hungry() { return this.on && state.odin.fed !== today() && state.clock.minutes >= FOOD.from && !clock.isBedtime() && !this.ill(); },
  /** He was forgotten: now he carries the empty bowl to where Lara is, once a day. */
  stares() { return this.hungry() && state.clock.minutes >= FOOD.stare && state.odin.stared !== today() && !needs.lowest(); },
  /** One bite from Daddy a game day. */
  canBite() { return state.odin.bite !== today(); },
  bite() { state.odin.bite = today(); bus.emit('save:now'); },
  /** Something sweet in the evening, for a care of today. */
  thanks() { const o = state.odin; return o.sweet === today() && o.thanked !== today() && state.clock.minutes >= EVENING && !clock.isBedtime() && !this.ill(); },

  // ---- jokes --------------------------------------------------------------------------------------
  knows(id) { return state.odin.cares >= JOKES[id].from; },
  /** The jokes that fit here by themselves, never one of the last two. free = Lara has time for one with her. */
  jokes(room, { free = true, toy = true } = {}) {
    return Object.keys(JOKES).filter((id) => { const j = JOKES[id]; return this.knows(id) && !j.on && (!j.rooms || j.rooms.includes(room)) && (!j.lara || free) && (j.needs !== 'toy' || toy) && !state.odin.last.includes(id); });
  },
  /** May he do this one now, when its moment comes (`on`)? */
  may(id) { return this.on && this.knows(id) && state.odin.last[0] !== id && !this.ill() && !this.muddy(); },
  joked(id) { state.odin.last = [id, ...state.odin.last].slice(0, 2); },
  toNext() { return LEARN_EVERY - (state.odin.cares % LEARN_EVERY); },

  /** Does he sleep at the foot of her bed tonight? The same answer all night. */
  byHerBed() { const d = clock.isDark() && state.clock.minutes < 720 ? today() - 1 : today(); return ((d * 7919) % 97) / 97 < ODIN.nights; },
};
