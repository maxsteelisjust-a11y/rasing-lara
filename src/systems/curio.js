// The Curio Shop (docs/TOWN_PLAN.md §6): it opens with her first dig find and stays open, buys spare finds and holds Mahito's reshaping bench,
// which shows once Mahito qualifies and works while they are in town. Friend Packs are sold there too, by systems/packs.js. No screen here (ui/curioSheet.js).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { canUse } from '../core/content.js';
import { wallet } from './wallet.js';
import { guests } from './guests.js';
import { FINDS } from '../data/loot.js';
import { ACCESSORIES } from '../data/accessories.js';
import { ECONOMY } from '../data/economy.js';
import { CRAFTS, CRAFTER } from '../data/shops.js';

const have = (id) => state.bag.finds[id] || 0;

function use(id, n) {
  state.bag.finds[id] -= n;
  if (!state.bag.finds[id]) delete state.bag.finds[id];
}

export const curio = {
  open() { return state.shop.curio; },

  /** Spare finds she can sell: [{ id, name, img, n, price }]. */
  forSale() {
    return Object.entries(FINDS).filter(([id, f]) => canUse(f, 'sell') && have(id) > 0)
      .map(([id, f]) => ({ id, name: f.name, img: f.img, n: have(id), price: ECONOMY.shops.sell[id] }));
  },

  sell(id) {
    const offer = this.forSale().find((f) => f.id === id);
    if (!offer) return false;
    use(id, 1);
    wallet.earn(offer.price);
    return true;
  },

  /** Is the bench there at all, and is Mahito at it. */
  bench() { return guests.earned(CRAFTER) ? { open: guests.may(CRAFTER) } : null; },

  /** The reshaping list: [{ id, name, img, price, needs: [{ id, img, n, have }], why }]; why = null when it can be made now. */
  crafts() {
    if (!this.bench()) return [];
    return Object.entries(CRAFTS).map(([id, needs]) => {
      const a = ACCESSORIES[id];
      return { id, name: a.name, img: a.img, price: a.price, needs: Object.entries(needs).map(([f, n]) => ({ id: f, img: FINDS[f].img, n, have: have(f) })), why: this.why(id) };
    });
  },

  /** Are there enough finds for one of them she hasn't got yet? */
  has: () => Object.entries(CRAFTS).some(([id, needs]) => !state.bag.accessories.includes(id) && Object.entries(needs).every(([f, n]) => have(f) >= n)),

  /** 'owned' | 'away' | 'finds' | 'coins' | null. */
  why(id) {
    if (state.bag.accessories.includes(id)) return 'owned';
    if (!this.bench()?.open) return 'away';
    if (Object.entries(CRAFTS[id]).some(([f, n]) => have(f) < n)) return 'finds';
    return wallet.can(ACCESSORIES[id].price) ? null : 'coins';
  },

  reshape(id) {
    if (!CRAFTS[id] || this.why(id) || !wallet.spend(ACCESSORIES[id].price)) return false;
    for (const [f, n] of Object.entries(CRAFTS[id])) use(f, n);
    state.bag.accessories.push(id);
    bus.emit('curio:reshaped', id);
    bus.emit('save:now');
    return true;
  },
};
