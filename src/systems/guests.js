// Nobody appears before they are earned (docs/TOWN_PLAN.md §4, numbers in data/guests.js). may(): may this visitor show up in town
// right now? The street, the bakery's shifts, the shops' stock and town events all ask here. speakable(): a line that names another
// visitor waits until Lara has met them. Data only underneath, so plain Node can test it (tools/test_guests.mjs).
import { state } from '../core/state.js';
import { isOn } from '../core/content.js';
import { VISITORS, heartsOf } from '../data/visitors.js';
import { GUESTS, GUESTS_PER_SHIFT } from '../data/guests.js';

/** The lines that may be said now; a line is a string, or { text, needs: visitor id }. */
export const speakable = (lines) => lines.filter((l) => !l.needs || state.friends[l.needs]?.met).map((l) => l.text ?? l);

export const guests = {
  /** The bakery's stars (systems/bakery.js). */
  stars() { return state.bakery.stars; },

  may(id) {
    const m = state.clock.minutes;
    return this.earned(id) && m >= GUESTS[id].hours[0] && m < GUESTS[id].hours[1];
  },

  /** Has this visitor qualified for town, whatever the hour? Their shop things show from here on. */
  earned(id) {
    const rule = GUESTS[id], v = VISITORS[id], f = state.friends[id];
    return !!rule && isOn(v) && !v.locked && !!f?.met && state.clock.day >= (f.from || 0)
      && heartsOf(f.points) >= rule.hearts && this.stars() >= rule.stars;
  },

  /** The visitors for one bakery shift: a random pick among those let in, never more than GUESTS_PER_SHIFT. */
  forShift(random = Math.random) {
    const pool = Object.keys(GUESTS).filter((id) => this.may(id)), out = [];
    while (pool.length && out.length < GUESTS_PER_SHIFT) out.push(...pool.splice(Math.floor(random() * pool.length), 1));
    return out;
  },
};
