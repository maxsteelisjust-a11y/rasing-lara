// Cards waiting to be chosen (state.cards.picks): each { why, ids, who?, step? } = one card out of `ids`. The ids are fixed when the prize is won, so closing the game neither loses a
// choice nor deals a new one. why = where it came from (its words: PICK in data/reveals.js). Shown by ui/cardPick.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { cards } from './cards.js';

export const prizes = {
  waiting() { return state.cards.picks; },
  /** A new choice for Daddy. */
  offer(why, ids, more = {}) {
    const pick = { why, ids, ...more };
    state.cards.picks.push(pick);
    bus.emit('cards:changed');
    bus.emit('save:now');
    return pick;
  },
  /** Take one card of a waiting choice. Returns the find to show ({ kind: 'card', … }), or null. */
  take(pick, id) {
    const i = state.cards.picks.indexOf(pick);
    if (i < 0 || !pick.ids.includes(id)) return null;
    state.cards.picks.splice(i, 1);
    const got = cards.add(id);
    bus.emit('save:now');
    return { kind: 'card', ...got };
  },
};
