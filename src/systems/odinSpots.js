// Where Odin may stand, sit and lie in a room (data/odin.js): never on or in front of anything Daddy can tap, a door, a sign, Lara or a friend, never under the bars, never in a piece of furniture. Pure geometry on
// top of core/layout.js, so plain Node can test it in every room with every piece of furniture (tools/test_odin.mjs); scenes/roomOdin.js uses it.
import manifest from '../../assets/manifest.js';
import { clearFloor, overlap } from '../core/layout.js';
import { hides, seenBox } from '../core/cover.js';
import { ODIN } from '../data/odin.js';

const pic = (pose) => manifest.odin[pose];
const RISES = ['sit', 'tilt', 'happy', 'stand'];     // wherever he lies down, he gets up again and looks about
const GRID = 22, EDGE = 14;
const far = ([ax, ay], [bx, by]) => Math.hypot(ax - bx, ay - by);

/** Room units per pixel of his pictures where Lara is `tall`: all poses share one scale. */
export const scaleFor = (tall) => (ODIN.size * tall) / pic('sit').h;
/** The box he takes up at a spot. */
export function odinBox(pose, [x, y], tall, flip = false) { const m = pic(pose), k = scaleFor(tall); return seenBox(m, x, y, m.w * k, m.h * k, flip); }

export class OdinSpots {
  /** tall(y) = Lara's height there. picks = what stands in the slots (Decorate). */
  constructor(place, floor, picks, tall) {
    Object.assign(this, { floor, tall });
    this.clear = clearFloor(manifest, place, picks);
    this.points = [];
    for (let y = floor.top + 8; y <= floor.bottom; y += GRID) for (let x = floor.left + EDGE; x <= floor.right - EDGE; x += GRID) this.points.push([x, y]);
    this.open = {};      // pose → the free points of the bare room
  }

  /** May he be here, as far as the room goes? */
  fits(pose, at, flip = false) { return this.clear(odinBox(pose, at, this.tall(at[1]), flip)); }
  /** Can he stay where he is: sitting and standing, whichever way he looks? */
  stays(at) { return RISES.every((pose) => [false, true].every((flip) => this.fits(pose, at, flip))); }
  /** … and today: avoid = boxes of friends and lost things, her = Lara's box: he never hides her, and she never stands on him. */
  free(pose, at, { avoid = [], her = null, flip = false } = {}) {
    const box = odinBox(pose, at, this.tall(at[1]), flip);
    return this.fits(pose, at, flip) && !avoid.some((b) => overlap(box, b)) && !(her && (hides(box, her) > 0 || hides(her, box) > 0.2));
  }

  /** A free spot: near = [x, y] the closest one to it (from = at least this far away from it), else one by luck that is not where he is (`not`). list = try these first. Null when there is none. */
  find(pose, { near = null, from = 0, not = null, list = [], avoid = [], her = null, random = Math.random } = {}) {
    const poses = [pose, ...RISES.filter((p) => p !== pose)], both = [false, true], ok = (p) => poses.every((o) => both.every((flip) => this.free(o, p, { avoid, her, flip })));
    for (const p of list) if (ok(p) && !(not && far(p, not) < 60)) return p;
    const all = (this.open[pose] ||= this.points.filter((p) => poses.every((o) => both.every((flip) => this.fits(o, p, flip)))));
    if (near) { const by = all.filter((p) => far(p, near) >= from).sort((a, b) => far(a, near) - far(b, near)); return by.find(ok) || null; }
    const left = all.filter((p) => ok(p) && !(not && far(p, not) < 90));
    return left.length ? left[Math.floor(random() * left.length)] : null;
  }
}
