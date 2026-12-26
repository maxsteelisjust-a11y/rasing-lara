// The dish Daddy lays: one picture (`care-dish`) that everything put on it is painted into, so it can go into the oven and Lara eats exactly this one afterwards (scenes/roomCare.js). It stays until the next dish is laid.
import { mixed } from './bowl.js';

export const DISH = 'care-dish';
export const DISH_SIZE = [600, 520];
const css = (c, a = 1) => `rgba(${(c >> 16) & 255},${(c >> 8) & 255},${c & 255},${a})`;
// What it is laid on: draw(context, picture) and where things may lie: [x, y, half as wide, half as high] in its own pixels.
const BASES = {
  pizza: { img: 'items/noodle_base_pizza', area: [300, 246, 226, 176] },
  ramen: { img: 'items/noodle_base_ramen', area: [300, 214, 212, 122] },
  porridge: { img: 'items/noodle_base_ramen', area: [300, 214, 212, 122] },
  cake: { area: [300, 196, 176, 82] },
};
export const dishImages = (kind) => (BASES[kind]?.img ? [BASES[kind].img] : []);

/** An empty canvas of the dish's size, or a copy of one. */
function blank(from) { const t = document.createElement('canvas'); [t.width, t.height] = DISH_SIZE; if (from) t.getContext('2d').drawImage(from, 0, 0); return t; }

export class Dish {
  constructor(sc) {
    this.sc = sc;
    const { textures } = sc;
    this.tex = textures.exists(DISH) ? textures.get(DISH) : textures.createCanvas(DISH, ...DISH_SIZE);
    this.c = this.tex.getContext();
    this.kind = null;
  }
  get area() { return BASES[this.kind].area; }

  /** A fresh one. */
  lay(kind) {
    Object.assign(this, { kind, coat: null, under: null, wet: false, baked: false });
    const { c } = this, [W, H] = DISH_SIZE, B = BASES[kind], [ax, ay, rx, ry] = B.area;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.clearRect(0, 0, W, H);
    if (B.img) { const p = this.sc.textures.get(B.img).getSourceImage(), k = Math.min((W - 20) / p.width, (H - 10) / p.height); c.imageSmoothingQuality = 'high'; c.drawImage(p, (W - p.width * k) / 2, 5, p.width * k, p.height * k); }
    const oval = (x, y, a, b, colour) => { c.fillStyle = colour; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, Math.PI * 2); c.fill(); };
    if (kind === 'pizza') { this.wash('#fff1d6', 'source-atop', 0.62); }
    if (kind === 'porridge') {
      oval(ax, ay + 3, rx + 44, ry + 32, '#d9b5a8'); oval(ax, ay + 7, rx + 42, ry + 26, '#fbe9e2');
      for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46); c.save(); c.translate(ax + Math.cos(a) * rx * r, ay + Math.sin(a) * ry * r); c.rotate(a * 3); oval(0, 0, 13, 7, i % 3 ? '#fffaf4' : '#f3d5cc'); c.restore(); }
    }
    if (kind === 'cake') cake(c, oval, B.area);
    this.spots = [];
    for (let y = -1; y <= 1; y += 0.2) for (let x = -1; x <= 1; x += 0.125) if (x * x + y * y < 0.92) this.spots.push({ x: ax + x * rx, y: ay + y * ry, n: 0 });
    this.laid = [];
    this.dirty = true;
  }

  on(x, y, grow = 1) { const [ax, ay, rx, ry] = this.area; return ((x - ax) / (rx * grow)) ** 2 + ((y - ay) / (ry * grow)) ** 2 <= 1; }

  /** Sauce or icing where the finger goes. It is one smooth layer: `coat` holds its shape, the dish as it was lies under it. */
  spread(x, y, colour, r) {
    const flat = this.kind === 'cake' ? 0.62 : 0.86, d = this.layer(colour);
    d.beginPath(); d.ellipse(x, y, r, r * flat, 0, 0, Math.PI * 2); d.fill();
    for (const s of this.spots) if (!s.n && Math.hypot(s.x - x, (s.y - y) / flat) < r * 1.05) s.n = 1;
  }
  /** A drop of icing that runs down the side of the cake. */
  drip(x, colour) {
    const [ax, ay, rx, ry] = this.area, u = (x - ax) / (rx + 8), d = this.layer(colour);
    if (Math.abs(u) > 0.97) return;
    const y = ay + Math.sqrt(1 - u * u) * (ry + 8);
    d.lineCap = 'round'; d.lineWidth = 28; d.beginPath(); d.moveTo(x, y - 20); d.lineTo(x, y + 34 + Math.random() * 46); d.stroke();
  }
  layer(colour) {
    if (!this.coat) { this.coat = blank(); this.under = blank(this.tex.getSourceImage()); }
    this.dirty = this.wet = true;
    const d = this.coat.getContext('2d'); d.fillStyle = d.strokeStyle = this.colour = css(colour); this.rim = css(mixed(colour, 0x7a3b30, 0.32));
    return d;
  }
  /** The dish, the layer's darker edge, the layer and a soft light on it. */
  pour() {
    const { c } = this, tinted = (colour) => { const t = blank(this.coat), d = t.getContext('2d'); d.globalCompositeOperation = 'source-in'; d.fillStyle = colour; d.fillRect(0, 0, t.width, t.height); return t; }, [x, y, rx, ry] = this.area;
    c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, ...DISH_SIZE); c.drawImage(this.under, 0, 0);
    const edge = tinted(this.rim), top = blank(this.coat), d = top.getContext('2d');
    c.drawImage(edge, 0, 5); c.drawImage(edge, 0, -2);
    d.globalCompositeOperation = 'source-atop'; const g = d.createRadialGradient(x - rx * 0.35, y - ry * 0.45, 10, x - rx * 0.35, y - ry * 0.45, rx * 0.9); g.addColorStop(0, 'rgba(255,255,255,.38)'); g.addColorStop(1, 'rgba(255,255,255,0)'); d.fillStyle = g; d.fillRect(0, 0, top.width, top.height);
    c.drawImage(top, 0, 0);
  }
  share() { return this.spots.filter((s) => s.n).length / this.spots.length; }

  /** A picture lies on it. */
  put(key, x, y, wide, angle = 0) {
    this.settle();
    const { c } = this, p = this.sc.textures.get(key).getSourceImage(), k = wide / p.width;
    c.save(); c.translate(x, y); c.rotate(angle);
    c.shadowColor = 'rgba(90,40,50,.45)'; c.shadowBlur = 6; c.shadowOffsetY = 5;
    c.drawImage(p, (-p.width * k) / 2, (-p.height * k) / 2, p.width * k, p.height * k);
    c.restore();
    this.laid.push({ x, y });
    this.dirty = true;
  }

  /** A colour over all of it. */
  wash(colour, how, alpha = 1) {
    this.settle();
    const { c } = this, [w, h] = DISH_SIZE, t = blank();
    const d = t.getContext('2d'); d.drawImage(this.tex.getSourceImage(), 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = colour; d.fillRect(0, 0, w, h);
    c.save(); c.globalCompositeOperation = how; c.globalAlpha = alpha; c.drawImage(t, 0, 0); c.restore();
    this.dirty = true;
  }
  /** Out of the oven: how = 0 still pale … 1 golden … 2 dark. */
  bake(how) { this.wash(how > 1.15 ? '#c99a68' : '#ffd293', 'multiply', how > 1.15 ? 0.7 : 0.25 + Math.min(1, how) * 0.45); this.baked = true; }

  settle() { if (this.wet) { this.wet = false; this.pour(); } }
  update() { if (this.dirty) { this.dirty = false; this.settle(); this.tex.refresh(); } }
}

/** A pumpkin cake on its plate, still without icing. */
function cake(c, oval, [x, y, rx, ry]) {
  oval(x, 398, 276, 104, '#7a3b66'); oval(x, 394, 270, 98, '#f6b3cb'); oval(x, 388, 240, 80, '#fde0ea'); oval(x, 392, 214, 66, '#eda0bd');
  const side = (grow) => { c.beginPath(); c.moveTo(x - rx - grow, y); c.lineTo(x - rx + 10 - grow, 372); c.bezierCurveTo(x - 110, 446 + grow, x + 110, 446 + grow, x + rx - 10 + grow, 372); c.lineTo(x + rx + grow, y); c.closePath(); };
  c.fillStyle = '#7a4420'; side(7); c.fill();
  const g = c.createLinearGradient(x - rx, 0, x + rx, 0); for (const [at, col] of [[0, '#d97a26'], [0.3, '#f6a548'], [0.7, '#ee9336'], [1, '#c96a1e']]) g.addColorStop(at, col);
  c.fillStyle = g; side(0); c.fill();
  c.strokeStyle = 'rgba(150,72,20,.4)'; c.lineWidth = 6; c.lineCap = 'round';
  for (let i = -3; i <= 3; i++) { const u = i / 3.6, px = x + u * rx, top = y + Math.sqrt(1 - u * u) * ry; c.beginPath(); c.moveTo(px, top + 14); c.lineTo(px * 0.96 + x * 0.04, 396 + (1 - Math.abs(u)) * 26); c.stroke(); }
  oval(x, y, rx + 7, ry + 7, '#7a4420'); oval(x, y, rx, ry, '#f9b55c'); oval(x - 30, y - 16, rx * 0.72, ry * 0.6, '#fcc67a');
}
