// Dig spots (DESIGN §6.2): one sparkle crack at a time per zone (data/zones.js `digs` = where it can appear), a new one
// some game time after the last was dug (data/loot.js DIG_SPOTS), and what digging it gives (DIG_LOOT, with the
// bad-luck guard for cards). The first dig ever gives the Starter Deck chest. Paying out: coins to the wallet, finds
// to the bag, cards through systems/cards.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { wallet } from './wallet.js';
import { cards } from './cards.js';
import { friends } from './friends.js';
import { DIG_SPOTS, DIG_LOOT, FINDS } from '../data/loot.js';
import { isOn } from '../core/content.js';
import { STARTER } from '../data/cards.js';
import { DAY } from '../core/clock.js';
import { pick, between, weighted } from '../core/random.js';

const now = () => state.clock.day * DAY + state.clock.minutes;

export const dig = {
  /** The crack showing in this zone right now: its spot index, or -1 (none yet). */
  spot(zone, spots) {
    if (!spots?.length) return -1;
    const d = (state.digs[zone] ||= { spot: Math.floor(Math.random() * spots.length), at: 0 });
    return now() >= d.at ? d.spot % spots.length : -1;
  },

  /** Dig the zone's crack: returns the finds [{ kind: 'card', id, isNew, spare } | { kind: 'coins', amount } |
   *  { kind: 'find', id } | { kind: 'starter', cards: [...] }]. A better result (stars) gives a second roll at 3 stars. */
  dig(zone, spots, stars = 1) {
    const d = state.digs[zone];
    let next = d.spot;
    if (spots.length > 1) while (next === d.spot) next = Math.floor(Math.random() * spots.length);
    state.digs[zone] = { spot: next, at: now() + (DIG_SPOTS.rest[zone] ?? DIG_SPOTS.respawnMin) };
    state.stats.digs = (state.stats.digs || 0) + 1;
    if (zone !== 'park') friends.dugElsewhere();   // friends who ask for digging mean the park
    const out = [];
    if (!state.cards.starter) {
      state.cards.starter = true;
      out.push({ kind: 'starter', cards: STARTER.map((id) => cards.add(id)) });
    } else {
      for (let i = 0; i < (stars >= 3 ? 2 : 1); i++) out.push(this.roll(zone));
    }
    bus.emit('dig:done');
    bus.emit('save:now');
    return out;
  },

  roll(zone) {
    const L = DIG_LOOT[zone] || DIG_LOOT.park;
    let kind = weighted(L.weights);
    if (kind !== 'card' && state.cards.pity >= L.pity) kind = 'card';
    if (kind === 'card') {
      state.cards.pity = 0;
      return { kind: 'card', ...cards.add(pick(cards.pool(weighted(L.cardOdds)))) };
    }
    state.cards.pity++;
    if (kind === 'coins') { const amount = between(L.coins); wallet.earn(amount); return { kind: 'coins', amount }; }
    const id = pick(L.forage.filter((f) => isOn(FINDS[f])));
    state.bag.finds[id] = (state.bag.finds[id] || 0) + 1;
    state.shop.curio = true;   // her first find opens the Curio Shop, for good
    return { kind: 'find', id, name: FINDS[id].name };
  },
};
