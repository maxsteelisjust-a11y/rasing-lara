// The Jester and the Ticket Master (data/residents.js): where each of them is right now, what they say without repeating themselves, and which little moment plays today.
// Data and state only, so plain Node can test it (tools/test_circus_story.mjs). Saved in state.circus (heard, moment). The daily ticket: systems/ticket.js, the story: systems/circusStory.js.
import { state } from '../core/state.js';
import { clock } from '../core/clock.js';
import { RESIDENTS, STANDS, DAYS } from '../data/residents.js';
import { RESIDENT_LINES, CHAT } from '../data/residentLines.js';
import { MOMENTS } from '../data/circusMoments.js';
import { STORY } from '../data/circusStory.js';
import { PLANS } from '../data/timetables.js';
import { VISITORS } from '../data/visitors.js';
import { NOTICE } from '../data/notices.js';
import { talks } from './talks.js';

const C = () => state.circus;
const over = () => C().story.n >= STORY.length;
const hour = () => state.clock.minutes / 60;
/** What the `if` of a line may ask. */
export const IFS = {
  morning: () => hour() >= 6 && hour() < 12, evening: () => hour() >= 17, dirty: () => state.lara.needs.hygiene < NOTICE.dirty, hungry: () => state.lara.needs.hunger < 30, sleepy: () => state.lara.needs.energy < 25 || clock.isBedtime(),
  found: () => C().story.choice === 'found', told: () => C().story.choice === 'told',   // what Daddy chose in the story
};
const fits = (l) => (!l.if || IFS[l.if]()) && (!l.met || !!state.friends[l.met]?.met);
/** The parts of a line: one bubble after another. */
export const partsOf = (l) => [l.say ?? l].flat();

export const residents = {
  ids: Object.keys(RESIDENTS),
  out: false,       // true while a scene plays without them: they have stepped out, so Pierrot may use words
  over,

  /** Has Lara met them (the first scene of the story)? Until then only the Ticket Master is there, by the gate. */
  known: () => C().story.n > 0,

  /** Pierrot has something to say to Lara that he only says alone: the Jester goes and inspects the gate meanwhile. */
  private() { const f = state.friends.pierrot, q = f?.questOn && VISITORS.pierrot.quests[f.quest]; return !!q?.alone && f.count >= (q.need.serve || 1); },

  /** Where they are now: { key, zone, sprite, spots }, or null while Lara has not met them. */
  stand(id) {
    if (!this.known() && id === 'jester') return null;
    const day = DAYS[id][PLANS[(Math.max(1, state.clock.day) - 1) % PLANS.length]], key = id === 'jester' && this.private() ? 'round' : day.filter(([from]) => from <= hour()).at(-1)[1];
    return { key, ...STANDS[key] };
  },
  in: (id, place) => residents.stand(id)?.zone === place,
  /** Who of them stands in this place now. */
  with(place) { return this.out ? [] : this.ids.filter((id) => this.in(id, place)); },

  // ---- what they say ----
  /** One of these lines that has not been heard yet: a list of parts. pools = [names]; urgent = pools whose lines go first; fresh = pools that get every other turn while they still have something new. */
  line(id, pools, { urgent = [], fresh = [], random = Math.random } = {}) {
    const all = [...new Set([...urgent, ...fresh, ...pools])], heard = (p) => (C().heard[`${id}:${p}`] ||= []);
    const left = (list) => list.flatMap((p) => RESIDENT_LINES[id][p].map((l, i) => ({ p, i, l })).filter(({ l, i }) => fits(l) && !heard(p).includes(i)));
    if (!left(all).length) for (const p of all) C().heard[`${id}:${p}`] = heard(p).slice(-1);   // all of them heard: from the start, but not the last one again
    const now = left(urgent), news = left(fresh), rest = left(all);
    const from = now.length ? now : news.length && random() < 0.5 ? news : rest.length ? rest : all.flatMap((p) => RESIDENT_LINES[id][p].map((l, i) => ({ p, i, l })).filter(({ l }) => fits(l)));
    const it = from[Math.floor(random() * from.length)];
    C().heard[`${id}:${it.p}`] = [...heard(it.p).filter((i) => i !== it.i), it.i];
    return partsOf(it.l);
  },
  /** The next thing he says when Daddy chats with him: the first time each day a talk, if there is one she has not heard and nothing about her is urgent (an empty tummy). */
  chat(id, random = Math.random) {
    const urgent = CHAT[id].urgent.some((p) => RESIDENT_LINES[id][p].some((l, i) => l.if && fits(l) && !C().heard[`${id}:${p}`]?.includes(i)));
    const talk = !urgent && !talks.today(id) && talks.next(id);
    if (talk) { talks.begin(id); return talks.tell(talk); }
    const c = CHAT[id], counting = id === 'jester' && this.stand(id)?.key === 'trunk' && hour() < 12;
    return this.line(id, counting && Math.floor(random() * 2) ? c.morning : c.pools, { urgent: c.urgent, fresh: over() ? c.after : [], random });
  },

  // ---- the little moments ----
  /** The one that can play here now, or null: one a game day, the ones she has not seen first. here = the friends who stand in the place, next = Pierrot is next door (or here). */
  moment(place, here, next) {
    const c = C().moment;
    if (!this.known() || c.day === state.clock.day) return null;
    const all = Object.keys(MOMENTS).filter((id) => { const m = MOMENTS[id]; return m.place === place && !!m.after <= over() && (m.needs || []).every((w) => here.includes(w)) && (!m.cast.includes('pierrot') || next); });
    const left = all.filter((id) => !c.seen.includes(id)), after = left.filter((id) => MOMENTS[id].after);
    return after[0] || left[0] || c.seen.find((id) => all.includes(id)) || null;   // all seen: the one that is longest ago
  },
  /** It plays: written down at once, so today has had its moment. */
  played(id) { const c = C().moment; c.day = state.clock.day; c.seen = [...c.seen.filter((x) => x !== id), id]; },
};
