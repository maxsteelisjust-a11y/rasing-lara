// The look every minigame shares (docs/MINIGAMES.md "Clear at a glance"): one set of strong colours and the drawing helpers. Everything Daddy has to
// watch is a fat line with a dark plum edge, so it reads on any background. GOLD always means "now" or "good", and always comes with a thicker line.
export const LOOK = {
  edge: 0x4b1d43, white: 0xfffaff, pink: 0xff2f86, gold: 0xffc928, blue: 0x3a9ff2, orange: 0xff7f32, violet: 0x8d5bff, track: 0xefe0fa,
};
const EDGE = 4;                 // plum edge on each side of a line

/** A hollow ring: a bright line with a plum edge. Nothing is ever drawn in the middle. */
export function ring(g, x, y, r, width, colour, { alpha = 1 } = {}) {
  for (const [w, c] of [[width + EDGE * 2, LOOK.edge], [width, colour]]) g.lineStyle(w, c, alpha).strokeCircle(x, y, r);
}

/** A fat line through points, with round ends. edge: false = no plum edge. */
export function line(g, pts, width, colour, { alpha = 1, edge = true } = {}) {
  if (!pts.length) return;
  for (const [w, c] of [...(edge ? [[width + EDGE * 2, LOOK.edge]] : []), [width, colour]]) {
    g.lineStyle(w, c, alpha).fillStyle(c, alpha);
    if (pts.length > 1) { g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (const p of pts.slice(1)) g.lineTo(p.x, p.y); g.strokePath(); }
    for (const p of alpha === 1 ? pts : []) g.fillCircle(p.x, p.y, w / 2);
  }
}

/** A chunky bar: plum edge, pale track, bright fill with a shine. */
export function bar(g, x, y, w, h, share, colour) {
  const r = h / 2, fill = Math.max(h, w * Math.min(1, share));
  g.fillStyle(LOOK.edge, 1).fillRoundedRect(x - EDGE, y - EDGE, w + EDGE * 2, h + EDGE * 2, r + EDGE).fillStyle(LOOK.track, 1).fillRoundedRect(x, y, w, h, r);
  if (share > 0) g.fillStyle(colour, 1).fillRoundedRect(x, y, fill, h, r).fillStyle(0xffffff, 0.45).fillRoundedRect(x + r * 0.7, y + h * 0.18, Math.max(2, fill - r * 1.4), h * 0.24, h * 0.12);
}
