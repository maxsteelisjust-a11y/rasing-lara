// What a friend says next, so nobody repeats himself: the small conversations (data/talks.js, each told once, one a game day, with the first Chat) and, out of a list of lines, the one heard longest ago.
// Data and state only, so plain Node can test it (tools/test_talks.mjs). Saved in state.talks { told: [talk ids], heard: { 'gojo:chat': [numbers of its lines, the latest last] }, today: { gojo: { day, n: short lines since } } }.
import { state } from '../core/state.js';
import { TALKS } from '../data/talks.js';
import { VISITORS, heartsOf } from '../data/visitors.js';
import { speaks } from './guests.js';

const T = () => state.talks;
/** How long a bubble that goes away by itself stays, so its line can be read (at least so many ms). */
export const readMs = (line, least = 0) => Math.max(least, 700 + line.length * 48);
/** Does she know them well enough for it? A silent friend (Pierrot) only has talks once he has found his words, and alone with her. */
const ripe = (t, alone) => (t.story ? state.circus.story.n >= t.story : heartsOf(state.friends[t.who]?.points || 0) >= t.from && (!VISITORS[t.who].silent || (alone && speaks(t.who))));

export const talks = {
  /** The talk that comes next with them, or null: her first that fits, by hearts. */
  next(who, alone = true) { return Object.keys(TALKS).find((id) => TALKS[id].who === who && !T().told.includes(id) && ripe(TALKS[id], alone)) || null; },
  /** It is told now: its steps. */
  tell(id) { T().told.push(id); return TALKS[id].steps; },

  /** Today's chats with them, { day, n }, or null: none yet. */
  today(who) { const t = T().today[who]; return t?.day === state.clock.day ? t : null; },
  begin(who) { return (T().today[who] = { day: state.clock.day, n: 0 }); },

  /** Which of these lines (numbers in their list) now: one she has not heard, at random, else the one that is longest ago. */
  fresh(key, fits, random = Math.random) {
    const heard = T().heard[key] || [], left = fits.filter((i) => !heard.includes(i));
    const i = left.length ? left[Math.floor(random() * left.length)] : heard.find((x) => fits.includes(x));
    T().heard[key] = [...heard.filter((x) => x !== i), i];
    return i;
  },
};
