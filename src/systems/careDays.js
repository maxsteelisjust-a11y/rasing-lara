// Good care days (data/careDays.js): listens to what Daddy does for Lara, ticks today's list and counts the days on which all of it was done. The seventh gives the card, as a
// choice of one that waits in the Journal (systems/prizes.js), so it can't pop up in the middle of a bath. Saved in state.careDays; events: 'careDay:job' (id), 'careDay:done' (how many).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { cards } from './cards.js';
import { prizes } from './prizes.js';
import { CARE_DAYS } from '../data/careDays.js';

const { jobs, need, card } = CARE_DAYS;

export const careDays = {
  /** What was done for her today: [job ids]. */
  today() { const c = state.careDays; return c.day === state.clock.day ? c.did : []; },
  good() { return state.careDays.good; },
  /** Won already (or waiting to be opened)? Then there is nothing left to count. */
  over() { return state.careDays.good >= need || cards.owns(card); },
  /** Daddy did one of the jobs. */
  did(id) {
    const c = state.careDays;
    if (this.over() || this.today().includes(id)) return;
    Object.assign(c, { did: [...this.today(), id], day: state.clock.day });
    bus.emit('careDay:job', id);
    if (c.did.length < jobs.length) return;
    c.good++;
    if (c.good >= need) prizes.offer('care', [card]);
    bus.emit('careDay:done', c.good);
    bus.emit('save:now');
  },
  init() {
    for (const { id, on } of jobs) for (const [event, fits] of on) bus.on(event, (e) => { if (!fits || fits(e)) this.did(id); });
  },
};
