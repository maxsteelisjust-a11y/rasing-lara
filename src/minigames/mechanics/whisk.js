// Cooking: stir. Circles round the bowl, any size; the spoon runs with the finger, what is in the bowl turns with it and becomes smooth. Calm circles are best: too fast and it splashes, one drop on her nose.
// Step: turns, speed = [slow, fast] circles a second that are good, to = the colour it gets, colour = what it starts with if nothing is in the bowl yet, lumps = [colours or pictures], stay: true = the pieces stay whole.
// `Stirring` is the circle itself: twirl.js turns a fork with it.
import { bus } from '../../core/bus.js';
import { rate } from '../rating.js';
import { KITCHEN } from '../../data/careGames.js';
import { CookMove } from '../care/cook.js';
import { mixed } from '../care/bowl.js';

const W = KITCHEN.whisk, SAY = KITCHEN.says.whisk, TAU = Math.PI * 2, TIERS = ['perfect', 'great', 'good', 'almost'], SPOON = { h: 330, dip: 0.17, lean: 24 };

export class Stirring extends CookMove {
  constructor(mg, step, where) { super(mg, step, where); Object.assign(this, { acc: 0, done: 0, pace: 0, splashed: false, last: null }); [this.slow, this.fast] = step.speed; }
  get middle() { return { x: 0, y: 0 }; }

  down(p) { this.last = null; this.move(p); }
  move(p) {
    if (this.over) return;
    this.busy();
    this.at = p;
    const c = this.middle, at = this.spot(p), dx = at.x - c.x, dy = (at.y - c.y) * 1.3, now = performance.now(), a = Math.atan2(dy, dx);
    this.hold(at, a);
    this.pet.watch(p);
    if (Math.hypot(dx, dy) < W.near) { this.last = null; return; }
    if (!this.last) { this.last = [a, now]; this.since ??= now; return; }
    let da = a - this.last[0];
    if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
    this.pace += (Math.abs(da) / TAU / (Math.max(16, now - this.last[1]) / 1000) - this.pace) * 0.25;
    this.last = [a, now];
    this.acc += Math.abs(da);
    if (this.acc > TAU * 0.6) this.did();
    const share = Math.min(1, (this.done + Math.min(1, this.acc / TAU)) / this.step.turns);
    this.turn(da, share);
    this.mg.progress(share);
    if (this.pace > this.fast * W.splash && !this.splashed) { this.splashed = true; bus.emit('minigame:sound', 'water'); this.splash(); }
    if (this.acc >= TAU * 0.96) this.round(now);
  }
  up() { this.last = null; this.pet.watch(null); }
  tick(dt) { this.pace *= 0.5 ** (dt / 400); }

  /** A full circle: how steady was it? */
  round(now) {
    const speed = 1000 / Math.max(1, now - this.since), mid = (this.slow + this.fast) / 2, half = (this.fast - this.slow) / 2, off = speed < this.slow ? 1 + (this.slow - speed) / this.slow : speed > this.fast ? 1 + (speed - this.fast) / this.fast : Math.abs(speed - mid) / half, w = this.mg.windows('share');
    const tier = TIERS[Math.min(3, TIERS.indexOf(rate(off, { ...w, good: w.good * 1.25 })) + (this.splashed ? 1 : 0))];
    if (this.splashed || speed > this.fast) this.slip(SAY.fast); else if (speed < this.slow && tier !== 'great') this.slip(SAY.slow);
    this.acc = Math.max(0, this.acc - TAU); this.since = now; this.splashed = false;
    this.done++;
    this.mg.hit(tier);
    if (this.done >= this.step.turns) this.finish(null, { show: () => this.ready?.() });
  }
  focus() { const c = this.middle; return this.out(c.x, c.y); }
  hint() { const c = this.middle; return Array.from({ length: 13 }, (_, i) => this.out(c.x + Math.cos((i / 6) * Math.PI) * 130, c.y + Math.sin((i / 6) * Math.PI) * 62)); }
}

export class Whisk extends Stirring {
  static images = ['ui/mg_spoon'];
  constructor(mg, step) {
    super(mg, step, 'bowl');
    const { bowl } = this.set, s = bowl.state, full = s.level > 0.3, colour = full ? mixed(s.colour, step.colour, 0.5) : step.colour;
    this.from = colour;
    bowl.set({ ...s, level: Math.max(s.level, 0.72), colour, line: null, lumps: step.lumps, left: 1 });
    this.steals = step.lumps.find((l) => typeof l === 'string');
    const o = this.spoon = this.put('ui/mg_spoon', 0, 0), cut = o.height * SPOON.dip;
    o.setCrop(0, cut, o.width, o.height - cut).setOrigin(0.5, SPOON.dip).setScale(SPOON.h / o.height);      // the tip of its head is in the batter
    this.hold({ x: 90, y: -90 });
  }
  get middle() { return { x: 0, y: this.set.bowl.at().y }; }
  hold(at) {
    const e = this.set.bowl.at(), dx = at.x / 190, dy = (at.y - e.y) / 120, d = Math.max(1, Math.hypot(dx, dy));
    this.spoon.setPosition((dx / d) * e.rx * 0.74, e.y + (dy / d) * e.ry * 0.55).setAngle(180 + (dx / d) * SPOON.lean);
  }
  turn(da, share) {
    const { bowl } = this.set, s = bowl.state;
    s.turn += da;
    s.colour = mixed(this.from, this.step.to, share);
    s.left = this.step.stay ? 1 : 1 - share;
    bowl.draw();
  }
  splash() {
    const { set } = this, c = set.bowl.state.colour;
    set.splash(c, 18, { x: 0, y: this.middle.y });
    const n = this.pet.local(0.6, 0.45), g = this.own(this.sc.make.graphics({ add: false }));
    this.pet.body.add(g);
    g.fillStyle(mixed(c, 0x7a4a55, 0.3), 1).fillCircle(n.x, n.y + 2, 17).fillStyle(c, 1).fillCircle(n.x, n.y, 15).fillStyle(0xffffff, 0.7).fillCircle(n.x - 5, n.y - 5, 4);
    this.pet.emote('!');
    this.after(1500, () => { if (g.active) g.clear(); this.pet.emote('*lick*'); });
  }
  ready() { this.run(this.spoon, 260, { y: this.spoon.y - 300, alpha: 0 }, { ease: 'Quad.easeIn' }); }
}
