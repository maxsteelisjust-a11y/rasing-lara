// What every move of a care game shares (scrub, rinse, shake, towel, groom, the kitchen's moves): the game's own stage `set` (tub.js, kitchen.js) stays from move to move, a move only knows how its own part goes.
// What he should do stands in one line by the thing (sign.js: ask, slip, count) all the time; the hand shows it while the move is new to him and whenever nothing right has happened for a while (engine.js), until did().
// It ends with finish(tier), which is rated like every other step. Timers of a move go with it, so it can be begun again at any moment.
import { tierFor, scoreOf } from '../rating.js';

const LEARNT = 0.12;                    // so much of a job done under the hand, and he knows how

export class Move {
  static images = [];
  constructor(mg, step) { Object.assign(this, { mg, step, set: mg.set, sc: mg.scene, pet: mg.set.pet, room: mg.set.room, timers: [], t: 0, over: false, still: 0, knows: false }); this.set.sign.hide(); if (step.tip) this.ask(step.tip); }

  after(ms, fn) { const t = this.sc.time.delayedCall(ms, fn); this.timers.push(t); return t; }
  /** A picture that follows the finger (sponge, shower, towel, brush): it lies over everything in the window. */
  tool(key, wide, origin = [0.5, 0.5]) { const o = this.hand = this.room.put(key, 0, 0, 30, wide).setOrigin(...origin).setVisible(false); this.own(o); return o; }
  own(...all) { (this.mine ||= []).push(...all); return all[0]; }

  /** How a job of `share` done in this.t ms is rated: quick and complete is best (like the old rubbing: at 55 and 80 of 100 of the time). */
  rated(share, goal, secs) { const used = this.t / 1000 / secs; return share >= goal ? (used < 0.55 ? 'perfect' : used < 0.8 ? 'great' : 'good') : tierFor((share / goal) * 0.8); }
  /** Praise on the way, at each quarter. */
  quarters(p, secs) {
    const q = Math.floor(p * 4);
    if (q <= (this.quarter || 0) || q >= 4) return;
    this.quarter = q;
    this.mg.hit(this.t / 1000 < (secs * q) / 6 ? 'great' : 'good');
  }
  /** What to do just now; now = the moment has come: gold and big. */
  ask(words, now = false) { this.set.sign.say(words, now); }
  /** Why that was not quite right, in two or three words. */
  slip(words) { this.set.sign.slip(words); }
  /** Something is done several times: small signs show what is left. */
  count(kind, all, done) { this.set.sign.count(kind, all, done); }
  /** That was right: the hand goes. */
  did() { this.still = 0; this.knows = true; this.mg.handAway(); }
  /** A job of rubbing, p of it done (0..1): as long as it grows nobody needs a hand, and the hand goes when he has seen how. */
  grows(p) {
    if (p <= (this.grown || 0)) return;
    this.grown = p; this.still = 0;
    if (!this.sc.guide) this.from0 = null;
    else if (p - (this.from0 ??= p) >= LEARNT) this.did();
  }
  /** The hand over what is still to do: from its left to its right (spots of her, as in foam.js and coat.js). */
  across(spots) {
    const s = [...spots].sort((a, b) => a.x - b.x), n = s.length;
    if (!n) return Move.prototype.hint.call(this);
    return (n > 5 ? [s[Math.floor(n * 0.15)], s[Math.floor(n * 0.5)], s[Math.floor(n * 0.85)]] : [{ x: s[0].x - 60, y: s[0].y }, { x: s[0].x + 60, y: s[0].y + 14 }]).map((q) => this.pet.out(q));
  }
  /** Now comes something else: a new line, and the hand shows this too. */
  anew(words, now = false) { this.still = 0; this.knows = false; this.mg.handAway(); this.ask(words, now); }

  /** Done: tier = one more hit (or null), score = what the move is worth (default: that tier, or the average of its hits). show() plays before the next one; ms = how long that takes. */
  finish(tier, { score, ms = this.mg.endMs, show } = {}) {
    if (this.over) return;
    this.over = true;
    this.did();
    this.set.sign.end();
    this.hand?.setVisible(false);
    this.pet.watch(null);
    if (tier) this.mg.hit(tier);
    show?.();
    this.after(ms, () => this.mg.done(score ?? (tier ? scoreOf(tier) : undefined)));
  }

  // Where praise pops up and what it must not cover.
  anchor() { return this.pet.above(); }
  avoid() { return [this.pet.box()]; }
  focus() { return this.at || this.pet.head(); }
  /** Is there something for the hand to show just now? */
  helps() { return true; }
  /** What it shows (screen points it goes through). */
  hint() { const b = this.pet.box(); return [{ x: b.x + b.w * 0.25, y: b.y + b.h * 0.5 }, { x: b.x + b.w * 0.75, y: b.y + b.h * 0.6 }]; }

  destroy() {
    for (const t of this.timers) t.remove();
    for (const o of this.mine || []) { this.sc.tweens.killTweensOf(o); o.destroy(); }
    this.pet.watch(null); this.pet.tremble = 0;
  }
}
