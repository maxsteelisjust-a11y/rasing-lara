// Friend Packs (docs/CARDS.md §8): the only cards for sale, in the binder and at the Curio Shop with one shared limit. Three different cards out of the 20 `shop` cards (14 Commons, 6 Rares),
// about every second pack holds a Rare; a card she doesn't have yet comes more often. When she has every copy a deck can use of all that is for sale, those cards are gone for good
// (state.cards.packs.gone), whatever happens later. Cards that join the shop after that open it again for themselves alone: smaller packs at a smaller price, until they are gone too. Price, odds and the day's limit = ECONOMY.packs. Opening one is shown by ui/cardReveal.js; the cards are already
// Lara's when it starts, so closing the game half-way loses nothing.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { weighted } from '../core/random.js';
import { liveIds } from '../core/content.js';
import { wallet } from './wallet.js';
import { cards } from './cards.js';
import { ECONOMY } from '../data/economy.js';
import { CARDS, RARITY } from '../data/cards.js';

const P = ECONOMY.packs;
const ORDER = Object.keys(RARITY);                                        // from Common up

export const packs = {
  /** What is for sale. */
  stock() { return liveIds(CARDS).filter((id) => CARDS[id].shop && !state.cards.packs.gone.includes(id)); },
  /** Cards in a pack, and what it costs: the same for each card. */
  size() { return Math.min(P.cards, this.stock().length); },
  price() { return Math.round((P.price / P.cards) * this.size()); },
  /** Is the shop open again for new cards only? */
  again() { return state.cards.packs.gone.length > 0 && !this.soldOut(); },
  left() { const p = state.cards.packs; return p.day === state.clock.day ? Math.max(0, P.perDay - p.today) : P.perDay; },
  /** Has she every copy a deck can use of all that is for sale? Then it is gone for good. */
  soldOut() {
    const stock = this.stock();
    if (stock.some((id) => cards.wants(id))) return false;
    state.cards.packs.gone.push(...stock);
    return true;
  },
  /** Why no pack can be bought now: 'sold' (for good) | 'today' | 'coins', or null. */
  blocked() { return this.soldOut() ? 'sold' : this.left() <= 0 ? 'today' : wallet.can(this.price()) ? null : 'coins'; },

  /** Pay and open one: { kind: 'pack', cards: [what cards.add() gave, best card last] }, or null. */
  buy() {
    if (this.blocked() || !wallet.spend(this.price())) return null;
    const p = state.cards.packs;
    Object.assign(p, { today: p.day === state.clock.day ? p.today + 1 : 1, day: state.clock.day });
    return this.open();
  },
  /** The cards of one pack, without paying (a prize). */
  open() {
    const got = this.roll().map((id) => cards.add(id));
    state.cards.packs.opened++;
    this.soldOut();
    bus.emit('save:now');
    return { kind: 'pack', cards: got };
  },

  /** Which cards come out: different ones, by the odds of their rarity. */
  roll() {
    const stock = this.stock(), size = this.size(), per = (r) => stock.filter((id) => CARDS[id].rarity === r).length, out = [];
    const draw = (list) => out.push(weighted(Object.fromEntries(list.filter((id) => !out.includes(id)).map((id) => [id, (P.odds[CARDS[id].rarity] / per(CARDS[id].rarity)) * (cards.owns(id) ? 1 : P.wanted)]))));
    while (out.length < size) draw(stock);
    return out.sort((a, b) => ORDER.indexOf(CARDS[a].rarity) - ORDER.indexOf(CARDS[b].rarity));
  },
};
