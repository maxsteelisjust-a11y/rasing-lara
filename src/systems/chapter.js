// The main thing of the day (docs/STORY_DAYS.md, words and numbers: data/chapters.js): picked in the morning from everything that is possible, big ones first, those waiting longest first. It stays first in What next?
// until it is done, and is there again tomorrow if it was not. Nothing is taken away: whatever else is ready can be done all the same; a big moment of any kind is today's chapter too.
// Data and state only (tools/test_chapters.mjs). Saved in state.chapter { day, key ('big:vox_lights'), done (what it was in the end), card: the day the card was shown, told: the diary line's day,
// since: { key: first day possible }, led: { key: mornings it was the main one }, been: places she has seen }.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { DAY } from '../core/clock.js';
import { isOn, liveIds } from '../core/content.js';
import { CHAPTERS as C } from '../data/chapters.js';
import { ACTS } from '../data/acts.js';
import { BIG_SCENES } from '../data/bigScenes.js';
import { STORY } from '../data/circusStory.js';
import { CLOSE_QUESTS } from '../data/closeFriends.js';
import { CROSS_SCENES } from '../data/crossScenes.js';
import { CUPS } from '../data/cups.js';
import { GROUP_EVENTS } from '../data/groupEvents.js';
import { MEETINGS } from '../data/meetings.js';
import { NEXT } from '../data/nextSteps.js';
import { ROOMS } from '../data/rooms.js';
import { SKILLS } from '../data/skills.js';
import { VISITORS } from '../data/visitors.js';
import { ready, wayTo } from './wayTo.js';
import { acts } from './acts.js';
import { battles } from './battles.js';
import { bigScenes } from './bigScenes.js';
import { cardCup } from './cardCup.js';
import { circusStory } from './circusStory.js';
import { crossover } from './crossover.js';
import { cups } from './cups.js';
import { curio } from './curio.js';
import { friends } from './friends.js';
import { groupEvents } from './groupEvents.js';
import { meetings } from './meetings.js';
import { memories } from './memories.js';
import { places } from './places.js';
import { presentJob } from './presentJob.js';
import { puppetShows } from './puppetShows.js';
import { scents } from './scents.js';
import { skills } from './skills.js';
import { talks } from './talks.js';
import { whereabouts } from './whereabouts.js';

const S = () => state.chapter;
const known = () => Object.keys(state.friends).filter((id) => VISITORS[id] && whereabouts.about(id));
const questers = (st) => known().filter((id) => friends.questState(id) === st);
const isClose = (id) => CLOSE_QUESTS[id] && friends.quest(id)?.id === CLOSE_QUESTS[id].id;
const quest = (id) => { const at = id.indexOf('/'); return { who: id.slice(0, at), q: VISITORS[id.slice(0, at)]?.quests?.find((x) => x.id === id.slice(at + 1)) }; };
const named = (who) => { const q = friends.quest(who); return `${who}/${q.id}`; };

/** Can this running quest be done today? */
function near(who) {
  const n = friends.quest(who).need, f = friends.of(who), left = (k) => n[k] - (f.count || 0);
  if (n.skill) return n.level - skills.level(n.skill) <= C.near.skill;
  if (n.craft) return curio.crafts().some((c) => !c.why);
  if (n.dig) return true;
  for (const k of ['serve', 'great', 'clean', 'goose', 'act']) if (n[k] !== undefined) return left(k) <= C.near.count;
  return true;
}

/** What is possible, kind by kind: the ids, where it leads, and its words. */
const KIND = {
  meet: { ids: () => meetings.waiting().filter((id) => { const t = MEETINGS[id].trigger; return !MEETINGS[id].locked && places.open(t.zone) && meetings.ready(id, { place: t.zone, prop: t.prop }); }), go: (id) => ({ meet: id }), of: (id) => ({ who: [MEETINGS[id].who, MEETINGS[id].also].filter(Boolean).map((w) => VISITORS[w].name).join(' and '), place: ROOMS[MEETINGS[id].trigger.zone].name, step: NEXT.steps.find((s) => s.go?.meet === id)?.id }) },
  circus: { ids: () => (circusStory.hint() ? [circusStory.scene().id] : []), go: () => ({ story: true }), of: (id) => ({ title: STORY.find((s) => s.id === id)?.title }) },
  big: { ids: () => (bigScenes.spent() ? [] : known().map((who) => bigScenes.owed(who)).filter((id) => id && places.open(bigScenes.place(id)))), go: (id) => ({ big: BIG_SCENES[id].who }), of: (id) => ({ who: VISITORS[BIG_SCENES[id].who].name, title: BIG_SCENES[id].title }) },
  cross: { ids: () => (bigScenes.spent() || state.cross.day === state.clock.day ? [] : Object.keys(CROSS_SCENES).filter((id) => !crossover.seen(id) && crossover.ready(id) && crossover.cast(id).every((who) => !bigScenes.owed(who) && !presentJob.can(who)) && crossover.from(id) !== null)), go: (id) => ({ cross: id }), of: (id) => ({ title: CROSS_SCENES[id].title, place: ROOMS[CROSS_SCENES[id].place].name }) },
  place: { ids: () => C.places.filter((id) => !S().been.includes(id) && places.open(id)), go: (id) => ({ to: id }), of: (id) => ({ place: ROOMS[id].name }) },
  own: { ids: () => (bigScenes.spent() ? [] : [...questers('ready'), ...questers('active').filter(near)].filter(isClose).map(named)), go: (id) => ({ quest: quest(id).who }) },   // a 6-heart quest: its scene is the day's big one
  party: { ids: () => liveIds(GROUP_EVENTS).filter((id) => !groupEvents.of(id).count && groupEvents.ready(id)), go: (id) => ({ party: id }), of: (id) => ({ title: GROUP_EVENTS[id].name, icon: GROUP_EVENTS[id].icon }) },
  keep: { ids: () => (scents.today()?.thing ? [scents.today().thing] : []), go: () => ({ scent: true }), of: () => ({}) },
  close: { ids: () => questers('new').filter(isClose).map(named), go: (id) => ({ friend: quest(id).who, ask: 'quest' }) },
  done: { ids: () => questers('ready').filter((id) => !isClose(id)).map(named), go: (id) => ({ quest: quest(id).who }) },
  quest: { ids: () => questers('active').filter((id) => !isClose(id) && near(id)).map(named), go: (id) => ({ quest: quest(id).who }) },
  again: { ids: () => liveIds(GROUP_EVENTS).filter((id) => groupEvents.of(id).count && groupEvents.ready(id)), go: (id) => ({ party: id }), of: (id) => ({ title: GROUP_EVENTS[id].name, icon: GROUP_EVENTS[id].icon }) },
  ask: { ids: () => questers('new').filter((id) => !isClose(id)).map(named), go: (id) => ({ friend: quest(id).who, ask: 'quest' }) },
  talk: { ids: () => known().filter((who) => friends.of(who).talkDay !== state.clock.day && talks.next(who)).map((who) => `${who}/${talks.next(who)}`), go: (id) => ({ friend: id.split('/')[0], ask: 'chat' }), of: (id) => ({ who: VISITORS[id.split('/')[0]].name, place: whereabouts.brief(id.split('/')[0]) }) },
  puppet: { ids: () => (puppetShows.today() && puppetShows.from() < 1440 ? ['today'] : []), go: () => ({ puppets: true }), of: () => ({}) },
  newcup: { ids: () => (cardCup.waiting() && !state.cardCup.day ? ['first'] : []), go: () => ({ cardCup: true }), of: () => ({}) },
  cardcup: { ids: () => (cardCup.waiting() && state.cardCup.day && !cardCup.tried() ? ['today'] : []), go: () => ({ cardCup: true }), of: () => ({}) },
  act: { ids: () => acts.ids().filter((id) => !acts.lock(id) && !acts.away(id) && acts.of(id).day !== state.clock.day), go: () => ({ to: 'circus_stage', at: 'dock:acts' }), of: (id) => ({ who: VISITORS[ACTS[id].who].name, title: ACTS[id].name }) },
  cup: { ids: () => cups.skills().flatMap((s) => { const c = Object.keys(CUPS).find((x) => !cups.won(s, x)); return c && skills.level(s) > 0 && !cups.lock(s, c) ? [`${s}/${c}`] : []; }), go: (id) => ({ cup: id.split('/')[0] }), of: (id) => ({ title: CUPS[id.split('/')[1]].name, place: SKILLS[id.split('/')[0]].short }) },
  battle: { ids: () => battles.ids().filter((x) => !battles.blocked(x) && battles.of(x).winDay !== state.clock.day && battles.steps(x).some((s) => !s.beaten)), go: () => ({ open: 'battle' }), of: (id) => ({ who: VISITORS[id].name }) },
  walk: { ids: () => known().filter((who) => friends.of(who).talkDay !== state.clock.day && whereabouts.talk(who)), go: (who) => ({ friend: who, ask: 'chat' }), of: (who) => ({ who: VISITORS[who].name, place: whereabouts.brief(who) }) },
};
const wordsOf = (kind, id) => (KIND[kind].of ? KIND[kind].of(id) : (({ who, q }) => ({ who: VISITORS[who].name, title: q.title, hint: q.hint }))(quest(id)));
const ASKED = ['own', 'close', 'done', 'quest', 'ask'];   // of these the friend goes first whose last finished quest is the longest ago
const split = (key) => { const at = key.indexOf(':'); return [key.slice(0, at), key.slice(at + 1)]; };
const isBig = (key) => !!C.kinds[split(key)[0]]?.big;
const patience = (key) => { const [kind, id] = split(key), k = C.kinds[kind]; return (BIG_SCENES[id]?.hearts === 10 && k.last) || k.patient || 0; };
const fill = (text, w) => text.replace(/\{(\w+)\}/g, (name, k) => w[k] ?? name);

export const chapter = {
  init() {
    S().been ||= C.places.filter((id) => places.open(id));   // an old save has seen what is open
    const did = (kind, id) => this.did(`${kind}:${id}`);
    bus.on('meeting:done', (e) => did('meet', e.id));
    bus.on('circus:story', (e) => did('circus', e.id));
    bus.on('bigscene:done', (e) => did('big', e.id));
    bus.on('cross:done', (e) => did('cross', e.id));
    bus.on('party:over', (e) => did(e.first ? 'party' : 'again', e.id));
    bus.on('scent:found', (e) => did('keep', e.id));
    bus.on('quest:done', (e) => { for (const kind of ['own', 'done', 'quest']) did(kind, `${e.id}/${e.quest}`); });
    bus.on('quest:beat', (e) => { for (const kind of ['own', 'quest']) did(kind, named(e.id)); });   // a find and its moment
    bus.on('quest:accepted', (e) => { const id = typeof e === 'string' ? e : e?.id; if (id && friends.quest(id)) for (const kind of ['close', 'ask']) did(kind, named(id)); });
    bus.on('visitor:talk', (e) => { this.did(`talk:${e.id}/`); did('walk', e.id); });
    bus.on('place:changed', (place) => this.sees(place));
    bus.on('night:falls', () => this.night());
    bus.on('clock:newDay', () => this.today());
  },

  /** Minutes until it can be done; 0 = now, a day and more = not today. */
  wait(key) { const [kind, id] = split(key), w = wayTo(KIND[kind].go(id)); return !w || w.shut ? DAY : w.open || ready(w) ? 0 : w.from - state.clock.minutes; },
  /** Everything that is possible today, best first: ['big:vox_lights', …]. Keeps count of since when. */
  possible() {
    const c = S(), order = Object.keys(C.kinds), all = order.flatMap((kind) => KIND[kind].ids().map((id) => `${kind}:${id}`)), day = state.clock.day;
    for (const k of Object.keys(c.since)) if (!all.includes(k)) delete c.since[k];
    for (const k of Object.keys(c.led)) if (!all.includes(k)) delete c.led[k];
    for (const k of all) c.since[k] ??= day;
    const worth = (k) => { const v = C.kinds[split(k)[0]]; return (v.big ? 0 : v.small ? 2 : 1) + ((c.led[k] || 0) >= C.tries ? 0.5 : 0); }, rank = (k) => order.indexOf(split(k)[0]), age = (k) => (ASKED.includes(split(k)[0]) ? friends.of(quest(split(k)[1]).who).questDay : c.since[k] + patience(k)), wait = new Map(all.map((k) => [k, this.wait(k)])), late = (k) => (wait.get(k) >= C.late ? 1 : 0);
    return all.filter((k) => state.clock.minutes + wait.get(k) < DAY).sort((a, b) => worth(a) - worth(b) || late(a) - late(b) || (C.kinds[split(a)[0]].small ? rank(a) - rank(b) || age(a) - age(b) : age(a) - age(b) || rank(a) - rank(b)));
  },

  /** Today's main thing: { key, kind, id, big, done, icon, short, text, go }, or null (nothing at all, or day 1). */
  today() {
    const c = S(), day = state.clock.day;
    if (c.day !== day) { this.night(); Object.assign(c, { day, key: null, done: null }); }
    if (c.done) return { key: c.done, big: isBig(c.done), done: true };
    const now = c.key && (() => { const [kind, id] = split(c.key); return KIND[kind]?.ids().includes(id); })();
    if (!now) this.pick();
    return c.key ? this.look(c.key) : null;
  },
  pick() {
    const c = S(), was = c.key, [kind, id] = was ? split(was) : [];
    if (kind === 'quest' && KIND.done.ids().includes(id)) { c.key = `done:${id}`; return; }   // it is ready to be handed in: the same thing
    if (kind && (C.kinds[kind].small || C.kinds[kind].gone || (kind === 'talk' && state.talks.told.includes(id.split('/')[1])))) { this.closed(was); return; }   // a small thing is done when it is not there any more
    const key = this.possible()[0] || null;
    if (key === was) return;
    c.key = key;
    if (key) c.led[key] = (c.led[key] || 0) + 1;
  },
  look(key) {
    const [kind, id] = split(key), k = C.kinds[kind], w = wordsOf(kind, id), s = NEXT.steps.find((x) => x.id === (w.step || k.step)), v = s || k;
    return { key, kind, id, big: !!k.big, done: false, step: s?.id, icon: fill(v.icon || '📖', w), short: fill(v.short, w), text: fill(v.text, w), go: KIND[kind].go(id) };
  },
  /** Is this the main thing, and still to come? */
  is(key) { const t = this.today(); return !!t && !t.done && t.key === key; },
  /** Is today's main thing still to come? (her needs take their time then) */
  open() { const t = this.today(); return !!t && !t.done; },

  /** Something of the story happened: the main thing itself (a key that ends in ':' or '/' stands for all of its kind), or a big moment of any kind. */
  did(key) {
    const c = S();
    if (c.day !== state.clock.day) this.today();
    const own = !!c.key && (/[:/]$/.test(key) ? c.key.startsWith(key) : c.key === key);   // not today(): the thing itself is not possible any more by now
    if (!c.done && (own || isBig(key))) this.closed(own ? c.key : key);
  },
  closed(key) {
    Object.assign(S(), { done: key, line: this.line(key) });
    memories.main(this.who(key));   // she dreams of it tonight
    bus.emit('chapter:done', { key, big: isBig(key) });
  },
  /** She sees a place for the first time. */
  sees(place) {
    if (S().been.includes(place)) return;
    S().been.push(place);
    if (C.places.includes(place)) this.did(`place:${place}`);
  },

  /** The friend it is about, or null. */
  who(key) {
    const [kind, id] = split(key), first = id.split('/')[0];
    return { meet: () => MEETINGS[id].who, circus: () => 'pierrot', puppet: () => 'pierrot', big: () => BIG_SCENES[id].who, cross: () => CROSS_SCENES[id].here[0], act: () => ACTS[id].who }[kind]?.() || (VISITORS[first] ? first : null);
  },
  /** What the diary says about it. */
  line(key) {
    const [kind, id] = split(key);
    return fill(C.kinds[kind].diary, wordsOf(kind, id));
  },
  /** She goes to sleep (or the day is over): one line in the diary, ui/dayCard.js writes it. */
  night() { const text = this.tell(); if (text) bus.emit('chapter:told', text); },
  /** Good night: the diary line of a day that had its chapter, once (or null). */
  tell() {
    const c = S();
    if (!c.done || !c.line || c.told === c.day) return null;
    c.told = c.day;
    return C.diary(c.day, c.line);
  },
};
