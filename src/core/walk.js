// Dry ground round water (data/zones.js `creek`): the water is not walkable. A tap or a held finger in it lands on the nearest
// bank or plank, and a walk from one bank to the other goes over the bridge. Pure numbers, no Phaser (test: tools/test_creek.mjs).
// creek = { far, near: the two banks' water edges (y), farX: [left, right] of the far bank, deck: [[y, left, right], ...] the planks,
// from the far edge to the near edge }. The planks widen toward us, so a straight step between two points on them stays on them.
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const AT = 0.5;   // this close to a bridge end counts as standing on it

/** Left and right edge of the planks at height y. */
export function deckAt(creek, y) {
  const d = creek.deck;
  let i = 1;
  while (i < d.length - 1 && y > d[i][0]) i++;
  const [y0, l0, r0] = d[i - 1], [y1, l1, r1] = d[i], t = clamp((y - y0) / (y1 - y0), 0, 1);
  return [l0 + (l1 - l0) * t, r0 + (r1 - r0) * t];
}

/** Which part of the picture a height belongs to: 'far' bank, 'near' bank, or on the 'deck' between them. */
export const sideOf = (creek, y) => (y <= creek.far ? 'far' : y >= creek.near ? 'near' : 'deck');

/** The nearest point Lara can stand on: inside the floor box and never in the water. */
export function dryPoint(floor, creek, p) {
  const x = clamp(p.x, floor.left, floor.right), y = clamp(p.y, floor.top, floor.bottom);
  if (!creek) return { x, y };
  const side = sideOf(creek, y);
  if (side === 'near') return { x, y };
  const farX = clamp(x, creek.farX[0], creek.farX[1]);
  if (side === 'far') return { x: farX, y };
  const [l, r] = deckAt(creek, y);
  if (x >= l && x <= r) return { x, y };
  const choices = [{ x, y: creek.near }, { x: farX, y: creek.far }, { x: clamp(x, l, r), y }];
  const d = (c) => Math.hypot(c.x - x, c.y - y);
  return choices.reduce((best, c) => (d(c) < d(best) ? c : best));
}

/** Where to step next on the way from `from` to `to`: `to` itself when the straight line is dry, else an end of the bridge. */
export function waypoint(creek, from, to) {
  if (!creek) return to;
  const a = sideOf(creek, from.y), b = sideOf(creek, to.y);
  if (a === b) return to;
  const end = (bank) => ({ x: clamp(to.x, ...deckAt(creek, creek[bank])), y: creek[bank] });
  if (a === 'deck') return end(b);
  const here = end(a);   // the bridge end on her own bank first, then across
  if (Math.hypot(here.x - from.x, here.y - from.y) > AT) return here;
  return b === 'deck' ? to : end(b);
}
