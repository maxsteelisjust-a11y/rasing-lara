// Friend Packs (docs/CARDS.md §8): the only cards for sale, in the binder and at the Curio Shop with one shared limit. Three different cards out of the 18 `shop` cards (12 Commons, 6 Rares),
// at least one of them Rare; a card she can still use in a deck comes far more often. When she has every copy a deck can use of all 18 they are sold out for good
// (state.cards.packs.done), whatever happens later. Price, odds and the day's limit = ECONOMY.packs. Opening one is shown by ui/cardReveal.js; the cards are already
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
  price: P.price,
  /** What is for sale at all. */
  stock() { return liveIds(CARDS).filter((id) => CARDS[id].shop); },
  left() { const p = state.cards.packs; return p.day === state.clock.day ? Math.max(0, P.perDay - p.today) : P.perDay; },
  /** Has she every copy a deck can use of every shop card? Once true, always true. */
  soldOut() { return (state.cards.packs.done ||= this.stock().every((id) => !cards.wants(id))); },
  /** Why no pack can be bought now: 'sold' (for good) | 'today' | 'coins', or null. */
  blocked() { return this.soldOut() ? 'sold' : this.left() <= 0 ? 'today' : wallet.can(P.price) ? null : 'coins'; },

  /** Pay and open one: { kind: 'pack', cards: [what cards.add() gave, best card last] }, or null. */
  buy() {
    if (this.blocked() || !wallet.spend(P.price)) return null;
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

  /** Which cards come out: first the sure Rare, then the others by the odds of their rarity. */
  roll() {
    const stock = this.stock(), per = (r) => stock.filter((id) => CARDS[id].rarity === r).length, out = [];
    const draw = (list) => out.push(weighted(Object.fromEntries(list.filter((id) => !out.includes(id)).map((id) => [id, (P.odds[CARDS[id].rarity] / per(CARDS[id].rarity)) * (cards.wants(id) ? P.wanted : 1)]))));
    draw(stock.filter((id) => CARDS[id].rarity === 'rare'));
    while (out.length < P.cards) draw(stock);
    return out.sort((a, b) => ORDER.indexOf(CARDS[a].rarity) - ORDER.indexOf(CARDS[b].rarity));
  },
};
