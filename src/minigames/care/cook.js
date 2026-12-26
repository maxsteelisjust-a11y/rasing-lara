// What the moves of the kitchen share: they hang their things on one place of the counter (kitchen.js: bowl, board, stove, oven, dish) and measure from its middle. When Daddy does nothing for a while, Lara steals a piece.
import { KITCHEN } from '../../data/careGames.js';
import { Move } from './move.js';

export class CookMove extends Move {
  constructor(mg, step, where) {
    super(mg, step);
    this.here = this.set.show(where, step);
    this.idle = 0;
  }
  put(key, x, y, wide = null) { const o = this.own(this.sc.make.image({ key, x, y, add: false })); if (wide) o.setScale(wide / o.width); this.here.add(o); return o; }
  pen(x = 0, y = 0) { const g = this.own(this.sc.make.graphics({ add: false })).setPosition(x, y); this.here.add(g); return g; }
  /** Moves a plain thing (not a picture) from one state to the next; it stops with the move. */
  run(o, ms, to, more = {}) { (this.runs ||= []).push(o); return this.sc.tweens.add({ targets: o, ...to, duration: ms, ...more }); }

  /** The finger, measured from the middle of the counter, and back to the screen. */
  spot(p) { const { room, mid } = this.set; return { x: p.x - room.box.x - mid.x, y: p.y - room.box.y - mid.y }; }
  out(x, y) { const { room, mid } = this.set; return { x: room.box.x + mid.x + x, y: room.box.y + mid.y + y }; }

  busy() { this.idle = 0; }
  update(dt) {
    if (this.over) return;
    this.t += dt; this.idle += dt;
    if (this.steals && this.idle > KITCHEN.snatch) { this.idle = 0; this.set.steal(this.steals, this.out(0, -40)); }
    this.tick?.(dt);
  }

  // Praise comes over Lara's head.
  anchor() { const { room, edge, pet } = this.set; return { x: pet.x, y: room.box.y + edge - pet.h * 0.68 }; }
  avoid() { return []; }
  focus() { return this.at || this.out(0, 0); }
  destroy() { for (const o of this.runs || []) this.sc.tweens.killTweensOf(o); super.destroy(); }
}
