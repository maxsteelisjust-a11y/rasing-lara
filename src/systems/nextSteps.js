// What to do next (data/nextSteps.js), for the Journal's Lara page and the little guide 🧭 (ui/guide.js): the hints that are true right now, in this order: the first ten minutes, something that is waiting
// (in this place, then elsewhere), the story (the same), what has to wait for an hour or a friend; the last place goes to something for today (systems/todayIdeas.js). None stays first for more than two days.
// Data and state only (tools/test_guide.mjs). Saved in state.guide = { first: the first ten minutes are on, fed, lead: { hint id: [game days it was the first one, the last of them] } }.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { CHAPTERS } from '../data/chapters.js';
import { NEXT } from '../data/nextSteps.js';
import { VISITORS } from '../data/visitors.js';
import { holds } from './when.js';
import { chapter } from './chapter.js';
import { circusStory } from './circusStory.js';
import { cups } from './cups.js';
import { friends } from './friends.js';
import { jobHours } from './jobHours.js';
import { presentJob } from './presentJob.js';
import { scents } from './scents.js';
import { skills } from './skills.js';
import { todayIdeas } from './todayIdeas.js';
import { ready, wayTo } from './wayTo.js';
import { whereabouts } from './whereabouts.js';

const fill = { circus: () => circusStory.hint(), job: () => presentJob.who(), sit: () => skills.level('manners'), jump: () => skills.level('jump'), scent: () => scents.where(), stars: () => state.bakery.stars };   // {name} in a step's text
const words = (text) => text.replace(/\{(\w+)\}/g, (_, k) => fill[k]());
const step = (id) => NEXT.steps.find((s) => s.id === id), told = NEXT.steps.map((s) => s.when?.asked).filter(Boolean);   // quests with a hint of their own

/** Every quest that is running or can be handed in. */
function quests() {
  return Object.keys(state.friends).filter((id) => VISITORS[id] && whereabouts.about(id)).map((id) => ({ id, q: friends.quest(id), st: friends.questState(id) }))
    .filter(({ q, st }) => (st === 'active' || st === 'ready') && !told.includes(q.id))
    .map(({ id, q, st }) => { const { name } = VISITORS[id], done = st === 'ready' || friends.done(id); return { id: `quest:${q.id}`, icon: NEXT.quest.icon, short: NEXT.quest.short(name, q.title), text: done ? NEXT.quest.ready(name, q.title) : q.hint, go: { quest: id }, now: done }; });
}

/** Everything that could be said, each with its way (systems/wayTo.js) and, when it is no use going now, `when`: "in 2 hours". */
const hints = (list) => list.map((s) => { const way = wayTo(s.go); return { id: s.id, icon: s.icon, short: words(s.short), text: words(s.text), go: s.go, now: s.now, waits: s.waits, trains: s.trains || s.go?.train, way, when: way?.from ? jobHours.wait(way.from) : '' }; });
/** What a sleepy Lara can't do: a lesson, a cup, a shift. */
const weary = (h) => cups.tired() && !!(h.trains || h.go?.cup || h.go?.shift);
const rank = (h) => (h.waits ? 5 : weary(h) ? 4 : !ready(h.way) && h.go && !h.way?.open ? 4 : (h.now ? 0 : 2) + (h.way?.open || h.way?.to === state.place ? 0 : 1));

/** What a hint is called in state.guide.lead (some things for today have the name of a step). */
const key = (h) => (h.today ? `today:${h.id}` : h.id);
/** On how many game days before today was this hint the first one? */
const led = (h) => { const [n, day] = state.guide.lead[key(h)] || [0, 0]; return day === state.clock.day ? n - 1 : n; };

/** The first ten minutes are on; whoever goes their own way is left alone after the second day. */
const early = () => state.guide.first && state.clock.day <= NEXT.firstDays;

export const guide = {
  init() {
    bus.on('lara:eat', (e) => { if (e.meal || e.snack) state.guide.fed = true; });
    bus.on('bowl:done', (type) => { if (type === 'food_bowl') state.guide.fed = true; });
    bus.on('train:done', () => { const [day, n] = state.guide.drill; state.guide.drill = [state.clock.day, day === state.clock.day ? n + 1 : 1]; });
  },
  /** The first ten minutes: the hint whose thing glows now, or null once she has been stroked, has eaten, learned Sit and dug. */
  first() {
    if (!early()) { state.guide.first = false; return null; }
    const id = NEXT.first.find((x) => !holds(step(x).done));
    if (!id) state.guide.first = false;
    return id ? hints([step(id)])[0] : null;
  },
  /** This hint is the first one today: written down, so it steps back after two days. What is not told any more is forgotten. */
  leads(h) {
    const { lead } = state.guide, now = new Set([...steps(), ...ideas()].map(key)), day = state.clock.day, k = key(h);
    for (const old of Object.keys(lead)) if (!now.has(old)) delete lead[old];
    if (lead[k]?.[1] !== day) lead[k] = [(lead[k]?.[0] || 0) + 1, day];
  },
};

/** Every step that is true now, best first; one a skill is enough. */
function steps() {
  const list = hints(NEXT.steps.flatMap((s) => (s.id === 'quests' ? quests() : holds(s.when) && !holds(s.done) ? [s] : [])));
  const start = early() ? list.filter((h) => NEXT.first.includes(h.id)) : [], rest = list.filter((h) => !start.includes(h));
  return [...start, ...rest.sort((a, b) => rank(a) - rank(b))].filter((h, i, l) => !h.trains || l.findIndex((x) => x.trains === h.trains) === i);
}
/** Something for today, once the first days are over, or as soon as everything else has to wait. */
const ideas = () => (state.clock.day >= NEXT.ideasFrom || steps().every((s) => s.waits) ? hints(todayIdeas()).map((h) => ({ ...h, today: true })) : []);

/** Nothing left to do today? Only things that wait for another day are on the list. */
export const doneForToday = () => !mainHint() && (state.clock.day >= NEXT.ideasFrom ? nextSteps() : steps()).every((s) => s.waits);

/** Today's main thing as a hint (systems/chapter.js): the first one until it is done, or the second one while it still has to wait for hours. It stands for the hint that says the same (its `same`). */
const SAME = { circus: 'circus', big: 'big', close: 'close', keep: 'scent', again: 'party', puppet: 'puppet', cardcup: 'card_cup', newcup: 'card_cup', cup: 'show', battle: 'battle' };
export function mainHint() {
  const t = !early() && chapter.today();
  if (!t || t.done) return null;
  const quest = ['own', 'done', 'quest', 'ask'].includes(t.kind) && t.id.slice(t.id.indexOf('/') + 1);
  return { ...hints([{ id: t.step || (quest ? `quest:${quest}` : t.kind === 'party' ? t.id : SAME[t.kind] || `today:${t.kind}`), icon: t.icon, short: t.short, text: t.text, go: t.go }])[0], main: true };
}

/** The hints to show now, first things first: [{ id, icon, short, text, go, way, when }]. One place is kept for something she can do today; what has to wait for an hour stands behind it. */
export function nextSteps() {
  const all = steps(), trained = all.slice(0, NEXT.show).map((s) => s.trains), today = ideas().filter((i) => !i.trains || !trained.includes(i.trains));
  const lead = mainHint(), other = (h) => !lead || (h.id !== lead.id && !(lead.id === 'puppet' && h.id === 'puppets')), show = NEXT.show - (lead ? 1 : 0), able = today.filter(other);
  const own = all.filter(other).slice(0, able.length ? show - 1 : show), list = [...own, ...able.slice(0, show - own.length)], later = (h) => !early() && rank(h) > 3;
  const sorted = [...list.filter((h) => !later(h)), ...list.filter(later)], [a, b] = sorted;
  const rest = !early() && b && !b.waits && led(a) >= NEXT.stale && led(b) < led(a) ? [b, a, ...sorted.slice(2)] : sorted;
  if (lead) return (lead.way?.from - state.clock.minutes >= CHAPTERS.late || weary(lead)) && rest[0] && !later(rest[0]) ? [rest[0], lead, ...rest.slice(1)] : [lead, ...rest];
  return !early() && chapter.today()?.done ? [...rest.slice(0, NEXT.show - 1), ...hints([{ id: 'evening', ...CHAPTERS.evening, go: { bed: true }, waits: true }])] : rest;
}
