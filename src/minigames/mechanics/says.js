// Sit / Wait / Paw, "Daddy says": three big buttons, a bubble says what comes and she does it at once. Wait = the finger stays while something tempting goes past her nose (a ring round the button fills), and lets go when it is gone.
// Higher up there are rows to remember, and a goose who holds up a bubble of her own. What comes: lessons/plans.js; numbers and words: LESSONS.says in data/lessons.js.
// It explains itself: the first hold, row and goose come with a hand and a line and wait for him (lessons/once.js); a mistake lights up the right button; a short tap on Wait is never one.
import { LESSONS, atLevel } from '../../data/lessons.js';
import { World } from '../lessons/world.js';
import { Pup } from '../lessons/pup.js';
import { Pads } from '../lessons/pads.js';
import { Bubble } from '../lessons/bubble.js';
import { Extra } from '../lessons/extras.js';
import { Once } from '../lessons/once.js';
import { saysPlan, oneOf } from '../lessons/plans.js';
import { popText } from '../feedback.js';

const Y = LESSONS.says, WORDS = Y.words;
const READY = 'walk';                     // how she stands when she waits for the next word
const POSE = { sit: 'idle', paw: 'paw', wait: 'look' };
const PADS = [{ id: 'sit', sign: 'lara/idle', word: 'Sit', colour: 0xb99bee }, { id: 'paw', sign: 'lara/paw', word: 'Paw', colour: 0xf78ab9 }, { id: 'wait', sign: 'lara/look', word: 'Wait', small: 'hold', colour: 0x86b9f0 }];
const LINE = 322;                         // where the big words stand, between the bubble and her (px from the window's top)

export class Says {
  static images = [...Y.tempt, 'visitors/goose_honk', 'ui/hand62'];

  constructor(mg) {
    const w = this.world = new World(mg), { W, H } = w;
    Object.assign(this, { mg, turns: saysPlan(mg.level, mg.luck), i: -1, state: 'pause', t: Y.pause * 0.6, orders: [], done: [], missed: false, thing: null, left: null });
    this.speed = Math.max(Y.least, 1 - Y.faster * (mg.level - 1));
    this.count = this.turns.reduce((n, t) => n + t.orders.length, 0);
    w.still(420);
    this.pup = new Pup(w, { x: W / 2, y: H * 0.9, h: Math.min(400, H * 0.4), pose: READY });
    this.says = new Bubble(w, { x: W * 0.43, y: 150, w: 430, h: 200, tail: [285, 46] });
    this.hand = w.put('ui/hand62', W - 8, 205, 41, 190).setOrigin(1, 0.5).setFlipX(true);
    this.pads = new Pads(mg, PADS);
    this.once = new Once(mg, w);
    this.extra = new Extra(w, this.pup, mg.luck, { spot: { x: W * 0.14, y: H * 0.56, h: 230, z: 2, side: -1 }, want: mg.surprise, not: 'goose' });
    mg.line(Y.line);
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
    if (pad.id !== this.want) this.wrong(pad.id);
    else if (pad.id === 'wait') this.tempt();
    else this.right(pad.id);
  }
  up() {
    if (this.held) this.pads?.press(this.held, false);
    this.held = null;
    if (this.state === 'tempt') this.letGo();
  }

  // ---- a round ----------------------------------------------------------------------------
  get want() { return this.orders[this.done.length]; }
  get row() { return this.orders.length > 1; }

  next() {
    this.i++;
    const turn = this.turns[this.i];
    if (!turn) { this.finish(); return; }
    this.orders = turn.orders; this.done = [];
    this.pup.pose(READY); this.pup.flip = !this.pup.flip;
    if (this.row) { this.shown = -1; this.state = 'show'; this.t = 0; this.pads.fade(true); this.call(WORDS.watch); return; }
    this.says.order(this.want);
    if (turn.wrong) this.trick(turn.wrong);
    this.ask();
  }
  /** The orders of a row, one after the other; meanwhile the buttons are pale. */
  showing(dt) {
    if ((this.t -= dt) > 0) return;
    if (++this.shown < this.orders.length) { this.says.order(this.orders[this.shown], this.shown, this.orders.length); this.t = this.once.wants('row') ? Y.showNew : Math.max(Y.showLeast, atLevel(Y.show, this.mg.level)); return; }
    this.pads.fade(false);
    this.call(null);
    this.world.word(WORDS.turn, this.world.W / 2, LINE, 58, '#ffd45e');
    this.ask();
  }

  /** His turn. The clock runs, but not when something is new to him or he was just told which one it is. */
  ask() {
    this.state = 'ask'; this.waited = 0; this.nudged = this.mg.level > Y.twice;
    if (this.row) { this.says.slots(this.orders, this.done); this.pup.pose('tilt'); }
    this.explain();
    if (this.missed) this.pads.light(this.want);
    this.most = this.left = this.once.id || this.missed ? null : Math.max(Y.timeLeast, atLevel(Y.time, this.mg.level));
    this.says.time(this.left && 1);
    if (this.held === 'wait' && this.want === 'wait') this.tempt();        // his finger was there a moment early
  }
  /** What is new to him in this order comes with a hand and a line. */
  explain() {
    const { once, want } = this, { W, H } = this.world, p = this.pads.of(want);
    const fresh = want === 'wait' && once.wants('hold') ? 'hold' : this.row && once.wants('row') ? 'row' : this.goose && once.wants('goose') ? 'goose' : null;
    once.hide();
    if (!fresh) return;
    const how = { words: WORDS[fresh], y: LINE + (this.row ? 66 : 0), hand: { x: p.x + 24, y: p.y - p.h * 0.17 }, how: fresh === 'hold' ? { hold: true } : { taps: true } };
    once.show(fresh, fresh === 'goose' ? { ...how, x: W * 0.76, y: H * 0.5 - 50, arrow: [{ x: W * 0.76, y: H * 0.5 - 104 }, { x: W * 0.64, y: 262 }] } : how);
  }
  /** A big word that stays until the next one (null = none). */
  call(str) { this.cry?.destroy(); this.cry = str ? this.world.add(popText(this.world.sc, this.world.W / 2, LINE, str, 58, '#ffd45e'), 91) : null; }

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

  right(id) {
    const Q = Y.quick, ms = this.waited / this.speed;
    this.pads.light(null);
    this.pads.blink(id, true);
    this.did(this.once.id ? 'great' : ms <= Q.perfect ? 'perfect' : ms <= Q.great ? 'great' : 'good');
    this.pup.pose(POSE[id]);
    this.bounce();
    this.noGoose(false);
    this.on();
  }
  /** Another button, or (null) no button for too long: the right one lights up and he is told which it was. */
  wrong(id) {
    if (id) { this.pads.blink(id, false); this.pup.pose('tilt'); } else this.pup.pose('ear_scratch');
    if (this.once.id) return;                                             // still being shown: it costs nothing
    this.world.word(WORDS.was(PADS.find((p) => p.id === this.want).word), this.world.W / 2, LINE, 54, '#ffd45e', Y.tell - 260);
    this.slip();
  }
  /** A mistake. Alone the order is over with it; in a row he does the same place again, without a clock, and only his first slip there counts. */
  slip(ms = 0) {
    this.pads.light(this.want);
    if (this.row) {
      if (!this.missed) this.mg.hit('almost');
      this.missed = true;
      if (ms) { this.state = 'between'; this.t = ms; } else { this.left = null; this.says.time(null); }
      return;
    }
    this.did('almost');
    this.noGoose(true);
    this.state = 'show off'; this.t = Y.tell;
  }
  /** This order is done, well or not. A place of a row that was missed before is rated already. */
  did(tier) {
    const { once, want } = this, right = tier !== 'almost' && !this.missed;
    this.done.push({ right });
    if (once.id === 'row') once.hide(); else if (once.id) once.learnt(once.id);
    if (this.row && this.done.length === this.orders.length) once.learnt('row');
    this.mg.progress((this.turns.slice(0, this.i).reduce((n, t) => n + t.orders.length, 0) + this.done.length) / this.count);
    if (this.missed) this.mg.nibble(this.pads.of(want)); else this.mg.hit(tier);
    this.missed = false;
    if (right) this.pup.love(tier === 'perfect' ? 6 : 3);
    if (this.row) this.says.slots(this.orders, this.done);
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
    this.says.time(null);
    this.pads.light(null);
    this.once.handAway();
    this.once.say(WORDS.stay);
    this.pup.pose(POSE.wait);
  }
  /** It goes past while the ring round the button fills; she trembles, looks after it and drools. */
  passing(dt) {
    const w = this.world, { pup, thing } = this;
    if (this.gone) { this.gone += dt; pup.turn = 0; if (this.gone > Y.free.last && !this.once.id) this.letGo(); return; }
    this.pass += dt / this.passMs;
    this.pads.ring('wait', this.pass);
    const x = this.side > 0 ? -90 + this.pass * (w.W + 180) : w.W + 90 - this.pass * (w.W + 180), near = 1 - Math.min(1, Math.abs(x - pup.x) / 330);
    thing.x = x;
    thing.angle = this.rolls ? this.side * this.pass * 900 : Math.sin(this.pass * 40) * 5;
    pup.flip = x < pup.x;
    pup.turn = Math.sin(pup.clock / 17) * (0.6 + near * 1.9);
    if ((this.drool = (this.drool || 0) - dt) < 0 && near > 0.25) { this.drool = 330; this.drop(); }
    if (this.pass >= 1) { this.gone = 1; thing.destroy(); this.thing = null; this.once.say(''); this.call(WORDS.go); }
  }
  drop() {
    const w = this.world, m = this.pup.mouth(), d = w.put('mg-drop', m.x, m.y + 20, 28, 20);
    w.sc.tweens.add({ targets: d, y: this.pup.y - 6, duration: 460, ease: 'Quad.easeIn', onComplete: () => d.destroy() });
  }
  /** The finger is off: in time, a little early (it was past her already), too early (it was near her), or he only tapped: then the same order goes on. */
  letGo() {
    const F = Y.free, { pup, thing, side } = this, late = this.gone, by = thing ? side * (thing.x - pup.x) : Infinity, past = by > Y.near;
    this.thing = null;
    this.pads.ring('wait', null);
    this.call(null);
    pup.turn = 0;
    if (past) {
      if (thing) this.away(thing, side);
      this.did(this.once.id ? 'great' : !late ? 'good' : late <= F.perfect ? 'perfect' : late <= F.great ? 'great' : 'good');
      pup.pose('happy'); this.bounce();
      this.on();
    } else if (this.once.id || by < -Y.near || this.pass * this.passMs <= Y.tap) {
      this.away(thing, -side);
      this.ask();
      pup.pose(POSE.wait);
      if (!this.once.id) this.world.word(WORDS.more, pup.x, LINE, 54, '#ffd45e');
      this.pads.pulse('wait');
    } else {                                                                // off she goes
      const w = this.world, to = Math.max(120, Math.min(w.W - 120, thing.x));
      this.away(thing, side);
      w.word(WORDS.early, w.W / 2, LINE, 54, '#ffd45e', Y.tell - 260);
      this.slip(700);
      pup.flip = to < pup.x; pup.pose('pounce');
      w.sc.tweens.chain({ targets: pup, tweens: [{ x: to, up: 90, duration: 190 }, { up: 0, duration: 150 }, { x: w.W / 2, duration: 260, onStart: () => { pup.flip = !pup.flip; pup.pose('trot'); } }] });
    }
  }
  /** What tempted her goes off, on its way (or back where it came from). */
  away(thing, side) { this.world.sc.tweens.add({ targets: thing, x: side > 0 ? this.world.W + 120 : -120, duration: 420, onComplete: () => thing.destroy() }); }

  update(dt) {
    const { pup, says } = this;
    if (this.state === 'ask') {
      this.waited += dt;
      if (this.left !== null) {
        says.time((this.left -= dt) / this.most);
        if (this.left <= 0 && this.nudged) this.wrong(null);
        else if (this.left <= 0) { this.nudged = true; this.left = this.most; if (pup.name === 'tilt') pup.flip = !pup.flip; else pup.pose('tilt'); says.nudge(); }
      }
    } else if (this.state === 'tempt') this.passing(dt);
    else if (this.state === 'show') this.showing(dt);
    else if (this.state !== 'over' && (this.t -= dt) <= 0) {
      if (this.state === 'between') this.ask();
      else if (this.state === 'pause') this.next();
      else { this.state = 'pause'; this.t = Y.pause; says.hide(); this.pads.light(null); pup.pose(READY); }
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

  rest() { this.once.hide(); this.pads?.destroy(); this.pads = null; }
  destroy() { this.timer?.remove(); this.rest(); this.world.sc.tweens.killTweensOf(this.pup); this.world.destroy(); }
}
