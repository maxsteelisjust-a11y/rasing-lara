// "Sleep until morning": while Lara sleeps after dark Daddy may skip the rest of the night (numbers in data/sky.js TILL_MORNING, the button is ui/morningOffer.js). The clock runs on to the
// morning in one go; she rests all night, and nobody wakes up hungry, thirsty or in a hurry because of it.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { clock, DAY } from '../core/clock.js';
import { needs } from './needs.js';
import { TILL_MORNING as T } from '../data/sky.js';

export const morning = {
  /** She sleeps and it is dark (or bedtime): the rest of the night may be skipped. */
  can() { return state.lara.activity === 'sleeping' && (clock.isDark() || clock.isBedtime()) && this.left() > 0; },
  /** Game minutes until she wakes. */
  left() { return (T.wakeAt - state.clock.minutes + DAY) % DAY; },

  skip() {
    if (!this.can()) return false;
    const before = { ...state.lara.needs };
    for (let left = this.left(); left > 0; left -= 10) needs.tick(Math.min(10, left), { activity: 'sleeping', quiet: true });
    needs.atLeast(T.floor, before);
    state.lara.needs.energy = Math.max(state.lara.needs.energy, T.energy);
    clock.add(this.left());   // the new day arrives as always: coins, places that open, the diary
    bus.emit('needs:changed', state.lara.needs);
    bus.emit('save:now');
    return true;
  },
};
