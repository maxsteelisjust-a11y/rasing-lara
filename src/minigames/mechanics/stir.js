// Circle stir: draw circles round the bowl at a steady speed; the one spoon follows the finger. The speed guide is the big arc round the bowl: blue = too
// slow, pink = good (gold while Daddy is in it), orange = too fast, with a marker for the speed right now. Each full circle is rated by how close its
// speed was to the middle of the good band; going much too fast spills a little and costs a tier.
// Step: turns (circles to stir), speed = [slow, fast] good band in circles per second, img = the bowl, mix = how the batter changes (food.js Mix).
import { rate } from '../rating.js';
import { LOOK } from '../look.js';
import { text, popText } from '../feedback.js';
import { Mix } from '../food.js';

const TAU = Math.PI * 2;
const ARC = { from: 155, sweep: 230, r: 1.34 };                    // the speed guide: degrees, clockwise, open at the bottom; r = share of the stir circle
const BATTER = { y: 0.303, rx: 0.4, ry: 0.13 };                    // the batter in the bowl picture (shares of its size, middle of the width)
const SPOON = { h: 0.42, dip: 0.17, lean: 26 };                    // spoon length (share of the area), how much of its head is under the batter, most lean (degrees)
const WORDS = ['Too slow', 'Good!', 'Too fast!'], WORD_HUES = ['#8fcfff', '#ffd45e', '#ff9a5c'], HUES = [LOOK.blue, LOOK.pink, LOOK.orange];
const START_MS = 350;                                              // no "too slow" before the finger has really started
const SHOW_MS = 450;                                               // the guide shows the average speed over this long: honest at any frame rate, like the rating

export class Stir {
  static images = ['ui/mg_spoon'];

  constructor(mg, step) {
    this.mg = mg;
    this.step = step;
    const sc = mg.scene, s = mg.area.s;
    this.turns = step.turns ?? 4;
    [this.slow, this.fast] = step.speed || [0.45, 1.5];
    this.c = mg.at(0.5, 0.56);
    this.R = s * 0.27;
    this.bowl = sc.add.image(this.c.x, this.c.y, step.img || 'ui/cook_bowl').setDepth(5);
    this.bowl.setScale((this.R * 1.95) / this.bowl.width);
    const bw = this.bowl.displayWidth, bh = this.bowl.displayHeight;
    this.batter = { x: this.c.x, y: this.c.y + (BATTER.y - 0.5) * bh, rx: bw * BATTER.rx, ry: bh * BATTER.ry };
    this.swirl = sc.add.graphics();
    this.pool = sc.add.container(this.batter.x, this.batter.y, [this.swirl]).setScale(1, this.batter.ry / this.batter.rx).setDepth(6);   // squashed after it turns, so it stays flat
    for (let i = 0; i < 3; i++) for (const [w, c] of [[9, 0xe2b98a], [4, 0xffffff]]) {
      this.swirl.lineStyle(w, c, 0.9).beginPath(); this.swirl.arc(0, 0, this.batter.rx * (0.3 + i * 0.25), i * 2, i * 2 + 2.6); this.swirl.strokePath();
    }
    this.food = step.mix ? new Mix(sc, this.batter, this.pool, step.mix) : null;
    this.dent = sc.add.ellipse(0, 0, s * 0.12, s * 0.035, 0xd9ab78, 0.9).setDepth(7);
    this.spoon = sc.add.image(0, 0, 'ui/mg_spoon').setDepth(8);
    const cut = this.spoon.height * SPOON.dip;                       // the head's tip is in the batter, so it is left out
    this.spoon.setCrop(0, cut, this.spoon.width, this.spoon.height - cut).setOrigin(0.5, SPOON.dip).setScale((s * SPOON.h) / this.spoon.height);
    this.moveSpoon({ x: this.c.x + this.R * 0.6, y: this.c.y });
    this.meter = sc.add.graphics().setDepth(4);
    this.marker = sc.add.image(0, 0, 'mg-marker').setDepth(9);
    this.recent = [];
    this.max = this.fast * 1.7;
    this.speed = 0;
    this.done = 0;
    this.acc = 0;
    this.spilt = false;
    this.last = null;
    this.bands = [0, this.slow / this.max, this.fast / this.max, 1];
    const top = mg.at(0.5, 0.095), ends = [['slow', 0.06], ['fast', 0.94]].map(([w, share]) => { const at = this.onArc(share, 46); return text(sc, at.x, at.y, w, 25).setDepth(9); });
    this.word = popText(sc, top.x, top.y, '', 42, WORD_HUES[1]).setDepth(9);     // how the speed is right now, above the guide
    this.words = [...ends, this.word];
    this.drawMeter();
  }

  /** The point on the guide for a share of the top speed; out = this far outside it. */
  onArc(share, out = 0) {
    const a = Phaser.Math.DegToRad(ARC.from + ARC.sweep * share), r = this.R * ARC.r + out;
    return { x: this.c.x + Math.cos(a) * r, y: this.c.y + Math.sin(a) * r, a };
  }

  /** The spoon's head runs round the batter under the finger, its handle leans with it. */
  moveSpoon(p) {
    const b = this.batter, dx = (p.x - this.c.x) / this.R, dy = (p.y - this.c.y) / this.R, d = Math.max(1, Math.hypot(dx, dy));
    const x = b.x + (dx / d) * b.rx * 0.78, y = b.y + (dy / d) * b.ry * 0.6;
    this.spoon.setPosition(x, y).setAngle(180 + (dx / d) * SPOON.lean);
    this.dent.setPosition(x, y + 2);
    this.mg.her?.watch(this.since ? { x, y } : null);
  }

  /** Where praise must not land: the bowl, the guide round it and the word above. */
  avoid() { const r = this.R * ARC.r + 24, top = this.word.y - 30; return [{ x: this.c.x - r, y: top, w: r * 2, h: this.c.y + r * 0.7 - top }]; }
  focus() { return this.batter; }

  /** How long the finger has been stirring, ms. */
  get busy() { return this.since == null ? 0 : this.mg.scene.time.now - this.since; }

  /** Which part of the guide the speed is in: 0 slow, 1 good, 2 fast; null while he rests. */
  get band() { return this.busy > START_MS ? (this.pace < this.slow ? 0 : this.pace > this.fast ? 2 : 1) : null; }

  /** The marker moves every frame, the arc is only drawn again when the band changes. */
  drawMeter() {
    const now = this.mg.scene.time.now;
    while (this.recent.length && now - this.recent[0].t > SHOW_MS) this.recent.shift();
    this.pace = this.recent.reduce((sum, o) => sum + o.da, 0) / TAU / (Math.min(SHOW_MS, Math.max(120, this.busy)) / 1000);     // circles per second
    const at = this.onArc(Math.min(1, this.pace / this.max)), band = this.band;
    this.marker.setPosition(at.x, at.y).setRotation(at.a);
    if (band === this.shown) return;
    this.shown = band;
    const g = this.meter.clear(), rad = (share) => Phaser.Math.DegToRad(ARC.from + ARC.sweep * share), arc = (w, c, a, b) => { g.lineStyle(w, c, 1).beginPath(); g.arc(this.c.x, this.c.y, this.R * ARC.r, rad(a), rad(b)); g.strokePath(); };
    arc(34, LOOK.edge, -0.012, 1.012);
    HUES.forEach((c, i) => arc(24, c, this.bands[i], this.bands[i + 1]));
    if (band !== null) { const a = this.bands[band], b = this.bands[band + 1]; arc(46, LOOK.edge, a - 0.012, b + 0.012); arc(35, band === 1 ? LOOK.gold : HUES[band], a, b); }
    for (const b of [this.bands[1], this.bands[2]]) arc(34, LOOK.edge, b - 0.006, b + 0.006);
    this.word.setText(WORDS[band] ?? '').setColor(WORD_HUES[band] ?? WORD_HUES[1]);
  }

  down(p) { this.since = this.mg.scene.time.now; this.last = { a: Math.atan2(p.y - this.c.y, p.x - this.c.x), t: this.mg.scene.time.now }; this.turnStart ??= this.last.t; }
  up() { this.last = null; this.since = null; }

  move(p) {
    if (this.over) return;
    const now = this.mg.scene.time.now;
    this.moveSpoon(p);
    const dx = p.x - this.c.x, dy = (p.y - this.c.y) * 1.18, d = Math.hypot(dx, dy);
    if (d < this.R * 0.3 || d > this.R * 2.2) { this.mg.note('Circle round the bowl', { x: this.c.x, y: this.c.y + this.R * 1.2 }); this.last = null; return; }
    const ang = Math.atan2(dy, dx);
    if (!this.last) { this.last = { a: ang, t: now }; this.turnStart ??= now; return; }
    let da = ang - this.last.a;
    if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
    const dt = Math.max(16, now - this.last.t);
    this.last = { a: ang, t: now };
    const inst = Math.abs(da) / TAU / (dt / 1000);
    this.speed += (inst - this.speed) * 0.25;
    this.acc += Math.abs(da);
    this.recent.push({ t: now, da: Math.abs(da) });
    this.swirl.rotation += da;
    const share = (this.done + Math.min(1, this.acc / TAU)) / this.turns;
    this.food?.turn(da, share);
    this.mg.progress(share);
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
    if (this.done >= this.turns) { this.over = true; this.timer = this.mg.scene.time.delayedCall(this.mg.endMs, () => this.mg.done()); }
  }

  update(dt) {
    if (this.over) return;
    this.speed *= Math.pow(0.5, dt / 400);   // a splash needs real speed, not one quick jerk
    this.drawMeter();
  }

  /** The bowl stays on the table for a moment, without the guide. */
  rest() { for (const o of [this.meter, this.marker, ...this.words]) o.setVisible(false); }

  destroy() {
    this.timer?.remove();
    this.food?.destroy();
    for (const o of [this.bowl, this.pool, this.dent, this.spoon, this.meter, this.marker, ...this.words]) o.destroy();
  }
}
