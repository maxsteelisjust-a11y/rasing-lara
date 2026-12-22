// Lara's three card decks (docs/CARDS.md §8, §9; saved in state.cards.decks). A deck is `auto` until Daddy changes it by hand: an auto deck is filled from the
// cards she owns every time it is looked at, so new cards join by themselves. autoFill() is pure (tools/test_duel.mjs checks it).
// A deck with fewer than ten cards can still battle: Daddy lends simple Starter cards for the empty places (forBattle).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { isOn, liveIds } from '../core/content.js';
import { CARDS, RARITY, STARTER } from '../data/cards.js';
import { RULES } from '../data/duels.js';

export const DECK_SLOTS = 3;
const SIZE = RULES.deck;
const CURVE = [2, 2, 2, 3, 3, 3, 4, 4, 5, 5];                 // the prices a good deck has: three early friends, then the big ones that win battles
const TRICKS = 3;                                             // most Moves and Gifts in an auto deck
const SHINE = { common: 0, rare: 0.5, epic: 1, legendary: 1.5 };   // what a rarer card's words are worth on top of its size
/** How strong a card is: Power + Heart for a friend, about the same scale for a Gift or a Move. */
const size = (c) => (c.type === 'friend' ? c.power + c.heart : c.type === 'gift' ? c.cost * 2 + 1.5 : c.cost + 1) + SHINE[c.rarity];
const count = (list, id) => list.filter((x) => x === id).length;
/** Most copies of a card a deck may hold. */
const most = (id, owned) => Math.min(owned[id] || 0, RARITY[CARDS[id].rarity].limit);

/** The best ten (or fewer) of the owned cards: { id: copies } in, a list of ids out. */
export function autoFill(owned) {
  const deck = [], tricks = () => deck.filter((id) => CARDS[id].type !== 'friend').length;
  const pool = () => liveIds(CARDS).filter((id) => count(deck, id) < most(id, owned));
  const worth = (id, price) => {
    const c = CARDS[id], trick = c.type !== 'friend';
    const wrong = (trick && tricks() >= TRICKS) || (price <= RULES.firstStars && (trick || c.cost > RULES.firstStars));   // only when nothing else is owned
    return size(c) - Math.abs(c.cost - price) * 1.2 - (wrong ? 20 : 0) + (c.duo && deck.includes(c.duo) ? 1 : 0);
  };
  for (const price of CURVE) {
    const best = pool().sort((a, b) => worth(b, price) - worth(a, price))[0];
    if (best) deck.push(best);
  }
  return sorted(deck);
}
const sorted = (deck) => [...deck].sort((a, b) => (CARDS[a].type === 'friend' ? 0 : 1) - (CARDS[b].type === 'friend' ? 0 : 1) || CARDS[a].cost - CARDS[b].cost || a.localeCompare(b));

/** Only cards that are live, owned and within the copy limit, at most ten. */
export const clean = (deck, owned) => deck.reduce((out, id) => (isOn(CARDS[id]) && out.length < SIZE && count(out, id) < most(id, owned) ? [...out, id] : out), []);

export const decks = {
  slot(i = state.cards.deck) { return state.cards.decks[i]; },
  list(i = state.cards.deck) { const d = this.slot(i), { owned } = state.cards; return d.auto ? autoFill(owned) : clean(d.cards, owned); },
  use(i) { state.cards.deck = i; this.changed(); },
  has(id) { return count(this.list(), id); },
  most(id) { return most(id, state.cards.owned); },
  full() { return this.list().length >= SIZE; },

  /** Tap a card: one more copy, or none any more when it can't take another. False when the deck is full. */
  tap(id) {
    const list = this.list(), n = count(list, id);
    if (n < this.most(id) && list.length < SIZE) this.set([...list, id]);
    else if (n) this.set(list.filter((x) => x !== id));
    else return false;
    return true;
  },
  takeOut(i) { this.set(this.list().filter((_, k) => k !== i)); },
  set(cards) { state.cards.decks[state.cards.deck] = { auto: false, cards: sorted(cards) }; this.changed(); },
  auto() { state.cards.decks[state.cards.deck] = { auto: true, cards: [] }; this.changed(); },
  changed() { bus.emit('save:now'); },

  /** The ten cards for a battle: the deck, plus lent Starter cards for the empty places. */
  forBattle(i = state.cards.deck) {
    const cards = this.list(i), lent = [];
    for (const id of [...STARTER, ...STARTER]) if (cards.length + lent.length < SIZE && count([...cards, ...lent], id) < RARITY[CARDS[id].rarity].limit) lent.push(id);
    return { cards: [...cards, ...lent], lent: lent.length };
  },
};
