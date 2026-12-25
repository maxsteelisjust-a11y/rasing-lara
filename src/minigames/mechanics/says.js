// Sit / Wait / Paw, "Daddy says": three big buttons, a bubble says what comes and she does it at once. Wait = the finger stays while something tempting goes past her nose, and lets go when it is gone.
// Higher up there are rows to remember, and a goose who holds up a bubble of her own. What comes: lessons/plans.js; numbers: LESSONS.says in data/lessons.js.
import { LESSONS, atLevel } from '../../data/lessons.js';
import { World } from '../lessons/world.js';
import { Pup } from '../lessons/pup.js';
import { Pads } from '../lessons/pads.js';
import { Bubble, SAYS } from '../lessons/bubble.js';
import { Extra } from '../lessons/extras.js';
import { saysPlan, oneOf } from '../lessons/plans.js';

const Y = LESSONS.says;
const READY = 'walk';                     // how she stands when she waits for the next word
const POSE = { sit: 'idle', paw: 'paw', wait: 'look' };
const PADS = [{ id: 'sit', sign: 'lara/idle', word: 'Sit', colour: 0xb99bee }, { id: 'paw', sign: 'lara/paw', word: 'Paw', colour: 0xf78ab9 }, { id: 'wait', sign: 'lara/look', word: 'Wait', colour: 0x86b9f0 }];

export class Says {
  static images = [...Y.tempt, 'visitors/goose_honk', 'ui/hand62'];

  constructor(mg) {
    const w = this.world = new World(mg), { W, H } = w;
    Object.assign(this, { mg, turns: saysPlan(mg.level, mg.luck), i: -1, state: 'pause', t: Y.pause * 0.6, orders: [], done: [] });
    this.speed = Math.max(Y.least, 1 - Y.faster * (mg.level - 1));
    this.count = this.turns.reduce((n, t) => n + t.orders.length, 0);
    w.still(420);
    this.pup = new Pup(w, { x: W / 2, y: H * 0.9, h: Math.min(400, H * 0.4), pose: READY });
    this.says = new Bubble(w, { x: W * 0.43, y: 150, w: 430, h: 200, tail: [285, 46] });
    this.hand = w.put('ui/hand62', W - 8, 205, 41, 190).setOrigin(1, 0.5).setFlipX(true);
    this.pads = new Pads(mg, PADS);
    this.extra = new Extra(w, this.pup, mg.luck, { spot: { x: W * 0.14, y: H * 0.56, h: 230, z: 2, side: -1 }, want: mg.surprise, not: 'goose' });
  }

  anchor() { return this.pup.above(); }
  focus() { return this.world.out(this.pup.x, this.pup.y - this.pup.tall * 0.45); }

  // ---- his finger -------------------------------------------------------------------------
  down(p) {
    const pad = this.pads?.at(p);
    if (!pad) return;
    this.held = pad.id;
    this.pads.press(pad.id);
    if (this.state !== 'ask') return;
    const want = this.orders[this.done.length];
    if (pad.id === want && want === 'wait') this.tempt();
    else this.answer(pad.id === want, pad.id);
  }
  up() {
    if (this.held) this.pads?.press(this.held, false);
    this.held = null;
    if (this.state === 'tempt') this.letGo();
  }

  // ---- a round ----------------------------------------------------------------------------
  next() {
    this.i++;
    const turn = this.turns[this.i];
    if (!turn) { this.finish(); return; }
    this.orders = turn.orders; this.done = [];
    this.pup.pose(READY); this.pup.flip = !this.pup.flip;
    if (this.orders.length > 1) { this.shown = -1; this.state = 'show'; this.t = 0; return; }
    this.says.order(this.orders[0]);
    if (turn.wrong) this.trick(turn.wrong);
    this.ask();
  }
  ask() { this.state = 'ask'; this.waited = 0; if (this.orders.length > 1) { this.says.slots(this.orders, this.done); this.pup.pose('tilt'); } }

  /** The goose comes in with a bubble of her own. */
  trick(wrong) {
    const w = this.world, y = w.H * 0.5;
    this.goose = w.put('visitors/goose_honk', -90, y + 110, 30, 180).setOrigin(0.5, 1);
    this.lie = new Bubble(w, { x: 200, y: y - 150, w: 290, h: 130, tail: [-90, 120], colour: 0xffe9a3, z: 31 });
    w.sc.tweens.add({ targets: this.goose, x: 96, duration: 200, ease: 'Back.easeOut' });
    w.sc.time.delayedCall(140, () => this.lie?.order(wrong));
  }
  noGoose(cross) {
    if (!this.goose) return;
    const w = this.world, g = this.goose;
    this.lie.hide(); this.goose = this.lie = null;
    if (cross) w.word('HONK!', g.x + 70, g.y - 240, 46, '#ffd45e');
    w.sc.tweens.add({ targets: g, x: -110, delay: cross ? 260 : 0, duration: 240, onComplete: () => g.destroy() });
  }

  /** He tapped (or took too long): right or wrong, and how quick. */
  answer(right, id = null) {
    const Q = Y.quick, ms = this.waited / this.speed, tier = !right ? 'almost' : ms <= Q.perfect ? 'perfect' : ms <= Q.great ? 'great' : 'good', { pup } = this;
    if (id) this.pads.blink(id, right);
    this.did(right, tier);
    if (right) { pup.pose(POSE[id]); this.bounce(); } else if (id) { pup.pose('tilt'); this.world.word('Hm?', pup.x + 150, pup.head().y); } else pup.pose('ear_scratch');
    this.noGoose(!right);
    this.on();
  }
  did(right, tier) {
    this.done.push({ right });
    this.mg.progress((this.turns.slice(0, this.i).reduce((n, t) => n + t.orders.length, 0) + this.done.length) / this.count);
    this.mg.hit(tier);
    if (right) this.pup.love(tier === 'perfect' ? 6 : 3);
    if (this.orders.length > 1) this.says.slots(this.orders, this.done);
  }
  /** On to the next place of the row, or a breath before the next round. */
  on() {
    if (this.done.length < this.orders.length) { this.state = 'between'; this.t = 260; return; }
    this.state = 'show off'; this.t = Y.act;
  }
  bounce() { this.world.sc.tweens.add({ targets: this.pup, up: 46, duration: 120, yoyo: true, ease: 'Quad.easeOut', onComplete: () => { this.pup.up = 0; } }); }

  // ---- wait -------------------------------------------------------------------------------
  tempt() {
    const w = this.world, key = oneOf(Y.tempt, this.mg.luck), big = key.startsWith('visitors/') ? 170 : 124;
    Object.assign(this, { state: 'tempt', pass: 0, passMs: Math.max(Y.passLeast, atLevel(Y.pass, this.mg.level)), gone: 0, side: this.mg.luck() < 0.5 ? 1 : -1, rolls: key === 'items/toy_ball' });
    this.thing = w.put(key, -200, this.pup.y - (key.startsWith('visitors/') ? -20 : 20), 30, big).setOrigin(0.5, key.startsWith('visitors/') ? 1 : 0.6);
    if (key.startsWith('visitors/')) this.thing.setFlipX(this.side > 0);
    this.says.time(0);
    this.pup.pose(POSE.wait);
  }
  /** It goes past; she trembles, looks after it and drools. */
  passing(dt) {
    const w = this.world, { pup, thing } = this;
    if (this.gone) { this.gone += dt; pup.turn = 0; if (this.gone > Y.free.last) this.letGo(); return; }
    this.pass += dt / this.passMs;
    const x = this.side > 0 ? -90 + this.pass * (w.W + 180) : w.W + 90 - this.pass * (w.W + 180), near = 1 - Math.min(1, Math.abs(x - pup.x) / 330);
    thing.x = x;
    thing.angle = this.rolls ? this.side * this.pass * 900 : Math.sin(this.pass * 40) * 5;
    pup.flip = x < pup.x;
    pup.turn = Math.sin(pup.clock / 17) * (0.6 + near * 1.9);
    if ((this.drool = (this.drool || 0) - dt) < 0 && near > 0.25) { this.drool = 330; this.drop(); }
    if (this.pass >= 1) { this.gone = 1; thing.destroy(); this.thing = null; w.word('Now!', pup.x, pup.head().y - 40, 46); }
  }
  drop() {
    const w = this.world, m = this.pup.mouth(), d = w.put('mg-drop', m.x, m.y + 20, 28, 20);
    w.sc.tweens.add({ targets: d, y: this.pup.y - 6, duration: 460, ease: 'Quad.easeIn', onComplete: () => d.destroy() });
  }
  letGo() {
    const F = Y.free, { pup } = this, left = (1 - this.pass) * this.passMs, late = this.gone;
    pup.turn = 0;
    if (!late && left > F.early) {                                        // too early: off she goes
      const w = this.world, t = this.thing, to = Math.max(120, Math.min(w.W - 120, t.x));
      this.thing = null;
      this.did(false, 'almost');
      pup.flip = to < pup.x; pup.pose('pounce');
      w.sc.tweens.add({ targets: t, x: t.x + this.side * w.W, duration: 520, onComplete: () => t.destroy() });
      w.sc.tweens.chain({ targets: pup, tweens: [{ x: to, up: 90, duration: 190 }, { up: 0, duration: 150 }, { x: w.W / 2, duration: 260, onStart: () => { pup.flip = !pup.flip; pup.pose('trot'); } }] });
    } else {
      if (this.thing) { this.thing.destroy(); this.thing = null; }
      this.did(true, late <= F.perfect ? 'perfect' : late <= F.great ? 'great' : 'good');
      pup.pose('happy'); this.bounce();
    }
    this.on();
  }

  update(dt) {
    const { pup, says } = this;
    if (this.state === 'ask') {
      this.waited += dt;
      const most = Y.quick.good * this.speed;
      says.time(1 - this.waited / most);
      if (this.waited > most) this.answer(false);
    } else if (this.state === 'tempt') this.passing(dt);
    else if (this.state === 'show') {
      if ((this.t -= dt) <= 0) { if (++this.shown >= this.orders.length) this.ask(); else { says.order(this.orders[this.shown], this.shown, this.orders.length); this.t = Math.max(Y.showLeast, atLevel(Y.show, this.mg.level)); } }
    } else if (this.state !== 'over' && (this.t -= dt) <= 0) {
      if (this.state === 'between') this.ask();
      else if (this.state === 'pause') this.next();
      else { this.state = 'pause'; this.t = Y.pause; says.hide(); pup.pose(READY); }
    }
    this.hand.angle = says.box.visible ? Math.sin(pup.clock / 160) * 4 : 8;
    if (pup.name === READY) pup.squash = 1 + Math.sin(pup.clock / 90) * 0.018;
    else pup.squash = 1;
    pup.update(dt);
    this.extra.update(dt);
    this.world.update();
  }

  finish() {
    this.state = 'over';
    this.says.hide();
    this.pup.pose('celebrate'); this.pup.love(9);
    this.world.sc.tweens.add({ targets: this.pup, up: 56, duration: 170, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
    this.timer = this.world.sc.time.delayedCall(900, () => this.mg.done());
  }

  rest() { this.pads?.destroy(); this.pads = null; }
  destroy() { this.timer?.remove(); this.rest(); this.world.sc.tweens.killTweensOf(this.pup); this.world.destroy(); }
}
