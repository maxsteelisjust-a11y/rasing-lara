// Cards Daddy owns (data/cards.js): counts per card, which ones he has already looked at (the "!" for new cards),
// adding a card, and trading spares for coins: a spare is a copy above its rarity's deck limit, so nothing a deck could use is ever traded (docs/CARDS.md §8, Duplicates).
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

  /** Could a deck still use one more copy? */
  wants(id) { return this.count(id) < RARITY[CARDS[id].rarity].limit; },

  /** The live cards of a rarity that digs can give (wave 1; what the shop sells = systems/packs.js). */
  pool(rarity) { return liveIds(CARDS).filter((id) => CARDS[id].rarity === rarity && CARDS[id].wave === 1); },

  /** Add one copy. Returns { id, isNew, spare } (spare = the coins this copy can be traded for, when it is over the deck limit). A second Legendary is never kept. */
  add(id) {
    const c = CARDS[id];
    if (!isOn(c)) return null;
    const isNew = !this.owns(id);
    const spare = this.count(id) >= RARITY[c.rarity].limit ? RARITY[c.rarity].spare : 0;
    if (spare || this.wants(id)) state.cards.owned[id] = this.count(id) + 1;
    bus.emit('cards:changed');
    return { id, isNew, spare };
  },

  /** Shiny cards: looks only, never stronger. */
  isShiny(id) { return state.cards.shiny.includes(id); },
  shine(id) { if (!this.isShiny(id)) state.cards.shiny.push(id); bus.emit('cards:changed'); return { id, isNew: false, spare: 0, shiny: true }; },
  /** The Legendaries she owns that are not shiny yet. */
  plainLegends() { return liveIds(CARDS).filter((id) => CARDS[id].rarity === 'legendary' && this.owns(id) && !this.isShiny(id)); },

  /** Copies no deck can use. */
  spares(id) { const r = RARITY[CARDS[id].rarity]; return r.spare ? Math.max(0, this.count(id) - r.limit) : 0; },
  /** What the spares are worth: { copies, coins }, of these cards or of all. */
  spareWorth(ids = liveIds(CARDS)) { return ids.reduce((o, id) => ({ copies: o.copies + this.spares(id), coins: o.coins + this.spares(id) * RARITY[CARDS[id].rarity].spare }), { copies: 0, coins: 0 }); },
  /** Trade all spares of these cards for coins. Returns the coins. */
  trade(ids) {
    const { coins } = this.spareWorth(ids);
    for (const id of ids || liveIds(CARDS)) if (this.spares(id)) state.cards.owned[id] = RARITY[CARDS[id].rarity].limit;
    wallet.earn(coins);
    bus.emit('cards:changed');
    return coins;
  },

  /** Daddy looked at these (the binder page): no more "!" on them. */
  markSeen(ids = Object.keys(state.cards.owned)) {
    const seen = new Set(state.cards.seen);
    ids.forEach((id) => seen.add(id));
    state.cards.seen = [...seen];
    bus.emit('cards:changed');
  },
};
