// Cooking: eggs over the bowl. Two taps crack one, then the finger pulls it apart and the yolk falls in. Calmly is best: more taps leave a bit of shell, a wild pull splashes.
// Step: count = eggs. Numbers: KITCHEN.crack in data/careGames.js.
import { bus } from '../../core/bus.js';
import { KITCHEN } from '../../data/careGames.js';
import { CookMove } from '../care/cook.js';

const C = KITCHEN.crack, SAY = KITCHEN.says.crack, KEY = 'items/food_egg', TIERS = ['perfect', 'great', 'good', 'almost'], EGG = { y: -244, w: 168 };
const JAG = [[0.5, 0], [0.44, 0.13], [0.56, 0.25], [0.43, 0.38], [0.57, 0.5], [0.44, 0.63], [0.55, 0.76], [0.45, 0.88], [0.5, 1]];      // the crack, from the top of the egg to its foot

export class Crack extends CookMove {
  static images = [KEY];
  constructor(mg, step) {
    super(mg, step, 'bowl');
    this.n = 0;
    this.halves = [-1, 1].map((side) => { const o = this.put(this.half(side), 0, EGG.y, EGG.w); o.side = side; return o; });
    this.lines = this.pen(0, EGG.y);
    this.arrows = this.pen(0, EGG.y);
    this.yolk = this.pen();
    this.yolk.fillStyle(0xffffff, 0.8).fillEllipse(0, 6, 66, 84).fillStyle(0xe8902a, 1).fillCircle(0, 14, 27).fillStyle(0xffb52e, 1).fillCircle(0, 11, 26).fillStyle(0xffffff, 0.85).fillEllipse(-9, 2, 13, 9);
    this.next();
  }
  /** One half of the egg's picture, cut along the crack. */
  half(side) {
    const p = this.sc.textures.get(KEY).getSourceImage();
    return this.room.canvas(`care-egg${side}`, p.width, p.height, (c) => {
      c.beginPath(); c.moveTo(side < 0 ? 0 : p.width, 0); for (const [u, v] of JAG) c.lineTo(u * p.width, v * p.height); c.lineTo(side < 0 ? 0 : p.width, p.height); c.closePath(); c.clip();
      c.drawImage(p, 0, 0);
    });
  }

  next() {
    if (this.n >= this.step.count) { this.finish(null, { ms: 350 }); return; }
    Object.assign(this, { taps: 0, extra: 0, wild: false, began: this.t, state: 'tap', from: null });
    this.lines.clear(); this.arrows.setVisible(false); this.yolk.setVisible(false);
    this.count('egg', this.step.count, this.n);
    if (this.n) this.ask(this.step.tip);
    for (const o of this.halves) o.setPosition(0, EGG.y).setAngle(0).setAlpha(1);
    this.run(this.halves, 180, { y: { from: EGG.y - 50, to: EGG.y } }, { ease: 'Back.easeOut' });
  }

  down(p) {
    this.busy();
    const at = this.spot(p);
    if (this.over || this.state === 'fall') return;
    this.at = p;
    this.from = at.x; this.last = [at.x, performance.now()];
    this.moved = false;
    if (this.state !== 'tap') return;
    this.taps++;
    bus.emit('minigame:sound', 'pop');
    const g = this.lines.clear(), k = this.halves[0].scale, { width: w, height: h } = this.halves[0], pts = JAG.slice(0, this.taps >= C.taps ? 9 : 5).map(([u, v]) => ({ x: (u - 0.5) * w * k, y: (v - 0.5) * h * k }));
    g.lineStyle(6, 0x8a5a4a, 1).strokePoints(pts);
    this.run(this.halves, 60, { angle: { from: -7, to: 7 } }, { yoyo: true, repeat: 1, onComplete: () => this.halves.forEach((o) => o.setAngle(0)) });
    if (this.taps >= C.taps) this.ready();
  }
  /** Cracked: small arrows show that it wants to be pulled apart. */
  ready() {
    this.state = 'pull';
    if (this.n) this.ask(SAY.pull); else this.anew(SAY.pull);
    this.arrows.clear().setVisible(true);
    for (const s of [-1, 1]) for (const [col, w] of [[0x7a3b66, 20], [0xffffff, 10]]) this.arrows.lineStyle(w, col, 1).strokePoints([{ x: s * 122, y: -26 }, { x: s * 150, y: 0 }, { x: s * 122, y: 26 }]);
  }

  move(p) {
    if (this.state !== 'pull' || this.from === null || this.over) return;
    this.busy();
    const x = this.spot(p).x, now = performance.now(), d = Math.abs(x - this.from), fast = (Math.abs(x - this.last[0]) / Math.max(8, now - this.last[1])) * 1000;
    this.at = p;
    if (d > 12) this.moved = true;
    this.speed = (this.speed || 0) * 0.5 + fast * 0.5; this.last = [x, now];
    this.lines.setVisible(d < 5);
    for (const o of this.halves) o.setPosition(o.side * Math.min(d, C.pull) * 0.42, EGG.y).setAngle(o.side * Math.min(d, C.pull) * 0.22);
    if (d >= C.pull) { this.wild = this.speed > C.wild; this.open(); }
  }
  up() {
    if (this.state === 'pull' && this.from !== null && !this.over) {
      if (!this.moved && this.taps++ >= C.taps) { this.extra++; this.slip(SAY.shell); }      // one tap too many: a bit of shell goes in
      this.halves.forEach((o) => o.setPosition(0, EGG.y).setAngle(0));
      this.lines.setVisible(true);
    }
    this.from = null; this.speed = 0;
  }

  open() {
    const { set } = this, took = this.t - this.began, tier = TIERS[Math.min(3, Math.min(1, this.extra) + (this.wild ? 1 : 0) + (took > C.slow[1] ? 2 : took > C.slow[0] ? 1 : 0))], to = set.bowl.at(Math.max(0.15, set.bowl.state.level));
    this.state = 'fall';
    this.did();
    if (this.wild) this.slip(SAY.wild);
    this.lines.setVisible(true).clear(); this.arrows.setVisible(false);
    this.yolk.setVisible(true).setPosition(0, EGG.y + 20).setScale(0.8, 1.15);
    this.pet.watch(this.out(0, to.y));
    this.run(this.yolk, 300, { y: to.y - 10, scaleX: 1, scaleY: 0.8 }, { ease: 'Quad.easeIn', onComplete: () => {
      this.yolk.setVisible(false);
      const s = set.bowl.state;
      set.bowl.set({ ...s, level: Math.max(s.level, 0.12) + 0.07, eggs: s.eggs + 1, left: 1 });
      if (this.wild) set.splash(0xffd98a, 14);
      if (this.extra) this.pet.emote('?');
      this.at = this.out(0, to.y);
      this.mg.hit(tier);
      this.n++;
      this.mg.progress(this.n / this.step.count);
      this.after(420, () => { this.pet.watch(null); this.next(); });
    } });
    for (const o of this.halves) this.run(o, 420, { x: o.side * 250, y: EGG.y - 60, angle: o.side * 120, alpha: 0 }, { ease: 'Quad.easeOut' });
  }
  focus() { return this.at || this.out(0, EGG.y); }
  helps() { return this.state !== 'fall'; }
  hint() { return this.state === 'pull' ? [this.out(0, EGG.y), this.out(150, EGG.y)] : { path: [this.out(0, EGG.y)], taps: true }; }
}
