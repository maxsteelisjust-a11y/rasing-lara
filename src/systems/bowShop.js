// The Bow Shop (docs/TOWN_PLAN.md §6): what is on the shelf today, the one thing on hold, buying, and a visitor's own rack. Four things a game day (ECONOMY.shops:
// clothes or toys, and a home piece): nothing comes back until everything has been shown, and owned things never appear. Saved in state.shop. No screen here
// (ui/shopSheet.js) so plain Node can test it (tools/test_shops.mjs).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { isOn, liveIds } from '../core/content.js';
import { wallet } from './wallet.js';
import { guests } from './guests.js';
import { ACCESSORIES } from '../data/accessories.js';
import { TOYS } from '../data/toys.js';
import { FURNITURE } from '../data/furniture.js';
import { ECONOMY } from '../data/economy.js';
import { BOW_SHIFTS } from '../data/shops.js';

const KINDS = { wear: [ACCESSORIES, 'accessories'], toy: [TOYS, 'toys'], home: [FURNITURE, 'furniture'] };
const kindOf = (id) => Object.keys(KINDS).find((k) => Object.hasOwn(KINDS[k][0], id));
const visitorRack = (id) => ACCESSORIES[id].stock && ACCESSORIES[id].stock !== 'bow';

export const bowShop = {
  open() { return state.bakery.shifts >= BOW_SHIFTS; },

  /** { id, kind: 'wear' | 'toy' | 'home', name, img, price }, or null. */
  item(id) {
    const kind = kindOf(id), it = kind && KINDS[kind][0][id];
    return it && isOn(it) ? { id, kind, name: it.name, img: it.img, price: it.unlock?.shop ?? it.price } : null;
  },

  owns(id) { const kind = kindOf(id); return !!kind && state.bag[KINDS[kind][1]].includes(id); },

  /** Everything the shelf can ever show: goods = clothes and toys, home = furniture. */
  pool() {
    return {
      goods: [...liveIds(ACCESSORIES).filter((id) => ACCESSORIES[id].stock === 'bow'), ...liveIds(TOYS).filter((id) => TOYS[id].stock === 'bow')],
      home: liveIds(FURNITURE).filter((id) => FURNITURE[id].unlock.shop),
    };
  },

  /** Today's shelf, dealt afresh on each new game day. Bought things drop off it. */
  shelf(random = Math.random) {
    const s = state.shop;
    if (s.day !== state.clock.day) {
      if (s.hold && (this.owns(s.hold) || !this.item(s.hold))) s.hold = null;
      const pool = this.pool();
      s.shelf = Object.entries(ECONOMY.shops.shelf).flatMap(([part, n]) => this.deal(pool[part], n, random));
      s.day = state.clock.day;
      bus.emit('save:now');
    }
    return s.shelf.filter((id) => this.item(id) && !this.owns(id));
  },

  /** `n` things from one pool: the held one first, then ones not shown this round; when those run out a new round starts. */
  deal(pool, n, random) {
    const s = state.shop, left = pool.filter((id) => !this.owns(id));
    const out = left.includes(s.hold) ? [s.hold] : [];
    const take = (from) => {
      const bag = from.filter((id) => !out.includes(id));
      while (out.length < n && bag.length) out.push(...bag.splice(Math.floor(random() * bag.length), 1));
    };
    take(left.filter((id) => !s.seen.includes(id)));
    if (out.length < n) {
      s.seen = s.seen.filter((id) => !pool.includes(id));
      take(left);
    }
    s.seen.push(...out.filter((id) => !s.seen.includes(id)));
    return out;
  },

  holding() { return state.shop.hold; },

  /** Keep one thing on the shelf until it is bought (tap again to let it go). */
  hold(id) {
    if (!this.shelf().includes(id)) return;
    state.shop.hold = state.shop.hold === id ? null : id;
    bus.emit('save:now');
  },

  /** Buy from today's shelf. False when it isn't there or the coins are short. */
  buy(id) { return this.shelf().includes(id) && this.take(id); },

  /** The visitors' racks: shown once that visitor qualifies, sold while they are in town (systems/guests.js). */
  rack() {
    return liveIds(ACCESSORIES).filter((id) => visitorRack(id) && !this.owns(id) && guests.earned(ACCESSORIES[id].stock))
      .map((id) => ({ ...this.item(id), by: ACCESSORIES[id].stock, open: guests.may(ACCESSORIES[id].stock) }));
  },

  buyRack(id) { return this.rack().some((r) => r.id === id && r.open) && this.take(id); },

  take(id) {
    const it = this.item(id);
    if (!it || this.owns(id) || !wallet.spend(it.price)) return false;
    state.bag[KINDS[it.kind][1]].push(id);
    if (state.shop.hold === id) state.shop.hold = null;
    bus.emit('save:now');
    return true;
  },
};
