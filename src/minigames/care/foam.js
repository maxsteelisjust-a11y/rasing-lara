// Soft foam that piles up on Lara: every spot of her has a puff that grows while the sponge rubs there and slides off where the water runs, and a hat of foam grows on her head with it. Her face stays free.
// Two layers, a blue rim behind and white in front, so all of it looks like one heap. Looks only; how much is there: `share()`.
import { BATH, ON_HER } from '../../data/careGames.js';

const HAT = [[0.36, 0.13, 0.7], [0.76, 0.12, 0.72], [0.47, 0.07, 0.95], [0.66, 0.06, 0.95], [0.56, 0.1, 1.1], [0.51, -0.03, 0.8], [0.6, -0.08, 0.66]];     // where the pieces of the hat lie on her (shares of her picture) and how big
const PUFF = 96, SIZE = 0.21;           // the picture of a puff, and how wide a spot's puff is (share of her height)

/** A little heap of foam, painted once: 'care-puff' white with soft blue shade, 'care-puff-rim' the same shape in the rim's colour. */
function makePuffs(sc) {
  if (sc.textures.exists('care-puff')) return;
  const blobs = [[48, 50, 27], [27, 56, 18], [69, 57, 19], [36, 34, 17], [60, 33, 18], [47, 70, 17]];
  for (const [name, colour, shade] of [['care-puff-rim', '#a9c3e6', null], ['care-puff', '#ffffff', '#dbe9f8']]) {
    const t = sc.textures.createCanvas(name, PUFF, PUFF), c = t.getContext(), all = (col, dx, dy, k) => { c.fillStyle = col; for (const [x, y, r] of blobs) { c.beginPath(); c.arc(x + dx, y + dy, r * k, 0, Math.PI * 2); c.fill(); } };
    all(shade || colour, 0, 0, 1);
    if (shade) { all(colour, -2.5, -3.5, 0.9); c.fillStyle = 'rgba(190,214,242,.55)'; for (const [x, y, r] of [[58, 62, 6], [33, 60, 4.5], [52, 42, 4]]) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); } }
    t.refresh();
  }
}

export class Foam {
  constructor(pet) {
    const sc = this.sc = pet.scene;
    makePuffs(sc);
    this.pet = pet;
    this.rim = new Phaser.GameObjects.Container(sc); this.white = new Phaser.GameObjects.Container(sc);
    pet.body.add([this.rim, this.white]);
    const [fx, fy, frx, fry] = ON_HER.face, puff = (at, size) => {
      const p = { ...at, size, n: 0, shown: 0 }, make = (key, box) => { const o = sc.make.image({ x: at.x, y: at.y, key, add: false }).setAngle(Math.random() * 360).setVisible(false); box.add(o); return o; };
      p.a = make('care-puff-rim', this.rim); p.b = make('care-puff', this.white).setAngle(p.a.angle * 0.12);
      return p;
    };
    // The spots on her fur; a puff beside her face is smaller, so that it never hangs over it.
    this.spots = pet.spots(BATH.scrub.cells, { low: 1 - BATH.tub.sits + 0.03 }).map((s) => {
      const far = Math.hypot((s.u - fx) / frx, (s.v - fy) / fry);
      return far < 1.12 ? null : puff({ ...s, x: s.x + (Math.random() - 0.5) * s.r * 0.7, y: s.y + (Math.random() - 0.5) * s.r * 0.7, head: s.v < 0.3 }, SIZE * (far < 1.5 ? 0.72 : 0.9 + Math.random() * 0.25));
    }).filter(Boolean);
    this.hat = HAT.map(([u, v, k]) => puff(pet.local(u, v), SIZE * 1.25 * k));
  }

  /** How much of her is in foam, 0 to 1. */
  share() { return this.spots.reduce((n, s) => n + Math.min(1, s.n), 0) / this.spots.length; }
  /** Everything full at once (a step that is begun again, or the next one). */
  fill(n) { for (const s of [...this.spots, ...this.hat]) { s.n = n; s.shown = n; } this.draw(1); }

  /** The sponge has rubbed `far` px at p: the spots in reach grow. Returns how much came on. */
  rub(p, far) {
    const { h } = this.pet, { reach, rub } = BATH.scrub, r2 = (reach * h) ** 2, more = far / (rub * h);
    let got = 0;
    for (const s of this.spots) if (s.n < 1 && (s.x - p.x) ** 2 + (s.y - p.y) ** 2 < r2) { const n = Math.min(1, s.n + more); got += n - s.n; s.n = n; }
    const head = this.spots.filter((s) => s.head), full = head.reduce((n, s) => n + s.n, 0) / head.length;
    this.hat.forEach((s, i) => { s.n = Math.max(s.n, Math.min(1, full * (this.hat.length + 1) - i)); });      // one piece after the other
    return got;
  }

  /** Water at p for dt ms: what is in reach goes, what lies under it goes more slowly. Returns how much went. */
  rinse(p, dt) {
    const { h } = this.pet, { reach, ms, under } = BATH.rinse, R = reach * h;
    let gone = 0;
    for (const s of [...this.spots, ...this.hat]) {
      if (s.n <= 0) continue;
      const near = Math.hypot(s.x - p.x, s.y - p.y) < R, below = !near && Math.abs(s.x - p.x) < R * 0.62 && s.y > p.y;
      if (!near && !below) continue;
      const n = Math.max(0, s.n - (dt / ms) * (near ? 1 : under));
      gone += s.n - n; s.n = n;
      if (!n) this.slide(s);
    }
    return gone;
  }
  /** The last of it slides down her fur. */
  slide(s) {
    const o = this.sc.make.image({ x: s.b.x, y: s.b.y, key: 'care-puff', add: false }).setScale(s.b.scale * 0.8).setAlpha(0.85);
    this.white.add(o);
    s.shown = 0;
    this.sc.tweens.add({ targets: o, y: o.y + this.pet.h * 0.24, scale: o.scale * 0.45, alpha: 0, duration: 520, ease: 'Quad.easeIn', onComplete: () => o.destroy() });
  }

  draw(quick) {
    const h = this.pet.h;
    for (const s of [...this.spots, ...this.hat]) {
      s.shown += (s.n - s.shown) * quick;
      const on = s.shown > 0.04, k = ((0.35 + 0.65 * s.shown) * s.size * h) / PUFF;
      s.a.setVisible(on).setScale(k * 1.17).setPosition(s.x, s.y + (1 - s.shown) * 8); s.b.setVisible(on).setScale(k).setPosition(s.x, s.y + (1 - s.shown) * 8);
    }
  }
  /** As a whole: seen or not (the picture `foam` has its own). */
  show(on, ms = 0) { const t = [this.rim, this.white]; this.sc.tweens.killTweensOf(t); if (ms) this.sc.tweens.add({ targets: t, alpha: on ? 1 : 0, duration: ms }); else for (const c of t) c.setAlpha(on ? 1 : 0); }
  update(dt) { this.draw(Math.min(1, dt / 90)); }
  destroy() { for (const c of [this.rim, this.white]) { this.sc.tweens.killTweensOf(c.list); c.destroy(); } }
}
