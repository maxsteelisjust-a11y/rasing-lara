// Tap on the ring: a ring closes on the thing in the middle; tap when it meets the target ring. Rated by how many ms
// early or late the tap was (RATING.timing). Too early taps are ignored with a hint; a ring that passes is "Almost".
// Step: count, ms (closing time), gap (pause between rings), img (thing in the middle), imgSize (its size as a share of
// the area; default just inside the ring), size (ring size), at ([x, y] of the area),
// fx (effect on a good tap, e.g. 'rinse_shake'), onLara: true = the ring sits on the stage Lara.
import { rate } from '../rating.js';

export class Ring {
  static images = ['ui/mg_ring_target'];

  constructor(mg, step) {
    this.mg = mg;
    this.step = step;
    const sc = mg.scene;
    this.count = step.count ?? 4;
    this.ms = step.ms ?? 1500;
    this.w = mg.windows('timing');
    this.c = mg.at(...(step.at || [0.5, 0.45]));
    this.R = mg.area.s * (step.size ?? 0.15);
    this.target = sc.add.image(this.c.x, this.c.y, 'ui/mg_ring_target').setDepth(6).setAlpha(0.95);
    this.target.setScale((this.R * 2.5) / this.target.width);
    if (step.img) {
      this.thing = sc.add.image(this.c.x, this.c.y, step.img).setDepth(5);
      const px = step.imgSize ? step.imgSize * mg.area.s : this.R * 1.25;
      this.thing.setScale(px / Math.max(this.thing.width, this.thing.height));
    }
    this.g = sc.add.graphics().setDepth(7);
    this.n = 0;
    this.state = 'gap';
    this.wait = 600;
  }

  /** Where praise must not land: the target ring and the picture in it (big in cooking games). */
  avoid() {
    const r = this.R * 1.3, b = this.thing?.getBounds();
    return [{ x: this.c.x - r, y: this.c.y - r, w: r * 2, h: r * 2 }, ...(b ? [{ x: b.x, y: b.y, w: b.width, h: b.height }] : [])];
  }

  radius() { return this.R * (2.7 - 1.7 * (this.t / this.ms)); }

  update(dt) {
    if (this.state === 'gap') { this.wait -= dt; if (this.wait <= 0) { this.state = 'closing'; this.t = 0; } return; }
    if (this.state !== 'closing') return;
    this.t += dt;
    if (this.t - this.ms > this.w.good + 60) { this.judge('almost', 'Too late!'); return; }
    const r = Math.max(6, this.radius()), near = Math.abs(this.t - this.ms) <= this.w.good;
    this.g.clear().lineStyle(12, near ? 0xf6c75a : 0xd9789f, 0.95).strokeCircle(this.c.x, this.c.y, r)
      .lineStyle(4, 0xffffff, 0.95).strokeCircle(this.c.x, this.c.y, r);
  }

  down() {
    if (this.state !== 'closing') return;
    const off = this.t - this.ms;
    if (off < -this.w.good * 1.7) { this.mg.note('Wait for it…', { x: this.c.x, y: this.c.y + this.R * 2 }); return; }
    this.judge(rate(off, this.w), off < -this.w.good ? 'A bit early!' : null);
  }

  judge(tier, word) {
    const sc = this.mg.scene;
    this.state = 'gap';
    this.wait = this.step.gap ?? 550;
    this.g.clear();
    this.n++;
    this.mg.progress(this.n / this.count);
    this.mg.hit(tier);
    if (word) this.mg.note(word, { x: this.c.x, y: this.c.y + this.R * 2 });
    sc.tweens.add({ targets: this.target, scale: this.target.scale * 1.15, duration: 110, yoyo: true });
    if (tier !== 'almost') {
      if (this.thing) sc.tweens.add({ targets: this.thing, y: this.c.y - 50, angle: 360, duration: 420, yoyo: false, ease: 'Quad.easeOut',
        onComplete: () => { this.thing.setAngle(0); sc.tweens.add({ targets: this.thing, y: this.c.y, duration: 200, ease: 'Bounce.easeOut' }); } });
      if (this.step.fx) sc.fxAt?.(this.step.fx, this.c);
    }
    if (this.n >= this.count) { this.state = 'over'; this.timer = sc.time.delayedCall(550, () => this.mg.done()); }
  }

  destroy() {
    this.timer?.remove();
    for (const o of [this.target, this.thing, this.g]) if (o) { this.mg.scene.tweens.killTweensOf(o); o.destroy(); }
  }
}
