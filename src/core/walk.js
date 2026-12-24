// Where Lara's feet may go: dry ground round water, and round the big pieces that stand out on the floor.
// blocks (data/zones.js) = [[x0, y0, x1, y1], ...]: the ground such a piece stands on. A tap in one lands at its nearest edge, and a walk goes round by the corners (test: tools/test_park.mjs).
// Water (data/zones.js `creek`): it is not walkable. A tap or a held finger in it lands on the nearest
// bank or plank, and a walk from one bank to the other goes over the bridge. Pure numbers, no Phaser (test: tools/test_creek.mjs).
// creek = { far, near: the two banks' water edges (y), farX: [left, right] of the far bank, deck: [[y, left, right], ...] the planks,
// from the far edge to the near edge }. The planks widen toward us, so a straight step between two points on them stays on them.
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const AT = 0.5;   // this close to a bridge end or a corner counts as standing on it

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

/** Is this point under a piece? */
export const blocked = (blocks, { x, y }) => !!blocks?.some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3]);

/** The nearest point of the floor beside the pieces (its x and y are p's own, or an edge's). */
function besideBlocks(floor, blocks, p) {
  if (!blocked(blocks, p)) return p;
  const xs = [p.x, ...blocks.flatMap((b) => [b[0], b[2]])], ys = [p.y, ...blocks.flatMap((b) => [b[1], b[3]])];
  let best = p, far = Infinity;
  for (const x of xs) for (const y of ys) {
    const d = Math.hypot(x - p.x, y - p.y);
    if (d < far && x >= floor.left && x <= floor.right && y >= floor.top && y <= floor.bottom && !blocked(blocks, { x, y })) { best = { x, y }; far = d; }
  }
  return best;
}

/** Does the straight way from a to c go through this piece? */
function crosses(b, a, c) {
  let t0 = 0, t1 = 1;
  for (const [from, to, lo, hi] of [[a.x, c.x, b[0], b[2]], [a.y, c.y, b[1], b[3]]]) {
    const d = to - from;
    if (Math.abs(d) < 1e-6) { if (from <= lo || from >= hi) return false; continue; }
    const u = (lo - from) / d, v = (hi - from) / d;
    t0 = Math.max(t0, Math.min(u, v));
    t1 = Math.min(t1, Math.max(u, v));
  }
  return t1 - t0 > 1e-4;
}
const open = (blocks, a, c) => !blocks.some((b) => crosses(b, a, c));
const apart = (a, c) => Math.hypot(a.x - c.x, a.y - c.y);

const maps = new WeakMap();   // blocks → its corners, each with the way to every other corner it sees
function cornersOf(floor, blocks) {
  if (!maps.has(blocks)) {
    const all = blocks.flatMap(([x0, y0, x1, y1]) => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x0, y: y1 }, { x: x1, y: y1 }])
      .filter((p) => p.x >= floor.left && p.x <= floor.right && p.y >= floor.top && p.y <= floor.bottom && !blocked(blocks, p));
    maps.set(blocks, all.map((p) => ({ ...p, ways: all.map((q) => (q !== p && open(blocks, p, q) ? apart(p, q) : Infinity)) })));
  }
  return maps.get(blocks);
}

/** The next corner on the shortest way round the pieces, or `to` when nothing is in between. */
function roundBlocks(floor, blocks, from, to) {
  if (open(blocks, from, to)) return to;
  if (blocked(blocks, from)) return besideBlocks(floor, blocks, from);
  const all = cornersOf(floor, blocks), at = all.find((p) => apart(from, p) <= AT) || from;   // as good as on a corner: on from there
  if (at !== from && open(blocks, at, to)) return to;
  const left = all.map((p) => (open(blocks, p, to) ? apart(p, to) : Infinity));
  for (let changed = true; changed;) {
    changed = false;
    all.forEach((p, i) => p.ways.forEach((w, j) => { if (w + left[j] < left[i] - 1e-6) { left[i] = w + left[j]; changed = true; } }));
  }
  let best = to, far = Infinity;
  all.forEach((p, i) => { const d = apart(at, p); if (p !== at && d + left[i] < far && open(blocks, at, p)) { best = p; far = d + left[i]; } });
  return best;
}

/** The nearest point Lara can stand on: inside the floor box, never in the water and never under a piece. */
export function dryPoint(floor, creek, p, blocks = null) {
  const x = clamp(p.x, floor.left, floor.right), y = clamp(p.y, floor.top, floor.bottom);
  if (blocks) return besideBlocks(floor, blocks, { x, y });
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

/** Where to step next on the way from `from` to `to`: `to` itself when the straight line is free, else an end of the bridge or a corner of what stands in between. */
export function waypoint({ creek, blocks, floor }, from, to) {
  if (blocks) return roundBlocks(floor, blocks, from, to);
  if (!creek) return to;
  const a = sideOf(creek, from.y), b = sideOf(creek, to.y);
  if (a === b) return to;
  const end = (bank) => ({ x: clamp(to.x, ...deckAt(creek, creek[bank])), y: creek[bank] });
  if (a === 'deck') return end(b);
  const here = end(a);   // the bridge end on her own bank first, then across
  if (Math.hypot(here.x - from.x, here.y - from.y) > AT) return here;
  return b === 'deck' ? to : end(b);
}
