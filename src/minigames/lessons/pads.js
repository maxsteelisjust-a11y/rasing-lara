// The thumb area under a lesson's window: one to three big buttons in the look of the minigames, with a sign (a picture or an emoji), a word and maybe a small one under it. A finger on one is `down` until it lets go; the lesson decides what that means.
import { LOOK, line } from '../look.js';
import { popText } from '../feedback.js';

const GAP = 18, SIDE = 24, LOW = 24, MOST = 250;     // between two, at the edges, under them, and no higher than this (px)
const DEPTH = 21, ROSE = 0xf78ab9, ROUND = 44;
const PALE = { mix: 0.62, alpha: 0.4 };              // a button that does nothing now: so much white in its colours, and its sign and words so faint

const paler = (c, k) => [16, 8, 0].reduce((out, s) => out | (Math.round(((c >> s) & 255) * (1 - k) + 255 * k) << s), 0);
/** Points round a button's edge, from the middle of its top, clockwise. */
function round(w, h, r) {
  const out = [{ x: 0, y: -h / 2 }];
  for (const [cx, cy, from] of [[w / 2 - r, r - h / 2, -90], [w / 2 - r, h / 2 - r, 0], [r - w / 2, h / 2 - r, 90], [r - w / 2, r - h / 2, 180]]) for (let i = 0; i <= 6; i++) { const a = ((from + i * 15) * Math.PI) / 180; out.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }); }
  return [...out, out[0]];
}
/** The first `share` of a way of points. */
function part(pts, share) {
  const long = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y)), out = [pts[0]];
  let left = long.reduce((a, b) => a + b, 0) * Math.min(1, share);
  for (let i = 0; i < long.length && left > 0; i++) { const k = long[i] ? Math.min(1, left / long[i]) : 1; out.push({ x: pts[i].x + (pts[i + 1].x - pts[i].x) * k, y: pts[i].y + (pts[i + 1].y - pts[i].y) * k }); left -= long[i]; }
  return out;
}

export class Pads {
  /** list = [{ id, sign, word, small, colour }] from left to right. */
  constructor(mg, list) {
    const sc = this.sc = mg.scene, W = sc.scale.width, top = mg.window.y + mg.window.h + 64, h = Math.min(MOST, sc.scale.height - top - LOW), w = (W - SIDE * 2 - GAP * (list.length - 1)) / list.length;
    this.pale = false;
    this.list = list.map((d, i) => {
      const x = SIDE + i * (w + GAP) + w / 2, y = top + h / 2, g = sc.add.graphics({ x, y }).setDepth(DEPTH);
      const size = Math.min(84, h * 0.38), sign = (d.sign.includes('/') ? sc.add.image(x, y, d.sign) : popText(sc, x, y, d.sign, size, '#ffffff')).setDepth(DEPTH + 0.1);
      if (d.sign.includes('/')) sign.setScale(size / sign.height);
      const text = (str, px) => { const t = str ? popText(sc, x, y, str, px, '#ffffff').setDepth(DEPTH + 0.1) : null; if (t && t.width > w - 24) t.setScale((w - 24) / t.width); return t; };
      const pad = { ...d, x, y, w, h, g, sign, word: text(d.word, list.length > 2 ? 34 : 32), small: text(d.small, 27) };
      this.draw(pad, false);
      return pad;
    });
  }

  draw(p, on, colour = p.colour ?? ROSE) {
    const { g, w, h } = p, r = ROUND, sink = on ? 8 : 0, c = (x) => (this.pale ? paler(x, PALE.mix) : x), lift = p.small ? h * 0.06 : 0;
    g.clear().fillStyle(c(LOOK.edge), 1).fillRoundedRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 14, r + 4)
      .fillStyle(c(colour), 1).fillRoundedRect(-w / 2, -h / 2 + sink, w, h - sink, r)
      .fillStyle(0xffffff, on ? 0.1 : 0.28).fillRoundedRect(-w / 2 + 14, -h / 2 + 10 + sink, w - 28, h * 0.3, r * 0.7);
    p.sign.y = p.y - (p.word ? h * 0.14 : 0) - lift + sink;
    if (p.word) p.word.y = p.y + h * 0.24 - lift * 1.8 + sink;
    if (p.small) p.small.y = p.y + h * 0.33 + sink;
    for (const o of [p.sign, p.word, p.small]) o?.setAlpha(this.pale ? PALE.alpha : 1);
  }

  /** The button under a finger. */
  at({ x, y }) { return this.list.find((p) => Math.abs(x - p.x) <= p.w / 2 + GAP / 2 && Math.abs(y - p.y) <= p.h / 2 + 24) || null; }
  of(id) { return this.list.find((p) => p.id === id); }
  /** It shows that it is held, or was the right one (gold) or the wrong one (blue) for a moment. */
  press(id, on = true) { const p = this.of(id); if (p) this.draw(p, on, p.lit ? LOOK.gold : undefined); }
  blink(id, right) {
    const p = this.of(id);
    if (!p) return;
    this.draw(p, true, right ? LOOK.gold : LOOK.blue);
    p.timer?.remove();
    p.timer = this.sc.time.delayedCall(240, () => this.draw(p, false, p.lit ? LOOK.gold : undefined));
  }
  /** Pale while a tap means nothing, bright again when it does. */
  fade(pale) { if (this.pale !== pale) { this.pale = pale; for (const p of this.list) this.draw(p, false); } }
  /** This was the right one: it is gold and beats until light(null). */
  light(id) {
    for (const p of this.list) {
      const on = p.id === id;
      if (on === !!p.lit) continue;
      p.lit = on;
      p.timer?.remove();
      this.draw(p, false, on ? LOOK.gold : undefined);
      if (on) this.beat(p, -1); else this.calm(p);
    }
  }
  /** It beats a few times: this one, still. */
  pulse(id) { const p = this.of(id); if (p && !p.lit) { this.calm(p); this.beat(p, 2); } }
  beat(p, repeat) {
    const all = [p.g, p.sign, p.word, p.small].filter(Boolean), was = all.map((o) => o.scale), k = { v: 1 };
    p.beats = { stop: () => { p.tween.remove(); all.forEach((o, i) => o.setScale(was[i])); p.beats = null; } };
    p.tween = this.sc.tweens.add({ targets: k, v: 1.07, duration: 230, yoyo: true, repeat, ease: 'Sine.easeInOut', onUpdate: () => all.forEach((o, i) => o.setScale(was[i] * k.v)), onComplete: () => p.beats?.stop() });
  }
  calm(p) { p.beats?.stop(); }
  /** A ring round it that fills while it is held (0 … 1; gold when it is full; null = none). */
  ring(id, share) {
    const p = this.of(id);
    if (!p) return;
    p.ring ||= this.sc.add.graphics({ x: p.x, y: p.y + 2 }).setDepth(DEPTH + 0.2);
    p.ring.clear();
    if (share === null) return;
    const way = round(p.w + 12, p.h + 16, ROUND + 6);
    line(p.ring, way, 9, LOOK.track);
    if (share > 0.01) line(p.ring, part(way, share), share >= 1 ? 15 : 11, share >= 1 ? LOOK.gold : LOOK.pink, { edge: share >= 1 });
  }

  destroy() { for (const p of this.list) { p.timer?.remove(); this.calm(p); for (const o of [p.g, p.sign, p.word, p.small, p.ring]) o?.destroy(); } }
}
