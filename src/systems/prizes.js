// Cards waiting to be chosen (state.cards.picks): each { why, ids, who?, step? } = one card out of `ids`. The ids are fixed when the prize is won, so closing the game neither loses a
// choice nor deals a new one. why = where it came from (its words: PICK in data/reveals.js). One kind is different: why 'shiny' has no ids, it makes one of the Legendaries she owns shiny,
// whichever those are when Daddy chooses (it waits while there is none). Shown by ui/cardPick.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { cards } from './cards.js';

export const prizes = {
  waiting() { return state.cards.picks; },
  /** The cards of a choice right now. */
  idsOf(pick) { return pick.why === 'shiny' ? cards.plainLegends() : pick.ids; },
  /** The choices that can be made now. */
  ready() { return state.cards.picks.filter((p) => this.idsOf(p).length); },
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
    if (i < 0 || !this.idsOf(pick).includes(id)) return null;
    state.cards.picks.splice(i, 1);
    const got = pick.why === 'shiny' ? cards.shine(id) : cards.add(id);
    bus.emit('save:now');
    return { kind: 'card', ...got };
  },
};
