// How fast her needs go down right now (docs/STORY_DAYS.md §3): not at all while something else is going on (a scene, a talk, a page, a visit, a shift, a battle, a lesson), slower while today's main thing is still to
// come (CHAPTERS.slow), else as ever. Looked at a few times a second, not at every picture.
import { CHAPTERS } from '../data/chapters.js';
import { chapter } from './chapter.js';

const LOOK_MS = 300;
let at = -LOOK_MS, pace = 1;

/** busy() = something has the screen or her attention (main.js knows the screens). now = real ms. */
export function needsPace(busy, now) {
  if (now - at >= LOOK_MS) { at = now; pace = busy() ? 0 : chapter.open() ? CHAPTERS.slow : 1; }
  return pace;
}
