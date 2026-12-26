// What every move of a care game shares (scrub, rinse, shake, towel, groom, the kitchen's moves): the game's own stage `set` (tub.js, kitchen.js) stays from move to move, a move only knows how its own part goes.
// It ends with finish(tier), which is rated like every other step. Timers of a move go with it, so it can be begun again at any moment.
import { tierFor, scoreOf } from '../rating.js';

export class Move {
  static images = [];
  constructor(mg, step) { Object.assign(this, { mg, step, set: mg.set, sc: mg.scene, pet: mg.set.pet, room: mg.set.room, timers: [], t: 0, over: false }); }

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
  /** Done: tier = one more hit (or null), score = what the move is worth (default: that tier, or the average of its hits). show() plays before the next one; ms = how long that takes. */
  finish(tier, { score, ms = this.mg.endMs, show } = {}) {
    if (this.over) return;
    this.over = true;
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
  /** Where the hand shows the move the first times (screen points it goes through). */
  hint() { const b = this.pet.box(); return [{ x: b.x + b.w * 0.25, y: b.y + b.h * 0.5 }, { x: b.x + b.w * 0.75, y: b.y + b.h * 0.6 }]; }

  destroy() {
    for (const t of this.timers) t.remove();
    for (const o of this.mine || []) { this.sc.tweens.killTweensOf(o); o.destroy(); }
    this.pet.watch(null); this.pet.tremble = 0;
  }
}
