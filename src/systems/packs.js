// Friend Packs (docs/CARDS.md §8), bought with coins from the binder: three different cards, at least one Rare or better, an Epic in every tenth pack, never a
// Legendary, a few packs a day. Price, odds and limits = ECONOMY.packs; the pool is the same as for digs (cards.pool). Saved in state.cards.packs. Opening one is
// shown by ui/cardReveal.js; the cards are already Lara's when it starts, so closing the game half-way loses nothing.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { weighted, pick } from '../core/random.js';
import { wallet } from './wallet.js';
import { cards } from './cards.js';
import { ECONOMY } from '../data/economy.js';
import { RARITY } from '../data/cards.js';

const P = ECONOMY.packs;
const ORDER = Object.keys(RARITY);                                        // from Common up
const BETTER = Object.fromEntries(Object.entries(P.odds).filter(([r]) => r !== 'common'));

export const packs = {
  price: P.price,
  left() { const p = state.cards.packs; return P.perDay - (p.day === state.clock.day ? p.today : 0); },
  /** How many packs until the one with a sure Epic (1 = the next one). */
  untilEpic() { return P.epicEvery - (state.cards.packs.opened % P.epicEvery); },
  /** Why no pack can be bought now: 'today' | 'coins', or null. */
  blocked() { return this.left() <= 0 ? 'today' : wallet.can(P.price) ? null : 'coins'; },

  /** Pay and open one: { kind: 'pack', cards: [what cards.add() gave, best card last] }, or null. */
  buy() {
    if (this.blocked() || !wallet.spend(P.price)) return null;
    const ids = this.roll(this.untilEpic() === 1), p = state.cards.packs;
    Object.assign(p, { today: P.perDay - this.left() + 1, day: state.clock.day, opened: p.opened + 1 });
    const got = ids.map((id) => cards.add(id));
    bus.emit('save:now');
    return { kind: 'pack', cards: got };
  },

  roll(epic) {
    const rarities = Array.from({ length: P.cards }, () => weighted(P.odds));
    if (rarities.every((r) => r === 'common')) rarities[0] = weighted(BETTER);
    if (epic && !rarities.includes('epic')) rarities[0] = 'epic';
    const ids = [];
    for (const r of rarities.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b))) ids.push(pick(cards.pool(r).filter((id) => !ids.includes(id))));
    return ids;
  },
};
