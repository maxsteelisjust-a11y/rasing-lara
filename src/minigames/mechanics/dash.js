// Come, "Run to Daddy": she runs towards us down three lanes over the lawn and gets bigger and bigger. Tap left or right (or swipe) to change the lane: treats and hearts, not puddles, balls and geese. A squeaky toy
// beside the way draws her off: quick taps call her back. At the end she jumps into his arms. The very first treat, thing in her way and toy wait for him with a hand and a line (lessons/once.js).
// What lies where: lessons/plans.js; numbers and words: LESSONS.dash in data/lessons.js.
import { LESSONS } from '../../data/lessons.js';
import { popText } from '../feedback.js';
import { World } from '../lessons/world.js';
import { Pup } from '../lessons/pup.js';
import { Pads } from '../lessons/pads.js';
import { Once } from '../lessons/once.js';
import { Extra } from '../lessons/extras.js';
import { dashPlan } from '../lessons/plans.js';

const D = LESSONS.dash, SLICE = 17;
const LINE = 0.27, FEET = [0.52, 0.66], TALL = [185, 262];        // shares of the window: where the lawn ends, her feet at the start and at the end; px, sitting
const WIDE = [118, 214];                                        // px between two lanes at the far edge and at the window's lower edge
const SIZE = { treat: 88, heart: 74, puddle: 150, 'items/tennis': 88, 'items/toy_chewed_sock': 118, 'items/yarn_ball': 104, ball: 96, goose: 160, toy: 130 };
const TOYS = ['items/toy_duck', 'items/toy_honking_goose', 'items/toy_bunny'];
const SWIPE = 36, WORDS_Y = 96;                                 // px of a swipe; where the words of the first time stand (from the window's top)

export class Dash {
  static images = ['items/biscuit', ...D.bads.filter((k) => k.includes('/')), ...TOYS, 'items/toy_ball', 'visitors/goose_waddle', 'visitors/goose_honk', ...Pup.images];

  constructor(mg) {
    const w = this.world = new World(mg), plan = dashPlan(mg.level, mg.luck);
    Object.assign(this, { mg, plan, d: 0, lane: 1, at: 1, slow: 0, n: 0, combo: 0, line: w.H * LINE });
    w.away(this.line, (g) => this.lanes(g));
    this.pup = new Pup(w, { x: this.x(1, w.H * FEET[0]), y: w.H * FEET[0], h: TALL[0], pose: 'trot', z: 500 });
    this.goods = plan.things.filter((t) => t.kind === 'treat' || t.kind === 'heart' || t.kind === 'toy').length;
    this.things = plan.things.map((t) => this.lay(t));
    this.pads = new Pads(mg, [{ id: 'left', sign: '◀', colour: 0xb99bee }, { id: 'right', sign: '▶', colour: 0xf78ab9 }]);
    this.once = new Once(mg, w);
    this.extra = new Extra(w, this.pup, mg.luck, { spot: { x: 84, y: this.line + 190, h: 190, z: 1, side: -1 }, want: mg.surprise, not: 'goose' });
  }

  /** Where a lane is at a height of the window (0 left … 2 right; also in between and beside). */
  x(lane, y) { const { W, H } = this.world, k = Math.max(0, (y - this.line) / (H - this.line)); return W / 2 + (lane - 1) * (WIDE[0] + (WIDE[1] - WIDE[0]) * k); }
  size(y) { return 0.72 + 0.42 * Math.max(0, (y - this.line) / (this.world.H - this.line)); }

  lanes(g) {
    const { H } = this.world, circus = this.mg.stage.picture, y1 = this.line - 6, y2 = H + 6;
    for (let l = 0; l < 3; l++) g.fillStyle(circus ? 0xd65c78 : 0xfff1d6, l === 1 ? 0.34 : 0.24).fillPoints([[l - 0.44, y1], [l + 0.44, y1], [l + 0.44, y2], [l - 0.44, y2]].map(([a, y]) => ({ x: this.x(a, y), y })), true);
    g.lineStyle(5, 0xffffff, 0.6);
    for (const a of [-0.5, 0.5, 1.5, 2.5]) g.lineBetween(this.x(a, y1), y1, this.x(a, y2), y2);
  }

  lay(t) {
    const w = this.world, key = { treat: 'items/biscuit', heart: 'mg-heart', ball: 'items/toy_ball', goose: 'visitors/goose_waddle', toy: TOYS[Math.floor(this.mg.luck() * TOYS.length)] }[t.kind] || t.img, wide = SIZE[t.kind] || SIZE[t.img];
    const o = key === 'puddle' ? this.puddle() : w.put(key, -999, 0, 5).setOrigin(0.5, t.kind === 'goose' ? 1 : 0.8);
    const say = t.kind === 'toy' ? w.add(popText(w.sc, -999, 0, 'Tap tap tap!', 40, '#fff1c9'), 900).setVisible(false) : null;
    const from = t.way ? (t.way > 0 ? -0.9 : 2.9) : t.lane;
    return { ...t, o: o.setVisible(false), say, lane: from, k: key === 'puddle' ? 1 : wide / o.width, taps: 0 };
  }
  puddle() {
    const g = this.world.pen(5);
    for (const [grow, c, a] of [[7, 0x4b1d43, 0.55], [0, 0x7cc4f2, 1]]) g.fillStyle(c, a).fillEllipse(0, 0, 150 + grow * 2, 62 + grow * 2).fillEllipse(44, 16, 90 + grow * 2, 42 + grow * 2);
    return g.fillStyle(0xd8f1ff, 0.9).fillEllipse(-32, -10, 46, 12).fillEllipse(30, 16, 26, 8);
  }

  anchor() { return this.pup.above(); }
  focus() { return this.world.out(this.pup.x, this.pup.y - this.pup.up - this.pup.tall * 0.4); }

  // ---- his finger -------------------------------------------------------------------------
  down(p) {
    if (this.over || !this.pads) return;
    const pad = this.pads.at(p);
    this.swipe = null;
    if (this.toy) { this.call(pad); return; }
    if (pad) { this.held = pad.id; this.pads.press(pad.id); this.go(pad.id === 'left' ? -1 : 1); } else this.swipe = { x: p.x };
  }
  move(p) {
    if (!this.swipe || Math.abs(p.x - this.swipe.x) < SWIPE) return;
    this.go(Math.sign(p.x - this.swipe.x));
    this.swipe = { x: p.x, done: true };
  }
  up(p) {
    if (this.held) this.pads?.press(this.held, false);
    this.held = null;
    if (this.swipe && !this.swipe.done) this.go(p.x < this.world.out(this.pup.x, 0).x ? -1 : 1);      // a tap beside her, in the window
    this.swipe = null;
  }
  go(way) {
    const to = Math.max(0, Math.min(2, this.lane + way));
    if (this.over || to === this.lane) return;
    this.lane = to;
    this.pup.flip = way < 0;
  }

  /** The toy squeaks and she wants to go there: every quick tap calls her a little further back. */
  call(pad) {
    const t = this.toy, w = this.world;
    if (pad) { this.pads.press(pad.id); this.held = pad.id; }
    t.taps++;
    w.word('Lara!', this.pup.x + (t.taps % 2 ? -110 : 110), this.pup.head().y - 20, 40);
    if (t.taps >= D.toy.taps) this.back(true);
  }
  back(good) {
    const t = this.toy;
    this.toy = null; t.done = true; t.say.setVisible(false);
    if (this.once.id === 'toy') this.once.learnt('toy');
    this.pup.turn = 0;
    this.pup.flip = t.lane > 1;
    this.count();
    this.hit(good ? (t.secs > D.toy.secs * 0.45 ? 'perfect' : 'great') : 'almost');
  }

  /** The very first treat he has to change the lane for, and the first thing in her way: all stands still till he has done it. */
  teach() {
    const { once, lane } = this, near = (t) => !t.done && !t.gone && t.at - this.d < D.teach && t.at - this.d > D.reach;
    if (this.toy) { if (!once.id && once.wants('toy')) once.show('toy', { words: D.words.toy, y: WORDS_Y, hand: this.focus() }); return false; }
    const good = once.wants('catch') && this.things.find((t) => near(t) && (t.kind === 'treat' || t.kind === 'heart') && t.lane !== lane), bad = !good && once.wants('dodge') && this.things.find((t) => near(t) && t.kind === 'bad' && t.lane === lane);
    if (!good && !bad) { if (once.id) once.learnt(once.id); return false; }
    const free = (l) => l >= 0 && l < 3 && !this.things.some((t) => near(t) && t.kind === 'bad' && t.lane === l), id = good ? 'catch' : 'dodge', side = good ? Math.sign(good.lane - lane) : free(lane - 1) ? -1 : free(lane + 1) ? 1 : lane ? -1 : 1, key = id + side;
    if (once.id !== id || this.taught !== key) {
      const p = this.pads.of(side < 0 ? 'left' : 'right');
      this.taught = key;
      once.show(id, { words: D.words[id](side < 0 ? '◀' : '▶'), y: WORDS_Y, size: 46, hand: { x: p.x + 24, y: p.y } });
    }
    return true;
  }

  // ---- running ----------------------------------------------------------------------------
  update(dt) {
    for (let left = dt; left > 0; left -= SLICE) this.run(Math.min(SLICE, left));
    const { pup, world: w } = this, p = Math.min(1, this.d / this.plan.end);
    if (!this.over) { w.gone(this.d, p); w.sort(); }
    pup.update(dt);
    this.extra.update(dt);
    w.update();
  }

  run(dt) {
    const { pup, plan, world: w } = this;
    if (this.over) { this.cuddle(dt); return; }
    if (this.slow > 0) this.slow -= dt;
    const p = Math.min(1, this.d / plan.end), waits = this.teach(), pace = waits ? 0 : this.toy ? D.toy.pull : this.slow > 0 ? 0.5 : 1;
    this.d += (plan.speed * pace * dt) / 1000;
    const want = this.toy ? this.lane + (this.toy.lane - this.lane) * 0.22 : this.lane, far = want - this.at, most = dt / D.lane;
    this.at += Math.max(-most, Math.min(most, far));
    pup.y = w.H * (FEET[0] + (FEET[1] - FEET[0]) * p); pup.h = TALL[0] + (TALL[1] - TALL[0]) * p;
    pup.x = this.x(this.at, pup.y);
    pup.img.layer = pup.y; pup.shade.layer = 1.5;
    if (this.toy) { if (this.once.id !== 'toy') this.toy.secs -= dt / 1000; pup.flip = this.toy.lane < 1; pup.pose('tilt'); pup.turn = Math.sin(pup.clock / 60) * 4; if (this.toy.secs <= 0) this.back(false); } else if (this.slow > 0) { pup.pose('startled'); pup.turn = Math.sin(this.slow / 40) * 6; } else { pup.turn = Math.abs(far) > 0.1 ? Math.sign(far) * 7 : 0; pup.gallop(dt); }
    pup.up = this.toy || this.slow > 0 ? 0 : Math.abs(Math.sin(pup.step / 74)) * 13;
    for (const t of this.things) if (!t.gone) this.meet(t, waits ? 0 : dt);
    if (this.d >= plan.end) { this.over = 1; this.pads.destroy(); this.pads = null; this.mg.progress(1); }
  }

  /** One thing comes nearer: from the window's lower edge up to her, and away behind her. */
  meet(t, dt) {
    const w = this.world, { pup } = this, y = pup.y + t.at - this.d, k = this.size(y);
    if (y > w.H + 130) return;
    if (y < this.line - 20) { t.gone = true; t.o.destroy(); t.say?.destroy(); return; }
    if (t.way) t.lane += (t.way * (t.kind === 'ball' ? D.balls.rolls : D.goose.walks) * dt) / 1000 / 170;
    const x = this.x(t.lane, y);
    t.o.setVisible(true).setPosition(x, y).setScale(t.k * k).setAlpha(Math.min(1, (y - this.line) / 60));
    t.o.layer = t.kind === 'bad' && t.img === 'puddle' ? 2 : y;
    if (t.kind === 'ball') t.o.angle += t.way * dt * 0.3;
    if (t.kind === 'goose') { t.o.setFlipX(t.way > 0); t.o.angle = Math.sin(this.d / 24) * 5; }
    if (t.kind === 'heart' || t.kind === 'treat') t.o.y = y - 8 - Math.abs(Math.sin(this.d / 70)) * 10;
    if (t.done) return;
    const near = t.at - this.d, side = Math.abs(t.lane - this.at);
    if (t.kind === 'toy') { t.say.setPosition(w.W / 2, pup.y + 90); if (near < 40 && !this.toy) { this.toy = t; t.secs = D.toy.secs; t.say.setVisible(true); w.word('Squeak!', x, y - 100, 44, '#ffd45e'); } if (this.toy === t) { t.o.angle = Math.sin(pup.clock / 30) * 9; t.say.setScale(1 + Math.sin(pup.clock / 60) * 0.08); } return; }
    if (t.kind === 'treat' || t.kind === 'heart') {
      if (Math.abs(near) < D.reach && side < 0.55) { t.done = t.gone = true; this.caught(t); } else if (near < -D.reach) { t.done = true; this.count(); this.combo = 0; if (!t.bend) this.hit('almost', true); }
      return;
    }
    if (Math.abs(near) < D.touch && side < 0.5) { t.done = true; this.bump(t); }
  }

  /** What she runs over: a heart or the second treat in a row counts as perfect; the bending row is praised at its end. */
  caught(t) {
    const { pup } = this;
    this.count();
    this.combo++;
    pup.shine = this.combo >= 4;
    this.world.sc.tweens.add({ targets: t.o, x: pup.x, y: pup.y - pup.tall * 0.6, scale: 0.05, duration: 130, onComplete: () => t.o.destroy() });
    if (t.bend && t.bend < D.bend.n) { this.mg.nibble(this.focus()); return; }
    this.hit(t.kind === 'heart' || this.combo > 1 ? 'perfect' : 'great');
  }
  hit(tier) { this.mg.hit(tier); if (tier !== 'almost') this.pup.love(tier === 'perfect' ? 5 : 3); else this.pup.shine = false; }
  count() { this.n++; this.mg.progress(this.n / this.goods); }

  bump(t) {
    const w = this.world, o = t.o;
    this.combo = 0;
    this.slow = D.trip;
    this.hit('almost');
    if (t.kind === 'goose') { o.setTexture('visitors/goose_honk'); w.word('HONK!', o.x, o.y - 170, 46, '#ffd45e'); return; }
    if (t.img === 'puddle') { w.word('Splash!', o.x, o.y - 210, 42, '#8fcfff'); for (let i = 0; i < 9; i++) { const q = w.put('mg-drop', o.x, o.y, 800, 24); w.sc.tweens.add({ targets: q, x: o.x + (i - 4) * 34, y: { value: o.y - 70 - (i % 3) * 34, ease: 'Quad.easeOut' }, alpha: 0, duration: 420, onComplete: () => q.destroy() }); } return; }
    w.word('Oh! What’s that?', o.x, o.y - 210, 36);
    t.way = this.at > 1 ? -1.6 : 1.6; t.kind = 'ball';                       // she kicks it away
  }

  /** The last bit: a big jump, and she is in his arms. */
  cuddle(dt) {
    const { pup, world: w } = this, t = (this.over += dt), k = Math.min(1, t / 620), { H, W } = w;
    pup.shine = false; pup.turn = 0; pup.squash = 1;
    if (k < 1) {
      this.start ||= { x: pup.x, y: pup.y, h: pup.h };
      pup.pose('pounce');
      pup.x = this.start.x + (W / 2 - this.start.x) * k; pup.y = this.start.y + (H * 0.93 - this.start.y) * k; pup.h = this.start.h + (430 - this.start.h) * k;
      pup.up = Math.sin(k * Math.PI) * 170;
      return;
    }
    if (!this.arms) {
      this.arms = true; pup.up = 0; pup.pose('pet'); pup.flip = false; pup.love(9);
      const glow = w.put('glow-big', pup.x, pup.y - pup.tall * 0.5, 0.6, 760).setTint(0xfff3c2).setAlpha(0.8);
      w.sc.tweens.add({ targets: glow, scale: glow.scale * 1.12, duration: 520, yoyo: true, repeat: 3 });
      w.sort();
      for (let i = 1; i < 5; i++) w.sc.time.delayedCall(i * 260, () => w.box.active && pup.love(6));
    }
    pup.squash = 1 + Math.sin(t / 130) * 0.012;
    if (t > 2000 && !this.told) { this.told = true; this.mg.done(); }
  }

  rest() { this.once.hide(); this.pads?.destroy(); this.pads = null; }
  destroy() { this.rest(); this.world.destroy(); }
}
