// Where a visitor stands in a place today, and how: their usual spot, their own place (`den`), or in a season their festive spot and picture (`festive` in data/visitors.js).
import { VISITORS } from '../data/visitors.js';
import { seasons } from './seasons.js';

const festive = (v) => (v.festive && seasons.active(v.festive.season) ? v.festive : null);

/** Their usual stand today: { zone, spot, hours }. */
export function homeOf(id) { const v = VISITORS[id], f = festive(v); return f ? { zone: v.zone, spot: f.spot, hours: f.hours } : v; }
/** Where this visitor stands in a place: { zone, spot, hours } (their usual spot, or their own place), or null. */
export const standOf = (id, place) => [homeOf(id), VISITORS[id].den].find((s) => s?.zone === place) || null;
/** Their standing picture: in a season the one they wear for it. */
export function restOf(id) { const v = VISITORS[id], f = festive(v); return (f && v.sprites[f.look]) || v.sprites.idle; }
