// Letting time go by while Lara sleeps: the rest of the night ("Sleep until morning", ui/morningOffer.js), a nap until the evening or a long sleep until tomorrow (hold her bed,
// ui/longSleep.js). Numbers: LONG_SLEEP in data/sky.js. The clock runs on in one go; she rests all the while, and nobody wakes up hungry, thirsty or in a hurry because of it.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { clock, DAY } from '../core/clock.js';
import { needs } from './needs.js';
import { LONG_SLEEP as S } from '../data/sky.js';

export const morning = {
  /** She sleeps and it is dark (or bedtime): the rest of the night may be skipped. */
  can() { return state.lara.activity === 'sleeping' && (clock.isDark() || clock.isBedtime()) && this.left() > 0; },
  /** Is it early enough for a nap until the evening? */
  canNap() { return !clock.isDark() && state.clock.minutes < S.nap.until; },
  /** Game minutes until it is `to` o'clock. */
  left(to = S.wakeAt) { return (to - state.clock.minutes + DAY) % DAY; },

  /** The rest of the night. */
  skip() { if (!this.can()) return false; this.pass(); return true; },
  nap() { this.pass(S.nap.wakeAt); },

  /** She sleeps until it is `to` o'clock the next time. */
  pass(to = S.wakeAt) {
    const before = { ...state.lara.needs }, all = this.left(to) || DAY;
    if (state.clock.minutes + all >= DAY) bus.emit('night:falls');   // the day is over: its line in the diary (systems/chapter.js)
    for (let left = all; left > 0; left -= 10) needs.tick(Math.min(10, left), { activity: 'sleeping', quiet: true });
    needs.atLeast(S.floor, before);
    state.lara.needs.energy = 100;
    clock.add(all);   // a new day arrives as always: coins, places that open, the diary
    bus.emit('needs:changed', state.lara.needs);
    bus.emit('save:now');
  },
};
