// Cooking: the knife. Every tap cuts a slice and the knife moves on by itself; quick, even taps are best. The slices fall over and at the end all of it hops off the board. Someone slow loses a slice to Lara.
// Step: things = pictures one after the other, cuts = slices each. Numbers: KITCHEN.chop in data/careGames.js.
import { bus } from '../../core/bus.js';
import { KITCHEN } from '../../data/careGames.js';
import { CookMove } from '../care/cook.js';

const C = KITCHEN.chop, WIDE = 350, TURN = { 'items/food_carrot': 0.72 };      // how far a picture is turned so that it lies flat

export class Chop extends CookMove {
  constructor(mg, step) {
    super(mg, step, 'board');
    this.i = 0; this.cutAll = 0; this.gaps = [];
    this.food = [];
    this.knife = this.pen();
    this.knife.fillStyle(0x5a3a6a, 1).fillPoints([[-15, -208], [15, -214], [19, 8], [-8, 8], [-17, -20]].map(([x, y]) => ({ x, y })), true).fillStyle(0xe9e6f5, 1).fillPoints([[-9, -200], [9, -205], [12, 2], [-5, 2], [-11, -20]].map(([x, y]) => ({ x, y })), true).fillStyle(0xffffff, 1).fillRect(-7, -190, 5, 160);
    this.knife.fillStyle(0x5a3a6a, 1).fillRoundedRect(-21, -336, 42, 134, 18).fillStyle(0xb58be0, 1).fillRoundedRect(-14, -329, 28, 120, 13).fillStyle(0xffe08a, 1).fillCircle(0, -300, 6).fillCircle(0, -240, 6);
    this.lay();
  }
  /** The next thing on the board, as strips that lie side by side. */
  lay() {
    const { things, cuts } = this.step, key = things[this.i], p = this.sc.textures.get(key).getSourceImage(), a = TURN[key] || 0, size = Math.ceil(Math.hypot(p.width, p.height)), box = [size, 0, size, 0];
    const name = this.room.canvas(`care-chop${this.i}`, size, size, (c) => {
      c.translate(size / 2, size / 2); c.rotate(a); c.drawImage(p, -p.width / 2, -p.height / 2); c.setTransform(1, 0, 0, 1, 0, 0);
      const d = c.getImageData(0, 0, size, size).data;
      for (let y = 0; y < size; y += 3) for (let x = 0; x < size; x += 3) if (d[(y * size + x) * 4 + 3] > 120) { box[0] = Math.min(box[0], x); box[1] = Math.max(box[1], x); box[2] = Math.min(box[2], y); box[3] = Math.max(box[3], y); }
    });
    const [x0, x1, y0, y1] = box, k = Math.min(WIDE / (x1 - x0), 250 / (y1 - y0)), w = (x1 - x0) / (cuts + 1);
    this.strips = Array.from({ length: cuts + 1 }, (_, n) => {
      const left = x0 + n * w, o = this.put(name, 0, 0);
      o.setOrigin((left + w / 2) / size, y1 / size).setCrop(n ? left : 0, 0, n === cuts ? size : n ? w + 0.6 : left + w + 0.6, size).setScale(k);
      return Object.assign(o.setPosition((left + w / 2 - (x0 + x1) / 2) * k, 92), { home: (left + w / 2 - (x0 + x1) / 2) * k, w: w * k });
    });
    this.food.push(...this.strips);
    this.here.bringToTop(this.knife);
    this.run(this.strips, 170, { y: { from: -40, to: 92 } }, { ease: 'Quad.easeIn' });
    this.steals = key;
    this.count('dot', things.length, this.i);
    this.n = 0; this.gap = null; this.ready = this.t + 180;
    this.hang(true);
  }
  /** Where the next cut goes. */
  hang(now) { const s = this.strips[this.n], x = s.home + s.w / 2; if (now) this.knife.setPosition(x, 20); else this.run(this.knife, C.glide, { x, y: 20 }, { delay: 40 }); }

  down(p) {
    this.busy();
    if (this.over || this.t < this.ready || this.n >= this.step.cuts) return;
    this.at = p;
    this.did();
    const { cuts, things } = this.step, s = this.strips[this.n], x = s.home + s.w / 2, now = performance.now();
    if (this.gap !== null) this.gaps.push(now - this.gap);
    this.gap = now;
    this.sc.tweens.killTweensOf(this.knife);
    this.knife.setPosition(x, 96);
    bus.emit('minigame:sound', 'pop');
    this.run(this.strips.slice(0, this.n + 1), 110, { x: '-=15' }, { ease: 'Back.easeOut' });
    this.run(s, 150, { angle: -9 - Math.random() * 7, y: 96 + Math.random() * 8 });
    this.n++; this.cutAll++;
    this.mg.progress(this.cutAll / (cuts * things.length));
    if (this.cutAll % C.praise === 0 || this.n === cuts) this.word();
    if (this.n < cuts) this.hang(); else this.sweep();
  }
  /** How quick the last few were. */
  word() { const g = this.gaps.splice(0), ms = g.length ? g.reduce((a, b) => a + b, 0) / g.length : 300; this.mg.hit(ms < C.quick[0] ? 'perfect' : ms < C.quick[1] ? 'great' : 'good'); }
  /** Off the board with it, on to the next one. */
  sweep() {
    this.i++;
    const last = this.i >= this.step.things.length, all = this.strips;
    this.run(this.knife, 180, { y: -40, alpha: last ? 0 : 1 });
    this.after(260, () => { all.forEach((o, n) => this.run(o, 330, { x: 420, y: { value: -170, ease: 'Quad.easeOut' }, angle: 140, scale: o.scale * 0.45 }, { delay: n * 22, ease: 'Quad.easeIn' })); if (last) this.finish(null, { ms: 560 }); else this.after(420, () => this.lay()); });
  }
  focus() { return this.out(this.knife.x, 60); }
  hint() { return { path: [this.out(this.knife.x, 60)], taps: true }; }
}
