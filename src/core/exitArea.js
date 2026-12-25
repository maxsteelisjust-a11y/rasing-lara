// Where Daddy points when he means a way out (numbers: EXITS in data/roomFit.js): the strip along a side edge, a good strip at the bottom, a wide round patch at every door, arch and path, and everything past the
// floor's edge. The same shapes say whether Lara stands at a way out already. Pure numbers, no Phaser (test: tools/test_exits.mjs); scenes/roomExits.js uses it for taps and for the finger she follows.
import { EXITS } from '../data/roomFit.js';

const SIDES = { left: -1, right: 1 };

/** How surely a point means this way out: 0 = right on it, 1 = at the rim of its area, more = not meant. */
export function exitPull(floor, name, ex, { x, y }) {
  const side = SIDES[name] || 0, { strip, beside, bottom, round, door } = EXITS.area, spot = ex.spot;
  let best = Infinity;
  const mean = (n) => { if (n < best) best = n; };
  if (side < 0 ? x < floor.left : side > 0 && x > floor.right) mean(0.1);                        // past the edge: always
  const inside = side < 0 ? x - floor.left : floor.right - x;
  if (side && inside < strip && (!spot || Math.abs(y - spot[1]) < beside)) mean(Math.max(0, inside) / strip);
  if (spot) {
    mean(Math.hypot((x - spot[0]) / round[0], (y - spot[1]) / round[1]));
    if (spot[1] > floor.bottom - bottom[1] && y > floor.bottom - bottom[1]) mean(Math.abs(x - spot[0]) / bottom[0]);   // the way out at the bottom edge
  }
  const d = ex.door;
  if (d && Math.abs(x - d.x) < d.w / 2 + door && Math.abs(y - d.y) < d.h / 2 + door) mean(0);
  return best;
}

/** The way out a point means, the surest one first, or null. most = how sure it has to be (1 = anywhere in its area). which(name, ex) = the ones that count. */
export function exitAt({ floor, exits = {} }, point, which = () => true, most = 1) {
  let best = null, pull = most;
  for (const [name, ex] of Object.entries(exits)) {
    if (!which(name, ex)) continue;
    const n = exitPull(floor, name, ex, point);
    if (n <= pull) { best = name; pull = n; }
  }
  return best;
}
