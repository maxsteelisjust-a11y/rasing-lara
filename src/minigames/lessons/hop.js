// How she jumps in the Jump lesson, plain sums without a screen: a tap is a hop, a finger that stays makes it a big jump (numbers: hop in data/lessons.js). Tested in tools/test_lessons.mjs.
import { LESSONS } from '../../data/lessons.js';

const J = LESSONS.course.hop, SLICE = 4;     // ms: the same jump at any picture rate

export class Hop {
  constructor() { Object.assign(this, { up: 0, speed: 0, t: 0, air: false, held: false, wish: -1, top: 0 }); }

  /** A finger comes down: she jumps; still in the air, shortly before she lands, it is kept for then. */
  press() { this.held = true; if (this.air) { this.wish = J.early; return false; } this.off(); return true; }
  release() { this.held = false; }
  off(speed = J.up) { Object.assign(this, { air: true, speed, t: 0, top: 0, wish: -1 }); }
  /** Down at once (a bump). */
  stop() { Object.assign(this, { air: false, up: 0, speed: 0, wish: -1 }); }

  /** dt ms go by. onTop() at the highest point, onLand() when she is down again. */
  step(dt, { onTop, onLand } = {}) {
    for (let left = dt; left > 0; left -= SLICE) {
      const ms = Math.min(SLICE, left), s = ms / 1000;
      if (this.wish > 0) this.wish -= ms;
      if (!this.air) continue;
      this.t += ms;
      const was = this.speed;
      this.speed -= (this.held && this.speed > 0 && this.t > J.from && this.t < J.to ? J.hold : J.fall) * s;
      this.up += this.speed * s;
      if (was > 0 && this.speed <= 0) { this.top = this.up; onTop?.(left - ms); }
      if (this.up > 0) continue;
      const again = this.wish > 0;
      this.stop();
      onLand?.(left - ms);
      if (again) this.off();
    }
  }
}
