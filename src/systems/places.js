// Places that must be earned (data/zones.js `opens`): the town needs a few days and a Sit, the Moonlit Circus opens once
// Pierrot is a good friend, the bakery hires after the goose scene, the Noodle Bar only opens in the evening, a friend's own place opens with their 6-heart quest (the Grinch's mountain as soon as it is asked for). One answer for the way in (scenes/roomExits.js), the Map card and pin and the Friends' places:
// is it open, and what does it say while it is shut.
import { ROOMS } from '../data/rooms.js';
import { state } from '../core/state.js';
import { VISITORS, heartsOf } from '../data/visitors.js';
import { questDone, questAsked } from './guests.js';
import { skills } from './skills.js';

const has = {
  place: (id) => places.open(id),   // the circus approaches open with the Tent Gate
  friend: (f) => heartsOf(state.friends[f.id]?.points || 0) >= f.hearts,   // only looks: friends.of() would start a record
  quest: (id) => Object.keys(VISITORS).some((who) => questDone(who, id)),
  asked: (id) => questAsked(id),
  day: (d) => state.clock.day >= d,
  skill: (s) => skills.meets(s),
  stars: (n) => state.bakery.stars >= n,
  hours: ([from, to]) => state.clock.minutes >= from && state.clock.minutes < to,
  meeting: (id) => state.meetings.done.includes(id) && !state.meetings.again.includes(id),   // a scene that has played and is not owed again
};
const missing = (o) => Object.keys(has).filter((k) => o[k] && !has[k](o[k]));

export const places = {
  /** True when nothing stops Daddy going there. */
  open(id) {
    const o = ROOMS[id]?.opens;
    return !o || state.unlocked.rooms.includes(id) || !missing(o).length;   // a place that has appeared stays
  },
  /** What the way there says while it is shut (empty when open). */
  lockText(id) {
    if (this.open(id)) return '';
    const o = ROOMS[id].opens;
    if (o.place) return this.lockText(o.place);
    const left = missing(o), own = left.find((k) => o.lock?.[k]);   // lock = words of its own for one of the things that are missing
    if (own) return o.lock[own];
    return o.early && left.every((k) => k === 'day' || k === 'hours') ? o.early : o.text;
  },
  /** True while the way in should not even show. */
  hidden(id) { return !!ROOMS[id]?.opens?.secret && !this.open(id); },
};
