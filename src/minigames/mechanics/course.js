// Jump, "The course": seen from the side she runs over the lawn by herself. Tap = hop, hold = a big jump, hands off for the tunnel. What stands in the way: lessons/plans.js; how she jumps: lessons/hop.js;
// numbers and words: LESSONS.course in data/lessons.js. The very first hop, big jump and treat wait for him where the jump begins (lessons/once.js). Rated is how near the middle of a jump was to the middle of the thing (RATING.timing); a bump makes her stumble, and on she runs.
import { help } from '../../systems/help.js';
import { LESSONS } from '../../data/lessons.js';
import { LOOK } from '../look.js';
import { popText } from '../feedback.js';
import { rate } from '../rating.js';
import { World } from '../lessons/world.js';
import { Pup } from '../lessons/pup.js';
import { Pads } from '../lessons/pads.js';
import { Hop } from '../lessons/hop.js';
import { Once } from '../lessons/once.js';
import { Extra } from '../lessons/extras.js';
import { coursePlan } from '../lessons/plans.js';

const C = LESSONS.course;
const LINE = 0.455, LANE = [0.68, 0.86], FEET = 0.785, HER = 0.32;      // shares of the window: where the lawn begins, the lane, her feet, and how far from the left she runs
const SLICE = 17, BRAKE = 190;                                          // ms at a time; so far before the ribbon she begins to slow down (px)
const TALL = 262;                                                       // px, sitting
const LOOKS = {                                                         // width px; low = how far under her feet it stands (it is nearer to us)
  hurdle: { img: 'furniture/train_hurdle', w: 200, low: 16 }, cones: { img: 'furniture/train_cones', w: 236, low: 16 }, tunnel: { img: 'furniture/train_tunnel', w: 392, low: 34, z: 20 },
  treat: { img: 'items/biscuit', w: 92 }, goose: { img: 'visitors/goose_waddle', w: 150, low: 12 },
};
const SIGNS = { hurdle: 'Tap!', cones: 'Hold!', tunnel: 'Hands off!', treat: 'Tap!', goose: 'Hold!' };

export class Course {
  static images = [...Object.values(LOOKS).map((l) => l.img), 'visitors/goose_honk', 'particles/px_paws_1', ...Pup.images];

  constructor(mg) {
    const w = this.world = new World(mg), plan = coursePlan(mg.level, mg.luck);
    Object.assign(this, { mg, plan, d: 0, n: 0, clean: 0, slow: 0, w: mg.windows('timing'), hop: new Hop() });
    w.roll(w.H * LINE, [w.H * LANE[0], w.H * LANE[1]]);
    this.pup = new Pup(w, { x: w.W * HER, y: w.H * FEET, h: TALL, pose: 'run', z: 10 });
    this.things = plan.things.map((t) => this.stand(t));
    this.pads = new Pads(mg, [{ id: 'hop', sign: 'particles/px_paws_1', word: 'Tap: hop   Press and hold: big jump' }]);
    this.once = new Once(mg, w);
    this.extra = new Extra(w, this.pup, mg.luck, { spot: { x: w.W * 0.8, y: w.H * LANE[0] - 6, h: 225, z: 2 }, want: mg.surprise, not: mg.level >= C.kinds.goose.from ? 'goose' : null });
    this.finish();
  }

  /** Something to jump over, with a little sign the first few times. */
  stand(t) {
    const w = this.world, l = LOOKS[t.kind], k = C.kinds[t.kind], y = t.kind === 'treat' ? w.H * FEET - k.high : w.H * FEET + l.low;
    const o = w.put(l.img, -999, y, l.z ?? 11, l.w).setOrigin(0.5, t.kind === 'treat' ? 0.5 : 1);
    const sign = help.first(`course_${t.kind}`) ? w.add(popText(w.sc, -999, y - o.displayHeight - (t.kind === 'treat' ? -10 : 34), SIGNS[t.kind], 38, '#fff1c9'), 30) : null;
    return { ...t, ...k, o, sign, y };
  }

  /** The ribbon at the end. */
  finish() {
    const w = this.world, g = this.goal = w.pen(9), h = 330;
    for (const x of [-10, 10]) g.fillStyle(LOOK.edge, 1).fillRoundedRect(x - 9, -h, 18, h, 8).fillStyle(0xf4d9ff, 1).fillRoundedRect(x - 5, -h + 4, 10, h - 8, 5);
    g.fillStyle(LOOK.edge, 1).fillRoundedRect(-112, -h - 66, 224, 78, 20);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) g.fillStyle((i + j) % 2 ? 0xffffff : 0xff8fbd, 1).fillRect(-104 + i * 23.1, -h - 58 + j * 20.7, 23.1, 20.7);
    g.setPosition(-999, w.H * LANE[0] + 24);
  }

  anchor() { return this.pup.above(); }
  focus() { return this.world.out(this.pup.x, this.pup.y - this.pup.up - this.pup.tall * 0.4); }

  down(p) {
    if (this.over || !this.pads) return;
    this.finger = true;
    this.pads.press('hop');
    if (this.inside || this.slow > 0) return;             // nothing to jump in the tunnel, and first she has to find her feet
    if (this.hop.press()) this.jumped();
  }
  up() { this.finger = false; this.hop.release(); this.pads?.press('hop', false); }
  jumped() { this.once.hide(); this.judged = []; this.top = null; this.pup.dust(1); }

  update(dt) {
    for (let left = dt; left > 0; left -= SLICE) this.run(Math.min(SLICE, left));      // a slow phone skips pictures, never a hurdle
    this.world.rolled(this.d);
    this.pup.update(dt);
    this.extra.update(dt);
    this.world.update();
  }

  run(dt) {
    const { pup, plan } = this;
    if (this.slow > 0) this.slow -= dt;
    const waits = this.teach(), pace = waits ? 0 : this.over ? Math.max(0, 1 - this.over / 900) : this.slow > 0 ? 0.45 : 1, was = this.hop.air, d0 = this.d;
    this.d += (plan.speed * pace * dt) / 1000;
    this.hop.step(dt, { onTop: (left) => { this.top = this.d - (plan.speed * pace * left) / 1000; }, onLand: () => this.landed() });
    if (was && this.hop.air && this.hop.t < dt) this.jumped();                  // the tap that came a little early
    for (const t of this.things) if (!t.gone) this.meet(t, d0, waits ? 0 : dt);
    this.goal.x = pup.x + plan.end - this.d;
    pup.up = this.hop.up;
    if (this.over) this.ending(dt);
    else if (this.slow > 0) { pup.pose('startled'); pup.turn = Math.sin(this.slow / 40) * 5; } else if (this.hop.air) { pup.pose('pounce'); pup.squash = 1; pup.turn = -Math.max(-14, Math.min(14, this.hop.speed / 60)); }
    else { pup.turn = 0; pup.gallop(dt, 1 + (plan.speed - 430) / 900); }
    pup.big = this.inside ? 0.72 : 1;
    if (!this.over && this.d >= plan.end - BRAKE) { this.over = 1; this.hop.release(); this.pads.destroy(); this.pads = null; this.mg.progress(1); }
  }

  /** The first of each kind of jump: just where it has to begin everything stands still, till he jumps. A bump, and the next one waits again. */
  teach() {
    const { once, hop, plan } = this;
    if (this.over || hop.air || this.inside || this.slow > 0) return false;
    const t = this.things.find((x) => !x.done && !x.gone), id = t && (t.kind === 'treat' ? 'catch' : { tap: 'hop', hold: 'leap' }[t.jump]), left = t && (t.at - this.d) / plan.speed;
    if (!id || !once.wants(id) || left > C.teach[id] || left < C.teach[id] - 0.12) return false;
    if (once.id !== id) { const p = this.pads.of('hop'); once.show(id, { words: C.words[id], y: 130, size: 52, hand: { x: p.x + 24, y: p.y }, how: id === 'leap' ? { hold: true } : { taps: true } }); t.sign?.setVisible(false); }
    this.teaches = { id, t };
    return true;
  }

  /** One thing comes nearer: it moves, she is over it, in it or against it. */
  meet(t, d0, dt) {
    const { pup, hop } = this, x = t.at - this.d;
    if (t.walks && x < this.world.W) t.at -= (t.walks * dt) / 1000;
    t.o.x = pup.x + x;
    if (t.kind === 'treat') t.o.y = t.y + Math.sin(this.d / 60) * 8;
    if (t.kind === 'goose') { t.o.angle = Math.sin(this.d / 26) * 5; if (x < 360 && !t.honked) { t.honked = true; this.honk(t); } }
    if (t.sign) t.sign.setX(t.o.x).setScale(1 + Math.sin(this.d / 34) * 0.06);
    if (x < -this.world.W) { t.gone = true; t.o.destroy(); t.sign?.destroy(); return; }
    if (t.done) return;
    if (t.kind === 'tunnel') {
      if (t.in) { if (x < -t.half) { t.done = true; t.in = this.inside = false; pup.dust(2); this.judge(t, 'perfect'); } return; }
      if (x > t.half) return;
      if (hop.up > 30) { t.done = true; hop.off(760); this.bump(t, 'Boing!', false); } else { t.in = this.inside = true; hop.stop(); }
      return;
    }
    if (t.kind === 'treat') {
      const m = pup.mouth(), near = Math.hypot(m.x - t.o.x, m.y - t.o.y);
      if (hop.air && near < t.reach) { t.done = t.gone = true; t.mid = this.d + (t.o.x - m.x); this.eat(t); this.waiting(t); } else if (x < -t.reach) { t.done = true; this.count(); this.mg.hit('almost'); this.clean = 0; }
      return;
    }
    if (Math.abs(x) <= t.half + 8 && hop.up < t.need) { t.done = true; this.bump(t); return; }
    if (x < -t.half) { t.done = true; this.waiting(t); }
  }

  /** She is over it: rated when she lands, by where the middle of the jump was. */
  waiting(t) { if (this.hop.air) this.judged.push(t); else this.judge(t, 'good'); }
  landed() {
    const { pup } = this;
    pup.dust(this.judged?.length ? 2 : 1);
    for (const t of this.judged || []) this.judge(t, rate(((this.top ?? this.d) - (t.mid ?? t.at)) / this.plan.speed * 1000, this.w));
    this.judged = [];
  }

  judge(t, tier) {
    this.count();
    if (this.teaches?.t === t) { this.once.learnt(this.teaches.id); this.teaches = null; }
    t.sign?.setVisible(false);
    this.clean = tier === 'almost' ? 0 : this.clean + 1;
    this.pup.shine = this.clean >= C.sparkle;
    this.mg.hit(tier === 'almost' ? 'good' : tier);        // she is over it: never less than good
    this.pup.love(tier === 'perfect' ? 6 : 3);
  }
  count() { this.n++; this.mg.progress(this.n / this.things.length); }

  bump(t, word = t.kind === 'goose' ? 'HONK!' : 'Oops!', stop = true) {
    this.count();
    this.clean = 0; this.pup.shine = false;
    t.sign?.setVisible(false);
    this.mg.hit('almost');
    this.world.word(word, t.o.x + 150, t.o.y - t.o.displayHeight - 90);
    if (stop) { this.hop.stop(); this.slow = C.trip; }
    const tw = (cfg) => this.world.sc.tweens.add({ targets: t.o, ...cfg });
    if (t.kind === 'goose') { this.honk(t); tw({ y: t.y - 60, duration: 130, yoyo: true, ease: 'Quad.easeOut' }); } else if (t.kind === 'tunnel') tw({ scaleY: t.o.scaleY * 0.86, duration: 90, yoyo: true, repeat: 1 });
    else tw({ angle: 82, y: t.y + 6, duration: 330, ease: 'Bounce.easeOut' });
  }

  honk(t) {
    t.o.setTexture('visitors/goose_honk').setScale(176 / t.o.width);
    this.world.word('HONK', t.o.x, t.o.y - t.o.displayHeight - 26, 38, '#ffd45e');
  }
  eat(t) { t.sign?.destroy(); this.world.sc.tweens.add({ targets: t.o, scale: 0.02, duration: 130, onComplete: () => t.o.destroy() }); this.world.word('Nom!', t.o.x, t.o.y - 50); }

  /** Under the ribbon she slows down and is proud of herself. */
  ending(dt) {
    const { pup } = this, was = this.over;
    this.over += dt;
    pup.shine = false;
    if (this.hop.air) return;
    if (this.over < 900) { pup.turn = 0; pup.gallop(dt, 0.8); return; }
    pup.pose('celebrate'); pup.squash = 1; pup.turn = 0;
    if (was < 900) { pup.love(9); this.jumps = 0; }
    this.hop.up = Math.abs(Math.sin((this.over - 900) / 150)) * 46;
    if (this.over > 1900 && !this.told) { this.told = true; this.mg.done(); }
  }

  rest() { this.once.hide(); this.pads?.destroy(); this.pads = null; }
  destroy() { this.rest(); this.world.destroy(); }
}
