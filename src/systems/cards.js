// Cards Daddy owns (data/cards.js): counts per card, which ones he has already looked at (the "!" for new cards),
// and adding a card: a copy above its rarity's deck limit turns into coins at once (docs/CARDS.md §8, Duplicates).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { wallet } from './wallet.js';
import { liveIds, isOn } from '../core/content.js';
import { CARDS, RARITY } from '../data/cards.js';

export const cards = {
  count(id) { return state.cards.owned[id] || 0; },
  owns(id) { return this.count(id) > 0; },
  isNew(id) { return this.owns(id) && !state.cards.seen.includes(id); },
  unseen() { return Object.keys(state.cards.owned).filter((id) => this.isNew(id)); },
  ownedKinds() { return liveIds(CARDS).filter((id) => this.owns(id)).length; },

  /** Add one copy. Returns { id, isNew, spare } (spare = coins when the copy was over the deck limit). */
  add(id) {
    const c = CARDS[id];
    if (!isOn(c)) return null;
    const isNew = !this.owns(id);
    const limit = RARITY[c.rarity].limit;
    let spare = 0;
    if (this.count(id) >= limit) { spare = RARITY[c.rarity].spare; if (spare) wallet.earn(spare); }
    else state.cards.owned[id] = this.count(id) + 1;
    bus.emit('cards:changed');
    return { id, isNew, spare };
  },

  /** Daddy looked at these (the binder page): no more "!" on them. */
  markSeen(ids = Object.keys(state.cards.owned)) {
    const seen = new Set(state.cards.seen);
    ids.forEach((id) => seen.add(id));
    state.cards.seen = [...seen];
    bus.emit('cards:changed');
  },
};
