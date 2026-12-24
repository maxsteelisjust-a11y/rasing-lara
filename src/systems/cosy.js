// The cosy spots at home (data/homeSpots.js): which one Lara picks by herself (its hours, and more often the ones Daddy taps most), where she goes for it, and what stands on the
// painted shelf and in the frames of the lounge (the cups she has won, her two closest friends). Also the gentle rhythm of her day (RHYTHM): which spots she favours at this hour and which room she would like to be in.
// Data and state only, so plain Node can test it (tools/test_lounge.mjs). Saved in state.cosy: { sofa: { n: Daddy's taps, faded, day: of the last one } }.
import { state } from '../core/state.js';
import { isOn } from '../core/content.js';
import { bus } from '../core/bus.js';
import { DAY } from '../core/clock.js';
import { HOME_SPOTS, COSY, RHYTHM, ASK } from '../data/homeSpots.js';
import { TV_SHOWS } from '../data/tvShows.js';
import { ROOMS, HOUSE } from '../data/rooms.js';
import { CUPS, SHELF } from '../data/cups.js';
import { CIRCUS_ID, CIRCUS_CUPS } from '../data/circusCups.js';
import { SKILLS } from '../data/skills.js';
import { ECONOMY } from '../data/economy.js';
import { VISITORS } from '../data/visitors.js';
import { seasons } from './seasons.js';
import { decor } from './decor.js';
import { cardCup } from './cardCup.js';

const within = (m, [a, b]) => (a < b ? m >= a && m < b : m >= a || m < b);
const gameNow = () => state.clock.day * DAY + state.clock.minutes;
const roomOf = (id) => Object.values(ROOMS).find((r) => r.painted?.[id]);
let cookedAt = -Infinity;             // when Daddy cooked last (not saved: the smell is gone after a while anyway)
let asked = { key: null, n: 0, at: -Infinity };   // her last ask at a door
bus.on('cook:end', () => { cookedAt = gameNow(); });

/** Does a condition of data/homeSpots.js hold now? No condition = yes. */
function holds(c = {}) {
  const m = state.clock.minutes, since = gameNow() - cookedAt;
  return (!c.hours || (Array.isArray(c.hours[0]) ? c.hours : [c.hours]).some((h) => within(m, h)))
    && Object.entries(c.need || {}).every(([k, [lo, hi]]) => state.lara.needs[k] >= lo && state.lara.needs[k] <= hi)
    && (c.cooked === undefined || (since >= 0 && since <= c.cooked))
    && (!c.jar || c.jar === (cosy.jarOpen() ? 'open' : 'shut'));
}

export const cosy = {
  /** Daddy tapped this spot. */
  use(id) { state.cosy[id] = { n: Math.min(COSY.most, this.liking(id) + 1), day: state.clock.day }; },
  /** How much Daddy uses it lately (his taps, fading day by day). */
  liking(id) { const c = state.cosy[id]; return c ? c.n * COSY.keep ** Math.max(0, state.clock.day - c.day) : 0; },

  /** How often she picks it on her own. */
  weight(id) {
    const all = Object.keys(roomOf(id).painted).reduce((t, k) => t + this.liking(k), 0);
    return HOME_SPOTS[id].weight * (this.rhythm()?.spots?.[id] || 1) * (1 + (all ? COSY.pull * (this.liking(id) / all) * Math.min(1, all / COSY.sure) : 0));
  },

  /** Spots of a room she would go to by herself now, never the one she has just been at. */
  choices(roomId, last = null) {
    return Object.keys(ROOMS[roomId].painted || {}).filter((id) => HOME_SPOTS[id] && id !== last && holds({ hours: HOME_SPOTS[id].hours, ...HOME_SPOTS[id].when }));
  },
  pick(roomId, last = null, roll = Math.random()) {
    const ids = this.choices(roomId, last);
    let r = roll * ids.reduce((t, id) => t + this.weight(id), 0);
    return ids.find((id) => (r -= this.weight(id)) <= 0) || ids[0] || null;
  },

  /** Where she goes for it: { stand: [x, y] on the floor, seat: [x, y] up on it, if it has one, front = the y of a cut-out she must sit in front of (or 0) }. Something that stands in the way today (`unless` = a slot: the Christmas tree) moves her. */
  place(roomId, id) {
    const p = ROOMS[roomId].painted[id], slot = p.beside && ROOMS[roomId].slots[p.beside.slot];
    const taken = slot && (!slot.season || seasons.active(slot.season)) && decor.chosen(roomId, p.beside.slot);
    return { stand: taken ? p.beside.stand : p.stand, seat: p.seat || null, front: p.over ? ROOMS[roomId].painted[p.over].front.y : 0 };
  },
  /** Where she sleeps in a room without a bed of its own (by the lounge fire), or null. */
  den(roomId) { const id = Object.keys(ROOMS[roomId].painted || {}).find((k) => ROOMS[roomId].painted[k].den); return id ? this.place(roomId, id).stand : null; },

  /** The spot as it is now: itself, or the first `instead` whose condition holds. */
  now(id) { const s = HOME_SPOTS[id]; return s.instead?.find((i) => holds(i.if)) || s; },
  /** What she does there now: a list of steps (data/homeSpots.js). On a visit of her own the hour may add something first (a stretch in the morning). */
  steps(id, byDaddy, roll = Math.random()) {
    const s = this.now(id), r = this.rhythm();
    if (byDaddy) return s.steps || s.daddy;
    return [...(r?.spots?.[id] && r.first ? r.first : []), ...(s.steps || s.own[Math.floor(roll * s.own.length)])];
  },

  // ---- the rhythm of her day -------------------------------------------------------------------
  /** What this part of the day is about for her (data/homeSpots.js RHYTHM), or null. */
  rhythm() { return RHYTHM.find((r) => holds(r.if)) || null; },
  /** The room she would like to be in, if it is another one of the house and she has not asked too often: { id, to, exit: the way out of this room, lines }, else null. */
  wish(roomId) {
    const r = this.rhythm();
    if (!r?.room || r.room === roomId || !HOUSE.includes(roomId)) return null;
    if (asked.key === `${state.clock.day}:${r.id}` ? asked.n >= ASK.most || gameNow() - asked.at < ASK.again : gameNow() >= asked.at && gameNow() - asked.at < ASK.again) return null;
    const exit = this.wayTo(roomId, r.room);
    return exit && { id: r.id, to: r.room, exit, lines: r.ask };
  },
  /** She asked just now. */
  askedFor(id) { const key = `${state.clock.day}:${id}`; asked = { key, n: asked.key === key ? asked.n + 1 : 1, at: gameNow() }; },
  /** The exit of a house room that leads towards another one. */
  wayTo(from, to) {
    const next = (id) => Object.entries(ROOMS[id].exits).filter(([, ex]) => HOUSE.includes(ex.to));
    const seen = new Set([from]), line = next(from).map(([name, ex]) => [name, ex.to]);
    for (const [name, at] of line) {
      if (at === to) return name;
      if (seen.has(at)) continue;
      seen.add(at);
      line.push(...next(at).map(([, ex]) => [name, ex.to]));
    }
    return null;
  },

  // ---- the cookie jar ----------------------------------------------------------------------------
  /** One cookie a game day. */
  jarOpen() { return state.cookie.day !== state.clock.day; },
  takeCookie() { if (!this.jarOpen()) return false; state.cookie.day = state.clock.day; bus.emit('save:now'); return true; },
  /** The next TV show: any but the last one; a friend's only once Lara knows them. */
  show(last = null, roll = Math.random()) {
    const ok = TV_SHOWS.filter((s) => s.id !== last && (!s.if || (isOn(VISITORS[s.if]) && state.friends[s.if]?.met)));
    return ok[Math.floor(roll * ok.length)];
  },

  /** The cups she has won: one trophy per skill, one per circus cup and one per rank of the Card Cup: [{ img, board (0 up, 1 down), title, cups: [names] }]. Empty until the first. */
  trophies() {
    const won = (ladder, cup) => (state.cups[ladder]?.[cup]?.best || 0) >= ECONOMY.cups.winRosettes, out = [];
    for (const [skill, img] of Object.entries(SHELF)) {
      const cups = Object.keys(CUPS).filter((c) => won(skill, c)).map((c) => CUPS[c].name);
      if (cups.length) out.push({ img, board: 0, title: SKILLS[skill].short, cups });
    }
    for (const [id, c] of Object.entries(CIRCUS_CUPS)) if (won(CIRCUS_ID, id)) out.push({ img: c.shelf, board: 1, title: 'Circus', cups: [c.name] });
    for (const r of cardCup.ranks()) if (r.won) out.push({ img: r.trophy, board: r.board, title: 'Card Cup', cups: [`${r.name} rank`] });
    return out;
  },
  /** The friends she is closest to, closest first (a tie keeps the order of data/visitors.js). */
  closest(n = 2) {
    return Object.keys(VISITORS).filter((id) => isOn(VISITORS[id]) && state.friends[id]?.met && state.friends[id].points > 0)
      .sort((a, b) => state.friends[b].points - state.friends[a].points).slice(0, n);
  },
};
