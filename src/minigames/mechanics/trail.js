// Track, "Who was here?": prints show one after the other over the lawn and fade; tap along the way they went. Then she trots along it with her nose down, and at its end sits whoever left them.
// Higher up there are duck feet that lead nowhere, a way that crosses itself, prints under leaves, and long ways in two pieces. The first time a hand taps
// the first prints and the first leaves (lessons/once.js). Which way: lessons/plans.js; numbers and words: LESSONS.trail in data/lessons.js.
import { state } from '../../core/state.js';
import { VISITORS } from '../../data/visitors.js';
import { LESSONS, atLevel } from '../../data/lessons.js';
import { LOOK } from '../look.js';
import { popText } from '../feedback.js';
import { World } from '../lessons/world.js';
import { Pup } from '../lessons/pup.js';
import { Once } from '../lessons/once.js';
import { Extra } from '../lessons/extras.js';
import { trailPlan, oneOf } from '../lessons/plans.js';

const T = LESSONS.trail;
const TOP = 0.2, LOW = 26;                       // the lawn the prints lie on: from this share of the window down to so many px above its edge
const TROT = 0.76;                               // px a ms along the way
const WEBBED = /goose|duck/;                     // toys with webbed feet
const LINES = T.words;

export class Trail {
  static images = [...T.toys, 'visitors/goose_waddle', 'visitors/goose_honk', ...Pup.images];

  constructor(mg) {
    const w = this.world = new World(mg), { W, H } = w, top = this.top = H * TOP;
    Object.assign(this, { mg, rounds: trailPlan(mg.level, mg.luck, [W, H - top - LOW]), r: -1, n: 0, state: 'pause', t: 200, then: null, prints: [], ducks: [] });
    this.count = this.rounds.reduce((n, x) => n + x.pieces.flat().length, 0);
    w.still(740);
    this.pup = new Pup(w, { x: W * 0.5, y: top - 16, h: 185, pose: 'idle', z: 500 });
    this.friends = Object.keys(VISITORS).filter((id) => state.friends[id]?.met && VISITORS[id].sprites?.idle);
    this.panel();
    this.once = new Once(mg, w);
    this.extra = new Extra(w, this.pup, mg.luck, { spot: { x: 96, y: top - 8, h: 165, z: 0.5, side: -1 }, want: mg.surprise, not: 'goose' });
  }

  anchor() { const p = this.last || this.pup; return this.world.out(p.x, p.y - 70); }
  focus() { const p = this.last || this.pup; return this.world.out(p.x, p.y); }

  /** Under the window: one line that says what to do now, and a little paw for every print still to find. */
  panel() {
    const sc = this.mg.scene, r = this.mg.window, top = r.y + r.h + 64, W = sc.scale.width, h = Math.min(190, sc.scale.height - top - 24);
    this.bits = [sc.add.graphics().setDepth(21).fillStyle(0xfff7fb, 0.95).fillRoundedRect(24, top, W - 48, h, 40).lineStyle(5, 0xe6c8ff, 1).strokeRoundedRect(24, top, W - 48, h, 40)];
    this.line = popText(sc, W / 2, top + h * 0.34, '', 42, '#ff8fbd').setDepth(21.1);
    this.paws = sc.add.graphics().setDepth(21.1);
    this.pawsY = top + h * 0.72;
    this.bits.push(this.line, this.paws);
  }
  say(what) { this.line?.setText(LINES[what]); this.dots(); }
  dots() {
    const g = this.paws?.clear(), n = this.prints.length, W = this.mg.scene.scale.width, step = Math.min(52, 520 / Math.max(1, n));
    if (g) for (let i = 0; i < n; i++) { const p = this.prints[i], x = W / 2 + (i - (n - 1) / 2) * step; g.fillStyle(p.hit === undefined ? 0xeadcf2 : p.hit ? LOOK.gold : LOOK.blue, 1).fillCircle(x, this.pawsY, i === this.n ? 15 : 11).lineStyle(3, i === this.n && this.state === 'tap' ? LOOK.pink : 0xd9b8e8, 1).strokeCircle(x, this.pawsY, i === this.n ? 15 : 11); }
  }

  // ---- a round ----------------------------------------------------------------------------
  round() {
    this.clear();
    const x = this.now = this.rounds[++this.r];
    if (!x) { this.finish(); return; }
    this.piece = -1; this.n = 0;
    this.who = this.guest(x.who, !x.duck);
    this.prints = x.pieces.flat().map(([px, py], i, all) => this.print(px, py + this.top, all[i + 1] || null, all[i - 1] || null, this.who.feet));
    this.ducks = (x.duck || []).map(([px, py], i, all) => this.print(px, py + this.top, all[i + 1] || null, all[i - 1] || null, 'duck', true));
    for (const i of x.covered) this.leaves(this.prints[i]);
    this.show();
  }

  /** Who left them, and what their feet look like. */
  guest(kind, webbed) {
    const L = this.mg.luck;
    if (kind === 'friend' && this.friends.length) { const id = oneOf(this.friends, L), s = VISITORS[id].sprites; return { key: s.idle, up: s.celebrate || s.liked || s.idle, h: id === 'max' ? 190 : 270, feet: id === 'max' ? 'paw' : 'shoe', name: VISITORS[id].name }; }
    if (kind === 'goose') return { key: 'visitors/goose_waddle', up: 'visitors/goose_honk', h: 210, feet: 'duck', name: 'The goose!' };
    const key = oneOf(webbed ? T.toys : T.toys.filter((k) => !WEBBED.test(k)), L);
    return { key, up: key, h: 160, feet: WEBBED.test(key) ? 'duck' : 'paw', name: null };
  }

  /** One print: it points along the way. */
  print(x, y, next, prev, feet, wrong = false) {
    const g = this.world.pen(1), a = next ? Math.atan2(next[1] + this.top - y, next[0] - x) : Math.atan2(y - this.top - prev[1], x - prev[0]);
    const dark = wrong ? 0x8a4a1e : 0x4b1d43, light = wrong ? 0xffb36b : 0xffd9ee, draw = {
      paw: (k) => { g.fillEllipse(0, 7, 34 + k, 28 + k); for (const [u, v] of [[-19, -9], [-7, -20], [8, -20], [20, -9]]) g.fillEllipse(u, v, 13 + k, 17 + k); },
      shoe: (k) => { g.fillEllipse(0, -12, 28 + k, 40 + k).fillEllipse(0, 20, 22 + k, 20 + k); },
      duck: (k) => { for (const [u, v] of [[-22, -18], [0, -28], [22, -18]]) g.fillTriangle(0, 22 + k, u - 9 - k / 2, v - k / 2, u + 9 + k / 2, v - k / 2); g.fillEllipse(0, 20, 14 + k, 14 + k); },
    }[feet];
    g.fillStyle(light, 1); draw(10);
    g.fillStyle(dark, 1); draw(0);
    return { x, y, g: g.setPosition(x, y).setRotation(a + Math.PI / 2).setAlpha(0).setScale(1.15) };
  }

  /** Leaves over a print: a few quick taps and she sniffs it free. */
  leaves(p) {
    const w = this.world, g = w.pen(4).setPosition(p.x, p.y), tint = [0x5b9b3a, 0x7fbf4d, 0x4c8a35, 0xf3a6c4];
    for (const [dx, dy, c, a] of [[-30, 8, 0, 0.5], [28, 12, 1, -0.6], [0, -18, 2, 0.1], [-16, -8, 1, -0.9], [20, -12, 0, 0.9], [2, 16, 3, 0.2], [-34, -14, 3, -0.3], [34, -2, 2, 0.4]]) {
      const q = (k) => { const out = []; for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2, u = Math.cos(t) * (27 + k), v = Math.sin(t) * (14 + k); out.push({ x: dx + u * Math.cos(a) - v * Math.sin(a), y: dy + u * Math.sin(a) + v * Math.cos(a) }); } return out; };
      g.fillStyle(LOOK.edge, 1).fillPoints(q(4), true).fillStyle(tint[c], 1).fillPoints(q(0), true);
    }
    p.leaves = g; p.free = T.cover.taps;
  }

  /** The prints of this piece, one after the other. */
  show() {
    const x = this.now, before = x.pieces.slice(0, ++this.piece).flat().length, mine = this.prints.slice(before, before + x.pieces[this.piece].length), gap = Math.max(T.showLeast, atLevel(T.show, this.mg.level));
    this.state = 'show'; this.end = before + mine.length;
    this.wrong = !this.piece && this.ducks.length && this.once.wants('duck');
    this.say(this.piece ? 'more' : this.wrong ? 'duck' : 'look');
    this.pup.pose(this.piece ? 'sniff' : 'tilt');
    const flash = (p, i) => { if (!p.leaves) this.world.sc.tweens.add({ targets: p.g, alpha: { from: 0, to: 1 }, duration: 140, delay: i * gap, hold: T.stays, yoyo: true, ease: 'Quad.easeOut' }); };
    mine.forEach(flash);
    if (!this.piece) this.ducks.forEach((p, i) => flash(p, i + 0.5));
    this.t = Math.max(mine.length, this.piece ? 0 : this.ducks.length + 0.5) * gap + T.stays * 0.75;
  }
  ask() { this.state = 'tap'; this.idle = 0; this.say('tap'); if (this.prints[this.n]?.leaves) this.say('leaves'); this.hint(this.n === 0 || this.piece > 0 || this.once.wants('print')); this.point(); if (this.wrong) this.once.learnt('duck'); }
  /** What is new to him comes with a hand: the first two prints, the first leaves. The line under the window says the words. */
  point() {
    const { once, n } = this, p = this.prints[n], id = p.leaves ? 'leaves' : 'print';
    once.hide();
    if (once.wants(id)) once.show(id, { words: '', y: 0, hand: this.world.out(p.x + 12, p.y) });
  }
  /** Where the way begins (and goes on) is shown: a soft ring. */
  hint(on) {
    this.ring?.destroy(); this.ring = null;
    const p = this.prints[this.n];
    if (!on || !p) return;
    const g = this.ring = this.world.pen(3).setPosition(p.x, p.y);
    g.lineStyle(14, LOOK.edge, 0.7).strokeCircle(0, 0, 56).lineStyle(7, LOOK.gold, 1).strokeCircle(0, 0, 56);
    this.world.sc.tweens.add({ targets: g, scale: 1.18, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // ---- his finger -------------------------------------------------------------------------
  down(q) {
    if (this.state !== 'tap') return;
    const x = q.x - this.world.box.x, y = q.y - this.world.box.y, p = this.prints[this.n], d = Math.hypot(x - p.x, y - p.y), N = T.near;
    if (y > this.world.H + 8) return;
    this.idle = 0;
    if (p.leaves && d < 96) { this.rustle(p); return; }
    const duck = this.ducks.find((o) => Math.hypot(x - o.x, y - o.y) < 60 && d > N.great);
    if (duck) { duck.g.setAlpha(1); this.world.word('Quack!', duck.x, duck.y - 70, 40, '#ffd45e'); this.world.sc.tweens.add({ targets: duck.g, alpha: 0, delay: 700, duration: 300 }); }
    this.mark(p, d <= N.perfect ? 'perfect' : d <= N.great ? 'great' : d <= N.good ? 'good' : 'almost');
  }
  rustle(p) {
    const w = this.world;
    p.free--;
    w.sc.tweens.add({ targets: p.leaves, angle: { from: -9, to: 9 }, duration: 55, yoyo: true, onComplete: () => p.leaves?.setAngle(0) });
    this.mg.nibble(w.out(p.x, p.y));
    if (p.free > 0) return;
    const g = p.leaves; p.leaves = null;
    w.sc.tweens.add({ targets: g, scale: 1.6, alpha: 0, angle: 40, duration: 260, onComplete: () => g.destroy() });
    this.mark(p, 'perfect');
  }
  /** This print is found (or shows itself after a miss), on to the next. */
  mark(p, tier) {
    if (this.once.id === 'leaves' ? tier !== 'almost' : this.once.id && this.n > 0) this.once.learnt(this.once.id);
    this.once.hide();
    this.last = p;
    p.hit = tier !== 'almost';
    if (p.leaves) { p.leaves.destroy(); p.leaves = null; }
    this.world.sc.tweens.killTweensOf(p.g);
    p.g.setAlpha(1);
    this.world.sc.tweens.add({ targets: p.g, scale: { from: 1.6, to: 1.15 }, duration: 180, ease: 'Back.easeOut' });
    this.mg.hit(tier);
    this.n++;
    this.done = (this.done || 0) + 1;
    this.mg.progress(this.done / this.count);
    if (this.n < this.end) { this.ask(); return; }
    this.hint(false);
    if (this.piece + 1 < this.now.pieces.length) { this.state = 'pause'; this.then = 'show'; this.t = 350; this.dots(); return; }
    this.follow();
  }

  // ---- and there she goes -----------------------------------------------------------------
  follow() {
    const { world: w, prints, who } = this, end = prints.at(-1), before = prints.at(-2), right = end.x >= before.x;
    this.state = 'trot'; this.step = 0; this.last = null; this.say('trot');
    // the guest sits a little behind the last print, hidden until she is there
    this.home = { x: Math.max(110, Math.min(w.W - 110, end.x + (right ? 95 : -95))), y: Math.min(w.H - 20, end.y + 46), right };
    w.later([who.key, who.up], () => { this.sits = w.put(who.key, this.home.x, this.home.y, this.home.y, 10).setOrigin(0.5, 1).setVisible(false); });
    this.pup.pose('sniff');
  }
  trot(dt) {
    const { pup, prints } = this, p = prints[this.step], x = p.x, y = p.y + 40, far = Math.hypot(x - pup.x, y - pup.y), go = TROT * dt;
    pup.squash = 1 + Math.sin(pup.clock / 42) * 0.03; pup.up = Math.abs(Math.sin(pup.clock / 70)) * 7;
    if (far > go) { pup.x += ((x - pup.x) / far) * go; pup.y += ((y - pup.y) / far) * go; if (Math.abs(x - pup.x) > 10) pup.flip = x < pup.x; pup.pose('sniff'); return; }
    this.world.sc.tweens.add({ targets: p.g, alpha: 0.35, duration: 200 });
    if (++this.step < prints.length) return;
    pup.up = 0; pup.squash = 1; pup.flip = !this.home.right;
    this.found();
  }
  found() {
    const { world: w, pup, who, sits: o } = this;
    this.state = 'found'; this.t = 1300; this.say('found');
    pup.pose('happy'); pup.love(7);
    if (!o) return;                                       // the picture is still on its way: her joy is enough
    w.sc.tweens.killTweensOf(o);
    o.setVisible(true).setTexture(who.up);
    const s = who.h / o.height;
    w.sc.tweens.add({ targets: o.setScale(s * 0.2), scale: s, duration: 260, ease: 'Back.easeOut' });
    w.sc.tweens.add({ targets: o, y: o.y - 26, duration: 160, delay: 280, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
    if (who.name) w.word(who.name, o.x, o.y - who.h - 30, 46, '#ffe27a');
  }

  update(dt) {
    const { pup } = this;
    if (this.state === 'tap') {
      this.idle += dt;
      if (this.idle > T.wait) { this.idle = T.wait * 0.45; const p = this.prints[this.n]; if (!p.leaves) { this.world.sc.tweens.add({ targets: p.g, alpha: { from: 0, to: 0.8 }, duration: 300, yoyo: true, hold: 260 }); } }
    } else if (this.state === 'trot') this.trot(dt);
    else if (this.state !== 'over' && (this.t -= dt) <= 0) {
      if (this.state === 'show') this.ask();
      else if (this.then === 'show') { this.then = null; this.show(); } else this.round();
    }
    pup.img.layer = pup.y; pup.shade.layer = 2;
    pup.update(dt);
    this.extra.update(dt);
    this.world.sort();
  }

  clear() {
    const sc = this.world.sc;
    for (const p of [...this.prints, ...this.ducks]) { sc.tweens.killTweensOf(p.g); p.g.destroy(); p.leaves?.destroy(); }
    if (this.sits) { const o = this.sits; this.sits = null; sc.tweens.killTweensOf(o); sc.tweens.add({ targets: o, alpha: 0, duration: 250, onComplete: () => o.destroy() }); }
    this.prints = []; this.ducks = [];
  }
  finish() {
    this.state = 'over';
    const { pup, world: w } = this;
    pup.pose('celebrate'); pup.love(9);
    w.sc.tweens.add({ targets: pup, up: 50, duration: 160, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
    this.timer = w.sc.time.delayedCall(900, () => this.mg.done());
  }

  rest() { this.once.hide(); for (const o of this.bits || []) o.destroy(); this.bits = this.line = this.paws = null; }
  destroy() { this.timer?.remove(); this.rest(); this.world.sc.tweens.killTweensOf(this.pup); this.world.destroy(); }
}
