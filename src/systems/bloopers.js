// The Blooper reel, the rules (data/bloopers.js): one still a game day, first of what Lara did today (systems/memories.js), else of what she does every day, never the same one
// twice. A day without anything new on tape is not used up. Saved in state.reel ({ day: the last print's game day, got: [ids] }).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { BLOOPERS } from '../data/bloopers.js';
import { memories } from './memories.js';

export const bloopers = {
  got: (id) => state.reel.got.includes(id),
  full() { return Object.keys(BLOOPERS).every((id) => this.got(id)); },
  spent: () => state.reel.day === state.clock.day,

  /** What could be printed now: today's own moments, or the everyday ones when none of those is new. */
  tape() {
    const did = memories.today().map((m) => m.id), fresh = Object.keys(BLOOPERS).filter((id) => !this.got(id));
    const today = fresh.filter((id) => BLOOPERS[id].did?.some((d) => did.includes(d)));
    return today.length ? today : fresh.filter((id) => !BLOOPERS[id].did);
  },

  /** Print today's still: its id, or null (already printed today, or nothing new on tape). */
  print(rnd = Math.random) {
    const tape = this.spent() ? [] : this.tape();
    if (!tape.length) return null;
    const id = tape[Math.floor(rnd() * tape.length)];
    state.reel.got.push(id);
    state.reel.day = state.clock.day;
    bus.emit('save:now');
    return id;
  },
};
