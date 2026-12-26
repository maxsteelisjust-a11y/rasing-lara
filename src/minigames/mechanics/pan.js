// Cooking: pancakes. A swipe up throws it (one that comes too early throws it as soon as this side is done), it turns in the air and comes down a little to the side, where its shadow lies: the pan goes with the finger and catches it. Every turn makes it more golden. One that misses the pan lands in Lara's mouth.
// Step: count = throws, drift = [-1 .. 1] how far beside each one comes down. Numbers: KITCHEN.pan in data/careGames.js.
import { bus } from '../../core/bus.js';
import { rate } from '../rating.js';
import { KITCHEN } from '../../data/careGames.js';
import { CookMove } from '../care/cook.js';
import { mixed } from '../care/bowl.js';

const P = KITCHEN.pan, SAY = KITCHEN.says.pan, REST = 20, RAW = 0xfbe7b4, GOLD = 0xe9a546, SIDE = 215;

export class Pan extends CookMove {
  constructor(mg, step) {
    super(mg, step, 'stove');
    this.flame = this.pen(0, 118);
    const g = this.pan = this.pen(0, REST);
    for (const [grow, col] of [[7, 0x4b2b63], [0, 0xa98ad6]]) g.fillStyle(col, 1).fillRoundedRect(176 - grow, 12 - grow, 150 + grow * 2, 40 + grow * 2, 22).fillEllipse(0, 50, 372 + grow * 2, 116 + grow * 2, 48).fillRect(-186 - grow, 18, 372 + grow * 2, 32);
    g.fillStyle(0xd9c5f7, 1).fillEllipse(0, 18, 372, 122, 48).fillStyle(0x6d5590, 1).fillEllipse(0, 20, 340, 102, 48).fillStyle(0x7f66a6, 1).fillEllipse(0, 28, 318, 82, 48).fillStyle(0xffe08a, 1).fillCircle(306, 32, 8);
    for (let x = -150; x <= 150; x += 50) g.fillStyle(0xf3e8ff, 0.9).fillCircle(x, 78 + 14 * (1 - (x / 180) ** 2), 6);
    this.shade = this.pen(0, REST + 22);
    this.cake = this.pen();
    this.x = 0; this.want = 0; this.n = 0; this.brown = [0, 0];
    this.lie();
  }
  /** It lies in the pan and one side cooks. */
  lie() { this.state = 'cook'; this.since = this.t; this.flung = false; this.count('pancake', this.step.count, this.n); this.ask(SAY.wait); this.draw(0, 0, 1, 0); }
  /** The pancake: up = how far over the pan, turn = its angle in the air, side = which side is up. */
  draw(dx, up, flat, side) {
    const g = this.cake.clear(), ry = 40 + 74 * (1 - flat), c = mixed(RAW, GOLD, this.brown[side]);
    this.cake.setPosition(this.state === 'fly' ? dx : this.x + dx, REST + 20 - up);
    g.fillStyle(0x9a5a22, 1).fillEllipse(0, 9, 256, ry * 2 + 6, 40).fillStyle(mixed(c, 0xffffff, 0.45), 1).fillEllipse(0, 5, 246, ry * 2, 40).fillStyle(mixed(c, 0x9a5a22, 0.25), 1).fillEllipse(0, 0, 246, ry * 2, 40).fillStyle(c, 1).fillEllipse(0, -1, 226, ry * 2 - 14, 40);
    for (const [x, y, r] of [[-60, -0.2, 9], [30, 0.35, 11], [66, -0.25, 7], [-14, -0.45, 7], [-40, 0.4, 7]]) g.fillStyle(mixed(c, side ? 0x9a5a22 : 0xffffff, 0.35), 0.8).fillEllipse(x, y * ry, r * 2, r * (0.8 + (1 - flat)));
  }

  down(p) { this.busy(); this.at = p; const s = this.spot(p); this.from = s.y; this.grab = s.x - this.x; }
  move(p) {
    if (this.over || this.from === undefined) return;
    this.busy(); this.at = p;
    const s = this.spot(p);
    if (this.state === 'fly') { this.want = Math.max(-SIDE, Math.min(SIDE, s.x - this.grab)); return; }
    this.from = Math.max(this.from, s.y);
    if (this.from - s.y > P.swipe && this.state === 'cook') { this.flung = true; this.grab = s.x - this.x; }
  }
  up() { this.from = undefined; }

  throw() {
    this.state = 'fly'; this.f = 0;
    this.want = this.x;
    this.start = this.x;
    const d = this.step.drift[this.n % this.step.drift.length] * P.drift;
    this.land = this.x + d > SIDE - 20 || this.x + d < 20 - SIDE ? this.x - d : this.x + d;
    this.brown[1] = Math.min(1, this.brown[1] + 1.2 / this.step.count);
    this.run(this.pan, 90, { y: REST - 26 }, { yoyo: true });
    bus.emit('minigame:sound', 'heat');
    this.steals = null;
    if (this.n) this.ask(SAY.catch, true); else this.anew(SAY.catch, true);
  }
  tick(dt) {
    // The flame under the pan.
    const g = this.flame.clear();
    for (let i = -5; i <= 5; i++) { const h = 26 + Math.sin(this.t / 70 + i * 1.9) * 9; g.fillStyle(0xff9a3c, 0.95).fillTriangle(i * 30 - 15, 0, i * 30 + 15, 0, i * 30, -h).fillStyle(0xffe08a, 1).fillTriangle(i * 30 - 8, 0, i * 30 + 8, 0, i * 30, -h * 0.55); }
    this.x += (this.want - this.x) * Math.min(1, dt / 45);
    this.pan.setX(this.x);
    if (this.state === 'cook') {
      const done = Math.min(1, (this.t - this.since) / P.cook);
      this.draw(0, Math.max(0, Math.sin(this.t / 60)) * 3 * done, 1, this.n % 2);
      if (done === 1 && this.t > (this.puff || 0)) { this.puff = this.t + 900; this.set.steam(this.out(this.x, REST - 10), 1.5); }
      if (done === 1) { if (this.flung) this.throw(); else this.ask(SAY.now); }
      return;
    }
    if (this.state !== 'fly') return;
    this.f = Math.min(1, this.f + dt / P.fly);
    const f = this.f, up = 4 * f * (1 - f) * P.high, turn = Math.cos(f * Math.PI * 3), x = this.start + (this.land - this.start) * f;
    this.draw(x, up, Math.abs(turn) * 0.75, turn > 0 ? this.n % 2 : 1 - (this.n % 2));
    this.pet.watch(this.out(x, 0));
    this.shade.clear().fillStyle(0x2f1640, 0.2 + 0.35 * f).fillEllipse(this.land, 0, 170 + 90 * f, 62 + 34 * f, 40).lineStyle(6, 0xffffff, 0.85).strokeEllipse(this.land, 0, 170 + 90 * f, 62 + 34 * f, 40);
    if (f === 1) this.catch();
  }
  catch() {
    const off = Math.abs(this.x - this.land), missed = off > P.reach, tier = missed ? 'almost' : rate(off / P.reach, this.mg.windows('share'));
    this.n++;
    this.state = 'wait';
    this.shade.clear();
    if (missed) this.slip(SAY.miss); else this.did();
    this.brown.reverse();
    this.at = this.out(this.land, REST);
    if (missed) {      // she has been waiting for that
      const to = this.spot(this.pet.nose());
      this.run(this.cake, 330, { x: to.x, y: to.y + 20, scale: 0.28, angle: 160 }, { ease: 'Quad.easeOut', onComplete: () => { this.cake.setScale(1).setAngle(0).clear(); this.pet.act('happy', 800); this.pet.love(4); this.pet.emote('*nom*'); } });
    } else {
      this.run(this.pan, 70, { y: REST + 12 }, { yoyo: true });
      this.brown = this.brown.map((b) => Math.max(b, this.n / this.step.count));
    }
    this.mg.hit(tier === 'almost' && !missed ? 'good' : tier);
    this.mg.progress(this.n / this.step.count);
    const last = this.n >= this.step.count;
    if (!missed) this.lie();
    if (last) { this.state = 'done'; this.finish(null, { ms: missed ? 700 : 450 }); return; }
    if (missed) this.after(620, () => { if (!this.over) { this.lie(); this.run(this.cake, 200, { alpha: { from: 0, to: 1 } }); } });
  }
  focus() { return this.at || this.out(this.x, REST); }
  helps() { return this.state === 'fly' || (this.state === 'cook' && this.t - this.since > P.cook); }
  hint() { return this.state === 'fly' ? [this.out(this.x, 60), this.out(this.land, 60)] : [this.out(this.x, 60), this.out(this.x, -150)]; }
}
