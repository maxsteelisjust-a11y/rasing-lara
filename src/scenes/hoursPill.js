// The small tag that says when a job in town is open, on the street by its way in: under the bakery's sign (scenes/townSigns.js) and under the noodle lantern
// (scenes/noodleLantern.js). The words come from systems/jobHours.js. Looks like the signs on the ways out, only smaller, and takes no taps of its own.
import { signPill } from './roomExits.js';

const DEPTH = 64, SCALE = 0.8;

export function hoursPill(room, [x, y], text) {
  const { t, bg } = signPill(room, text);
  return room.add.container(x, y, [bg, t]).setDepth(DEPTH).setScale(SCALE).setAlpha(0.95);
}
