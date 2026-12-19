// Minigame rating in one place (numbers in RATING, data/minigames.js): turns how far off a touch was into
// Perfect / Great / Good / Almost, steps and games into scores, scores into 1–3 stars. Nothing ever fails.
import { RATING } from '../data/minigames.js';

export const TIERS = ['perfect', 'great', 'good', 'almost'];

/** Windows for a level: level 1 = as written, higher levels tighten (never below RATING.tightest). */
export function windows(kind, level = 1) {
  const k = Math.max(RATING.tightest, 1 - RATING.tighten * Math.max(0, level - 1));
  const w = RATING[kind];
  return { perfect: w.perfect * k, great: w.great * k, good: w.good * k };
}

/** How far off (ms for timing, share for zones) → tier. */
export function rate(off, w) {
  const d = Math.abs(off);
  return d <= w.perfect ? 'perfect' : d <= w.great ? 'great' : d <= w.good ? 'good' : 'almost';
}

export const scoreOf = (tier) => RATING.tiers[tier]?.score ?? 0;
export const labelOf = (tier) => RATING.tiers[tier]?.label ?? '';

/** A share 0..1 of how well something went (coverage, accuracy) → tier. */
export function tierFor(q) {
  const o = RATING.overall;
  return q >= o.perfect ? 'perfect' : q >= o.great ? 'great' : q >= o.good ? 'good' : 'almost';
}

/** Average of numbers (empty = null). */
export const mean = (a) => (a.length ? a.reduce((t, v) => t + v, 0) / a.length : null);

/** Game score → 1, 2 or 3 stars. */
export function starsFor(score) {
  return score >= RATING.stars.three ? 3 : score >= RATING.stars.two ? 2 : 1;
}
