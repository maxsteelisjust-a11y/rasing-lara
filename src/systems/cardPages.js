// The binder's pages (data/cardPages.js): how full each one is and the coins for a full one, once (state.cards.pages).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { isOn } from '../core/content.js';
import { cards } from './cards.js';
import { wallet } from './wallet.js';
import { CARD_PAGES } from '../data/cardPages.js';
import { CARDS } from '../data/cards.js';
import { ECONOMY } from '../data/economy.js';

export const cardPages = {
  /** Every page that has a live card: [{ id, name, short, cards, own, full, coins, paid }]. */
  list() {
    return Object.entries(CARD_PAGES).map(([id, p]) => {
      const ids = p.cards.filter((c) => isOn(CARDS[c])), own = ids.filter((c) => cards.owns(c)).length;
      return { id, name: p.name, short: p.short, cards: ids, own, full: own === ids.length, coins: ids.length * ECONOMY.cardPage, paid: state.cards.pages.includes(id) };
    }).filter((p) => p.cards.length);
  },
  /** The coins of a full page. Returns them (0 = not full, or taken already). */
  take(id) {
    const p = this.list().find((x) => x.id === id);
    if (!p?.full || p.paid) return 0;
    state.cards.pages.push(id);
    wallet.earn(p.coins);
    bus.emit('cards:changed');
    bus.emit('save:now');
    return p.coins;
  },
  /** Is there something to do in the binder: a full page that hasn't paid yet? */
  waiting() { return this.list().some((p) => p.full && !p.paid); },
};
