// The throw preview for fetch: a dotted arch from Lara's mouth to where the toy will land, plus a landing
// ring. throwToy (toyPlay.js) flies the toy along exactly the same arch, so what Daddy sees is what happens.
const DOTS = 13;

/** How high the arch rises: higher for longer throws. */
export const arcHeight = (a, b) => Phaser.Math.Clamp(70 + Math.hypot(b.x - a.x, b.y - a.y) * 0.4, 90, 230);

/** Point along the arch, t = 0 (mouth) .. 1 (landing). */
export function arcPoint(a, b, t, h = arcHeight(a, b)) {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * h };
}

export function drawArc(g, from, to, pulse = 0) {
  g.clear();
  const h = arcHeight(from, to);
  for (let i = 1; i <= DOTS; i++) {
    const p = arcPoint(from, to, i / DOTS, h), r = 6 - 3 * (i / DOTS);
    g.fillStyle(0xffffff, 0.95).fillCircle(p.x, p.y, r);
    g.lineStyle(2, 0xd9789f, 0.9).strokeCircle(p.x, p.y, r);
  }
  const w = 56 + pulse * 8;
  g.fillStyle(0xffffff, 0.28).fillEllipse(to.x, to.y, w, w * 0.34);
  g.lineStyle(3, 0xd9789f, 0.95).strokeEllipse(to.x, to.y, w, w * 0.34);
}
