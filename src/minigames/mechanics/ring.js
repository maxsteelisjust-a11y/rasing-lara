// Tap on the ring: a pink ring closes on a white one; tap when they meet. Both are bold hollow lines with a plum edge (look.js); in the good window both
// turn gold and thicken. Rated by how many ms early or late the tap was (RATING.timing). Too early taps are ignored with a hint; a ring that passes is
// "Almost". Where it goes and how big it is: ringPlan.js (round the thing, always whole, inside the window and off Lara's head).
// Step: count, ms (closing time) and gap (pause between rings), both at the pace of PACE in data/minigames.js, img (the thing inside the ring), imgSize (its size as a share of the area), imgDone (the
// picture it turns into after a good tap), at ([x, y] of the area) or, on the stage Lara, spot / spots (names in SPOTS, data/lara.js; a list = one ring on
// each in turn), size (ring size when there is neither thing nor spot), fx (effect on a good tap), onLara: true = it is played on her.
// act = what a good tap does with the thing: 'spin' (it flips over in the air, the usual), 'hop', 'serve' (a hop and steam), 'toss' (the pancake, food.js).
// twice = the number of the place that takes two taps this time (surprise.js), stubborn = what is said then.
// again: true = after imgDone a new one comes (the next egg); onto = the dish below that gets a copy of it (food.js Topping).
import { bus } from '../../core/bus.js';
import { rate } from '../rating.js';
import { LOOK, ring } from '../look.js';
import { Pancake, Topping } from '../food.js';
import { RING, ringTimes, ringAround, startSize, closingSize } from '../ringPlan.js';
import { PACE } from '../../data/minigames.js';

const IMG = 0.38;          // a thing's usual size, share of the area
const SHOW_MS = 160;       // the target ring pops in this long before the closing ring starts

export class Ring {
  static images = [];

  constructor(mg, step) {
    Object.assign(this, { mg, step, n: 0, state: 'gap', wait: PACE.ringFirst, count: step.count ?? 4, ...ringTimes(step), w: mg.windows('timing') });
    this.reactMs = Math.max(200, this.gap - 130);     // she is back in her pose before the next ring sits on her
    const sc = mg.scene, names = step.spots || (step.spot ? [step.spot] : null);
    this.places = names ? names.map((n) => mg.her.spot(n)) : [mg.at(...(step.at || [0.5, 0.45]))];
    if (step.img) {
      const px = (step.imgSize ?? IMG) * mg.area.s;
      this.places.forEach((c) => {
        c.thing = sc.add.image(c.x, c.y, step.img).setDepth(5);
        c.thing.setScale(px / Math.max(c.thing.width, c.thing.height));
        c.r = px / 2;
        c.size = px;
        if (step.act === 'toss') this.food = new Pancake(sc, c.thing);
      });
      if (step.onto) this.onto = new Topping(sc, mg, step.onto);
      if (!step.onLara) mg.her?.watch(this.places[0]);
    }
    this.places.forEach((c) => { c.R = c.r ? ringAround(c.r) : mg.area.s * (step.size ?? 0.15); });
    this.turn = this.places.map((_, i) => i);                               // whose turn it is
    if (step.twice != null) { this.turn.splice(step.twice, 0, step.twice); this.count++; }     // a stubborn one takes two taps
    this.g = sc.add.graphics().setDepth(7);
    this.aim();
  }

  /** Get ready for the next ring: its place and sizes. */
  aim() {
    const { mg } = this, c = this.places[this.turn[this.n % this.turn.length]];
    this.c = c;
    this.R = c.R;
    this.from = startSize(c, c.R, mg.window, mg.her?.head());
  }

  /** A new egg, a new berry: it pops up where the last one was. */
  renew() {
    const { thing, size } = this.c, sc = this.mg.scene;
    this.used = false;
    sc.tweens.killTweensOf(thing);
    thing.setTexture(this.step.img).setAngle(0).setPosition(this.c.x, this.c.y).setVisible(true).setScale(0.05);
    sc.tweens.add({ targets: thing, scale: size / Math.max(thing.width, thing.height), duration: 170, ease: 'Back.easeOut' });
  }

  /** Where praise must not land: the ring and the thing in it. */
  avoid() { const r = this.R + RING.gold; return [{ x: this.c.x - r, y: this.c.y - r, w: r * 2, h: r * 2 }]; }
  focus() { return this.c; }

  update(dt) {
    if (this.state === 'gap') {
      this.wait -= dt;
      if (this.used && this.wait < 200) this.renew();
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
    if (closing) ring(g, c.x, c.y, closingSize(t, ms, this.from, R), width, good ? LOOK.gold : LOOK.pink);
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
    this.wait = this.gap;
    this.g.clear();
    this.n++;
    this.mg.progress(this.n / this.count);
    this.mg.hit(tier);
    if (word) this.mg.note(word, this.under());
    if (tier !== 'almost') {
      const act = this.step.act;
      if (this.step.twice === this.n - 1) { this.mg.note(this.step.stubborn, this.under()); sc.tweens.add({ targets: thing, angle: { from: -16, to: 16 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => thing.setAngle(0) }); }
      else if (thing && this.step.imgDone) {
        thing.setTexture(this.step.imgDone);
        if (this.step.again) { thing.setScale(c.size / Math.max(thing.width, thing.height)); this.used = this.n < this.count; }
        sc.tweens.add({ targets: thing, scale: thing.scale * (this.step.again ? 1.1 : 1.25), duration: 130, yoyo: true, ease: 'Quad.easeOut' });
      } else if (this.onto) {
        this.onto.drop(thing, this.n, this.count);
        thing.setVisible(false);
        this.used = this.n < this.count;
      } else if (this.food) { bus.emit('minigame:sound', 'heat'); this.food.toss(this.n / this.count); }
      else if (act === 'hop' || act === 'serve') {
        sc.tweens.add({ targets: thing, y: c.y - 26, duration: 130, yoyo: true, ease: 'Quad.easeOut' });
        if (act === 'serve') sc.fxAt('steam', { x: c.x, y: c.y - thing.displayHeight * 0.25 }, thing.displayWidth / 125, 1);
      } else if (thing) {
        sc.tweens.add({ targets: thing, y: c.y - 50, angle: 360, duration: 300, ease: 'Quad.easeOut',
          onComplete: () => { thing.setAngle(0); sc.tweens.add({ targets: thing, y: c.y, duration: 180, ease: 'Bounce.easeOut' }); } });
      }
      if (this.step.fx) sc.fxAt?.(this.step.fx, c);
    } else if (this.food) this.food.miss();
    else if (thing) sc.tweens.add({ targets: thing, x: { from: c.x - 9, to: c.x + 9 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => { thing.x = c.x; } });
    if (this.n >= this.count) { this.state = 'over'; this.timer = sc.time.delayedCall(this.mg.endMs, () => this.mg.done()); } else this.aim();
  }

  destroy() {
    this.timer?.remove();
    this.food?.destroy();
    this.onto?.destroy();
    this.g.destroy();
    for (const { thing } of this.places) if (thing) { this.mg.scene.tweens.killTweensOf(thing); thing.destroy(); }
  }
}
