// The same game, but not the same twice: cooking, bath and brushing change a little every time (docs/STORY_DAYS.md §4). The moves, their speed and the stars stay; what varies is how many, where,
// and which of the steps that may change places comes first (`swap` in data/minigames.js). Pure: `luck` is a row of numbers from 0 to 1, so tools/test_minigames.mjs can look at hundreds of them.
import { VARY } from '../data/minigames.js';
import { BRUSH } from '../data/careGames.js';

const around = (n, by, luck) => n + (luck() * 2 - 1) * by;
const whole = (n, least, luck) => Math.max(least, n - 1 + Math.floor(luck() * 3));
const shuffled = (list, luck) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(luck() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const between = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

const HOW = {
  /** One ring more or less, a little further left or right; on her fur the tangles come in another order. */
  ring(s, luck) {
    if (s.spots) return { ...s, spots: shuffled(s.spots, luck) };
    const count = whole(s.count, 2, luck);
    return s.at && !s.onto ? { ...s, count, at: [around(s.at[0], VARY.ring[0], luck), around(s.at[1], VARY.ring[1], luck)] } : { ...s, count };
  },
  /** One try more or less, and the pink zone sits a little higher or lower on the gauge. */
  hold(s, luck) { const by = (luck() * 2 - 1) * VARY.zone; return { ...s, count: whole(s.count, 2, luck), zone: s.zone.map((z) => z + by) }; },
  stir(s, luck) { return { ...s, turns: whole(s.turns, 3, luck) }; },
  /** Slices: one more or not, from the left or from the right. A stripe of sauce or a long stroke: from the other end. Her fur: another order. */
  trace(s, luck) {
    const { paths } = s, back = luck() < 0.5;
    if (s.cuts || s.chips) {
      const n = paths.length + Math.floor(luck() * 2), all = Array.from({ length: n }, (_, i) => paths[0].map((p, k) => between(p, paths.at(-1)[k], i / (n - 1))));
      return { ...s, paths: back ? all.reverse() : all };
    }
    if (paths.length > 1 && s.onLara) return { ...s, paths: shuffled(paths, luck) };
    return { ...s, paths: back ? paths.map((p) => [...p].reverse()).reverse() : paths };
  },
  // The bath: another ticklish spot, another wait before she shakes.
  scrub(s, luck) { return { ...s, tickle: luck() }; },
  /** Two or three tangles, somewhere else. */
  groom(s, luck) { return { ...s, tangles: shuffled(Object.keys(BRUSH.places), luck).slice(0, luck() < 0.5 ? 2 : 3) }; },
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
