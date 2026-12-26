// The dish Daddy lays: one picture (`care-dish`) that everything put on it is painted into, and Lara eats exactly this one afterwards (scenes/roomCare.js). It stays until the next dish is laid.
// Icing and sauce are there whole from the start, under a mask: rubbing brings them out, and `sweep` closes what is left. The pizza is painted once more as it comes out of the oven (`paint` with baked: true).
import { seeded } from '../../core/random.js';

export const DISH = 'care-dish';
export const DISH_SIZE = [600, 520];
const [W, H] = DISH_SIZE, CHEESE = 'items/food_cheese';
// img = the picture it is laid on, over = what rubbing brings out (a picture of the same size, or drawn: sauce), area = where things may lie and rub = what wants to be rubbed: [x, y, half as wide, half as high] in pixels of the dish;
// keep = places of the picture nothing is put on (moon, blossoms): it goes in front of them. crust = where the dough lies on the plate of the baked one.
const BASES = {
  cake: { img: 'care/cake_bare', over: 'items/dish_cake', area: [302, 240, 176, 52], rub: [302, 209, 204, 88], keep: [[298, 104, 92, 100], [179, 138, 46, 50], [421, 150, 48, 52]] },
  pizza: { img: 'items/noodle_base_pizza', baked: 'items/dish_pizza', sauce: [302, 196, 212, 160], area: [302, 196, 168, 122], rub: [302, 196, 200, 150], crust: [296, 215, 260, 210] },
  porridge: { img: 'care/porridge_bowl', area: [299, 198, 194, 70] },
  ramen: { img: 'items/noodle_base_ramen', area: [300, 214, 212, 122] },
};
export const dishImages = (kind) => { const b = BASES[kind]; return b ? [b.img, b.over, b.baked].filter(Boolean) : []; };

const blank = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
const oval = (c, [x, y, rx, ry], colour) => { c.fillStyle = colour; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
const within = ([ax, ay, rx, ry], x, y, grow = 1) => ((x - ax) / (rx * grow)) ** 2 + ((y - ay) / (ry * grow)) ** 2 <= 1;

export class Dish {
  constructor(sc) {
    this.sc = sc;
    const { textures } = sc;
    this.tex = textures.exists(DISH) ? textures.get(DISH) : textures.createCanvas(DISH, W, H);
    this.c = this.tex.getContext();
    this.kind = null;
  }
  get base() { return BASES[this.kind]; }
  get area() { return this.base.area; }
  picture(key) { return this.sc.textures.get(key).getSourceImage(); }

  /** A fresh one. */
  lay(kind) {
    const B = BASES[kind], rub = B.rub;
    Object.assign(this, { kind, laid: [], spots: [], baked: false, dirty: true, wet: !!rub });
    if (!rub) return;
    this.over = blank(); this.mask = blank(); this.mix = blank();
    if (B.over) this.whole(this.over.getContext('2d'), B.over); else sauce(this.over.getContext('2d'), B.sauce);
    for (let y = -1; y <= 1; y += 0.2) for (let x = -1; x <= 1; x += 0.125) if (x * x + y * y < 0.94) this.spots.push({ x: rub[0] + x * rub[2], y: rub[1] + y * rub[3], n: 0 });
  }

  /** A picture as big as the dish. */
  whole(c, key) { const p = this.picture(key), k = Math.min((W - 20) / p.width, (H - 10) / p.height); c.imageSmoothingQuality = 'high'; c.drawImage(p, (W - p.width * k) / 2, 5, p.width * k, p.height * k); }

  // ---- icing and sauce -----------------------------------------------------------------------
  /** Here he rubs. */
  rub(x, y, r) {
    const m = this.mask.getContext('2d'), g = m.createRadialGradient(x, y, r * 0.62, x, y, r * 1.12);
    g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    m.fillStyle = g; m.fillRect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 2.4);
    for (const s of this.spots) if (!s.n && Math.hypot(s.x - x, s.y - y) < r) s.n = 1;
    this.dirty = true;
  }
  share() { return this.spots.filter((s) => s.n).length / this.spots.length; }
  /** The rest closes by itself, from (x, y) outwards: p = 0 … 1. */
  sweep(p, x, y) {
    if (!this.wet) return;
    const m = this.mask.getContext('2d'), r = 40 + p * 620, g = m.createRadialGradient(x, y, r * 0.7, x, y, r);
    g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    m.fillStyle = p >= 1 ? '#000' : g; m.fillRect(0, 0, W, H);
    this.dirty = true;
    if (p >= 1) this.wet = false;
  }

  // ---- what lies on it -----------------------------------------------------------------------
  on(x, y, grow = 1) { const B = this.base; return [B.rub || B.area, ...(B.keep || [])].some((e) => within(e, x, y, grow)); }
  /** The nearest good place for something `r` big: inside the area, and in front of the moon and the blossoms, never on them. */
  place(x, y, r) {
    const [ax, ay, rx, ry] = this.area, far = Math.hypot((x - ax) / rx, (y - ay) / ry);
    if (far > 1) { x = ax + (x - ax) / far; y = ay + (y - ay) / far; }
    for (const [kx, ky, kr, kh] of this.base.keep || []) while (y < ay + ry && within([kx, ky, kr + r * 0.8, kh + r * 0.55], x, y)) y += 4;
    return [x, y];
  }
  put(key, x, y, wide, angle = 0) {
    this.update();
    const one = { key, x, y, wide, angle, seed: 1 + this.laid.length * 977 + Math.round(x) };
    this.laid.push(one);
    this.piece(this.c, one);
    this.fresh = true;
  }
  piece(c, { key, x, y, wide, angle, seed }) {
    if (key === CHEESE) { flakes(c, x, y, wide, seeded(seed)); return; }
    const p = this.picture(key), k = wide / p.width;
    c.save(); c.translate(x, y); c.rotate(angle);
    c.shadowColor = 'rgba(90,40,50,.45)'; c.shadowBlur = 6; c.shadowOffsetY = 5;
    c.drawImage(p, (-p.width * k) / 2, (-p.height * k) / 2, p.width * k, p.height * k);
    c.restore();
  }

  /** All of it. baked = as it comes out of the oven, plate = on its plate. */
  paint(c, { baked = false, plate = true } = {}) {
    const B = this.base;
    c.clearRect(0, 0, W, H);
    if (baked) {
      c.save();
      if (!plate) { c.beginPath(); c.ellipse(...B.crust, 0, 0, Math.PI * 2); c.clip(); }
      this.whole(c, B.baked);
      c.restore();
      sauce(c, B.sauce, true);
      melted(c, this.laid.filter((o) => o.key === CHEESE));
      for (const o of this.laid) if (o.key !== CHEESE) this.piece(c, o);
      return;
    }
    if (B.over && !this.wet) this.whole(c, B.over);
    else if (B.crust) { const [x, y, rx, ry] = B.crust; c.imageSmoothingQuality = 'high'; c.drawImage(this.picture(B.img), x - rx, y - ry, rx * 2, ry * 2); } else this.whole(c, B.img);
    if (this.over && !(B.over && !this.wet)) {
      const m = this.mix.getContext('2d');
      m.globalCompositeOperation = 'copy'; m.drawImage(this.over, 0, 0);
      m.globalCompositeOperation = 'destination-in'; m.drawImage(this.mask, 0, 0);
      c.drawImage(this.mix, 0, 0);
    }
    for (const o of this.laid) this.piece(c, o);
  }

  /** Out of the oven and onto its plate: how = 0 still pale … 1 golden … 2 dark. */
  bake(how) {
    if (!this.base.baked) return;
    if (this.wet) this.sweep(1, W / 2, H / 2);
    const raw = blank(), { c } = this, pale = Math.max(0, Math.min(0.75, 1 - (how - 0.3) / 0.7));
    this.paint(raw.getContext('2d'));
    this.paint(c, { baked: true });
    if (pale > 0.05) { c.globalAlpha = pale; c.drawImage(raw, 0, 0); c.globalAlpha = 1; }
    if (how > 1.15) { c.save(); c.globalCompositeOperation = 'multiply'; c.beginPath(); c.ellipse(...this.base.crust, 0, 0, Math.PI * 2); c.fillStyle = 'rgba(176,122,74,.6)'; c.fill(); c.restore(); }
    this.baked = this.fresh = true; this.dirty = false;
  }
  /** Whatever was left out (a step skipped in the middle): nothing half done is served. bakes = it comes out of the oven. */
  finish(bakes) { if (this.wet) this.sweep(1, W / 2, H / 2); if (bakes && !this.baked) this.bake(1); this.update(); }

  update() {
    if (this.dirty) { this.dirty = false; this.fresh = true; this.paint(this.c); }
    if (this.fresh) { this.fresh = false; this.tex.refresh(); }
  }
}

/** Tomato sauce: an even round with a soft edge, a darker rim and a few shiny swirls. */
function sauce(c, [x, y, rx, ry], baked = false) {
  c.save();
  c.filter = 'blur(5px)'; oval(c, [x, y, rx, ry], baked ? '#b92f1c' : '#bf3322');
  c.filter = 'blur(7px)'; oval(c, [x, y - 1, rx - 13, ry - 11], baked ? '#d2402a' : '#dd4a34');
  c.filter = 'blur(3px)'; c.strokeStyle = 'rgba(255,148,112,.5)'; c.lineCap = 'round';
  for (const [r, a, b, w] of [[0.8, 3.5, 4.6, 9], [0.55, 3.2, 4.3, 8], [0.72, 0.3, 1.2, 8], [0.36, 0.2, 1.5, 7], [0.84, 5.2, 5.8, 7]]) { c.lineWidth = w; c.beginPath(); c.ellipse(x, y, rx * r, ry * r, 0, a, b); c.stroke(); }
  c.filter = 'none';
  const luck = seeded(5);
  for (let i = 0; i < 60; i++) { const a = luck() * 6.3, r = 0.86 + luck() * 0.12, n = 5 + luck() * 6; oval(c, [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, n * 1.2, n * 0.8], i % 2 ? 'rgba(236,92,62,.6)' : 'rgba(176,34,22,.5)'); }
  for (let i = 0; i < 46; i++) { const a = luck() * 6.3, r = Math.sqrt(luck()) * 0.9, s = 2 + luck() * 2.6; oval(c, [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, s * 1.3, s * 0.8], i % 4 ? 'rgba(150,26,16,.45)' : 'rgba(92,140,50,.85)'); }
  c.restore();
}

/** A handful of grated cheese. */
function flakes(c, x, y, wide, luck) {
  c.save(); c.lineCap = 'round';
  const all = Array.from({ length: 22 }, () => { const a = luck() * 6.3, r = Math.sqrt(luck()) * wide * 0.56; return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.76, luck() * 3.2, 10 + luck() * 11, (luck() - 0.5) * 9, luck()]; });
  for (const [px, py, a, n, bend, tone] of all) for (const [dy, w, col] of [[3.5, 9.5, 'rgba(120,40,24,.4)'], [1, 9, '#d9962c'], [0, 6, tone > 0.5 ? '#ffe28a' : '#fbd268']]) {
    const dx = Math.cos(a) * n, up = Math.sin(a) * n * 0.8;
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(px - dx, py - up + dy); c.quadraticCurveTo(px + Math.sin(a) * bend, py - Math.cos(a) * bend + dy, px + dx, py + up + dy); c.stroke();
  }
  c.restore();
}

/** The same cheese out of the oven: it has run together and wide, with golden bubbles. */
function melted(c, all) {
  const drops = all.flatMap(({ x, y, wide, seed }) => { const luck = seeded(seed); return Array.from({ length: 24 }, (_, i) => { const a = i * 2.4 + luck(), r = Math.sqrt((i + luck()) / 24) * wide * 0.86; return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.76, wide * (0.13 + luck() * 0.1), luck()]; }); });
  c.save();
  for (const [grow, dy, col] of [[5, 4, 'rgba(120,26,14,.4)'], [2.5, 1, '#eaa448'], [0, 0, '#ffe2a0']]) for (const [x, y, r] of drops) oval(c, [x, y + dy, r + grow, r * 0.8 + grow], col);
  c.filter = 'blur(4px)';
  for (const [x, y, r, t] of drops) if (t > 0.5) oval(c, [x, y - 3, r * 0.7, r * 0.45], '#fff3cb'); else if (t < 0.3) oval(c, [x, y, r * 0.75, r * 0.5], '#f6b955');
  c.filter = 'blur(1.2px)';
  for (const [x, y, r, t] of drops) if (t < 0.24) { oval(c, [x, y, r * 0.42, r * 0.27], '#e08a30'); oval(c, [x - 1, y - 2, r * 0.26, r * 0.13], '#f4b258'); }
  c.restore();
}
