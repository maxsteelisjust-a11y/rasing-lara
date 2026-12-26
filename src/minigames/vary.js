// The same game, but not the same twice: cooking, bath and brushing change a little every time (docs/STORY_DAYS.md §4). The moves, their speed and the stars stay; what varies is how many, where,
// and which of the steps that may change places comes first (`swap` in data/minigames.js). Pure: `luck` is a row of numbers from 0 to 1, so tools/test_minigames.mjs can look at hundreds of them.
import { VARY } from '../data/minigames.js';
import { BRUSH } from '../data/careGames.js';

const around = (n, by, luck) => n + (luck() * 2 - 1) * by;
const whole = (n, least, luck) => Math.max(least, n - 1 + Math.floor(luck() * 3));
const shuffled = (list, luck) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(luck() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const HOW = {
  // The bath: another ticklish spot, another wait before she shakes.
  scrub(s, luck) { return { ...s, tickle: luck() }; },
  /** Two or three tangles, somewhere else. */
  groom(s, luck) { return { ...s, tangles: shuffled(Object.keys(BRUSH.places), luck).slice(0, luck() < 0.5 ? 2 : 3) }; },
  // Cooking: another egg, another line in the bowl, more or fewer slices, the pancake comes down elsewhere, the oven is quicker or slower, the toppings come in another order.
  crack(s, luck) { return { ...s, count: whole(s.count, 1, luck) }; },
  pour(s, luck) { return { ...s, line: around(s.line, VARY.line, luck) }; },
  whisk(s, luck) { return { ...s, turns: whole(s.turns, 3, luck), lumps: shuffled(s.lumps, luck) }; },
  twirl(s, luck) { return { ...s, turns: whole(s.turns, 3, luck) }; },
  chop(s, luck) { return { ...s, cuts: whole(s.cuts, 4, luck), things: shuffled(s.things, luck) }; },
  pan(s, luck) { const count = whole(s.count, 2, luck); return { ...s, count, drift: Array.from({ length: count }, () => (luck() < 0.5 ? -1 : 1) * (0.35 + luck() * 0.65)) }; },
  pot(s, luck) { return { ...s, count: whole(s.count, 2, luck), heat: around(1, VARY.heat, luck) }; },
  oven(s, luck) { return { ...s, ms: Math.round(s.ms * (0.8 + luck() * 0.5)) }; },
  top(s, luck) { return { ...s, count: whole(s.count, 4, luck), things: shuffled(s.things, luck) }; },
  shake(s, luck) { return { ...s, waits: s.waits.map((ms) => Math.round(ms * (0.65 + luck() * 0.7))) }; },
};

/** The game as it is played this time. A game without `fun` (lessons, acts, the bakery's one touch) stays as it is. */
export function vary(def, luck) {
  if (!def.fun) return def;
  const steps = def.steps.map((s) => HOW[s.mechanic]?.(s, luck) || { ...s });
  if (def.swap) { const from = shuffled(def.swap, luck).map((i) => steps[i]); def.swap.forEach((i, k) => { steps[i] = from[k]; }); }
  return { ...def, steps };
}

/** One short step instead of the whole dish: the one it is finished with (`quick` = another one). */
export const quickly = (def) => ({ ...def, swap: null, steps: [def.steps[def.quick ?? def.steps.length - 1]] });
