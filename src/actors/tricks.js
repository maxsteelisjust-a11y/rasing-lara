// Lara does a trick (data/tricks.js): turns its steps into her plan, wobbly, neat or showing off as well as she can it (systems/tricks.js), a sweet wrong try when she can't. Daddy asks for one in the talk box
// (actors/listen.js), a friend shows her one (ui/visitorTalk.js), and now and then she practises by herself. "Untouchable" waits for a tap and jumps away from it. A friend who is there may say something.
import { bus } from '../core/bus.js';
import { needs } from '../systems/needs.js';
import { tricks } from '../systems/tricks.js';
import { minigameOpen } from '../minigames/engine.js';
import { panelOpen } from '../ui/dialogue.js';
import { pick } from '../core/random.js';
import { TRICKS, PRACTICE, UNSURE, DONE, PROUD, REACT, REACT_CHANCE, NOT_NOW } from '../data/tricks.js';

const SAY_MS = 1700, DODGE = 110;                 // how far she jumps aside (room units)
const NEAR = [70, 150], MARGIN = 60;              // a few steps to one side
const BUSY = ['bed', 'potty', 'care', 'scene'];   // plans a trick may not break

export class LaraTricks {
  constructor(room) {
    this.room = room;
    this.owner = { trick: true };
    this.practisedAt = room.time.now;             // never right after she came in
  }

  get busy() { return this.room.brain.busyWith(this.owner); }

  /** Daddy asks for one. A scene, a potty trip or a bath comes first. */
  ask(id) {
    const { room } = this;
    if (room.brain.hopping || BUSY.some((o) => room.brain.busyWith(o)) || room.meetings.running) { room.lara.say(NOT_NOW, 1500); return; }
    this.perform(id);
  }

  /** May she practise by herself now? */
  canSolo() {
    const { room } = this, mood = needs.mood();
    return mood >= PRACTICE.mood && room.time.now - this.practisedAt > PRACTICE.every * (mood >= PRACTICE.glad ? 0.5 : 1) && !!tricks.known().length
      && !room.meetings.running && !panelOpen() && !minigameOpen() && !room.shop.who;
  }
  solo() {
    this.practisedAt = this.room.time.now;
    const all = tricks.known().filter((id) => id !== this.last && id !== 'come' && !TRICKS[id].steps.some((s) => s.dodge));
    this.perform(pick(all.length ? all : ['sit']), { alone: true });
  }

  /** Do it. alone = her own idea (quiet, nobody comments). wrong = a first try at a friend's lesson. Resolves when she is done, or when something else came up. */
  perform(id, { alone = false, wrong = false, talk = false } = {}) {
    const { room } = this, { brain } = room, t = TRICKS[id], stage = wrong ? 'wrong' : tricks.stage(id).id;
    this.last = id;
    const list = stage === 'wrong' ? pick(t.wrong) : [
      ...(stage === 'wobbly' && !talk ? [{ pose: 'look', ms: 900, say: alone ? null : pick(UNSURE) }] : []),
      ...t.steps.map((s) => (stage === 'wobbly' ? { ...s, lean: s.lean ?? 5 } : s)),
      ...(talk ? [] : stage === 'wobbly' ? [{ pose: 'tilt', ms: 1300, say: alone ? null : pick(DONE) }]
        : stage === 'show' ? [{ pose: 'celebrate', ms: 1500, hop: 46, fx: 'magic_twinkle', say: pick([...t.proud, ...t.proud, ...PROUD]) }] : [{ pose: 'happy', ms: 900 }]),
    ];
    return new Promise((over) => {
      let end = null;
      const done = (ok) => { if (!end) { end = true; clearInterval(this.watch); if (ok && stage !== 'wrong') { tricks.done(id); if (!alone && !talk) { this.comment(id); bus.emit('trick:done', id); } } over(ok); } };
      clearInterval(this.watch);
      brain.setPlan([...list.map((s) => this.stepOf(s)), { pose: 'idle', ms: 400, call: () => done(true) }], this.owner);
      this.watch = setInterval(() => { if (!room.sys.isActive() || !brain.busyWith(this.owner)) done(false); }, 250);   // Daddy called her away, or she fell asleep
    });
  }

  /** One step of data/tricks.js as a step of her plan. */
  stepOf(s) {
    const { room } = this, L = room.lara, say = s.say && [s.say];
    if (s.go) return { walk: s.go === 'home' ? room.homePoint() : this.nearby(), run: s.run, say };
    if (s.dodge) return { pose: s.pose, ms: s.dodge, call: () => { this.waiting = { fx: s.fx, until: room.time.now + s.dodge }; } };
    return { pose: s.pose, ms: s.ms, fx: s.fx, call: () => {
      this.waiting = null;
      if (s.say) L.say(s.say, Math.max(SAY_MS, (s.ms || 0) + 300));
      if (s.face) L.face(s.face);
      if (s.hop) L.hop(s.hop); else if (s.roll) L.roll(); else if (s.lean) L.lean(s.lean); else if (s.squish) L.squish();
      if (s.puff) room.tweens.add({ targets: L.flip, scaleY: s.puff, duration: Math.min(900, s.ms * 0.6), ease: 'Sine.easeInOut', yoyo: s.puff !== 1, hold: s.ms * 0.3 });
    } };
  }

  /** A spot a few steps to one side, on the screen's side of the floor. */
  nearby() {
    const { room } = this, L = room.lara, f = room.room.floor, dir = L.x > (f.left + f.right) / 2 ? -1 : 1, far = NEAR[0] + Math.random() * (NEAR[1] - NEAR[0]);
    return room.openPoint({ x: Phaser.Math.Clamp(L.x + dir * far, f.left + MARGIN, f.right - MARGIN), y: L.y });
  }

  /** Daddy tapped her while she waits for it: she is gone. True = that was it. */
  dodged() {
    const { room, waiting: w } = this, L = room.lara;
    if (!w || !this.busy || room.time.now > w.until) return false;
    this.waiting = null;
    const to = this.nearby(), dir = Math.sign(to.x - L.x) || 1, x = Phaser.Math.Clamp(L.x + dir * DODGE, room.room.floor.left + MARGIN, room.room.floor.right - MARGIN), at = room.openPoint({ x, y: L.y });
    room.fx(w.fx, L, 1.3);
    L.face(dir);
    L.hop(48);
    L.say('Missed!', 1100);
    room.tweens.add({ targets: L, x: at.x, y: at.y, duration: 260, ease: 'Quad.easeOut' });
    room.brain.timer = 900;
    return true;
  }

  /** Somebody who is there has an opinion: a friend on foot, or one in their own place. */
  comment(id) {
    const { room } = this, list = room.visitors?.list || {}, there = Object.keys(list).filter((who) => REACT[who] && !list[who].busy && !list[who].way && list[who].img.active);
    if (!there.length || Math.random() > REACT_CHANCE || room.leaving || panelOpen()) return;
    const teacher = TRICKS[id].who, who = there.includes(teacher) ? teacher : pick(there), line = tricks.react(who, id);
    if (line) room.visitors.speak(who, line);
  }
}
