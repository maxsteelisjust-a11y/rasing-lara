// Trace / swipe: drag along each dotted line, from its big first dot to its last. Rated by how many dots the finger
// passed and how close it stayed. Too little of the line = no rating, the dots reset (try again, no penalty).
// Step: paths = lines as lists of [x, y] (area shares), tool = picture that follows the finger (a brush),
// img = thing under the lines, glint = fx played on a good stroke (e.g. 'brush_glint'), onLara: true = over her.
import { tierFor } from '../rating.js';

const GAP = 24;     // px between dots
const REACH = 38;   // how close the finger must pass a dot

export class Trace {
  static images = [];

  constructor(mg, step) {
    this.mg = mg;
    this.step = step;
    const sc = mg.scene, a = mg.area;
    this.holdsLara = !!step.onLara;
    if (step.img) {
      this.thing = sc.add.image(a.x, a.y, step.img).setDepth(3);
      this.thing.setScale((a.s * (step.size ?? 0.6)) / Math.max(this.thing.width, this.thing.height));
    }
    this.paths = (step.paths || []).map((pts) => this.resample(pts.map(([u, v]) => mg.at(u, v))));
    this.k = 0;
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

  show() {
    const sc = this.mg.scene;
    this.dots?.forEach((d) => d.destroy());
    const pts = this.paths[this.k];
    if (!pts) return;
    this.dots = pts.map((p, i) => sc.add.image(p.x, p.y, 'mg-dot').setDepth(10).setScale(i === 0 ? 1.4 : 0.75).setData('hit', false));
    sc.tweens.add({ targets: this.dots[0], scale: 1.8, duration: 450, yoyo: true, repeat: -1 });
    this.tracing = false;
  }

  down(p) {
    if (this.over || !this.dots) return;
    this.tracing = true;
    this.errs = [];
    this.tool?.setVisible(true).setPosition(p.x, p.y);
    this.move(p);
  }

  move(p) {
    if (!this.tracing) return;
    this.tool?.setPosition(p.x, p.y);
    let best = Infinity;
    for (const d of this.dots) {
      const dist = Math.hypot(d.x - p.x, d.y - p.y);
      best = Math.min(best, dist);
      if (dist < REACH && !d.getData('hit')) {
        d.setData('hit', true);
        this.mg.scene.tweens.killTweensOf(d);
        d.setTint(0xf6c75a).setScale(1.1);
      }
    }
    this.errs.push(Math.min(best, REACH * 2));
  }

  up() {
    if (!this.tracing) return;
    this.tracing = false;
    this.tool?.setVisible(false);
    const hit = this.dots.filter((d) => d.getData('hit')).length, cover = hit / this.dots.length;
    if (cover < 0.4) { this.mg.note('Follow the dots from the big one'); this.show(); return; }
    const err = this.errs.reduce((t, e) => t + e, 0) / Math.max(1, this.errs.length);
    const tier = tierFor(cover * 0.75 + (1 - Math.min(1, err / (REACH * 1.5))) * 0.25);
    const end = this.paths[this.k][this.paths[this.k].length - 1];
    this.k++;
    this.mg.hit(tier);
    if (this.step.glint && tier !== 'almost') this.mg.scene.fxAt?.(this.step.glint, end, 1.5);
    this.mg.progress(this.k / this.paths.length);
    if (this.k >= this.paths.length) { this.over = true; this.dots.forEach((d) => d.destroy()); this.dots = null; this.timer = this.mg.scene.time.delayedCall(500, () => this.mg.done()); }
    else this.show();
  }

  destroy() {
    this.timer?.remove();
    this.dots?.forEach((d) => { this.mg.scene.tweens.killTweensOf(d); d.destroy(); });
    this.thing?.destroy();
    this.tool?.destroy();
  }
}
