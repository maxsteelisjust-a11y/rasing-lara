// Where the paw prints of a scent lie (data/scents.js): free spots of the place's floor, one after another, each a few steps from the last, never back over themselves. Pure geometry on top of
// core/layout.js `lying`, so plain Node can test it in every place (tools/test_tracking.mjs); scenes/scentTrail.js plays it.
const GRID = 24, TRIES = 60, APART = 88;       // how close two prints of one trail may lie, wherever they are in it
const WIDE = 0.85, HIGH = 1.15, LOW = 36;      // what she hides, in shares of her height: to each side and upwards; and room units below her feet
const far = ([ax, ay], [bx, by]) => Math.hypot(ax - bx, ay - by);

/** n prints from where Lara stands: [[x, y], ...], the last is where the thing lies. free = lying(...) of the place, floor = its floor, avoid = [boxes] that are in the way today ("!" marks, friends),
 *  tall = (y) => her height there: no print lies behind her while she stands at the one before it. first / step = [least, most] distance from her to the first and from print to print. Fewer than n when the place is that full (never fewer than one as long as anything is free). */
export function trailPlan({ floor, free, from, n, first, step, tall = () => 0, avoid = [], random = Math.random }) {
  const all = [];
  for (let y = floor.top + 10; y <= floor.bottom; y += GRID) for (let x = floor.left; x <= floor.right; x += GRID) {
    if (free([x, y]) && !avoid.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1)) all.push([x, y]);
  }
  const behind = ([x, y], [a, b]) => { const h = tall(y); return Math.abs(a - x) < h * WIDE && b > y - h * HIGH && b < y + LOW; };
  const near = (p, [a, b], list) => list.filter((q) => { const d = far(p, q); return d >= a && d <= b && !behind(p, q); });
  let best = [];
  for (let t = 0; t < TRIES && best.length < n; t++) {
    const out = [];
    while (out.length < n) {
      const at = out.at(-1) || from, left = all.filter((q) => out.every((p) => far(p, q) >= APART)), fits = near(at, out.length ? step : first, left);
      const pool = fits.length || out.length ? fits : left;    // she may stand far from every free spot: then the trail begins somewhere else
      if (!pool.length) break;
      out.push(pool[Math.floor(random() * pool.length)]);
    }
    if (out.length > best.length) best = out;
  }
  return best;
}
