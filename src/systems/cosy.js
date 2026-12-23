// The cosy spots at home (data/homeSpots.js): which one Lara picks by herself (its hours, and more often the ones Daddy taps most), where she goes for it, and what stands on the
// painted shelf and in the frames of the lounge (the cups she has won, her two closest friends).
// Data and state only, so plain Node can test it (tools/test_lounge.mjs). Saved in state.cosy: { sofa: { n: Daddy's taps, faded, day: of the last one } }.
import { state } from '../core/state.js';
import { isOn } from '../core/content.js';
import { HOME_SPOTS, COSY } from '../data/homeSpots.js';
import { TV_SHOWS } from '../data/tvShows.js';
import { ROOMS } from '../data/rooms.js';
import { CUPS, TROPHY } from '../data/cups.js';
import { CIRCUS_ID, CIRCUS_CUPS } from '../data/circusCups.js';
import { SKILLS } from '../data/skills.js';
import { ECONOMY } from '../data/economy.js';
import { VISITORS } from '../data/visitors.js';
import { seasons } from './seasons.js';
import { decor } from './decor.js';

const within = (m, [a, b]) => (a < b ? m >= a && m < b : m >= a || m < b);

export const cosy = {
  /** Daddy tapped this spot. */
  use(id) { state.cosy[id] = { n: Math.min(COSY.most, this.liking(id) + 1), day: state.clock.day }; },
  /** How much Daddy uses it lately (his taps, fading day by day). */
  liking(id) { const c = state.cosy[id]; return c ? c.n * COSY.keep ** Math.max(0, state.clock.day - c.day) : 0; },

  /** How often she picks it on her own. */
  weight(id) {
    const all = Object.keys(HOME_SPOTS).reduce((t, k) => t + this.liking(k), 0);
    return HOME_SPOTS[id].weight * (1 + (all ? COSY.pull * (this.liking(id) / all) * Math.min(1, all / COSY.sure) : 0));
  },

  /** Spots of a room she would go to by herself now, never the one she has just been at. */
  choices(roomId, last = null) {
    return Object.keys(ROOMS[roomId].painted || {}).filter((id) => HOME_SPOTS[id] && id !== last && within(state.clock.minutes, HOME_SPOTS[id].hours || [0, 1440]));
  },
  pick(roomId, last = null, roll = Math.random()) {
    const ids = this.choices(roomId, last);
    let r = roll * ids.reduce((t, id) => t + this.weight(id), 0);
    return ids.find((id) => (r -= this.weight(id)) <= 0) || ids[0] || null;
  },

  /** Where she goes for it: { stand: [x, y] on the floor, seat: [x, y] up on it, if it has one }. Something that stands in the way today (`unless` = a slot: the Christmas tree) moves her. */
  place(roomId, id) {
    const p = ROOMS[roomId].painted[id], slot = p.beside && ROOMS[roomId].slots[p.beside.slot];
    const taken = slot && (!slot.season || seasons.active(slot.season)) && decor.chosen(roomId, p.beside.slot);
    return { stand: taken ? p.beside.stand : p.stand, seat: p.seat || null };
  },
  /** Where she sleeps in a room without a bed of its own (by the lounge fire), or null. */
  den(roomId) { const id = Object.keys(ROOMS[roomId].painted || {}).find((k) => ROOMS[roomId].painted[k].den); return id ? this.place(roomId, id).stand : null; },

  /** What she does there now: a list of steps (data/homeSpots.js). */
  steps(id, byDaddy, roll = Math.random()) {
    const s = HOME_SPOTS[id];
    if (s.late && within(state.clock.minutes, s.late.hours)) return s.late.steps;
    return byDaddy ? s.daddy : s.own[Math.floor(roll * s.own.length)];
  },
  /** The next TV show: any but the last one; a friend's only once Lara knows them. */
  show(last = null, roll = Math.random()) {
    const ok = TV_SHOWS.filter((s) => s.id !== last && (!s.if || (isOn(VISITORS[s.if]) && state.friends[s.if]?.met)));
    return ok[Math.floor(roll * ok.length)];
  },

  /** The cups she has won: one trophy per skill, then one per circus cup: [{ img, circus, cups: [names] }]. Empty until the first. */
  trophies() {
    const won = (ladder, cup) => (state.cups[ladder]?.[cup]?.best || 0) >= ECONOMY.cups.winRosettes, out = [];
    for (const [skill, img] of Object.entries(TROPHY)) {
      const cups = Object.keys(CUPS).filter((c) => won(skill, c)).map((c) => CUPS[c].name);
      if (cups.length) out.push({ img, circus: false, title: SKILLS[skill].short, cups });
    }
    for (const [id, c] of Object.entries(CIRCUS_CUPS)) if (won(CIRCUS_ID, id)) out.push({ img: c.trophy, circus: true, title: 'Circus', cups: [c.name] });
    return out;
  },
  /** The friends she is closest to, closest first (a tie keeps the order of data/visitors.js). */
  closest(n = 2) {
    return Object.keys(VISITORS).filter((id) => isOn(VISITORS[id]) && state.friends[id]?.met && state.friends[id].points > 0)
      .sort((a, b) => state.friends[b].points - state.friends[a].points).slice(0, n);
  },
};
