// Cards Daddy owns (data/cards.js): counts per card, which ones he has already looked at (the "!" for new cards),
// adding a card, the third copy that makes one shiny (looks only), and trading spares for coins: a spare is a copy above that third one, so nothing a deck could use is ever traded (docs/CARDS.md §8, Duplicates).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { wallet } from './wallet.js';
import { liveIds, isOn } from '../core/content.js';
import { CARDS, RARITY, SHINY_COPIES } from '../data/cards.js';
import { FOES } from '../data/duelFoes.js';

export const cards = {
  count(id) { return state.cards.owned[id] || 0; },
  owns(id) { return this.count(id) > 0; },
  isNew(id) { return this.owns(id) && !state.cards.seen.includes(id); },
  unseen() { return Object.keys(state.cards.owned).filter((id) => this.isNew(id)); },
  ownedKinds() { return liveIds(CARDS).filter((id) => this.owns(id)).length; },

  /** Could a deck still use one more copy? */
  wants(id) { return this.count(id) < RARITY[CARDS[id].rarity].limit; },

  /** Was it a prize of battle steps, but every one of them is over and she chose another card? */
  missed(id) {
    const steps = Object.entries(FOES).flatMap(([who, f]) => f.prizes.flatMap((ids, step) => (ids.includes(id) ? [[state.duels.foes[who], step]] : [])));
    return steps.length > 0 && steps.every(([f, step]) => f?.best > step && !f.again.includes(step)) && !state.cards.picks.some((p) => p.ids?.includes(id));
  },
  /** The live cards of a rarity that digs can give: wave 1, the friends' presents and prizes once she has them, and what she missed (what the shop sells = systems/packs.js). */
  pool(rarity) { return liveIds(CARDS).filter((id) => CARDS[id].rarity === rarity && (CARDS[id].wave === 1 || this.owns(id) || this.missed(id))); },

  /** Add one copy. Returns { id, isNew, spare, shiny }: spare = the coins this copy can be traded for (a copy above SHINY_COPIES), shiny = this one made it shiny. A second Legendary is never kept. */
  add(id) {
    const c = CARDS[id], r = RARITY[c.rarity];
    if (!isOn(c)) return null;
    const isNew = !this.owns(id);
    if (!isNew && !r.spare) return { id, isNew, spare: 0, shiny: false };
    const n = this.count(id) + 1, shiny = n >= SHINY_COPIES && !this.isShiny(id);
    state.cards.owned[id] = n;
    if (shiny) state.cards.shiny.push(id);
    bus.emit('cards:changed');
    return { id, isNew, spare: n > SHINY_COPIES ? r.spare : 0, shiny };
  },

  /** Shiny cards: looks only, never stronger. */
  isShiny(id) { return state.cards.shiny.includes(id); },
  shine(id) { if (!this.isShiny(id)) state.cards.shiny.push(id); bus.emit('cards:changed'); return { id, isNew: false, spare: 0, shiny: true }; },
  /** The Legendaries she owns that are not shiny yet. */
  plainLegends() { return liveIds(CARDS).filter((id) => CARDS[id].rarity === 'legendary' && this.owns(id) && !this.isShiny(id)); },

  /** Copies above the one that made it shiny. */
  spares(id) { return RARITY[CARDS[id].rarity].spare ? Math.max(0, this.count(id) - SHINY_COPIES) : 0; },
  /** What the spares are worth: { copies, coins }, of these cards or of all. */
  spareWorth(ids = liveIds(CARDS)) { return ids.reduce((o, id) => ({ copies: o.copies + this.spares(id), coins: o.coins + this.spares(id) * RARITY[CARDS[id].rarity].spare }), { copies: 0, coins: 0 }); },
  /** Trade all spares of these cards for coins. Returns the coins. */
  trade(ids) {
    const { coins } = this.spareWorth(ids);
    for (const id of ids || liveIds(CARDS)) if (this.spares(id)) state.cards.owned[id] = SHINY_COPIES;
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
