// Places that must be earned (data/zones.js `opens`): the Moonlit Circus opens once Pierrot is a good friend. One answer for the
// way in (ui of the exits), the Map pin and the Friends' places: is it open, and what does it say while it is shut.
import { ROOMS } from '../data/rooms.js';
import { friends } from './friends.js';

export const places = {
  /** True when nothing stops Daddy going there. */
  open(id) {
    const o = ROOMS[id]?.opens;
    return !o || (!o.friend || friends.hearts(o.friend.id) >= o.friend.hearts);
  },
  /** What the way there says while it is shut (empty when open). */
  lockText(id) { return this.open(id) ? '' : ROOMS[id].opens.text; },
};
