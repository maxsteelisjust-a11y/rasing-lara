// Dig spots (DESIGN §6.2): one sparkle crack at a time per zone (data/zones.js `digs` = where it can appear), a new one
// some game time after the last was dug (data/loot.js DIG_SPOTS), and what digging it gives (DIG_LOOT, with the
// bad-luck guard for cards). The first dig ever gives the Starter Deck chest. Paying out: coins to the wallet, finds
// to the bag, cards through systems/cards.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { wallet } from './wallet.js';
import { cards } from './cards.js';
import { DIG_SPOTS, DIG_LOOT, FINDS } from '../data/loot.js';
import { isOn, liveIds } from '../core/content.js';
import { CARDS, STARTER } from '../data/cards.js';
import { DAY } from '../core/clock.js';

const now = () => state.clock.day * DAY + state.clock.minutes;
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const between = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
function weighted(table) {
  const entries = Object.entries(table);
  let r = Math.random() * entries.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of entries) { if ((r -= w) < 0) return k; }
  return entries[0][0];
}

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
    state.digs[zone] = { spot: next, at: now() + DIG_SPOTS.respawnMin };
    state.stats.digs = (state.stats.digs || 0) + 1;
    const out = [];
    if (!state.cards.starter) {
      state.cards.starter = true;
      out.push({ kind: 'starter', cards: STARTER.map((id) => cards.add(id)) });
    } else {
      for (let i = 0; i < (stars >= 3 ? 2 : 1); i++) out.push(this.roll(zone));
    }
    bus.emit('save:now');
    return out;
  },

  roll(zone) {
    const L = DIG_LOOT[zone] || DIG_LOOT.park;
    let kind = weighted(L.weights);
    if (kind !== 'card' && state.cards.pity + 1 >= L.pity) kind = 'card';
    if (kind === 'card') {
      state.cards.pity = 0;
      const rarity = weighted(L.cardOdds);
      const pool = liveIds(CARDS).filter((id) => CARDS[id].rarity === rarity && CARDS[id].wave === 1);
      return { kind: 'card', ...cards.add(rnd(pool)) };
    }
    state.cards.pity++;
    if (kind === 'coins') { const amount = between(L.coins); wallet.earn(amount); return { kind: 'coins', amount }; }
    const id = rnd((kind === 'seed' ? L.seeds : L.forage).filter((f) => isOn(FINDS[f])));
    state.bag.finds[id] = (state.bag.finds[id] || 0) + 1;
    return { kind: 'find', id, name: FINDS[id].name };
  },
};
