// Nobody appears before they are earned (docs/TOWN_PLAN.md §4, numbers in data/guests.js). may(): may this visitor show up in town
// right now? The street, the bakery's shifts, the shops' stock and town events all ask here. speakable(): a line that names another
// visitor waits until Lara has met them. Data only underneath, so plain Node can test it (tools/test_guests.mjs).
import { state } from '../core/state.js';
import { isOn } from '../core/content.js';
import { VISITORS, heartsOf } from '../data/visitors.js';
import { atHome } from './atHome.js';
import { GUESTS, GUESTS_PER_SHIFT } from '../data/guests.js';

/** The lines that may be said now; a line is a string, or { text, needs: visitor id }. */
export const speakable = (lines) => lines.filter((l) => !l.needs || state.friends[l.needs]?.met).map((l) => l.text ?? l);

/** Is this quest of theirs done? (the save counts how far each chain is) */
export function questDone(who, quest) {
  const at = VISITORS[who]?.quests?.findIndex((q) => q.id === quest) ?? -1;
  return at >= 0 && (state.friends[who]?.quest || 0) > at;
}
/** Has a silent visitor said their first words? From the quest `speaks` on (data/visitors.js). */
/** Has this quest (anybody's) been asked for: running now, or done? */
export const questAsked = (quest) => Object.keys(VISITORS).some((who) => questDone(who, quest) || (!!state.friends[who]?.questOn && VISITORS[who].quests?.[state.friends[who].quest]?.id === quest));

export const speaks = (id) => questDone(id, VISITORS[id]?.speaks);
/** speakable() for one visitor: a line with `from` waits for that many hearts, and alone with Lara a visitor who has found their voice says the line's `words`: { text, words }. */
export const voiced = (id, lines, alone) => {
  const words = alone && speaks(id), hearts = heartsOf(state.friends[id]?.points || 0);
  return speakable(lines.filter((l) => !l.from || hearts >= l.from).map((l) => (words && l.words ? { ...l, text: l.words } : l)));
};

export const guests = {
  /** The bakery's stars (systems/bakery.js). */
  stars() { return state.bakery.stars; },

  /** May this visitor be in town now? place = a job, for the few with other hours there (`at` in data/guests.js). */
  may(id, place = null) {
    if (!this.earned(id) || atHome(id)) return false;   // at her house: not in town
    const m = state.clock.minutes, [from, to] = GUESTS[id].at?.[place] || GUESTS[id].hours;
    return m >= from && m < to;
  },

  /** Has this visitor qualified for town, whatever the hour? Their shop things show from here on. */
  earned(id) {
    const rule = GUESTS[id], v = VISITORS[id], f = state.friends[id];
    return !!rule && isOn(v) && !v.locked && !!f?.met && state.clock.day >= (f.from || 0)
      && heartsOf(f.points) >= rule.hearts && this.stars() >= rule.stars;
  },

  /** The visitors for one shift at `place`: those in `first` who may, then a random pick among the others, never more than GUESTS_PER_SHIFT. */
  forShift(place, random = Math.random, first = []) {
    const may = Object.keys(GUESTS).filter((id) => this.may(id, place) && heartsOf(state.friends[id].points) >= (GUESTS[id].order || 0));
    const out = may.filter((id) => first.includes(id)).slice(0, GUESTS_PER_SHIFT), pool = may.filter((id) => !out.includes(id));
    while (pool.length && out.length < GUESTS_PER_SHIFT) out.push(...pool.splice(Math.floor(random() * pool.length), 1));
    return out;
  },
};
