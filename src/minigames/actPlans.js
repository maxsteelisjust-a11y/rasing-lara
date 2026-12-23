// What happens in a circus act, decided before it starts (data/acts.js): when each juggling ball arrives, and every move of the hat shuffle with
// Jax's cheats. Pure, so tools/test_acts.mjs can prove it is fair: every ball can be tapped on its own, and whoever watches always knows the hat.
const pick = (list, random) => list[Math.floor(random() * list.length)];

export const MIN_GAP = 760;       // ms between two balls: more than two "good" windows (RATING.timing), so one tap never means two balls
export const MIN_SWAP = 380;      // ms: a swap is never quicker than this
export const PAIRS = [[0, 1], [1, 2], [0, 2]];
const SLOW = { duck: 1.7, far: 1.25 };   // swaps under the duck, and swaps between the two outer hats, take longer

/** Balls of one round: [{ at: ms it reaches her nose, odd: null or the picture thrown instead of a ball }]. */
export function planBalls({ count, gap, quicken = 1, fall, odd = [] }, random = Math.random) {
  const balls = [];
  let at = fall + 300, g = gap;
  for (let i = 0; i < count; i++) {
    balls.push({ at, odd: null });
    at += Math.max(MIN_GAP, g);
    g *= quicken;
  }
  // The odd ones come after the first two balls, each in its own part of the round.
  odd.forEach((img, i) => { const from = 2 + Math.floor(((count - 2) * i) / odd.length), to = 2 + Math.floor(((count - 2) * (i + 1)) / odd.length); balls[from + Math.floor(random() * (to - from))].odd = img; });
  return balls;
}

/** One shuffle. Slots are 0, 1, 2 from the left. moves: { kind: 'swap' | 'duck' (a slow swap with a duck overhead) | 'fake', a, b, ms } or { kind: 'sneak',
 *  from, to, ms }. start / end = the biscuit's slot before and after, point = the hat Jax lies about at the end (or null). */
export function planShuffle({ swaps, ms, tricks = 0, cheats = [] }, random = Math.random) {
  const start = Math.floor(random() * 3), pace = Math.max(MIN_SWAP, ms), used = [], pool = [...cheats];
  for (let i = 0; i < Math.floor(tricks) && pool.length; i++) used.push(...pool.splice(Math.floor(random() * pool.length), 1));
  const moves = [];
  let last = null;
  const swap = () => {
    last = pick(PAIRS.filter((p) => p !== last), random);   // never straight back
    const [a, b] = last;
    return { kind: 'swap', a, b, ms: Math.round(pace * (b - a > 1 ? SLOW.far : 1)) };
  };
  for (let i = 0; i < Math.round(swaps); i++) moves.push(swap());
  const after = (list) => list.reduce((s, m) => follow(s, m), start);
  if (used.includes('duck')) { const i = 1 + Math.floor(random() * (moves.length - 1)); moves[i] = { ...moves[i], kind: 'duck', ms: Math.round(moves[i].ms * SLOW.duck) }; }
  if (used.includes('fake')) { const i = 1 + Math.floor(random() * (moves.length - 1)), [a, b] = pick(PAIRS, random); moves.splice(i, 0, { kind: 'fake', a, b, ms: Math.round(pace * 1.3) }); }
  if (used.includes('sneak')) {
    const i = 1 + Math.floor(random() * (moves.length - 1)), from = after(moves.slice(0, i));
    moves.splice(i, 0, { kind: 'sneak', from, to: from === 1 ? pick([0, 2], random) : 1, ms: 1000 });
  }
  const end = after(moves);
  return { start, moves, end, point: used.includes('point') ? pick([0, 1, 2].filter((s) => s !== end), random) : null };
}

/** Where the biscuit is after a move, from what anyone can see. */
export function follow(slot, m) {
  if (m.kind === 'sneak') return m.from === slot ? m.to : slot;
  if (m.kind === 'fake') return slot;
  return slot === m.a ? m.b : slot === m.b ? m.a : slot;
}
