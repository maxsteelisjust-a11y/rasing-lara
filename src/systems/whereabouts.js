// Where everybody is right now, and one place at a time (data/timetables.js). The park, the town, their own places, the shifts, the shops, the circus, visits, the Map and the
// notes on their doors all ask here. A friend at Lara's house (systems/atHome.js) is nowhere else; one who takes her to their game walks along (takeAlong) while she is there.
// Data and state only, so plain Node can test it (tools/test_whereabouts.mjs).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { hm as time } from '../core/hours.js';
import { isOn } from '../core/content.js';
import { VISITORS } from '../data/visitors.js';
import { ROOMS } from '../data/rooms.js';
import { PLANS, TIMETABLES, SEASON_TIMES, AWAY, WHERE_TEXT as T } from '../data/timetables.js';
import { homeStand } from './atHome.js';
import { seasons } from './seasons.js';
import { guests } from './guests.js';
import { places } from './places.js';

const DAY = 1440;
const ON_THE_WAY = 10;   // game minutes they wait for Lara to get there too
let along = null;        // { id, zone, since }: came along with Lara, for as long as she is there
bus.on('place:changed', (place) => { if (along && place !== along.zone) along = null; });
let out = null;          // { ids, zone }: came over for a little scene with others (scenes/meetingScene.js), for as long as it plays
const withLara = (id) => along?.id === id && (state.place === along.zone || Math.abs(state.clock.minutes - along.since) < ON_THE_WAY);

/** The blocks of one game day. */
function blocks(id, day) {
  const season = Object.keys(SEASON_TIMES).find((s) => SEASON_TIMES[s][id] && seasons.active(s));
  return season ? SEASON_TIMES[season][id] : TIMETABLES[id][PLANS[(Math.max(1, day) - 1) % PLANS.length]];
}

/** What a block means today: { zone, noodle } or, while nobody can go there, { zone: null, why: 'home' | 'away' }. */
function resolve(id, where, or) {
  if (where === 'town' || where === 'noodle') return guests.earned(id) ? { zone: 'town', noodle: where === 'noodle' } : resolve(id, or || 'own');
  if (where === 'own') { const zone = VISITORS[id].den?.zone; return zone && places.open(zone) ? { zone } : or ? resolve(id, or) : { zone: null, why: 'home' }; }
  return where === 'away' ? { zone: null, why: 'away' } : { zone: where };
}

/** Today and the two days after it as stretches in one place, minutes counted from today's midnight: [{ from, to, zone, noodle, why }]. */
function stretches(id) {
  const out = [];
  for (let d = 0; d < 3; d++) {
    for (const [hour, where, or] of blocks(id, state.clock.day + d)) {
      const now = { from: d * DAY + hour * 60, ...resolve(id, where, or) }, last = out.at(-1);
      if (last && last.zone === now.zone && !!last.noodle === !!now.noodle && last.why === now.why) continue;
      if (last) last.to = now.from;
      out.push(now);
    }
  }
  out.at(-1).to = 3 * DAY;
  return out;
}

export const whereabouts = {
  /** Has Lara met them, and do they go out already? */
  about(id) { const v = VISITORS[id], f = state.friends[id]; return isOn(v) && !v.locked && !!f?.met && state.clock.day >= (f.from || 0); },

  /** Right now: { zone, from, to, noodle, why } (zone null = nowhere Lara can go), or null for somebody she has not met. Minutes count from today's midnight. */
  at(id) {
    if (!this.about(id)) return null;
    const home = homeStand(id), m = state.clock.minutes;
    if (home) return { zone: home.zone, visit: true, from: m, to: m };
    const now = stretches(id).find((s) => m >= s.from && m < s.to);
    if (out?.ids.includes(id)) return { ...now, zone: out.zone, noodle: false, why: undefined };
    return withLara(id) ? { ...now, zone: along.zone, noodle: false, why: undefined } : now;
  },
  in(id, place) { return this.at(id)?.zone === place; },
  /** Everyone in a place now. */
  who(place) { return Object.keys(VISITORS).filter((id) => this.in(id, place)); },
  /** The stretch in one of these places that is going on or comes next: { from, to }, or null. */
  next(id, ...zones) { return stretches(id).find((s) => zones.includes(s.zone) && s.to > state.clock.minutes) || null; },
  /** Every stretch in a place that is going on or comes in these three days. */
  stays(id, zone) { return stretches(id).filter((s) => s.zone === zone && !s.noodle && s.to > state.clock.minutes); },
  /** The next one that Lara can walk to: now, or later. */
  reach(id) { return stretches(id).find((s) => s.zone && s.to > state.clock.minutes); },
  /** The next stretch in which Lara can walk up to them and talk (not at the counter of the Noodle Bar): { zone, from, to }, or null. */
  talk(id) { return stretches(id).find((s) => s.zone && !s.noodle && s.to > state.clock.minutes) || null; },
  /** Everywhere this friend may turn up in the next hours (their pictures are fetched ahead). */
  soon(id, place, minutes = 60) { return this.about(id) && (this.in(id, place) || stretches(id).some((s) => s.zone === place && s.from < state.clock.minutes + minutes && s.to > state.clock.minutes)); },
  /** A little scene with these friends begins in a place (ids = null: it is over, everybody goes on with their day). */
  comeOver(ids, zone) { out = ids && { ids, zone }; },
  /** They walk along to their own place with Lara. */
  takeAlong(id, zone) { along = { id, zone, since: state.clock.minutes }; },

  // ---- where they stand ----
  /** Their stand in a place, or null while they are not there: { zone, spot (null = they walk about there), and for a visit to the house: visit, sprite, flip, lean, beside }. */
  stand(id, place) {
    if (!this.in(id, place)) return null;
    const den = VISITORS[id].den;
    return homeStand(id) || { zone: place, spot: den?.zone === place ? den.spot || null : null };
  },
  /** Their standing picture: the one of their visit to the house, the one of a season, or the one for a walk. */
  look(id) {
    const v = VISITORS[id], f = v.festive && seasons.active(v.festive.season) ? v.festive : null, walk = v.out && ROOMS[this.at(id)?.zone]?.stroll;
    return v.sprites[homeStand(id)?.sprite] || (f && v.sprites[f.look]) || (walk && v.sprites[v.out]) || v.sprites.idle;
  },

  // ---- words ----
  time,
  /** For the Friends page: "📍 Park until 13:00", "Park from 16:00". */
  words(id) {
    const now = this.at(id);
    if (now?.visit) return T.house;
    if (now?.zone) return T.now(ROOMS[now.zone].name, time(now.to));
    const s = this.reach(id);
    return T.next(ROOMS[s.zone].name, time(s.from));
  },
  /** Short, inside a sentence: "Park, until 13:00" / "Park, from 16:00". */
  brief(id) { const now = this.at(id), s = now?.zone && !now.visit ? now : this.reach(id); return `${ROOMS[s.zone].name}, ${s === now ? `until ${time(s.to)}` : `from ${time(s.from)}`}`; },
  /** Where somebody is who is not in their own place, for the note there: 'in town', 'down in his burrow'. */
  gone(id) {
    const now = this.at(id);
    return now.visit ? T.out.house : now.why === 'away' ? AWAY[id] || T.out.home : T.out[now.zone] || T.out.home;
  },
  /** The note on the door of a place whose people are all out: { who, back } in words, or null while somebody is in, nobody she knows lives there or it is still shut to her. */
  note(place) {
    if (!places.open(place)) return null;   // nobody hangs a note on a door that is still shut to her
    const all = Object.keys(VISITORS).filter((id) => VISITORS[id].den?.zone === place && this.about(id));
    if (!all.length || all.some((id) => this.in(id, place))) return null;
    const first = all.map((id) => ({ id, from: this.next(id, place)?.from ?? DAY })).sort((a, b) => a.from - b.from)[0];
    return { who: T.note(all.map((id) => VISITORS[id].name).join(' and '), all.length > 1, this.gone(all[0])), back: T.back(time(first.from)) };
  },
};
