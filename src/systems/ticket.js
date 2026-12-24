// Lara's ticket for the circus: one punch a game day from the Ticket Master, ten make a full card and a small treat; a day without one costs nothing. With every punch he says something from his
// notes about what she has done since the last one, and it is true (data/residentLines.js NOTES). Data and state only, so plain Node can test it (tools/test_circus_story.mjs).
// Saved in state.circus: ticket { n, day, full, room }, log { fact: { day, … } } = noted since the last punch, told { fact: the wording used last }. Its picture: ui/ticketCard.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { clock } from '../core/clock.js';
import { fridge } from './fridge.js';
import { whereabouts } from './whereabouts.js';
import { partsOf } from './residents.js';
import { NOTES, PUNCH, PUNCH_AGAIN } from '../data/residentLines.js';
import { ROOMS, HOUSE } from '../data/rooms.js';
import { FOODS } from '../data/food.js';
import { FURNITURE } from '../data/furniture.js';
import { RECIPES } from '../data/recipes.js';
import { SKILLS } from '../data/skills.js';
import { VISITORS } from '../data/visitors.js';
import { ECONOMY } from '../data/economy.js';

const E = ECONOMY.circus, C = () => state.circus, T = () => state.circus.ticket;
const KEEP = 3;                                                  // a piece of news he hasn't told stays news this many game days
const CIRCUS = (place) => place.startsWith('circus_');
const pick = (list, random) => list[Math.floor(random() * list.length)];
const note = (fact, what = {}) => { C().log[fact] = { ...what, day: state.clock.day }; };

export const ticket = {
  /** Does she have one (the first scene of the story)? */
  has: () => C().story.n > 0,
  punched: () => T().day === state.clock.day,
  ready() { return this.has() && !this.punched(); },
  /** The card as it is now: { n: holes, of, full: full cards so far, coloured: this one is full }. */
  card: () => ({ n: T().n, of: E.punches, full: T().full, coloured: T().n >= E.punches }),

  /** She has just got it: what stands at home already is no news. */
  begin() { T().room = state.bag.furniture.length; },

  /** From now on he writes everything down. away = what happened while the game was closed (core/save.js). */
  init(away) {
    const gone = (a) => { if (a?.newDays >= 2) note('away', { days: a.newDays }); };
    gone(away);
    bus.on('game:resumed', gone);
    bus.on('place:changed', (place) => { if (!CIRCUS(place) && !HOUSE.includes(place)) note('place', { place, at: state.clock.minutes }); });
    bus.on('lara:eat', (e) => { const name = e.meal ? RECIPES[e.meal]?.name : FOODS[e.snack]?.name; if (name) note('meal', { name }); });
    bus.on('care:done', ({ id }) => { if (id === 'bath') note('bath'); });
    bus.on('potty:oops', () => note('oops'));
    bus.on('skill:up', ({ id, level }) => note('trick', { id, level }));
    bus.on('cup:won', () => note('cup'));
    bus.on('visit:started', ({ id }) => note('visitor', { id }));
    bus.on('battle:done', ({ id, won }) => note(won ? 'won' : 'lost', { id }));
  },

  /** Everything he could say now: { fact: words to fill in }. */
  facts() {
    const { log } = C(), today = (k) => log[k]?.day === state.clock.day, fresh = (k) => log[k] && state.clock.day - log[k].day < KEEP, out = {};
    for (const k of ['cup', 'oops']) if (fresh(k)) out[k] = {};
    if (fresh('away')) out.away = { days: log.away.days };
    for (const k of ['won', 'lost', 'visitor']) if (fresh(k) && VISITORS[log[k].id]) out[k] = { friend: VISITORS[log[k].id].name, their: log[k].id === 'pomni' ? 'her' : 'his' };
    if (fresh('trick') && SKILLS[log.trick.id]) out.trick = { skill: `${SKILLS[log.trick.id].short}${log.trick.level > 1 ? ` ${log.trick.level}` : ''}`, first: log.trick.level <= 1 };
    const piece = state.bag.furniture.slice(T().room).at(-1);
    if (piece && FURNITURE[piece]) out.furniture = { furniture: FURNITURE[piece].name };
    if (today('bath')) out.bath = {};
    if (clock.isBedtime()) out.late = {};
    if (today('place') && ROOMS[log.place.place]) out.place = { place: ROOMS[log.place.place].name, time: whereabouts.time(Math.floor(log.place.at)) };
    if (today('meal')) out.meal = { food: log.meal.name };
    return out;
  },

  /** One true line from his notes: { fact, lines }. News first, then one of the everyday things, not the kind he had last. */
  note(random = Math.random) {
    const facts = this.facts(), kinds = Object.keys(NOTES).filter((k) => facts[k]), news = kinds.filter((k) => NOTES[k].news), old = kinds.filter((k) => k !== C().log.last?.fact);
    const fact = news[0] || pick(old.length ? old : kinds.length ? kinds : ['quiet'], random), words = facts[fact] || {}, all = NOTES[fact].lines;
    const n = 'first' in words ? (words.first ? 0 : 1) : ((C().told[fact] ?? -1) + 1) % all.length;
    C().told[fact] = n;
    return { fact, lines: [all[n].replace(/\{(\w+)\}/g, (_, w) => words[w])] };
  },

  /** Today's punch, or null: { n, full, lines (his note, then the word that goes with the hole), treat }. */
  punch(random = Math.random) {
    if (!this.ready()) return null;
    const { fact, lines } = this.note(random), t = T();
    if (t.n >= E.punches) t.n = 0;                               // yesterday's card is full: a new one
    t.n++;
    t.day = state.clock.day;
    const full = t.n >= E.punches, words = PUNCH.filter((l) => l.n === t.n), said = words[0] || pick(PUNCH.filter((l) => !l.n), random);
    if (full) { t.full++; fridge.add({ [E.treat]: 1 }); }
    if (NOTES[fact].news) { delete C().log[fact]; if (fact === 'furniture') t.room = state.bag.furniture.length; }
    C().log.last = { fact, day: state.clock.day };
    bus.emit('ticket:punched', full ? 'full' : 'hole');
    bus.emit('save:now');
    return { n: t.n, full, lines, word: partsOf(said), treat: full ? E.treat : null };
  },
  again: (random = Math.random) => pick(PUNCH_AGAIN, random),
};
