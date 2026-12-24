// Who hides Lara? Plain geometry (no Phaser): the box of a picture's visible pixels, and how much of hers somebody standing in front of her covers.
// Used by scenes/clearView.js (see-through friends), systems/strollPlan.js (friends keep out of her way) and tools/test_in_view.mjs (every scene).
import { VIEW } from '../data/roomFit.js';

/** Visible pixels of a picture `m` (a manifest entry) that is drawn w × h with its feet at (x, y). flip = mirrored. */
export function seenBox(m, x, y, w, h, flip = false) {
  const [a, b, c, d] = m?.ink || [0, 0, m?.w || 1, m?.h || 1], kx = w / (m?.w || 1), ky = h / (m?.h || 1), left = flip ? (m?.w || 1) - c : a;
  return { x0: x - w / 2 + left * kx, x1: x - w / 2 + (left + c - a) * kx, y0: y - h + b * ky, y1: y - h + d * ky };
}

/** Where she is when she stands or sits at p, h tall. */
export const herBox = (p, h) => ({ x0: p.x - h * VIEW.half, x1: p.x + h * VIEW.half, y0: p.y - h, y1: p.y });

/** The share of her box behind this other box (its outer edges are mostly air: hair, sleeves, a hand). */
export function hides(box, her) {
  const air = (box.x1 - box.x0) * VIEW.air;
  const w = Math.min(box.x1 - air, her.x1) - Math.max(box.x0 + air, her.x0), h = Math.min(box.y1, her.y1) - Math.max(box.y0, her.y0);
  return w > 0 && h > 0 ? (w * h) / ((her.x1 - her.x0) * (her.y1 - her.y0)) : 0;
}
