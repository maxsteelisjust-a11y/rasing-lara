// Where a hint leads (the `go` of data/nextSteps.js, of a quest, of a locked thing): wayTo(go) works out the place, the thing to tap there and what still stands in the way. ui/goThere.js takes Lara
// there, ui/guidePaw.js makes the thing glow. Data and state only, so plain Node can test it (tools/test_guide.mjs).
//   go = one of the keys of WAYS below with its value ({ train: 'manners' }, { friend: 'gojo' }, { meet: 'vox' }…), or { to: place, at: thing }.
//   way = { to, at, pick, open, from, who, shut, key }: at = the thing (scenes/guideThings.js), alt = the same thing on the dock, for when somebody sits in front of it, pick = what to tap in the sheet it opens (a CSS selector, or several, one after another), open = a page to open at once,
//   from = minutes from today's midnight until which it is no use going (who = whom she would miss), shut = why the way in is closed, key = the `go` that opens it.
import { state } from '../core/state.js';
import { DAY } from '../core/clock.js';
import { ROOMS, HOUSE, HOME_ROOM } from '../data/rooms.js';
import { VISITORS } from '../data/visitors.js';
import { MEETINGS } from '../data/meetings.js';
import { GROUP_EVENTS } from '../data/groupEvents.js';
import { BIG_SCENES } from '../data/bigScenes.js';
import { CROSS_SCENES } from '../data/crossScenes.js';
import { PUPPET_SHOWS } from '../data/puppetShows.js';
import { bakery } from './bakery.js';
import { bowShop } from './bowShop.js';
import { bigScenes } from './bigScenes.js';
import { cardCup } from './cardCup.js';
import { circusStory } from './circusStory.js';
import { crossover } from './crossover.js';
import { curio } from './curio.js';
import { dig } from './dig.js';
import { friends } from './friends.js';
import { jobHours } from './jobHours.js';
import { noodleBar } from './noodleBar.js';
import { places } from './places.js';
import { presentJob } from './presentJob.js';
import { puppetShows } from './puppetShows.js';
import { scents } from './scents.js';
import { questAsked, questDone } from './guests.js';
import { skills } from './skills.js';
import { whereabouts } from './whereabouts.js';

const FAR = 3;   // so many doors are a walk, more are a job for the Map
const JOBS = { bakery, noodle_bar: noodleBar };
const now = () => state.clock.minutes;
/** Not before this hour today; if today's time is over, tomorrow's ([from, to] in minutes). */
const NEXT_CUP = '.cuprow:not(.locked):not(.won)';   // the cup to enter, on the Cups page
const inHours = ([from, to]) => (now() < from ? from : now() < to ? 0 : from + DAY);
const askedBy = (quest) => Object.keys(VISITORS).find((who) => VISITORS[who].quests?.some((q) => q.id === quest));

const WAYS = {
  /** A lesson: the ring in the park, then the lesson in the list. */
  train: (skill) => ({ to: 'park', at: 'ring', alt: 'dock:train', pick: `[data-skill="${skill}"]` }),
  /** A friend, wherever they are; `in` = only there (their quest ends in a scene in that place), `ask` = the answer that lights up in the talk: 'chat' | 'quest' | 'trick' | 'battle'. */
  friend(who, { in: place, ask }) {
    const v = VISITORS[who];
    if (!state.friends[who]?.met) { const id = Object.keys(MEETINGS).find((m) => MEETINGS[m].who === who || MEETINGS[m].also === who); return id ? this.meet(id) : null; }
    const at = whereabouts.at(who);
    const pick = ask ? { pick: `.choices [data-id="${ask}"]` } : {};
    if (at?.visit && !place) return { to: at.zone, at: `friend:${who}`, ...pick };
    const next = place ? whereabouts.next(who, place) : whereabouts.talk(who);
    return next && { to: next.zone || place, at: `friend:${who}`, from: next.from, who: v.name, ...pick };
  },
  /** A first meeting: its "!", or the TV it waits in. */
  meet(id) { const t = MEETINGS[id].trigger; return { to: t.zone, at: t.prop || `mark:${id}` }; },
  /** Whatever this friend's quest asks for next. */
  quest(who) {
    const q = friends.quest(who), st = friends.questState(who), n = q?.need;
    if (!q || st === 'new' || friends.done(who)) return this.friend(who, q ? { ask: 'quest' } : {});
    if (st === 'ready') return !q.found ? this.friend(who, { ask: 'quest' }) : this.ending(who) || { to: friends.sceneAt(who) };
    if (n.skill) return this.train(n.skill);
    if (n.give) return this.buy(n.give);
    if (n.dig) return this.crack();
    if (n.find) return { to: friends.sceneAt(who), at: 'item' };
    if (n.visit) return { to: n.visit };
    if (n.act) return { to: 'circus_stage', at: 'dock:acts' };
    const next = jobHours.waits(who) ? jobHours.next(who) : null, at = next && { from: next.from, who: VISITORS[who].name };
    if (n.craft) return curio.has() ? { to: 'town', at: 'shop:curio', ...at } : this.crack();
    return n.serve ? { to: 'bakery', at: 'dock:shift', ...at } : this.shift('bakery');
  },
  /** The friend whose quest ends in a scene that can play in several places: wherever they are first. */
  ending(who) { const places = friends.scenePlaces(who); return places.length > 1 || !friends.quest(who).need.visit ? places.map((place) => this.friend(who, { in: place })).filter(Boolean).sort((a, b) => (a.from || 0) - (b.from || 0))[0] : null; },
  /** A shift: at her job's dock button, when it is open and one is left. */
  shift(place) {
    const job = JOBS[place];
    if (!job.hiring()) return place === 'bakery' ? this.meet('pierrot') : this.shift('bakery');
    if (!job.hired() && state.place !== place) return { to: 'town', at: place === 'bakery' ? 'dock:jobs' : 'lantern', from: inHours(job.def.hours) };   // the note in town first; whoever is in the shop already starts there
    const why = job.blocked(), [from] = job.def.hours;
    return { to: place, at: 'dock:shift', from: !why || why === 'tired' || why === 'asleep' ? 0 : why === 'shut' ? inHours(job.def.hours) : from + DAY };
  },
  /** This recipe on the stove. */
  cook: (id) => ({ to: 'kitchen', at: 'stove', pick: `[data-cook="${id}"]` }),
  /** Something for a friend from the kitchen's Market. */
  buy: (food) => ({ to: 'kitchen', at: 'dock:market', pick: `[data-buy="${food}"]` }),
  crack() {
    const digs = Object.keys(ROOMS).filter((z) => ROOMS[z].digs && places.open(z)), up = digs.find((z) => dig.spot(z, ROOMS[z].digs) >= 0);
    return up ? { to: up, at: 'crack' } : { to: 'park', at: 'crack', from: state.digs.park.at - state.clock.day * DAY };
  },
  scent() { const t = scents.today(); return t && { to: t.zone, at: 'print' }; },
  /** The circus's own story. */
  story() {
    const part = circusStory.part(), h = circusStory.scene()?.needs.hours;
    return part && { to: part.place, at: 'mark:circus_story', from: circusStory.now() || !h ? 0 : inHours(h.map((x) => x * 60)) };
  },
  /** A big heart scene: at their own place or the park, when they are in; at home they come by. */
  big(only) {
    const ways = Object.keys(state.friends).filter((who) => only === true || who === only).map((who) => ({ who, id: bigScenes.due(who) })).filter((x) => x.id).map(({ who, id }) => {
      const to = bigScenes.place(id), mark = BIG_SCENES[id].mark && `mark:${id}`;
      return HOUSE.includes(to) ? { to, at: mark } : { ...this.friend(who, { in: to }), at: mark || `friend:${who}` };
    });
    return ways.find((w) => !(w.from > now())) || ways[0] || null;
  },
  /** The friends among themselves. */
  cross: (id) => ({ to: CROSS_SCENES[id].place, at: `friend:${CROSS_SCENES[id].here[0]}`, from: crossover.from(id) ?? DAY }),
  /** The friend whose 6-heart quest is there to be asked for. */
  close() { const who = bigScenes.asker(); return who ? this.friend(who, {}) : null; },
  party: (id) => ({ to: GROUP_EVENTS[id].place, at: `mark:${id}`, from: inHours(GROUP_EVENTS[id].hours) }),
  puppets: () => ({ to: PUPPET_SHOWS.place, at: 'mark:puppets', from: puppetShows.from(), who: VISITORS[PUPPET_SHOWS.who].name }),
  /** The Present Job at Christmas. */
  job() {
    const stage = presentJob.stage();
    if (stage === 'hire') return this.meet('grinch_job');
    if (stage === 'turn') return { to: 'park', at: 'mark:job:turn' };
    if (stage === 'home') return { to: 'lounge', at: 'mark:job:home' };
    if (stage !== 'take') return null;
    if (presentJob.can('baker')) return { to: presentJob.bakerPlace(), at: 'mark:job:baker' };
    const ways = presentJob.left().filter((id) => VISITORS[id]).map((id) => this.friend(id, {})).filter(Boolean);
    return ways.sort((a, b) => (a.from || 0) - (b.from || 0))[0] || null;
  },
  cardCup: () => (cardCup.waiting() ? { to: 'circus_stage', at: 'cards' } : null),
  /** The cups of a skill, or the circus cups. */
  cup: (skill) => (skill === 'circus' ? { to: 'circus_stage', at: 'dock:circusCups', pick: NEXT_CUP } : { to: 'park', at: 'dock:cups', pick: [`.cuptabs [data-skill="${skill}"]:not(.on)`, NEXT_CUP] }),
  shop(id) { return id === 'bow' && !bowShop.open() ? this.shift('bakery') : id === 'curio' && !curio.open() ? this.crack() : { to: 'town', at: `shop:${id}` }; },
  ticket: () => ({ to: 'circus_gate', at: 'resident:ticket_master' }),
  /** One of the good care day's jobs (data/careDays.js), or simply something to eat. */
  care: (job) => ({ food: { to: 'kitchen', at: 'stove', pick: '[data-cook]' }, drink: { to: 'kitchen', at: 'fridge', pick: '[data-give="water"]' }, clean: { to: 'bathroom', at: 'tub' },
    play: { to: HOME_ROOM, at: 'toy_basket' }, pet: { to: HOUSE.includes(state.place) ? state.place : HOME_ROOM, at: 'lara', pick: '[data-act="pet"]' } }[job]),
  /** A long sleep, for whatever comes tomorrow. */
  bed: () => ({ open: 'sleep' }),
  /** Her bed, when she is sleepy. */
  nap: () => ({ to: HOME_ROOM, at: 'bed' }),
  /** Her Journal, or something in it: 'picks' | 'battle' | 'cards' (there the Friend Pack lights up). */
  open: (page) => ({ open: page, ...(page === 'cards' ? { pick: '[data-pack]:not([disabled])' } : {}) }),
};
/** The names a `go` may use (the checker looks). */
export const GO = ['to', ...Object.keys(WAYS)];

/** What opens a place that is still shut: a `go`, or null when only time does. */
export function keyOf(id) {
  const o = ROOMS[id]?.opens;
  if (!o || places.open(id)) return null;
  if (o.place) return keyOf(o.place);
  if (o.skill && !skills.meets(o.skill)) return { train: o.skill.skill };
  if (o.meeting && !state.meetings.done.includes(o.meeting)) return { meet: o.meeting };
  const quest = [o.quest, o.asked].find((q) => q && !(q === o.asked ? questAsked(q) : questDone(askedBy(q), q)));
  if (quest) return { quest: askedBy(quest) };
  if (o.friend && friends.hearts(o.friend.id) < o.friend.hearts) return { friend: o.friend.id };
  if (o.stars && state.bakery.stars < o.stars) return { shift: 'bakery' };
  return o.day === state.clock.day + 1 ? { bed: true } : null;
}

/** The way a hint leads, or null when there is none just now. */
export function wayTo(go) {
  if (!go) return null;
  const key = Object.keys(go)[0], way = key === 'to' ? { ...go } : WAYS[key]?.(go[key], go);
  if (!way || way.open) return way || null;
  if (way.to === state.place || places.open(way.to)) return { ...way, from: way.from > now() ? way.from : 0 };
  const o = ROOMS[way.to].opens;   // shut: only for the hour, or for good reasons
  if (o.hours && (!o.stars || state.bakery.stars >= o.stars)) return { ...way, from: Math.max(way.from || 0, inHours(o.hours)) };
  return { ...way, from: 0, shut: places.lockText(way.to), key: keyOf(way.to) };
}

/** Where a locked thing in the wardrobe or in Decorate comes from (`unlock` in data/furniture.js, data/accessories.js), as a `go`. */
export const earn = (u = {}) => (u.shop ? { shop: 'bow' } : u.visitor ? { friend: u.visitor } : u.cup ? { cup: 'manners' } : u.scent && scents.today() ? { scent: true } : null);

/** On foot from one place to another: the name of the way out to take first, or null when it is far (the Map then). */
export function nextExit(from, to) {
  let paths = Object.entries(ROOMS[from].exits || {}).map(([name, e]) => [name, e.to]);
  const seen = new Set([from]);
  for (let step = 0; step < FAR && paths.length; step++) {
    const there = paths.find(([, at]) => at === to);
    if (there) return there[0];
    paths = paths.flatMap(([name, at]) => (seen.has(at) || !places.open(at) ? [] : (seen.add(at), Object.values(ROOMS[at].exits || {}).map((e) => [name, e.to]))));
  }
  return null;
}

/** Can Daddy go there and do it now? */
export const ready = (way) => !!way && !way.shut && !way.from;
