// Repairs a loaded save (core/save.js calls it once after loading): ids that no longer exist go, broken numbers and lists get a safe value.
import { state, freshState } from './state.js';
import { ACCESSORIES } from '../data/accessories.js';
import { FURNITURE } from '../data/furniture.js';
import { RECIPES } from '../data/recipes.js';
import { TOYS } from '../data/toys.js';
import { CHAPTERS } from '../data/chapters.js';
import { ROOMS } from '../data/rooms.js';
import { settings } from './settings.js';
import { SKILLS, trailCap } from '../data/skills.js';
import { SCENTS, KEEPSAKES } from '../data/scents.js';
import { TRICKS, TIMES } from '../data/tricks.js';
import { HABITS } from '../data/habits.js';
import { CARE } from '../data/odin.js';
import { HOUSE } from '../data/rooms.js';
import { CUPS, skillCap } from '../data/cups.js';
import { CIRCUS_ID, CIRCUS_CUPS } from '../data/circusCups.js';
import { CARDS } from '../data/cards.js';
import { CARD_CUP } from '../data/cardCup.js';
import { CARD_PAGES } from '../data/cardPages.js';
import { PICK } from '../data/reveals.js';
import { MATS, POWERS } from '../data/duels.js';
import { CARE_DAYS } from '../data/careDays.js';
import { FOES, STEPS } from '../data/duelFoes.js';
import { FINDS } from '../data/loot.js';
import { VISITORS } from '../data/visitors.js';
import { MEETINGS } from '../data/meetings.js';
import { BIG_SCENES } from '../data/bigScenes.js';
import { CROSS_SCENES } from '../data/crossScenes.js';
import { BLOOPERS } from '../data/bloopers.js';
import { presents } from '../systems/presents.js';
import { GROUP_EVENTS } from '../data/groupEvents.js';
import { JOBS } from '../data/presentJob.js';
import { PIECES, STARS, CAP } from '../data/bakery.js';
import { NOODLE_BAR } from '../data/noodleBar.js';
import { ACTS } from '../data/acts.js';
import { FOLK } from '../data/townsfolk.js';
import { HOME_SPOTS, COSY } from '../data/homeSpots.js';
import { DREAMS, MEMORY_KEEP } from '../data/bedtime.js';
import { VISITS } from '../data/visits.js';
import { ECONOMY } from '../data/economy.js';
import { STORY } from '../data/circusStory.js';
import { TALKS } from '../data/talks.js';
import { MOMENTS } from '../data/circusMoments.js';
import { NOTES } from '../data/residentLines.js';

const FRIEND_DEFAULTS = { points: 0, met: false, from: 0, quest: 0, questOn: false, questDay: 0, questN: 0, questDigs: 0, questBeat: 0, count: 0, talkDay: 0, giftDay: 0, playDay: 0 };

export const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

export function sanitize() {
  const n = state.lara.needs;
  for (const k of Object.keys(n)) if (!Number.isFinite(n[k])) n[k] = 60;
  for (const [slot, id] of Object.entries(state.lara.wear)) if (id && !ACCESSORIES[id]) state.lara.wear[slot] = null;
  state.bag.accessories = state.bag.accessories.filter((id) => ACCESSORIES[id]);
  state.bag.furniture = state.bag.furniture.filter((id) => FURNITURE[id]);
  state.bag.toys = state.bag.toys.filter((id) => TOYS[id]);
  state.bag.recipes = Array.isArray(state.bag.recipes) ? state.bag.recipes.filter((id) => RECIPES[id]) : [];
  if (state.bakery.stars >= CAP.stars && !state.bag.accessories.includes(CAP.id)) state.bag.accessories.push(CAP.id);   // earned before the cap existed
  const shop = state.shop;
  shop.shelf = Array.isArray(shop.shelf) ? shop.shelf : [];
  shop.seen = Array.isArray(shop.seen) ? shop.seen : [];
  shop.curio = shop.curio === true || Object.keys(state.bag.finds).some((id) => FINDS[id] && state.bag.finds[id] > 0);
  if (!isObj(state.lara.toyLove)) state.lara.toyLove = {};
  if (state.lara.favToy && !TOYS[state.lara.favToy]) state.lara.favToy = null;
  for (const [id, f] of Object.entries(state.friends)) {
    if (!VISITORS[id] || !isObj(f)) { delete state.friends[id]; continue; }
    for (const [k, v] of Object.entries(FRIEND_DEFAULTS)) if (typeof f[k] !== typeof v) f[k] = v;
    if (!Number.isFinite(f.points) || f.points < 0) f.points = 0;
    if (!Number.isFinite(f.quest) || f.quest < 0) f.quest = 0;
    if (!Number.isFinite(f.questBeat) || f.questBeat < 0) f.questBeat = 0;
    if (!Array.isArray(f.scenes)) f.scenes = [];
    f.questFound = Array.isArray(f.questFound) ? [...new Set(f.questFound.filter(Number.isInteger))] : [];
    if (!isObj(f.given)) f.given = {};
  }
  if (!Number.isFinite(state.stats.digs)) state.stats.digs = 0;
  state.meetings.done = [...new Set((Array.isArray(state.meetings.done) ? state.meetings.done : []).filter((id) => MEETINGS[id]))];
  state.meetings.again = (Array.isArray(state.meetings.again) ? state.meetings.again : []).filter((id) => MEETINGS[id]?.again && state.meetings.done.includes(id));
  for (const [id, v] of Object.entries(state.lara.toyLove)) if (!TOYS[id] || !Number.isFinite(v)) delete state.lara.toyLove[id];
  state.lara.lightsOut = state.lara.lightsOut === true;
  state.memories = (Array.isArray(state.memories) ? state.memories : []).filter((m) => isObj(m) && DREAMS[m.id] && Number.isFinite(m.day)).slice(0, MEMORY_KEEP);
  if (!isObj(state.home)) state.home = {};
  for (const picks of Object.values(state.home)) for (const [slot, id] of Object.entries(picks || {})) if (!FURNITURE[id]) delete picks[slot];
  if (!Number.isFinite(state.clock.minutes)) state.clock.minutes = 480;
  settings.clean();
  if (!Object.hasOwn(MATS, state.settings.duelMat)) state.settings.duelMat = 'quilt';
  if (!isObj(state.cups)) state.cups = {};
  for (const [id, rec] of Object.entries(state.cups)) {
    if ((!SKILLS[id] && id !== CIRCUS_ID) || !isObj(rec)) { delete state.cups[id]; continue; }   // a skill's dog-show cups, or the circus ladder
    for (const [cup, r] of Object.entries(rec)) {
      if (!(id === CIRCUS_ID ? CIRCUS_CUPS : CUPS)[cup] || !isObj(r)) { delete rec[cup]; continue; }
      r.best = Number.isFinite(r.best) ? Math.min(3, Math.max(0, Math.floor(r.best))) : 0;
      r.runs = Number.isFinite(r.runs) ? Math.max(0, Math.floor(r.runs)) : 0;
      r.prize = r.prize === true;
    }
  }
  cleanScents();
  cleanTricks();
  cleanOdin();
  for (const [id, s] of Object.entries(state.skills)) {
    if (!SKILLS[id] || !isObj(s)) { delete state.skills[id]; continue; }
    s.level = Number.isFinite(s.level) ? Math.min(SKILLS[id].trails ? trailCap(id, state.scents.n) : skillCap(state.cups[id]), Math.max(0, Math.floor(s.level))) : 0;
    s.xp = Number.isFinite(s.xp) && s.xp > 0 ? s.xp : 0;
  }
  for (const id of Object.keys(SKILLS)) state.skills[id] ||= { level: 0, xp: 0 };
  const c = state.cards;
  for (const [id, n] of Object.entries(c.owned)) if (!CARDS[id] || !(n > 0)) delete c.owned[id];
  c.seen = (Array.isArray(c.seen) ? c.seen : []).filter((id) => CARDS[id]);
  if (!Number.isFinite(c.pity)) c.pity = 0;
  const decks = Array.isArray(c.decks) ? c.decks : [];                     // which cards may be in a deck is checked when it is used (systems/decks.js)
  c.decks = freshState().cards.decks.map((d, i) => (isObj(decks[i]) && Array.isArray(decks[i].cards) ? { auto: decks[i].auto !== false, cards: decks[i].cards.filter((id) => CARDS[id]) } : d));
  if (!c.decks[c.deck]) c.deck = 0;
  if (!isObj(c.packs)) c.packs = {};
  for (const k of ['day', 'today', 'opened']) c.packs[k] = Number.isFinite(c.packs[k]) ? Math.max(0, Math.floor(c.packs[k])) : 0;
  c.packs.gone = (Array.isArray(c.packs.gone) ? c.packs.gone : []).filter((id, i, all) => CARDS[id]?.shop && all.indexOf(id) === i);
  c.picks = (Array.isArray(c.picks) ? c.picks : []).filter((p) => isObj(p) && Array.isArray(p.ids)).map((p) => ({ ...p, ids: p.ids.filter((id) => CARDS[id]) })).filter((p) => (p.ids.length || p.why === 'shiny') && PICK.why[p.why] && (!p.who || FOES[p.who]) && (p.why !== 'cup' || CARD_CUP.ranks[p.rank]));
  c.shiny = (Array.isArray(c.shiny) ? c.shiny : []).filter((id, i, all) => CARDS[id] && all.indexOf(id) === i);
  c.pages = (Array.isArray(c.pages) ? c.pages : []).filter((id, i, all) => CARD_PAGES[id] && all.indexOf(id) === i);
  cleanCup();
  cleanGuide();
  cleanCircus();
  if (!Object.hasOwn(POWERS, c.hero)) c.hero = 'cuddle';
  state.duels.lesson = state.duels.lesson === true;
  if (!isObj(state.duels.cards)) state.duels.cards = {};
  for (const k of ['day', 'today']) state.duels.cards[k] = Number.isFinite(state.duels.cards[k]) ? Math.max(0, Math.floor(state.duels.cards[k])) : 0;
  if (!isObj(state.duels.foes)) state.duels.foes = {};
  for (const [id, f] of Object.entries(state.duels.foes)) {
    if (!FOES[id] || !isObj(f)) { delete state.duels.foes[id]; continue; }
    for (const k of ['best', 'wins', 'losses', 'winDay', 'loseDay']) f[k] = Number.isFinite(f[k]) ? Math.max(0, Math.floor(f[k])) : 0;
    f.best = Math.min(f.best, STEPS.length);
    f.lost = Object.fromEntries(Object.entries(isObj(f.lost) ? f.lost : {}).filter(([step, n]) => STEPS[step] && Number.isInteger(n) && n > 0));
    f.again = (Array.isArray(f.again) ? f.again : []).filter((step, i, all) => Number.isInteger(step) && step >= 0 && step < f.best && all.indexOf(step) === i);
  }
  if (!isObj(state.careDays)) state.careDays = {};
  const cd = state.careDays;
  for (const k of ['day', 'good']) cd[k] = Number.isFinite(cd[k]) ? Math.max(0, Math.floor(cd[k])) : 0;
  cd.did = (Array.isArray(cd.did) ? cd.did : []).filter((id, i, all) => CARE_DAYS.jobs.some((j) => j.id === id) && all.indexOf(id) === i);
  const b = state.bakery;
  for (const k of ['shifts', 'points', 'stars', 'day', 'today']) b[k] = Number.isFinite(b[k]) ? Math.max(0, Math.floor(b[k])) : 0;
  b.stars = Math.min(b.stars, STARS.length);
  b.last = (Array.isArray(b.last) ? b.last : []).filter((id) => FOLK[id]);
  if (!isObj(b.served)) b.served = {};
  for (const [id, day] of Object.entries(b.served)) if (!VISITORS[id] || !Number.isFinite(day)) delete b.served[id];
  if (!PIECES[b.special.id]) b.special = { day: 0, id: null, berry: false };
  if (!Number.isFinite(b.sign.day)) b.sign.day = 0;
  const nb = state.noodle;
  nb.shifts = Number.isFinite(nb.shifts) ? Math.max(0, Math.floor(nb.shifts)) : 0;
  for (const k of ['day', 'today']) nb[k] = Number.isFinite(nb[k]) ? Math.max(0, Math.floor(nb[k])) : 0;
  if (!Array.isArray(state.unlocked.rooms)) state.unlocked.rooms = ['bedroom'];
  state.skillHint = state.skillHint === true;
  for (const k of ['cards', 'poor', 'tips']) state.help[k] = Object.fromEntries(Object.entries(isObj(state.help[k]) ? state.help[k] : {}).filter(([, n]) => Number.isFinite(n) && n >= 0));
  nb.last = (Array.isArray(nb.last) ? nb.last : []).filter((id) => FOLK[id]);
  if (!NOODLE_BAR.pieces[nb.special.id]) nb.special = { day: 0, id: null, berry: false };
  for (const k of ['noted', 'told']) nb.sign[k] = nb.sign[k] === true;
  if (!isObj(state.acts)) state.acts = {};
  for (const [id, a] of Object.entries(state.acts)) {
    if (!ACTS[id] || !isObj(a)) { delete state.acts[id]; continue; }
    for (const k of ['day', 'today', 'friendDay']) a[k] = Number.isFinite(a[k]) ? Math.max(0, Math.floor(a[k])) : 0;
    a.best = ACTS[id].levels.map((_, i) => (Number.isFinite(a.best?.[i]) ? Math.min(3, Math.max(0, Math.floor(a.best[i]))) : 0));
  }
  for (const k of ['day', 'count']) state.puppets[k] = Number.isFinite(state.puppets[k]) ? Math.max(0, Math.floor(state.puppets[k])) : 0;
  if (!Number.isFinite(state.reel.day)) state.reel.day = 0;
  state.reel.got = [...new Set((Array.isArray(state.reel.got) ? state.reel.got : []).filter((id) => BLOOPERS[id]))];
  for (const k of ['got', 'tell']) state.presents[k] = [...new Set((Array.isArray(state.presents[k]) ? state.presents[k] : []).filter((id) => presents.item(id)))];
  if (!isObj(state.events)) state.events = {};
  for (const [id, e] of Object.entries(state.events)) {
    if (!GROUP_EVENTS[id] || !isObj(e)) { delete state.events[id]; continue; }
    for (const k of ['day', 'count']) e[k] = Number.isFinite(e[k]) ? Math.max(0, Math.floor(e[k])) : 0;
    e.told = e.told === true;
  }
  if (!Number.isFinite(state.cookie.day)) state.cookie.day = 0;
  if (!isObj(state.burrow) || !(state.burrow.n >= 0) || !Number.isFinite(state.burrow.day)) state.burrow = { n: 0, day: 0 };
  if (!isObj(state.cosy)) state.cosy = {};
  for (const [id, c] of Object.entries(state.cosy)) {
    if (!HOME_SPOTS[id] || !isObj(c) || !(c.n > 0) || !Number.isFinite(c.day)) { delete state.cosy[id]; continue; }
    c.n = Math.min(COSY.most, c.n);
  }
  const vs = state.visits, whole = (n) => (Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0);
  vs.day = whole(vs.day);
  if (!isObj(vs.who)) vs.who = {};
  for (const [id, r] of Object.entries(vs.who)) {
    if (!VISITS[id] || !isObj(r)) { delete vs.who[id]; continue; }
    for (const k of ['asked', 'seen', 'n']) r[k] = whole(r[k]);
  }
  const at = state.clock.day * 1440 + state.clock.minutes, on = vs.now;   // a visit going on: someone real, and never longer than a visit lasts
  vs.now = isObj(on) && VISITS[on.who]?.versions[on.v] && Number.isFinite(on.until) ? { who: on.who, v: on.v, until: Math.min(on.until, at + ECONOMY.visits.stay), met: on.met === true, way: on.way === true } : null;
  const nt = state.notices;
  for (const k of ['trick', 'cup']) nt[k] = whole(nt[k]);
  for (const k of ['said', 'last']) if (!isObj(nt[k])) nt[k] = {};
  const j = state.job;
  for (const k of ['on', 'turned', 'done']) j[k] = j[k] === true;
  for (const k of ['day', 'today']) j[k] = Number.isFinite(j[k]) ? Math.max(0, Math.floor(j[k])) : 0;
  j.got = [...new Set((Array.isArray(j.got) ? j.got : []).filter((id) => JOBS[id] || id === 'baker'))];
  if (!Number.isFinite(state.stories.day)) state.stories.day = 0;
  state.stories.seen = [...new Set((Array.isArray(state.stories.seen) ? state.stories.seen : []).filter((id) => BIG_SCENES[id]))];
  if (!isObj(state.cross)) state.cross = {};
  const x = state.cross;   // the friends and each other
  Object.assign(x, { day: whole(x.day), seen: [...new Set((Array.isArray(x.seen) ? x.seen : []).filter((id) => CROSS_SCENES[id]))], heard: Object.fromEntries(Object.entries(isObj(x.heard) ? x.heard : {}).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.filter(Number.isInteger)])) });
  if (!isObj(state.talks)) state.talks = {};
  const t = state.talks, pairs = (v, ok) => Object.fromEntries(Object.entries(isObj(v) ? v : {}).filter(([, y]) => ok(y)));   // what friends told her
  Object.assign(t, { told: [...new Set((Array.isArray(t.told) ? t.told : []).filter((id) => TALKS[id]))], heard: pairs(t.heard, (y) => Array.isArray(y) && y.every(Number.isInteger)), today: pairs(t.today, (y) => isObj(y) && Number.isFinite(y.day) && Number.isFinite(y.n)) });
  for (const [id, n] of Object.entries(state.bag.finds)) if (!FINDS[id] || !(n > 0)) delete state.bag.finds[id];
}

/** The circus's two: the story, the ticket, what was noted and heard. */
function cleanCircus() {
  if (!isObj(state.circus)) state.circus = {};
  const c = state.circus, n = (v, most = Infinity) => (Number.isFinite(v) ? Math.min(most, Math.max(0, Math.floor(v))) : 0), old = (v) => (isObj(v) ? v : {});
  const s = old(c.story), t = old(c.ticket), m = old(c.moment), scene = n(s.n, STORY.length);
  c.story = { n: scene, part: n(s.part, Math.max(0, (STORY[scene]?.parts.length || 1) - 1)), day: n(s.day), choice: typeof s.choice === 'string' ? s.choice : null };
  c.ticket = { n: n(t.n, ECONOMY.circus.punches), day: n(t.day), full: n(t.full), room: n(t.room, state.bag.furniture.length) };
  c.moment = { day: n(m.day), seen: (Array.isArray(m.seen) ? m.seen : []).filter((id, i, all) => MOMENTS[id] && all.indexOf(id) === i) };
  c.log = Object.fromEntries(Object.entries(old(c.log)).filter(([k, v]) => (NOTES[k] || k === 'last') && isObj(v) && Number.isFinite(v.day)));
  c.told = Object.fromEntries(Object.entries(old(c.told)).filter(([k, v]) => NOTES[k] && Number.isInteger(v)));
  c.heard = Object.fromEntries(Object.entries(old(c.heard)).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.filter(Number.isInteger)]));
}

/** Tricks a friend taught her (known ones, sensible counts) and her habits (days that have been, known kinds). */
function cleanTricks() {
  const n = (v) => (Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0);
  state.tricks = Object.fromEntries(Object.entries(isObj(state.tricks) ? state.tricks : {}).filter(([id, v]) => TRICKS[id]?.who && n(v) > 0).map(([id, v]) => [id, Math.min(TIMES.at(-1), n(v))]));
  state.habits = Object.fromEntries(Object.entries(isObj(state.habits) ? state.habits : {}).filter(([d, v]) => +d >= 0 && +d <= state.clock.day && isObj(v))
    .map(([d, v]) => [d, Object.fromEntries(Object.keys(HABITS.kinds).filter((k) => n(v[k]) > 0).map((k) => [k, Math.min(HABITS.most, n(v[k]))]))]));
}

/** Odin: a room of the house, whole numbers, needs that exist and none planned further off than its rhythm. */
function cleanOdin() {
  const fresh = freshState().odin, o = state.odin = { ...fresh, ...(isObj(state.odin) ? state.odin : {}) }, day = state.clock.day;
  if (!HOUSE.includes(o.room)) o.room = fresh.room;
  for (const k of ['day', 'well', 'fed', 'bite', 'stared', 'sweet', 'thanked', 'told', 'cares']) o[k] = Number.isFinite(o[k]) ? Math.max(0, Math.floor(o[k])) : 0;
  for (const k of ['day', 'well', 'fed', 'bite', 'stared', 'sweet', 'thanked', 'told']) o[k] = Math.min(o[k], day);
  if (!isObj(o.next)) o.next = {};
  if (o.day) for (const [id, c] of Object.entries(CARE)) o.next[id] = Number.isFinite(o.next[id]) ? Math.min(o.next[id], day + Math.max(c.every, c.first)) : day + c.first;
  if (!isObj(o.need) || !CARE[o.need.id] || !Number.isFinite(o.need.from)) o.need = null;
  o.last = (Array.isArray(o.last) ? o.last : []).filter((id) => typeof id === 'string').slice(0, 2);
  if (!isObj(o.heard)) o.heard = {};
}

/** The scents: known keepsakes once each, today's trail only if it leads somewhere (else a new one is laid). */
function cleanScents() {
  if (!isObj(state.scents)) state.scents = freshState().scents;
  const s = state.scents;
  for (const k of ['n', 'last']) s[k] = Number.isFinite(s[k]) ? Math.max(0, Math.floor(s[k])) : 0;
  s.found = (Array.isArray(s.found) ? s.found : []).filter((id, i, all) => KEEPSAKES[id] && all.indexOf(id) === i);
  s.n = Math.max(s.n, s.found.length);
  s.last = Math.min(s.last, state.clock.day);
  s.rug = s.rug === true;
  if (!isObj(s.now) || !SCENTS.zones.includes(s.now.zone) || !(s.now.thing === null || KEEPSAKES[s.now.thing]) || !Number.isFinite(s.now.day) || s.now.day > state.clock.day) s.now = null;
  if (!SCENTS.zones.includes(s.zone)) s.zone = null;
}

/** The little guide: how long each hint was the first one, [game days, the last of them]. */
function cleanGuide() {
  const ch = isObj(state.chapter) ? state.chapter : {}, whole = (n) => (Number.isInteger(n) && n > 0 ? Math.min(n, state.clock.day) : 0), key = (k) => (typeof k === 'string' && CHAPTERS.kinds[k.split(':')[0]] ? k : null);   // the main thing of the day
  const byKey = (v) => Object.fromEntries(Object.entries(isObj(v) ? v : {}).filter(([k, n]) => key(k) && Number.isInteger(n) && n > 0));
  state.chapter = { day: whole(ch.day), key: key(ch.key), done: key(ch.done), line: typeof ch.line === 'string' ? ch.line : null, card: whole(ch.card), told: whole(ch.told), since: byKey(ch.since), led: byKey(ch.led), been: Array.isArray(ch.been) ? ch.been.filter((z) => ROOMS[z]) : null };
  const g = isObj(state.guide) ? state.guide : {}, day = (n) => Number.isInteger(n) && n > 0;
  state.guide = { first: g.first === true, fed: g.fed === true, drill: Array.isArray(g.drill) && g.drill.length === 2 && g.drill.every(day) && g.drill[0] <= state.clock.day ? g.drill : [0, 0], lead: Object.fromEntries(Object.entries(isObj(g.lead) ? g.lead : {}).filter(([, v]) => Array.isArray(v) && v.length === 2 && v.every(day) && v[1] <= state.clock.day)) };
}

/** The Card Cup: a running try needs a real rank, three real friends and a sensible count, or it is dropped. */
function cleanCup() {
  if (!isObj(state.cardCup)) state.cardCup = {};
  const cup = state.cardCup, n = (v) => (Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0), foes = (list) => (Array.isArray(list) ? list : []).filter((id) => FOES[id]);
  Object.assign(cup, { day: n(cup.day), told: n(cup.told), last: foes(cup.last), won: CARD_CUP.ranks.map((_, i) => n(cup.won?.[i])) });
  const r = cup.run;
  cup.run = isObj(r) && CARD_CUP.ranks[r.rank] && foes(r.foes).length === CARD_CUP.battles && n(r.n) < CARD_CUP.battles ? { rank: r.rank, foes: foes(r.foes), n: n(r.n) } : null;
}
