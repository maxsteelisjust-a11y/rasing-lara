// "One little star", the rules (data/circusStory.js): four scenes in order, one a game day at most, never missed. The first one waits for nothing but her first visit; the others leave a day with a big heart
// scene, a get-together or the Card Cup alone. A scene in several parts goes on where it was left, on any day. Nothing of Pierrot's waits for it.
// Data and state only, so plain Node can test it (tools/test_circus_story.mjs). Saved in state.circus.story { n: scenes done, part, day: game day of the last one, choice }.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { STORY, POSTERS } from '../data/circusStory.js';
import { GROUP_EVENTS } from '../data/groupEvents.js';
import { ECONOMY } from '../data/economy.js';
import { bigScenes } from './bigScenes.js';
import { cardCup } from './cardCup.js';
import { cards } from './cards.js';
import { friends } from './friends.js';
import { places } from './places.js';
import { questDone } from './guests.js';
import { ticket } from './ticket.js';
import { wallet } from './wallet.js';

const S = () => state.circus.story, E = ECONOMY.circus.story;

export const circusStory = {
  /** The scene that comes next (null = the story is told), and the part of it. */
  scene: () => STORY[S().n] || null,
  part() { return this.scene()?.parts[S().part] || null; },
  over: () => S().n >= STORY.length,
  /** Is the scene `id` over? */
  done: (id) => STORY.findIndex((s) => s.id === id) < S().n,

  /** Something else is today's big thing. */
  dayTaken: () => bigScenes.spent() || Object.keys(GROUP_EVENTS).some((id) => state.events[id]?.count && state.events[id].day === state.clock.day) || (cardCup.isOpen() && cardCup.ready()) || !!cardCup.run(),
  /** Has the next scene all it waits for, whatever the hour? */
  waiting() {
    const s = this.scene();
    if (!s) return false;
    if (!s.needs.apart) return true;             // the first waits for nothing
    if (S().part > 0) return S().day === state.clock.day || !this.dayTaken();   // one that has begun goes on: today, or on a day of its own
    return state.clock.day >= S().day + s.needs.apart && (!s.needs.quest || questDone('pierrot', s.needs.quest)) && !this.dayTaken();
  },
  /** Can it play now, somewhere? */
  now() { const h = this.scene()?.needs.hours, hour = state.clock.minutes / 60; return this.waiting() && (S().part > 0 || !h || (hour >= h[0] && hour < h[1])); },
  /** The part that can start in this place right now, or null. */
  due(place) { return places.open('circus_gate') && this.now() && this.part().place === place ? this.part() : null; },
  /** Where to go and what for, for the What next? guide ('' = nothing just now). */
  hint() { return places.open('circus_gate') && this.waiting() ? this.part().hint : ''; },

  /** A step with an `if`: is that so? */
  so(cond) { return !cond || (cond === 'flyers' ? questDone('pierrot', 'pierrot_flyers') : cond === 'noFlyers' ? !questDone('pierrot', 'pierrot_flyers') : !!state.friends[cond]?.met); },
  /** The steps of a part for this save: what is not so is left out, also the friends nobody can ask. */
  steps(part) {
    return part.steps.filter((s) => this.so(s.if)).map((s) => (s.ask ? { ...s, ask: Object.fromEntries(Object.entries(s.ask).filter(([who]) => who === 'ticket_master' || this.so(who))) } : s));
  },

  /** This part has played. choice = what Daddy chose in it. Returns null, or { title, note, first (her ticket), coins, scenes (heart scenes Pierrot has now), finds } when the whole scene is over. */
  finish(choice = null) {
    const s = this.scene(), c = S();
    if (choice) c.choice = choice;
    if (c.part + 1 < s.parts.length) { c.part++; c.day = state.stories.day = state.clock.day; bus.emit('circus:story', { id: s.id }); bus.emit('save:now'); return null; }
    Object.assign(c, { n: c.n + 1, part: 0, day: state.clock.day });
    const out = { id: s.id, title: s.title, note: s.note, first: c.n === 1, coins: 0, scenes: [], finds: [] };
    if (out.first) ticket.begin();
    state.stories.day = state.clock.day;   // it was today's big moment
    if (this.over()) {
      out.coins = E.coins;
      wallet.earn(E.coins);
      out.finds.push({ kind: 'card', ...cards.add(E.card) });
      out.scenes = friends.addPoints('pierrot', E.points);
    }
    bus.emit('circus:story', { id: s.id });
    bus.emit('save:now');
    return out;
  },

  /** The posters that hang or stand in a place now. */
  posters: (place) => POSTERS.filter((p) => p.zone === place && circusStory.done(p.from) && !(p.to && circusStory.done(p.to))),
};
