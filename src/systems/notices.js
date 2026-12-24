// Friends notice things (data/notices.js): their own present in the house or on Lara, a trick she just got better at, a cup she won, a dirty Lara. Said at the start of a talk now and then
// (ui/visitorTalk.js), and in between when they visit the house (scenes/roomVisit.js). Each friend says the two lines of a thing in turn, and changes the thing when there is another.
// Data and state only, so plain Node can test it (tools/test_visits.mjs). Saved in state.notices: { trick, cup: game day of the last one, said: { 'gojo:dirty': line said last }, last: { gojo: 'dirty' } }.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { NOTICE, NOTICES } from '../data/notices.js';
import { ROOMS, HOUSE } from '../data/rooms.js';
import { presents } from './presents.js';
import { friends } from './friends.js';
import { decor } from './decor.js';
import { cosy } from './cosy.js';

const recent = (day, days) => day > 0 && state.clock.day - day < days;
const mine = (who, bag) => presents.list.filter((p) => p.who === who && p.bag === bag).map((p) => p.id);

const SEES = {
  placed: (who) => { const ids = mine(who, 'furniture'); return HOUSE.some((room) => Object.keys(ROOMS[room].slots).some((slot) => ids.includes(decor.chosen(room, slot)))); },
  worn: (who) => { const ids = mine(who, 'accessories'); return Object.values(state.lara.wear).some((id) => ids.includes(id)); },
  trick: () => recent(state.notices.trick, NOTICE.trick),
  cup: () => recent(state.notices.cup, NOTICE.cup) || (HOUSE.includes(state.place) && cosy.trophies().length > 0),
  dirty: () => state.lara.needs.hygiene < NOTICE.dirty,
};

export const notices = {
  init() {
    bus.on('skill:up', () => { state.notices.trick = state.clock.day; });
    for (const won of ['cup:won', 'cardcup:won']) bus.on(won, () => { state.notices.cup = state.clock.day; });
  },

  /** The things this friend could say something about now. */
  sees(who) { return Object.keys(NOTICES[who] || {}).filter((k) => SEES[k](who)); },

  /** Now and then: a line about one of them (as they say it right now), else null. */
  line(who, random = Math.random) {
    const all = this.sees(who), N = state.notices;
    if (!all.length || random() >= NOTICE.chance) return null;
    const other = all.filter((k) => k !== N.last[who]), from = other.length ? other : all;
    const thing = from[Math.floor(random() * from.length)], key = `${who}:${thing}`, lines = NOTICES[who][thing];
    N.said[key] = ((N.said[key] ?? -1) + 1) % lines.length;
    N.last[who] = thing;
    return friends.voice(who, [lines[N.said[key]]])[0] || null;
  },
};
