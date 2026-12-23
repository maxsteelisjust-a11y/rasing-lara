// Tap on the ring: a pink ring closes on a white one; tap when they meet. Both are bold hollow lines with a plum edge (look.js); in the good window both
// turn gold and thicken. Rated by how many ms early or late the tap was (RATING.timing). Too early taps are ignored with a hint; a ring that passes is
// "Almost". Where it goes and how big it is: ringPlan.js (round the thing, inside the window, never across Lara's face).
// Step: count, ms (closing time), gap (pause between rings), img (the thing inside the ring), imgSize (its size as a share of the area), imgDone (the
// picture it turns into after a good tap), at ([x, y] of the area) or, on the stage Lara, spot / spots (names in SPOTS, data/lara.js; a list = one ring on
// each in turn), size (ring size when there is neither thing nor spot), fx (effect on a good tap), onLara: true = it is played on her.
import { rate } from '../rating.js';
import { LOOK, ring } from '../look.js';
import { RING, ringAround, startSize, closingSize, keepClear } from '../ringPlan.js';

const IMG = 0.38;          // a thing's usual size, share of the area
const SHOW_MS = 160;       // the target ring pops in this long before the closing ring starts

export class Ring {
  static images = [];

  constructor(mg, step) {
    Object.assign(this, { mg, step, n: 0, state: 'gap', wait: 600, count: step.count ?? 4, ms: step.ms ?? 1500, w: mg.windows('timing') });
    this.reactMs = Math.max(200, (step.gap ?? 550) - 130);     // she is back in her pose before the next ring sits on her
    const sc = mg.scene, names = step.spots || (step.spot ? [step.spot] : null);
    this.places = names ? names.map((n) => mg.her.spot(n)) : [mg.at(...(step.at || [0.5, 0.45]))];
    if (step.img) {
      const px = (step.imgSize ?? IMG) * mg.area.s;
      this.places.forEach((c) => {
        c.thing = sc.add.image(c.x, c.y, step.img).setDepth(5);
        c.thing.setScale(px / Math.max(c.thing.width, c.thing.height));
        c.r = px / 2;
      });
    }
    this.places.forEach((c) => { c.R = c.r ? ringAround(c.r) : mg.area.s * (step.size ?? 0.15); });
    this.g = sc.add.graphics().setDepth(7);
    this.aim();
  }

  /** Get ready for the next ring: its place, sizes and what it must not cross. */
  aim() {
    const { mg } = this, c = this.places[this.n % this.places.length], win = mg.window;
    this.c = c;
    this.R = c.R;
    this.from = startSize(c, c.R, win);
    this.hidden = keepClear(win, mg.her?.face());
  }

  /** Where praise must not land: the ring and the thing in it. */
  avoid() { const r = this.R + RING.gold; return [{ x: this.c.x - r, y: this.c.y - r, w: r * 2, h: r * 2 }]; }
  focus() { return this.c; }

  update(dt) {
    if (this.state === 'gap') {
      this.wait -= dt;
      if (this.wait <= 0) { this.state = 'closing'; this.t = 0; } else if (this.wait < SHOW_MS) this.draw(1 + (this.wait / SHOW_MS) * 0.25, 1 - this.wait / SHOW_MS);
      return;
    }
    if (this.state !== 'closing') return;
    this.t += dt;
    if (this.t - this.ms > this.w.good + 60) { this.judge('almost', 'Too late!'); return; }
    this.draw();
  }

  /** Both rings; pop / alpha = the target ring on its own while it pops in. */
  draw(pop = 1, alpha = 1) {
    const { c, R, ms, t } = this, closing = this.state === 'closing', good = closing && Math.abs(t - ms) <= this.w.good, g = this.g.clear();
    const width = good ? RING.gold : RING.width, beat = good && Math.floor(t / 110) % 2;     // a soft gold / pale gold shimmer
    ring(g, c.x, c.y, R * pop, width, good ? (beat ? 0xffe27a : LOOK.gold) : LOOK.white, { alpha });
    if (closing) ring(g, c.x, c.y, closingSize(t, ms, this.from, R), width, good ? LOOK.gold : LOOK.pink, { hidden: this.hidden });
  }

  down() {
    if (this.state !== 'closing') return;
    const off = this.t - this.ms;
    if (off < -this.w.good * 1.7) { this.mg.note('Wait for it…', this.under()); return; }
    this.judge(rate(off, this.w), off < -this.w.good ? 'A bit early!' : null);
  }

  /** Little notes go under the ring, or above it when it is low in the window. */
  under() { const { c, R } = this, w = this.mg.window, low = c.y + R + 90 > w.y + w.h; return { x: c.x, y: low ? c.y - R - 40 : c.y + R + 60 }; }

  judge(tier, word) {
    const sc = this.mg.scene, { thing } = this.c, c = this.c;
    this.state = 'gap';
    this.wait = this.step.gap ?? 550;
    this.g.clear();
    this.n++;
    this.mg.progress(this.n / this.count);
    this.mg.hit(tier);
    if (word) this.mg.note(word, this.under());
    if (tier !== 'almost') {
      if (thing && this.step.imgDone) {
        thing.setTexture(this.step.imgDone);
        sc.tweens.add({ targets: thing, scale: thing.scale * 1.25, duration: 130, yoyo: true, ease: 'Quad.easeOut' });
      } else if (thing) {
        sc.tweens.add({ targets: thing, y: c.y - 50, angle: 360, duration: 300, ease: 'Quad.easeOut',
          onComplete: () => { thing.setAngle(0); sc.tweens.add({ targets: thing, y: c.y, duration: 180, ease: 'Bounce.easeOut' }); } });
      }
      if (this.step.fx) sc.fxAt?.(this.step.fx, c);
    } else if (thing) sc.tweens.add({ targets: thing, x: { from: c.x - 9, to: c.x + 9 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => { thing.x = c.x; } });
    if (this.n >= this.count) { this.state = 'over'; this.timer = sc.time.delayedCall(550, () => this.mg.done()); } else this.aim();
  }

  destroy() {
    this.timer?.remove();
    this.g.destroy();
    for (const { thing } of this.places) if (thing) { this.mg.scene.tweens.killTweensOf(thing); thing.destroy(); }
  }
}
