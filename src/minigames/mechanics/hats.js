// The hat shuffle: a biscuit drops into one of three hats, the friend swaps them about (and cheats), then tap the right hat. One tap a time; a wrong one is
// "Almost", the right hat shows itself and Lara still gets her biscuit. Everything he does happens in plain sight.
// Step: count, swaps, ms, tricks, cheats (see data/acts.js); every shuffle is planned by minigames/actPlans.js.
import { LOOK } from '../look.js';
import { planShuffle } from '../actPlans.js';

const HAT = 'items/shuffle_hat', TREAT = 'items/biscuit', DUCK = 'items/toy_duck';
const SLOTS = [0.2, 0.5, 0.8], ROW = 0.93;     // where the hats stand (area shares; ROW = their feet)
const HAT_W = 0.27, TREAT_W = 0.12, RIM = 0.85; // RIM = the opening's height in the hat picture
const TAP_TOP = 0.6;                           // taps count from here down, the whole third of the stage belongs to its hat
const HOP = 0.3;                               // how high a biscuit hops

export class Hats {
  static images = [HAT, TREAT, DUCK];

  constructor(mg, step) {
    Object.assign(this, { mg, step, n: 0, extras: [] });
    const sc = mg.scene;
    this.hats = SLOTS.map((u, slot) => {
      const p = mg.at(u, ROW), img = sc.add.image(p.x, p.y, HAT).setOrigin(0.5, 1).setDepth(6);
      return { slot, img: img.setScale((mg.area.s * HAT_W) / img.width) };
    });
    this.hatH = this.hats[0].img.displayHeight;
    this.treat = sc.add.image(0, 0, TREAT).setDepth(9).setVisible(false);
    this.treat.setScale((mg.area.s * TREAT_W) / Math.max(this.treat.width, this.treat.height));
    this.run();
  }

  // Everything below stops quietly when the step is left (Retry, Skip): a promise that never resolves.
  wait(ms) { return new Promise((done) => { this.mg.scene.time.delayedCall(ms, () => !this.dead && done()); }); }
  tween(cfg) { return new Promise((done) => { this.mg.scene.tweens.add({ ...cfg, onComplete: () => !this.dead && done() }); }); }
  spot(slot) { return this.mg.at(SLOTS[slot], ROW); }
  rim(slot) { const p = this.spot(slot); return { x: p.x, y: p.y - this.hatH * RIM }; }
  at(slot) { return this.hats.find((h) => h.slot === slot); }

  focus() { return this.tapped; }
  avoid() { const a = this.mg.area; return [{ x: a.x - a.s / 2, y: a.y + (TAP_TOP - 0.5) * a.s, w: a.s, h: (1 - TAP_TOP) * a.s }]; }

  async run() {
    this.mg.guest?.say('start');
    await this.wait(500);
    while (this.n < this.step.count) await this.round();
    this.mg.done();
  }

  async round() {
    const plan = planShuffle(this.step), g = this.mg.guest;
    await this.drop(plan.start);
    g?.say('go', { calm: true });
    await this.wait(450);
    for (const m of plan.moves) await this.move(m);
    if (plan.point !== null) { g?.pose('jarswap', 0); g?.say('point'); this.finger(plan.point); } else g?.say('pick', { calm: true });
    const slot = await this.choose();
    this.extras.splice(0).forEach((o) => o.destroy());
    await this.open(slot, plan.end);
    this.n++;
    this.mg.progress(this.n / this.step.count);
    await this.wait(700);
  }

  /** The biscuit falls into a hat, slowly enough to see which. */
  async drop(slot) {
    const r = this.rim(slot), a = this.mg.area;
    this.treat.setVisible(true).setAlpha(1).setPosition(r.x, r.y - a.s * 0.3).setAngle(0);
    await this.tween({ targets: this.treat, y: r.y - a.s * 0.2, duration: 380, yoyo: true, ease: 'Sine.easeInOut' });
    await this.tween({ targets: this.treat, y: r.y, angle: 200, duration: 420, ease: 'Quad.easeIn' });
    this.treat.setVisible(false);
    this.bump(this.at(slot));
  }

  bump(h) { const y = this.spot(h.slot).y; this.mg.scene.tweens.add({ targets: h.img, y: y - 12, duration: 90, yoyo: true, onComplete: () => { h.img.y = y; } }); }

  async move(m) {
    const g = this.mg.guest;
    if (m.kind === 'sneak') { g?.pose('prank', 1500); g?.say('sneak'); await this.hop(m); return; }
    if (m.kind === 'duck') { g?.pose('surprised', 1600); g?.say('duck'); this.duck(m.ms); }
    if (m.kind === 'fake') { await this.slide(m, 0.42); g?.pose('laugh'); g?.say('fake'); return; }
    await this.slide(m, 1);
    const a = this.at(m.a), b = this.at(m.b);
    a.slot = m.b; b.slot = m.a;
  }

  /** Two hats trade places: one passes in front (lower), one behind (higher). far < 1 = they turn back halfway (a fake). */
  slide({ a, b, ms }, far) {
    const A = this.at(a), B = this.at(b), pa = this.spot(a), pb = this.spot(b), lift = this.mg.area.s * 0.07, o = { p: 0 };
    A.img.setDepth(7); B.img.setDepth(5);
    const place = () => {
      const p = far < 1 ? Math.sin(o.p * Math.PI) * far : o.p, arc = Math.sin(p * Math.PI) * lift;
      A.img.setPosition(pa.x + (pb.x - pa.x) * p, pa.y + arc * 0.45);
      B.img.setPosition(pb.x + (pa.x - pb.x) * p, pb.y - arc);
    };
    return this.tween({ targets: o, p: 1, duration: ms, ease: 'Sine.easeInOut', onUpdate: () => !this.dead && place() }).then(() => { A.img.setDepth(6); B.img.setDepth(6); });
  }

  /** The biscuit jumps out and into another hat; Lara sees it too. */
  async hop({ from, to, ms }) {
    const r = this.rim(from), q = this.rim(to), h = this.mg.area.s * HOP, o = { p: 0 };
    this.bump(this.at(from));
    this.treat.setVisible(true).setPosition(r.x, r.y);
    this.mg.note('?!', { x: this.mg.lara.x, y: this.mg.lara.y - this.mg.lara.displayHeight - 14 });
    await this.tween({ targets: o, p: 1, duration: ms, onUpdate: () => !this.dead && this.treat.setPosition(r.x + (q.x - r.x) * o.p, r.y + (q.y - r.y) * o.p - 4 * h * o.p * (1 - o.p)).setAngle(o.p * 360) });
    this.treat.setVisible(false);
    this.bump(this.at(to));
    await this.wait(250);
  }

  /** Overhead only, so it never hides a hat. */
  duck(ms) {
    const sc = this.mg.scene, p = this.mg.at(-0.02, 0.4), q = this.mg.at(1.02, 0.4), d = sc.add.image(p.x, p.y, DUCK).setDepth(8);
    d.setScale((this.mg.area.s * 0.15) / d.width);
    this.extras.push(d);
    sc.tweens.add({ targets: d, x: q.x, duration: ms + 500 });
    sc.tweens.add({ targets: d, y: p.y - 34, angle: { from: -12, to: 12 }, duration: 210, yoyo: true, repeat: -1 });
    sc.time.delayedCall(ms + 500, () => { sc.tweens.killTweensOf(d); d.destroy(); });
  }

  /** He points at a hat (a lie). */
  finger(slot) {
    const sc = this.mg.scene, r = this.rim(slot), t = sc.add.text(r.x, r.y - 34, '👇', { fontSize: '84px', stroke: '#fff7fb', strokeThickness: 6, padding: { y: 14 } }).setOrigin(0.5, 1).setDepth(9);
    sc.tweens.add({ targets: t, y: r.y - 14, duration: 330, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.extras.push(t);
  }

  /** Resolves with the slot Daddy taps. The hats breathe over gold rings while they wait; there is no clock. */
  choose() {
    this.hats.forEach((h) => {
      const p = this.spot(h.slot), w = this.mg.area.s * HAT_W, o = [[20, LOOK.edge], [11, LOOK.gold]].map(([line, c]) => this.mg.scene.add.ellipse(p.x, p.y - 8, w, w * 0.26).setStrokeStyle(line, c).setDepth(5));
      this.mg.scene.tweens.add({ targets: o, scale: 1.08, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.extras.push(...o);
    });
    this.hats.forEach((h, i) => this.mg.scene.tweens.add({ targets: h.img, angle: { from: -2.5, to: 2.5 }, duration: 520, delay: i * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }));
    return new Promise((done) => { this.picking = done; });
  }

  down(p) {
    const a = this.mg.area, u = (p.x - a.x) / a.s + 0.5, v = (p.y - a.y) / a.s + 0.5;
    if (!this.picking || v < TAP_TOP || v > 1.05) return;
    const done = this.picking;
    this.picking = null;
    this.hats.forEach((h) => { this.mg.scene.tweens.killTweensOf(h.img); const s = this.spot(h.slot); h.img.setAngle(0).setPosition(s.x, s.y); });
    done(u < 0.35 ? 0 : u > 0.65 ? 2 : 1);
  }

  /** The tapped hat gives its biscuit, or a puff of nothing and then the right hat gives it. */
  async open(slot, end) {
    const g = this.mg.guest, hit = slot === end;
    this.bump(this.at(slot));
    this.tapped = this.rim(slot);
    this.mg.hit(hit ? 'perfect' : 'almost');
    if (hit) { g?.pose('sulk', 1700); g?.say('right'); }
    else {
      const r = this.rim(slot);
      this.mg.scene.fxAt('landing_poof', r, 1.6);
      g?.pose('laugh', 1900);
      g?.say('wrong');
      await this.wait(750);
      this.bump(this.at(end));
    }
    const r = this.rim(end), L = this.mg.lara, to = { x: L.x, y: L.y - L.displayHeight * 0.5 }, o = { p: 0 };
    this.treat.setVisible(true).setPosition(r.x, r.y);
    await this.tween({ targets: o, p: 1, duration: 620, onUpdate: () => !this.dead && this.treat.setPosition(r.x + (to.x - r.x) * o.p, r.y + (to.y - r.y) * o.p - 4 * this.mg.area.s * 0.16 * o.p * (1 - o.p)).setAngle(o.p * 360) });
    this.treat.setVisible(false);
    this.mg.scene.fxAt('food_crumbs', to, 1.4);
  }

  destroy() {
    this.dead = true;
    const sc = this.mg.scene;
    for (const o of [...this.hats.map((h) => h.img), this.treat, ...this.extras]) { sc.tweens.killTweensOf(o); o.destroy(); }
  }
}
