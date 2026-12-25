// One thing Odin does (scenes/odinActs.js, odinJokes.js, odinCare.js): a small script of waits, walks and poses that can be broken off at any moment (Lara needs the spot, Daddy taps, a scene starts). Everything it
// awaits then stops at once, and whatever it put into the room is tidied away. `with` = Lara is in it too, so he does not make way for her meanwhile.
import { ensure, info } from '../core/assets.js';
import { FLOOR_DEPTH } from './roomProps.js';

export const STOP = Symbol('stop');
const LOOK_MS = 200;
const quiet = (p) => { p.catch(() => {}); return p; };   // broken off while nobody was waiting for it: nothing to report

export class Turn {
  constructor(life, name) {
    Object.assign(this, { life, name, room: life.room, fig: life.fig, over: false, with: false, joined: false, onTap: null, first: true, care: null });
    this.waiting = new Set();
    this.undo = [];
  }

  stop() {
    if (this.over) return;
    this.over = true;
    this.fig.halt();
    for (const no of this.waiting) no(STOP);
    this.clean();
  }
  clean() { this.life.touched = null; for (const f of this.undo.splice(0)) f(); }

  guard(promise) {
    return quiet(new Promise((ok, no) => {
      if (this.over) { no(STOP); return; }
      this.waiting.add(no);
      promise.then((v) => { this.waiting.delete(no); if (this.over) no(STOP); else ok(v); });
    }));
  }

  wait(ms) { return this.guard(new Promise((ok) => this.room.time.delayedCall(ms, ok))); }
  walk(p, gait = 'walk', pace = 1) { return p ? this.guard(this.fig.walkTo(p, gait, pace)) : this.wait(0); }
  hold(pose, ms) { this.fig.show(pose); return this.wait(ms); }
  sign(what, ms) { this.fig.sign(what, ms); }
  /** A free spot for a pose (systems/odinSpots.js), given who is where now. */
  spot(pose, opts = {}) { return this.life.find(pose, opts); }

  /** Waits for Daddy's finger on him: 'tap' or 'stroke', or null when `ms` went by without one. */
  touch(ms) {
    if (this.early) { this.early = false; return this.wait(60).then(() => 'tap'); }
    return this.guard(new Promise((ok) => {
      const timer = this.room.time.delayedCall(ms, () => { this.life.touched = null; ok(null); });
      this.life.touched = (kind) => { this.life.touched = null; timer.remove(); ok(kind); };
    }));
  }

  /** Something of the house lying on the floor for a while; it fades when this is over (`stay` ms later). share = its height next to Lara. */
  put(key, [x, y], share, { stay = 0, depth = 0, alpha = 1 } = {}) {
    const { room } = this, o = room.add.image(x, y, '__DEFAULT').setOrigin(0.5, 1).setDepth(FLOOR_DEPTH + y + depth).setTint(room.props.tintColor ?? 0xffffff).setAlpha(alpha).setVisible(false);
    o.full = (share * room.props.laraHeightAt(y)) / Math.max(info(key).w, info(key).h);
    o.setScale(o.full);
    ensure([key]).then(() => { if (o.active) o.setTexture(key).setOrigin(0.5, 1).setVisible(true); });
    this.undo.push(() => { if (o.active) room.tweens.add({ targets: o, alpha: 0, delay: stay, duration: 450, onComplete: () => o.destroy() }); });
    return o;
  }

  /** Lara takes part: steps for her brain. Resolves when she is through with them, or when something else called her away (false). */
  lara(steps) { return quiet(this.join(steps)); }
  async join(steps) {
    const { brain } = this.room, owner = { odin: true };
    let done = false;
    this.joined = true;
    brain.setPlan([...steps, { pose: 'idle', ms: 200, call: () => { done = true; } }], owner);
    this.undo.push(() => { if (brain.busyWith(owner)) brain.setPlan([{ pose: 'idle', ms: 600 }]); });
    while (!done && brain.busyWith(owner)) await this.wait(LOOK_MS);
    return done;
  }
}
