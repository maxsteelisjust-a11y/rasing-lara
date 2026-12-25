// Nobody appears before they are earned (docs/TOWN_PLAN.md §4, numbers in data/guests.js). may(): may this visitor show up in town
// right now? The street, the bakery's shifts, the shops' stock and town events all ask here. speakable(): a line that names another
// visitor waits until Lara has met them. Data only underneath, so plain Node can test it (tools/test_guests.mjs).
import { state } from '../core/state.js';
import { isOn } from '../core/content.js';
import { VISITORS, heartsOf } from '../data/visitors.js';
import { whereabouts } from './whereabouts.js';
import { GUESTS, GUESTS_PER_SHIFT } from '../data/guests.js';

const met = (id) => !!state.friends[id]?.met, known = (l) => (!l.needs || met(l.needs)) && (!l.unless || !met(l.unless));
/** The lines that may be said now; a line is a string, or { text, needs: visitor id } (unless = only as long as she has not met them). */
export const speakable = (lines) => lines.filter(known).map((l) => l.text ?? l);

/** Is this quest of theirs done? (the save counts how far each chain is) */
export function questDone(who, quest) {
  const at = VISITORS[who]?.quests?.findIndex((q) => q.id === quest) ?? -1;
  return at >= 0 && (state.friends[who]?.quest || 0) > at;
}
/** Has this quest (anybody's) been asked for: running now, or done? */
export const questAsked = (quest) => Object.keys(VISITORS).some((who) => questDone(who, quest) || (!!state.friends[who]?.questOn && VISITORS[who].quests?.[state.friends[who].quest]?.id === quest));

/** Has a silent visitor said their first words? From the quest `speaks` on (data/visitors.js). */
export const speaks = (id) => questDone(id, VISITORS[id]?.speaks);
/** May this visitor say this line now? One with `from` / `to` belongs to so many hearts. */
export const fitsNow = (id, l, hearts = heartsOf(state.friends[id]?.points || 0)) => known(l) && hearts >= (l.from || 0) && hearts <= (l.to ?? Infinity);
/** speakable() for one visitor: the lines that fit her hearts, and alone with Lara a visitor who has found their voice says the line's `words`: { text, words }. */
export const voiced = (id, lines, alone) => {
  const words = alone && speaks(id);
  return lines.filter((l) => fitsNow(id, l)).map((l) => (words && l.words) || (l.text ?? l));
};

export const guests = {
  /** The bakery's stars (systems/bakery.js). */
  stars() { return state.bakery.stars; },

  /** Is this visitor in town now (data/timetables.js)? place = a job she works at: in their Noodle Bar hour they are guests there only. */
  may(id, place = null) {
    const now = this.earned(id) && whereabouts.at(id);
    return !!now && now.zone === 'town' && (!now.noodle || place === 'noodle_bar');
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
