// Scents (data/scents.js): once a game day a trail of paw prints lies in one of the places outside. Which place and what is at its end is worked out here, so every keepsake can be found: a friend she
// knows, at their own place or else where they stand; whatever is not followed moves on after a while. Following one gives Track XP and lifts Track's cap (systems/skills.js).
// Saved in state.scents: { n: trails followed, last: game day of the last one, now: { thing (a keepsake id, or null = something small), zone, day }, zone: where the last one lay, found: [keepsakes], rug: the prize is out }.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { pick, between, weighted } from '../core/random.js';
import { SCENTS, KEEPSAKES } from '../data/scents.js';
import { ECONOMY } from '../data/economy.js';
import { ROOMS } from '../data/rooms.js';
import { DIG_LOOT } from '../data/loot.js';
import { TIERS } from '../data/skills.js';
import { cards } from './cards.js';
import { fridge } from './fridge.js';
import { places } from './places.js';
import { skills } from './skills.js';
import { wallet } from './wallet.js';

const E = ECONOMY.scents;
const FIRST = 'park';   // the very first trail lies where she had the lesson
const byLevel = ([from, to]) => from + ((to - from) * (Math.max(1, skills.level('track')) - 1)) / (TIERS.at(-1) - 1);

export const scents = {
  found: (id) => state.scents.found.includes(id),
  full: () => state.scents.found.length >= Object.keys(KEEPSAKES).length,
  /** Where this keepsake can be found now (their own place first); empty while she doesn't know the friend. */
  placesOf(id) { const k = KEEPSAKES[id]; return state.friends[k.who]?.met ? k.at.filter((z) => places.open(z)) : []; },

  /** Today's scent: { thing, zone }, or null (none today any more, or she has not learned it). */
  today() {
    const s = state.scents, day = state.clock.day;
    if (!skills.meets(SCENTS.gate) || s.last === day) return null;
    if (!s.now || !places.open(s.now.zone) || (s.now.thing && this.found(s.now.thing)) || day - s.now.day >= SCENTS.stay) { if (s.now) s.zone = s.now.zone; s.now = this.lay(); }
    return s.now;
  },
  lay() {
    const s = state.scents, day = state.clock.day, first = !s.n, left = Object.keys(KEEPSAKES).filter((id) => !this.found(id) && this.placesOf(id).length);
    const wanted = first ? left.filter((id) => this.placesOf(id).includes(FIRST)) : left.filter((id) => id !== s.now?.thing);
    if (left.length && (first || (s.n + 1) % SCENTS.small)) {
      const thing = pick(wanted.length ? wanted : left), at = this.placesOf(thing);
      return { thing, zone: first && at.includes(FIRST) ? FIRST : at.find((z) => z !== s.zone) || at[0], day };
    }
    const open = SCENTS.zones.filter((z) => places.open(z)), other = open.filter((z) => z !== s.zone);
    return { thing: null, zone: first ? FIRST : pick(other.length ? other : open), day };
  },
  /** The trail that lies in this place now, or null. */
  here(place) { const now = this.today(); return now?.zone === place ? now : null; },
  /** The name of the place it lies in. */
  where() { const now = this.today(); return now ? ROOMS[now.zone].name : ''; },

  /** How a trail looks at her level: { n prints, fade: how clear they are, hint: ms before the nose shows the way }. */
  look() { return { n: Math.round(byLevel(SCENTS.prints)), fade: byLevel(SCENTS.fade), hint: Math.round(byLevel(SCENTS.hint)) }; },

  /** She has followed it to the end. Returns { finds (for ui/cardReveal.js), thing, full: the shelf has just been filled, cap: the level Track can grow to now, if that is new }. */
  finish() {
    const s = state.scents, now = this.today();
    if (!now) return null;
    const cap = skills.cap('track'), finds = [];
    Object.assign(s, { now: null, last: state.clock.day, zone: now.zone, n: s.n + 1 });
    if (now.thing) {
      s.found.push(now.thing);
      finds.push({ kind: 'keepsake', id: now.thing });
      if (!s.rug && s.found.length >= SCENTS.rugAt) finds.push(this.prize());
    } else finds.push(this.small());
    skills.addXp('track', E.xp);
    const next = skills.cap('track');
    bus.emit('scent:found', { id: now.thing });
    bus.emit('save:now');
    return { finds, thing: now.thing, full: !!now.thing && this.full(), cap: next > cap ? next : 0 };
  },
  /** The moon rug; whoever bought it in the shop before gets coins. */
  prize() {
    state.scents.rug = true;
    const id = SCENTS.rug, had = state.bag.furniture.includes(id);
    if (had) wallet.earn(E.rugCoins); else state.bag.furniture.push(id);
    return { kind: 'prize', id, had, coins: had ? E.rugCoins : 0 };
  },
  small() {
    const kind = weighted(E.small);
    if (kind === 'card') return { kind: 'card', ...cards.add(pick(cards.pool(weighted(DIG_LOOT.park.cardOdds)))) };
    if (kind === 'coins') { const amount = between(E.coins); wallet.earn(amount); return { kind: 'coins', amount, sniffed: true }; }
    const id = pick(E.treats);
    fridge.add({ [id]: 1 });
    return { kind: 'treat', id };
  },
};
