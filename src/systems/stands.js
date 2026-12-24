// Where a visitor stands in a place today, and how: their usual spot, their own place (`den`), or in a season their festive spot and picture (`festive` in data/visitors.js).
// A den with `moves` (a quest id: the Grinch's mountain) is where they live once that quest has been asked for: they stop coming to the usual spot, except on season days, when they are out at their festive spot in its hours.
import { VISITORS } from '../data/visitors.js';
import { homeStand } from './atHome.js';
import { seasons } from './seasons.js';
import { questAsked } from './guests.js';

const festive = (v) => (v.festive && seasons.active(v.festive.season) ? v.festive : null);

/** Everywhere they can be found today, the usual one first: [{ zone, spot, hours }]. */
function stands(id) {
  const v = VISITORS[id], f = festive(v), out = f ? { zone: v.zone, spot: f.spot, hours: f.hours } : v, den = v.den;
  if (!den?.moves) return [out, den];
  if (!questAsked(den.moves)) return [out];
  return f ? [out, { ...den, hours: [den.hours[0], f.hours[0]] }] : [den];
}

/** Their usual stand today: { zone, spot, hours }. */
export const homeOf = (id) => stands(id)[0];
/** Where this visitor stands in a place: { zone, spot, hours } (their usual spot, or their own place), or null. While they are at Lara's house they stand there and nowhere else. */
export const standOf = (id, place) => { const home = homeStand(id); return (home ? [home] : stands(id)).find((s) => s?.zone === place) || null; };
/** Their standing picture: the one of their visit to the house, or in a season the one they wear for it. */
export function restOf(id) { const v = VISITORS[id], f = festive(v); return v.sprites[homeStand(id)?.sprite] || (f && v.sprites[f.look]) || v.sprites.idle; }
