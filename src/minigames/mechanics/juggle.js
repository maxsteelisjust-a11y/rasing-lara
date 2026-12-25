// Juggling with a friend: balls fly from their hand to Lara's nose one after the other; tap (anywhere) as each arrives. A good tap bounces it back, a
// missed one plops on the floor and rolls off, and the next comes as if nothing happened. Rated by how many ms early or late (RATING.timing).
// Step: count, gap, quicken, fall, odd (see data/acts.js); the timing plan is minigames/actPlans.js.
import { rate } from '../rating.js';
import { LOOK, ring } from '../look.js';
import { planBalls } from '../actPlans.js';

const BALLS = ['items/act_ball_red', 'items/act_ball_violet', 'items/act_ball_gold'];
const SIZE = 0.17, RING = 0.56;   // a ball, share of the area; the ring they fly into, share of a ball
const HAND = [0.32, 0.46];        // where a ball leaves the friend's hand (area shares)
const PEAK = 0.34;                // how high it flies above the straight line
const MAX_STEP = 50;              // ms: a hiccup of the phone never eats a ball

/** Where she boops: right in front of her nose (she looks to the left, at the friend), so the ring never lies on her head. */
export const catchAt = (head, s) => ({ x: head.x - head.rx - ringSize(s) - GAP, y: head.y + head.ry * 0.45, r: ringSize(s) });
const ringSize = (s) => s * SIZE * RING, GAP = 16;

export class Juggle {
  static images = BALLS;

  constructor(mg, step) {
    Object.assign(this, { mg, step, t: 0, judged: 0, streak: 0, w: mg.windows('timing'), holdsLara: 'nose' });   // she keeps her nose still; her hop would move it
    const sc = mg.scene;
    this.nose = catchAt(mg.her.head(), mg.area.s);
    this.hand = mg.at(...HAND);
    this.ring = sc.add.graphics().setDepth(7);
    this.drawRing(false);
    this.balls = planBalls(step).map((b, i) => ({ ...b, img: null, state: 'wait', key: b.odd || BALLS[i % BALLS.length] }));
    mg.guest?.say('start', { calm: true });
  }

  /** The bold hollow ring the balls fly into (look.js): gold and thicker while a tap counts. */
  drawRing(near) {
    if (near === this.near) return;
    this.near = near;
    ring(this.ring.clear(), this.nose.x, this.nose.y, this.mg.area.s * SIZE * RING, near ? 16 : 10, near ? LOOK.gold : LOOK.white);
  }

  focus() { return this.nose; }
  avoid() { const r = this.mg.area.s * SIZE; return [{ x: this.nose.x - r, y: this.nose.y - r, w: r * 2, h: r * 2 }]; }

  update(dt) {
    if (this.over) return;
    this.t += Math.min(MAX_STEP, dt);
    let near = false;
    for (const b of this.balls) {
      if (b.state === 'wait' && this.t >= b.at - this.step.fall) this.toss(b);
      if (b.state !== 'air') continue;
      const p = Math.min(1.12, 1 - (b.at - this.t) / this.step.fall), { hand: h, nose: n } = this;
      b.img.setPosition(h.x + (n.x - h.x) * p, h.y + (n.y - h.y) * p - 4 * PEAK * this.mg.area.s * p * (1 - p)).setAngle(p * 300);
      if (Math.abs(this.t - b.at) <= this.w.good) near = true;
      if (this.t - b.at > this.w.good + 60) this.judge(b, 'almost');
    }
    this.drawRing(near);
  }

  toss(b) {
    b.state = 'air';
    b.img = this.mg.scene.add.image(this.hand.x, this.hand.y, b.key).setDepth(6);
    b.img.setScale((this.mg.area.s * SIZE) / Math.max(b.img.width, b.img.height));
    if (b.odd) { this.mg.guest?.pose('surprised'); this.mg.guest?.say('odd'); }
    else if (this.balls.indexOf(b) === Math.floor(this.balls.length * 0.7)) this.mg.guest?.say('fast', { calm: true });
  }

  down() {
    const b = this.balls.find((x) => x.state === 'air');
    if (this.over || !b) return;
    const off = this.t - b.at;
    if (off < -this.w.good * 1.7) { this.mg.note('Wait for it…', { x: this.nose.x, y: this.nose.y - this.mg.area.s * 0.2 }); return; }
    this.judge(b, rate(off, this.w));
  }

  judge(b, tier) {
    const sc = this.mg.scene, a = this.mg.area, hit = tier !== 'almost', g = this.mg.guest;
    b.state = 'done';
    this.judged++;
    this.streak = hit ? this.streak + 1 : 0;
    this.mg.progress(this.judged / this.balls.length);
    this.mg.hit(tier);
    if (hit) {   // back up to Pomni
      const from = { x: b.img.x, y: b.img.y }, o = { p: 0 };
      this.nod();
      sc.tweens.add({ targets: o, p: 1, duration: 620, onUpdate: () => b.img?.active && b.img.setPosition(from.x + (this.hand.x - from.x) * o.p, from.y + (this.hand.y - from.y) * o.p - 4 * PEAK * 0.8 * a.s * o.p * (1 - o.p)).setAngle(-o.p * 300), onComplete: () => b.img?.destroy() });
      if (this.streak % 4 === 0) { g?.pose('laugh'); g?.say('good', { calm: true }); }
    } else {     // onto the floor and away
      const floor = a.y + a.s / 2 - a.s * SIZE * 0.6;
      sc.tweens.add({ targets: b.img, y: floor, duration: 340, ease: 'Bounce.easeOut' });
      sc.tweens.add({ targets: b.img, x: a.x + a.s / 2 - 40, angle: '+=360', alpha: { value: 0, delay: 500, duration: 400 }, duration: 900, ease: 'Quad.easeOut', onComplete: () => b.img?.destroy() });
      g?.pose('panic', 1100);
      g?.say('miss', { calm: true });
    }
    if (this.judged >= this.balls.length) { this.over = true; this.timer = sc.time.delayedCall(800, () => this.mg.done()); }
  }

  /** A quick push up with the nose. */
  nod() {
    const sc = this.mg.scene, L = this.mg.lara, { x, y } = this.mg.her;
    sc.tweens.killTweensOf(L);
    L.setPosition(x, y);
    sc.tweens.add({ targets: L, x: x - 16, y: y - 14, duration: 80, yoyo: true, ease: 'Quad.easeOut' });
  }

  destroy() {
    this.timer?.remove();
    this.ring.destroy();
    for (const b of this.balls) if (b.img) { this.mg.scene.tweens.killTweensOf(b.img); b.img.destroy(); }
  }
}
