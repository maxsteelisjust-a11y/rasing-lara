// Circle stir: draw circles round the bowl at a steady speed. Each full circle is rated by how close its speed was
// to the middle of the good band (speed meter on top); going much too fast spills a little and costs a tier.
// Step: turns (circles to stir), speed = [slow, fast] good band in circles per second, img = the bowl.
import { rate } from '../rating.js';

const TAU = Math.PI * 2;

export class Stir {
  static images = [];

  constructor(mg, step) {
    this.mg = mg;
    this.step = step;
    const sc = mg.scene, s = mg.area.s;
    this.turns = step.turns ?? 4;
    [this.slow, this.fast] = step.speed || [0.45, 1.5];
    this.c = mg.at(0.5, 0.56);
    this.R = s * 0.27;
    this.guide = sc.add.ellipse(this.c.x, this.c.y, this.R * 2.6, this.R * 2.2).setStrokeStyle(5, 0xe6c8ff, 0.9).setDepth(4);
    if (step.img) {
      this.bowl = sc.add.image(this.c.x, this.c.y, step.img).setDepth(5);
      this.bowl.setScale((this.R * 2.1) / this.bowl.width);
    }
    this.swirl = sc.add.graphics({ x: this.c.x, y: this.c.y }).setDepth(6);
    this.swirl.lineStyle(5, 0xffffff, 0.75);
    for (let i = 0; i < 3; i++) { this.swirl.beginPath(); this.swirl.arc(0, 0, this.R * (0.25 + i * 0.16), i * 2, i * 2 + 2.2); this.swirl.strokePath(); }
    this.swirl.setScale(1, 0.55);
    this.spoon = sc.add.image(this.c.x + this.R, this.c.y, 'mg-spoon').setOrigin(0.5, 0.2).setDepth(8).setAngle(20);
    this.meter = sc.add.graphics().setDepth(7);
    this.max = this.fast * 1.7;
    this.speed = 0;
    this.done = 0;
    this.acc = 0;
    this.spilt = false;
    this.last = null;
    this.drawMeter();
  }

  /** Where praise must not land: the stirring circle and the speed meter above it. */
  avoid() {
    const a = this.mg.area, w = a.s * 0.62;
    return [{ x: this.c.x - this.R * 1.4, y: this.c.y - this.R * 1.2, w: this.R * 2.8, h: this.R * 2.4 },
      { x: a.x - w / 2, y: a.y - a.s * 0.38 - 26, w, h: 38 }];
  }

  drawMeter() {
    const a = this.mg.area, w = a.s * 0.62, x0 = a.x - w / 2, y = a.y - a.s * 0.38, m = this.max;
    const g = this.meter.clear().fillStyle(0xeadcf2, 1).fillRoundedRect(x0, y - 10, w, 20, 10)
      .fillStyle(0xb7e4b0, 1).fillRect(x0 + (w * this.slow) / m, y - 10, (w * (this.fast - this.slow)) / m, 20)
      .fillStyle(0xf6c75a, 1).fillRect(x0 + (w * (this.slow + this.fast) / 2) / m - 3, y - 10, 6, 20);
    const nx = x0 + w * Math.min(1, this.speed / m);
    g.fillStyle(0x9a5c8c, 1).fillTriangle(nx - 10, y - 24, nx + 10, y - 24, nx, y - 8);
  }

  down(p) { this.last = { a: Math.atan2(p.y - this.c.y, p.x - this.c.x), t: this.mg.scene.time.now }; this.turnStart ??= this.last.t; }
  up() { this.last = null; }

  move(p) {
    if (this.over) return;
    const now = this.mg.scene.time.now;
    this.spoon.setPosition(p.x, p.y);
    const dx = p.x - this.c.x, dy = (p.y - this.c.y) * 1.18, d = Math.hypot(dx, dy);
    if (d < this.R * 0.3 || d > this.R * 2.2) { this.mg.note('Circle round the bowl', { x: this.c.x, y: this.c.y + this.R * 1.5 }); this.last = null; return; }
    const ang = Math.atan2(dy, dx);
    if (!this.last) { this.last = { a: ang, t: now }; this.turnStart ??= now; return; }
    let da = ang - this.last.a;
    if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
    const dt = Math.max(16, now - this.last.t);
    this.last = { a: ang, t: now };
    const inst = Math.abs(da) / TAU / (dt / 1000);
    this.speed += (inst - this.speed) * 0.25;
    this.acc += Math.abs(da);
    this.swirl.rotation += da;
    this.drawMeter();
    if (this.speed > this.fast * 1.35) this.spill(p);
    if (this.acc >= TAU * 0.96) this.turn(now);   // a touch forgiving: a circle needn't close exactly
  }

  spill(p) {
    if (this.spilt) return;
    this.spilt = true;
    this.mg.note('Too fast! Splash!', { x: p.x, y: p.y - 40 });
    this.mg.scene.fxAt?.('water_splash', { x: p.x, y: p.y }, 1.6);
  }

  /** One full circle: rate how steady it was. */
  turn(now) {
    const tps = 1000 / Math.max(1, now - this.turnStart), mid = (this.slow + this.fast) / 2, half = (this.fast - this.slow) / 2;
    const off = tps < this.slow ? 1 + (this.slow - tps) / this.slow : tps > this.fast ? 1 + (tps - this.fast) / this.fast : Math.abs(tps - mid) / half;
    const w = this.mg.windows('share');
    let tier = rate(off, { ...w, good: w.good * 1.25 });
    if (this.spilt) tier = tier === 'perfect' ? 'great' : tier === 'great' ? 'good' : 'almost';
    this.acc = Math.max(0, this.acc - TAU);
    this.turnStart = now;
    this.spilt = false;
    this.done++;
    this.mg.progress(this.done / this.turns);
    this.mg.hit(tier);
    if (this.done >= this.turns) { this.over = true; this.timer = this.mg.scene.time.delayedCall(500, () => this.mg.done()); }
  }

  update(dt) {
    if (this.over) return;
    this.speed *= Math.pow(0.5, dt / 400);   // the needle settles when the finger stops
    this.drawMeter();
  }

  destroy() {
    this.timer?.remove();
    for (const o of [this.guide, this.bowl, this.swirl, this.spoon, this.meter]) o?.destroy();
  }
}
