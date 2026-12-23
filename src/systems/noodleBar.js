// The Noodle Bar (docs/TOWN_PLAN.md §8): Lara's evening job, a ShiftJob (systems/shiftJob.js) with its own shelf, special and hours. Its shifts come out of the same
// three a day as the bakery's and give the same star points. Data: data/noodleBar.js, test: tools/test_noodle.mjs.
import { state } from '../core/state.js';
import { NOODLE_BAR, OPENS_AT } from '../data/noodleBar.js';
import { ShiftJob } from './shiftJob.js';

class NoodleBar extends ShiftJob {
  /** She may work here: the bakery has its fourth star. */
  hiring() { return state.bakery.stars >= OPENS_AT; }
}

export const noodleBar = new NoodleBar(NOODLE_BAR);
