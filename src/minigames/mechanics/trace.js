// Trace / swipe: drag along each dotted line, from the big arrow to the star. The line behind the finger fills with gold. Rated by how many points of the
// line the finger passed and how close it stayed. Too little of the line = no rating, it starts again (no penalty).
// Step: paths = lines as lists of [x, y] (area shares), tool = picture that follows the finger (a brush),
// img = thing under the lines, glint = fx played on a good stroke (e.g. 'brush_glint'), onLara: true = over her.
// What changes: cuts: true = the picture is sliced along the lines; chips = [colour, colour] slices that hop off; ink = [colour, light] a stripe of sauce or icing that stays;
// raw = [from, to] (food.js); rider: true = Lara goes over the hurdle with his finger.
import { tierFor } from '../rating.js';
import { LOOK, line } from '../look.js';
import { Raw, Slices } from '../food.js';

const GAP = 24;     // px between the points that count
const REACH = 38;   // how close the finger must pass a point
const DOT = 11;     // a drawn dot (every second point)

export class Trace {
  static images = [];

  constructor(mg, step) {
    Object.assign(this, { mg, step, k: 0, holdsLara: !!step.onLara });
    const sc = mg.scene, a = mg.area;
    if (step.img) {
      this.thing = sc.add.image(a.x, a.y, step.img).setDepth(3);
      this.thing.setScale((a.s * (step.size ?? 0.6)) / Math.max(this.thing.width, this.thing.height));
    }
    this.paths = (step.paths || []).map((pts) => this.resample(pts.map(([u, v]) => mg.at(u, v))));
    if (step.cuts) this.slices = new Slices(sc, this.thing, this.paths);
    if (step.raw) this.raw = new Raw(sc, this.thing, step.raw);
    this.stripes = step.ink ? sc.add.graphics().setDepth(4) : null;
    this.chips = [];
    this.g = sc.add.graphics().setDepth(9);
    this.start = sc.add.image(0, 0, 'mg-start').setDepth(11);
    this.goal = sc.add.image(0, 0, 'mg-goal').setDepth(10);
    this.guide = sc.add.image(0, 0, 'mg-arrow').setDepth(10);      // runs along the line until the finger is down
    this.tool = step.tool ? sc.add.image(0, 0, step.tool).setDepth(12).setVisible(false).setOrigin(0.3, 0.8) : null;
    if (this.tool) this.tool.setScale((a.s * 0.2) / Math.max(this.tool.width, this.tool.height));
    this.show();
  }

  /** Points every GAP px along a polyline. */
  resample(pts) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y);
      for (let t = GAP; t <= d; t += GAP) out.push({ x: a.x + ((b.x - a.x) * t) / d, y: a.y + ((b.y - a.y) * t) / d });
    }
    const last = pts[pts.length - 1], end = out[out.length - 1];
    if (Math.hypot(last.x - end.x, last.y - end.y) > GAP * 0.4) out.push(last);
    return out;
  }

  /** Where praise must not land: the next line of dots (called after a line is done, so k is the next one). */
  avoid() {
    const pts = this.paths[this.k];
    if (!pts) return [];
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), m = REACH;
    return [{ x: Math.min(...xs) - m, y: Math.min(...ys) - m, w: Math.max(...xs) - Math.min(...xs) + m * 2, h: Math.max(...ys) - Math.min(...ys) + m * 2 }];
  }
  focus() { return this.end; }

  /** Put up line k, untouched. */
  show() {
    const sc = this.mg.scene, pts = this.paths[this.k], bits = [this.start, this.goal, this.guide];
    bits.forEach((o) => sc.tweens.killTweensOf(o));
    this.tracing = false;
    this.pts = pts;
    this.hit = pts?.map(() => false);
    bits.forEach((o) => o.setVisible(!!pts));
    if (!pts) { this.g.clear(); return; }
    const n = pts.length - 1, turn = (i) => Math.atan2(pts[Math.min(n, i + 1)].y - pts[Math.min(n - 1, i)].y, pts[Math.min(n, i + 1)].x - pts[Math.min(n - 1, i)].x);
    if (this.step.rider) this.mg.her?.ride(pts[0]);
    this.start.setPosition(pts[0].x, pts[0].y).setRotation(turn(0)).setScale(1);
    this.goal.setPosition(pts[n].x, pts[n].y).setScale(1).setAngle(0);
    sc.tweens.add({ targets: this.start, scale: 1.22, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const o = { p: 0 };
    this.run?.remove();
    this.run = sc.tweens.add({ targets: o, p: n, duration: 500 + n * 45, repeat: -1, repeatDelay: 250, onUpdate: () => {
      const i = Math.min(n - 1, Math.floor(o.p)), f = o.p - i;
      this.guide.setPosition(pts[i].x + (pts[i + 1].x - pts[i].x) * f, pts[i].y + (pts[i + 1].y - pts[i].y) * f).setRotation(turn(i)).setAlpha(Math.min(1, o.p, (n - o.p) * 0.8));
    } });
    this.draw();
  }

  /** The soft track, the dots still to do and the gold line so far. */
  draw() {
    const { pts, hit } = this, g = this.g.clear();
    line(g, pts, 30, LOOK.edge, { alpha: 0.28, edge: false });
    pts.forEach((p, i) => { if (i % 2 === 0 && !hit[i]) g.fillStyle(LOOK.edge, 1).fillCircle(p.x, p.y, DOT + 4).fillStyle(LOOK.white, 1).fillCircle(p.x, p.y, DOT); });
    for (let i = 0, from = -1; i <= pts.length; i++) {
      if (hit[i] && from < 0) from = i;
      if (!hit[i] && from >= 0) { const part = pts.slice(from, i); line(g, part, 18, LOOK.gold); line(g, part, 5, 0xfff3c4, { edge: false }); from = -1; }
    }
  }

  down(p) {
    if (this.over || !this.pts) return;
    this.tracing = true;
    this.errs = [];
    this.run?.remove();
    this.guide.setVisible(false);
    this.tool?.setVisible(true);
    this.move(p);
  }

  move(p) {
    if (!this.tracing) return;
    this.tool?.setPosition(p.x, p.y);
    if (!this.step.rider) this.mg.her?.watch(p);
    let best = Infinity, fresh = false;
    this.pts.forEach((d, i) => {
      const dist = Math.hypot(d.x - p.x, d.y - p.y);
      best = Math.min(best, dist);
      if (dist < REACH && !this.hit[i]) { this.hit[i] = true; fresh = true; }
    });
    this.errs.push(Math.min(best, REACH * 2));
    if (!fresh) return;
    const sc = this.mg.scene;
    if (this.step.rider) this.mg.her?.ride(this.pts[this.hit.lastIndexOf(true)]);
    this.draw();
    if (this.hit[0]) { sc.tweens.killTweensOf(this.start); this.start.setVisible(false); }
    if (this.hit[this.hit.length - 1] && !sc.tweens.isTweening(this.goal)) sc.tweens.add({ targets: this.goal, scale: 1.4, angle: 72, duration: 260, ease: 'Back.easeOut' });
    const p0 = this.hit.filter(Boolean).length / this.hit.length;
    this.mg.progress((this.k + p0) / this.paths.length);
  }

  up() {
    if (!this.tracing) return;
    this.tracing = false;
    this.tool?.setVisible(false);
    this.mg.her?.watch(null);
    const cover = this.hit.filter(Boolean).length / this.hit.length;
    if (cover < 0.4) { this.mg.oops(this.pts[0], 'Start at the arrow, all the way to the star'); this.mg.progress(this.k / this.paths.length); this.show(); return; }
    const err = this.errs.reduce((t, e) => t + e, 0) / Math.max(1, this.errs.length);
    const tier = tierFor(cover * 0.75 + (1 - Math.min(1, err / (REACH * 1.5))) * 0.25);
    this.end = this.pts[this.pts.length - 1];
    this.change();
    this.k++;
    this.mg.hit(tier);
    if (this.step.glint && tier !== 'almost') this.mg.scene.fxAt?.(this.step.glint, this.end, 1.5);
    this.mg.progress(this.k / this.paths.length);
    this.show();
    if (this.k >= this.paths.length) { this.over = true; this.timer = this.mg.scene.time.delayedCall(this.mg.endMs, () => this.mg.done()); }
  }

  /** Is there food under this point (a bit of room round it too)? */
  onThing(p) {
    const t = this.thing, sc = this.mg.scene, px = (dx) => sc.textures.getPixel(Math.floor((p.x + dx - t.x) / t.scale + t.width / 2), Math.floor((p.y - t.y) / t.scale + t.height / 2), t.texture.key);
    return [-26, 26].every((dx) => px(dx)?.alpha > 200);
  }

  /** The line just drawn does something to the food. */
  change() {
    const { step, k, pts } = this, sc = this.mg.scene, a = this.mg.area;
    this.slices?.cut(k);
    this.raw?.set((k + 1) / this.paths.length);
    if (this.stripes) {
      const on = pts.filter((p) => this.onThing(p));      // none beside the plate
      line(this.stripes, on, 20, step.ink[0], { edge: false });
      line(this.stripes, on.map((p) => ({ x: p.x, y: p.y - 4 })), 6, step.ink[1], { edge: false });
    }
    if (step.chips) for (let i = 0; i < 2; i++) {
      const c = sc.add.circle(this.end.x, this.end.y - 40 * i, a.s * 0.028, step.chips[0]).setStrokeStyle(5, step.chips[1]).setDepth(4), to = this.mg.at(0.3 + (k * 2 + i) * 0.078, 0.775 + (i % 2) * 0.012);
      this.chips.push(c);
      sc.tweens.add({ targets: c, x: to.x, duration: 330 + i * 70 });
      sc.tweens.add({ targets: c, y: to.y, duration: 330 + i * 70, ease: 'Back.easeIn' });
    }
  }

  destroy() {
    this.timer?.remove();
    this.slices?.destroy();
    this.raw?.destroy();
    this.stripes?.destroy();
    for (const c of this.chips) { this.mg.scene.tweens.killTweensOf(c); c.destroy(); }
    this.run?.remove();
    for (const o of [this.start, this.goal, this.guide, this.g, this.thing, this.tool]) if (o) { this.mg.scene.tweens.killTweensOf(o); o.destroy(); }
  }
}
