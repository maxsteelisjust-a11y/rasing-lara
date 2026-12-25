// Pierrot's puppet stories, the rules (data/puppetShows.js): open once his quest is done, one show a game day, the stories in order and then round again.
// Data and state only, so plain Node can test it (tools/test_puppets.mjs). Saved in state.puppets ({ day: the last show's game day, count: shows seen }).
import { state } from '../core/state.js';
import { isOn } from '../core/content.js';
import { DAY } from '../core/clock.js';
import { PUPPET_SHOWS as P } from '../data/puppetShows.js';
import { VISITORS } from '../data/visitors.js';
import { ECONOMY } from '../data/economy.js';
import { whereabouts } from './whereabouts.js';

const live = () => P.shows.filter(isOn);

export const puppetShows = {
  /** Is his quest done? */
  open() {
    const v = VISITORS[P.who], at = v.quests.findIndex((q) => q.id === P.after);
    return isOn(v) && !!state.friends[P.who]?.met && (state.friends[P.who].quest || 0) > at;
  },
  /** The quest that opens it, for the lock text. */
  quest: () => VISITORS[P.who].quests.find((q) => q.id === P.after),
  /** Nobody is in two places: he plays while he is on the Stage. Returns the hour he is back there, or null. */
  away() { const from = this.from(); return from ? whereabouts.time(from) : null; },
  /** The same in minutes from today's midnight (over 1440 = tomorrow), 0 = he is there now. */
  from() { const back = whereabouts.next(P.who, P.place); return !back ? DAY : back.from > state.clock.minutes ? back.from : 0; },
  seen: () => state.puppets.day === state.clock.day,
  /** Today's story (null once it has been played, or while there is none). */
  today() { const list = live(); return this.open() && !this.seen() && list.length ? list[state.puppets.count % list.length] : null; },
  /** The show to play right here, right now (the mask over the Stage). */
  due(place) { return place === P.place && !this.away() ? this.today() : null; },
  /** His quest was the first show, so the stories start tomorrow. */
  begin() { state.puppets.day = state.clock.day; },
  /** Write down a finished show. Returns the friendship it is worth. */
  finish() { state.puppets = { day: state.clock.day, count: state.puppets.count + 1 }; return ECONOMY.puppets.friend; },
};
