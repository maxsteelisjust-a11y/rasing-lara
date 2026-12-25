// Plays the first weeks on paper with the game's own rules (no browser), as a keen player (an hour twice a day) and as a calm one (15 minutes once a day):
// what is new on each day, what the Journal says next, what a day earns and costs. `node tools/play_days.mjs [days] [games]` prints the tables of docs/PLAYTHROUGH.md in a few seconds;
// tools/test_days.mjs holds them to their promises. Outside the Christmas season. Minigame stars, battle wins and walking times are estimates, the rest is the game itself.
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = async (p) => import(pathToFileURL(path.join(root, 'src', p)).href);
globalThis.Phaser = { Scene: class {}, Math: {} };   // the cups' rules import the minigame engine; nothing of it is started here
const [{ state, freshState, replaceState }, { bus }, { clock, DAY }] = await Promise.all(['core/state.js', 'core/bus.js', 'core/clock.js'].map(load));
const S = {};
for (const f of ['friends', 'meetings', 'places', 'skills', 'cups', 'bakery', 'noodleBar', 'dig', 'packs', 'prizes', 'battles', 'bowShop', 'curio', 'needs', 'wallet', 'groupEvents', 'visits', 'bigScenes', 'crossover', 'puppetShows', 'bloopers', 'acts',
  'careDays', 'circusStory', 'ticket', 'cardCup', 'seasons', 'fridge', 'whereabouts', 'cards', 'cardPages', 'scents', 'guests', 'questBeats', 'chapter']) S[f] = (await load(`systems/${f}.js`))[f];
const { settle, initBakery } = await load('systems/shiftPay.js');
const { catchUp } = await load('core/save.js'), { morning } = await load('systems/morning.js');
const { nextSteps, guide } = await load('systems/nextSteps.js');
const D = {};
for (const [f, k] of [['economy', 'ECONOMY'], ['visitors', 'VISITORS'], ['meetings', 'MEETINGS'], ['skills', 'TRAIN'], ['skills', 'XP'], ['skills', 'SKILLS'], ['food', 'FOODS'], ['recipes', 'RECIPES'], ['cups', 'CUPS'], ['circusCups', 'CIRCUS_CUPS'],
  ['circusCups', 'CIRCUS_ID'], ['rooms', 'ROOMS'], ['cards', 'CARDS'], ['duelFoes', 'stepName'], ['bigScenes', 'BIG_SCENES'], ['crossScenes', 'CROSS_SCENES'], ['needs', 'ACTIVITIES'], ['visits', 'VISITS'], ['acts', 'ACTS'], ['groupEvents', 'GROUP_EVENTS'],
  ['care', 'CARE'], ['petting', 'PETTING']]) D[k] = (await load(`data/${f}.js`))[k];
const { CHAPTERS } = await load('data/chapters.js'), { wayTo } = await load('systems/wayTo.js'), { GUIDE } = await load('data/guide.js'), { BEDTIME } = await load('data/sky.js');
S.seasons.today = () => new Date(2027, 2, 1);

/** sitting = real minutes he plays in one go, away = real minutes until the next one; stars = chances of 3 and 2 stars; wins = share of battles won by step; shifts, lessons, digs = most a day; shop = share of the coins above `keep` spent on nice things. */
export const PLAYERS = {
  keen: { sitting: 60, away: 600, stars: [0.7, 0.27], wins: [0.98, 0.76, 0.7, 0.67], shifts: 3, lessons: 3, digs: 3, battles: 2 },
  calm: { sitting: 15, away: 1425, stars: [0.35, 0.5], wins: [0.93, 0.63, 0.58, 0.57], shifts: 1, lessons: 1, digs: 1, battles: 1 },
};
/** What they say is drawn with dice of its own: the lines never change his luck. */
const words = (fn) => { const luck = Math.random; Math.random = () => 0.5; try { return fn(); } finally { Math.random = luck; } };
const HELD = new Set(['scene', 'quest', 'chat', 'lesson', 'shift', 'battle', 'party', 'act', 'puppet', 'visit', 'cup', 'shop', 'pack']);   // her needs wait meanwhile (systems/needsPace.js)
const COST = { cook: 75, drink: 8, bath: 60, brush: 45, potty: 20, pet: 15, toy: 25, lesson: 60, dig: 20, scent: 35, shift: 150, chat: 14, gift: 10, play: 45, quest: 25, meeting: 75, battle: 200, cup: 170, act: 80, puppet: 55, party: 120, scene: 75, visit: 25, pack: 20, shop: 20, walk: 8, wait: 30 };   // real seconds

let onGoodDay = () => {}, why = '', book = () => {};   // why = what the coins are for right now
const earn0 = S.wallet.earn, spend0 = S.wallet.spend;
S.wallet.earn = (n, ...more) => { book('in', n); earn0.call(S.wallet, n, ...more); };
S.wallet.spend = (n) => { const ok = spend0.call(S.wallet, n); if (ok) book('out', n); return ok; };
S.careDays.init();
guide.init();
S.chapter.init();
initBakery();
bus.on('careDay:done', (n) => onGoodDay(n));
let onChapter = () => {};
bus.on('chapter:done', ({ key }) => onChapter(key));

/** One game, a list of days: { day, news: [{ big, text, opens: a new place, friend, job or show }], in / out: coins by what they were for, coins: in the evening, next: hint ids of the morning, hours: when he sat down, … }. sleepOn = the day on which she sleeps for a long time, three days in a row; those days carry `asleep` = what she had before and after. */
export function playGame(kind, days = 21, { shopping = true, sleepOn = 0 } = {}) {
  const P = PLAYERS[kind];
  replaceState(freshState());
  const log = [];
  let today = null, left = 0;
  const seen = new Set();
  const roll = () => { const r = Math.random(); return r < P.stars[0] ? 3 : r < P.stars[0] + P.stars[1] ? 2 : 1; };
  const news = (id, text, big = false) => { if (!seen.has(id)) { seen.add(id); today.news.push({ big, text, opens: big && /^(open_|meet_|job_|bow|card_cup$|act_|lesson|starter)/.test(id) && !(/^act_/.test(id) && [...seen].some((o) => o !== id && /^act_/.test(o))) }); } };   // the two circus acts open together: one new thing
  book = (way, n) => { const k = why.split(':')[0]; today[way][k] = (today[way][k] || 0) + n; };
  const time = (what, n = 1) => { const real = COST[what] * n; if (left < real) return false; left -= real; if (!['walk', 'wait'].includes(what)) why = what; const gm = (real / 60) * 10 * clock.pace(); S.needs.tick(gm, { quiet: true, pace: HELD.has(what) ? 0 : S.chapter.open() ? CHAPTERS.slow : 1 }); clock.add(gm, { quiet: true }); return true; };
  const go = (place) => { if (state.place !== place) { time('walk'); state.place = place; bus.emit('place:changed', place); } };
  const heard = (id, scenes) => { for (const s of scenes || []) news(`${id}${s.hearts}${s.finds?.[0]?.kind || ''}`, `${D.VISITORS[id].name} ${s.hearts}♥${s.finds?.length ? ` (${s.finds.map((f) => (f.kind === 'card' ? 'card' : 'present')).join(', ')})` : ''}`); };
  const buyFood = (need) => { const miss = Object.fromEntries(Object.entries(need).map(([f, n]) => [f, n - S.fridge.count(f)]).filter(([, n]) => n > 0)); return !Object.keys(miss).length || S.fridge.buy(miss); };

  const care = () => {   // what she needs before anything else
    const n = state.lara.needs;
    if ((n.hunger < 55 || guide.first()?.id === 'eat') && time('cook')) {
      const known = Object.keys(D.RECIPES).filter((r) => !D.RECIPES[r].learn || state.bag.recipes.includes(r)), r = known[state.clock.day % known.length];
      if (buyFood(D.RECIPES[r].needs)) { go('kitchen'); S.fridge.take(D.RECIPES[r].needs); const stars = roll(); S.needs.add('hunger', 100); state.cooked[r] = Math.max(state.cooked[r] || 0, stars); S.wallet.earn(D.ECONOMY.starBonus[stars].coins); for (const [k, v] of Object.entries({ ...D.ECONOMY.starBonus[stars].gain })) S.needs.add(k, v); bus.emit('lara:eat', { meal: r }); news(`cook_${r}`, `first ${D.RECIPES[r].name}`); }
      else { S.needs.add('hunger', 50 - n.hunger); bus.emit('bowl:done', 'food_bowl'); }
    }
    if (n.thirst < 60 && time('drink')) { if (buyFood({ water: 1 })) { S.fridge.take({ water: 1 }); S.needs.add('thirst', D.FOODS.water.gain?.thirst || 50); } bus.emit('lara:eat', { drink: 'water' }); }
    if (n.bladder < 45 && time('potty')) { S.needs.add('bladder', 100); S.needs.add('affection', D.ECONOMY.potty.gain.affection); S.wallet.earn(D.ECONOMY.potty.coins); bus.emit('potty:done'); }
    if (n.hygiene < 60 && time('bath')) { const s = roll(); S.needs.add('hygiene', 100); for (const [k, v] of Object.entries(D.ECONOMY.starBonus[s].gain)) S.needs.add(k, v); S.wallet.earn(D.ECONOMY.starBonus[s].coins); bus.emit('care:done', { id: 'bath' }); }
    if ((n.affection < 60 || guide.first()?.id === 'pet') && time('pet')) { S.needs.add('affection', 25); state.stats.pets++; bus.emit('lara:petted'); }
    if (n.energy < 30 && kind === 'keen' && state.clock.minutes < 1080) { S.needs.tick(150, { activity: 'sleeping', quiet: true }); clock.add(150, { quiet: true }); }   // a nap
  };
  const meet = () => {
    for (const id of S.meetings.waiting()) {
      const m = D.MEETINGS[id], t = m.trigger, place = t.zone;
      if (!S.places.open(place) || !S.meetings.ready(id, { place, prop: t.prop })) continue;
      if (!time('meeting')) return;
      go(place);
      const r = S.meetings.finish(id);
      news(`meet_${id}`, `meets ${[m.who, m.also].filter(Boolean).map((w) => D.VISITORS[w].name).join(' and ')}`, true);
      heard(m.who, r.scenes);
    }
  };
  const quests = () => {
    for (const id of Object.keys(state.friends)) {
      const f = S.friends.of(id);
      if (!f.met || !S.whereabouts.about(id)) continue;
      const at = S.whereabouts.at(id)?.zone;
      if (S.friends.questState(id) === 'new' && at && time('quest')) { go(at); S.friends.accept(id); news(`ask_${S.friends.next(id).id}`, `${D.VISITORS[id].name} asks: ${S.friends.next(id).title}`); }
      const q = S.friends.quest(id);
      if (!q || !f.questOn) continue;
      const n = q.need;
      if (n.find && time('quest', 2)) f.questFound = Array.from({ length: n.count }, (_, i) => i);
      if (n.give && !S.fridge.count(n.give) && (D.ECONOMY.prices[n.give] || 99) <= state.daddy.coins) buyFood({ [n.give]: 1 });
      if (n.visit && S.places.open(n.visit) && time('scene')) go(n.visit);
      if (n.craft) for (const c of S.curio.crafts()) if (f.count < n.craft && !c.why) S.curio.reshape(c.id);
      if (S.friends.questState(id) === 'ready' && (n.visit || at) && time('quest')) {
        if (!n.visit) go(S.friends.sceneAt(id) && q.found ? S.friends.sceneAt(id) : at);
        const r = S.friends.complete(id);
        news(`done_${q.id}`, `${q.title} done`);
        heard(id, r.scenes);
      }
    }
  };
  const chats = () => {
    for (const id of Object.keys(state.friends)) {
      const f = S.friends.of(id), at = S.whereabouts.at(id)?.zone;
      if (!f.met || !at) continue;
      if (f.talkDay !== state.clock.day && time('chat')) { go(at); heard(id, words(() => S.friends.chat(id)).scenes); bus.emit('visitor:talk', { id }); }
      const like = D.VISITORS[id].likes?.find((x) => S.fridge.count(x)) || D.VISITORS[id].likes?.filter((x) => (D.ECONOMY.prices[x] || 99) <= 12)[0];
      if (like && S.friends.canGift(id) && (kind === 'keen' || state.clock.day % 3 === 0) && state.daddy.coins > 60 && time('gift')) { if (buyFood({ [like]: 1 })) heard(id, S.friends.gift(id, like)?.scenes); }
      if (S.friends.canPlay(id) && (kind === 'keen' || Object.keys(state.friends).indexOf(id) === state.clock.day % 5) && time('play')) heard(id, S.friends.played(id));
    }
  };
  const lesson = () => {
    const asked = guide.first()?.go.train;   // the first ten minutes: he does what glows
    if ((today.lessons >= P.lessons && !asked) || !S.skills.canTrain()) return;
    const g = asked || ['manners', 'jump', 'come', 'dig', 'track'].filter((s) => !S.skills.atCap(s)).sort((a, b) => S.skills.level(a) - S.skills.level(b))[0];
    if (!g || !time('lesson')) return;
    go('park'); today.lessons++;
    const ups = S.skills.addXp(g, D.XP.base + D.XP.stars[roll()]);
    for (const [k, v] of Object.entries(D.TRAIN.gain)) S.needs.add(k, v);
    bus.emit('train:done', { id: g });
    if (ups) news(`${g}${S.skills.level(g)}`, `${D.SKILLS[g].short} ${S.skills.level(g)}`);
  };
  const digging = () => {
    const spots = D.ROOMS.park.digs;
    if (today.digs >= P.digs || S.skills.level('dig') < 1 || S.dig.spot('park', spots) < 0 || !time('dig')) return;
    go('park'); today.digs++;
    const had = state.cards.starter;
    for (const f of S.dig.dig('park', spots, roll())) if (f.kind === 'starter') news('starter', 'first dig: the starter cards', true); else if (f.kind === 'card' && f.isNew) news(`card_${f.id}`, 'a new card');
    if (had) news('curio', '', false);
    for (let b; (b = S.questBeats.owed('park'));) S.questBeats.seen(b.who);   // the little moments of the digging quests
  };
  const follow = () => {
    const now = S.scents.today();
    if (!now || !time('scent')) return;
    go(now.zone);
    const r = S.scents.finish();
    if (r.thing) news(`keepsake_${r.thing}`, `keepsake ${state.scents.found.length}`, state.scents.found.length === 1);
    if (r.finds.some((f) => f.kind === 'prize')) news('rug', 'the moon rug');
  };
  const work = () => {
    const late = !!S.bakery.lateGuest(), job = !late && S.noodleBar.hiring() && !S.noodleBar.blocked() ? S.noodleBar : S.bakery;   // late = a quest: somebody who comes in alone
    const asked = Object.entries(S.bakery.wants()).some(([id, need]) => need.serve && S.guests.may(id, 'bakery'));   // a quest wants somebody served, and here they are: he works for them
    if ((today.shifts >= P.shifts && !late && !asked) || !job.hiring() || !S.places.open(job === S.bakery ? 'bakery' : 'noodle_bar') || job.blocked() || !time('shift')) return false;
    go(job === S.bakery ? 'bakery' : 'noodle_bar'); today.shifts++;
    const plan = job.plan(), served = plan.customers.map((c) => { const right = Math.random() < (kind === 'keen' ? 0.95 : 0.85), touch = Math.random() < P.stars[0] + 0.15 ? 0.9 : 0.5, j = job.judge(c, right ? c.want : [], touch); return { who: c.who, guest: c.guest, flawless: right && Math.random() < 0.8, ...j }; });
    const r = settle(job, served, plan.customers.length, { goosed: plan.surprise?.id === 'goose' && Math.random() < 0.9, late: plan.late });
    if (r.first) news(`job_${job.def.id}`, `first shift at the ${job === S.bakery ? 'bakery' : 'Noodle Bar'}`, true);
    if (r.star) news(`star${r.star}`, `bakery star ${r.star}`, true);
    for (const s of r.scenes) heard(s.id, s.list);
    return true;
  };
  /** Does a running quest want customers? What next? says so, and he goes there before he chats. */
  const asked = () => Object.keys(state.friends).some((id) => S.friends.questState(id) === 'active' && !S.friends.quest(id).need.from && ['serve', 'great', 'clean', 'goose'].some((k) => S.friends.quest(id).need[k] !== undefined));
  const showCups = () => {
    if (today.cups) return;
    for (const [ladder, table] of [...S.cups.skills().map((s) => [s, D.CUPS]), [D.CIRCUS_ID, D.CIRCUS_CUPS]]) for (const cup of Object.keys(table)) {
      if (S.cups.won(ladder, cup) || S.cups.lock(ladder, cup) || S.cups.tired() || (ladder === D.CIRCUS_ID && !S.places.open('circus_gate')) || !time('cup')) continue;
      today.cups++;
      const r = S.cups.finish(ladder, cup, [roll(), roll(), roll()]);
      if (r.won) news(`cup_${ladder}_${cup}`, `${table[cup].name}${ladder === D.CIRCUS_ID ? '' : ` (${D.SKILLS[ladder].short})`}`, true);
      return;
    }
  };
  const fights = () => {
    if (S.battles.lessonOpen() && !S.battles.lessonDone() && state.friends.gojo?.met && time('battle')) { S.battles.finishLesson(true); news('lesson', 'the card lesson', true); return; }
    while (today.battles < P.battles) {
      const id = S.battles.ids().filter((x) => !S.battles.blocked(x) && S.battles.of(x).winDay !== state.clock.day).sort((a, b) => S.battles.of(a).best - S.battles.of(b).best)[0];
      if (!id || !time('battle')) return;
      today.battles++;
      const step = Math.min(S.battles.of(id).best, S.battles.steps(id).length - 1), won = Math.random() < P.wins[step], r = S.battles.finish(id, step, won);
      if (r.step) news(`duel_${id}${step}`, `beats ${D.VISITORS[id].name} (${D.stepName(step)})`);
      heard(id, r.scenes);
    }
  };
  /** What is told and played on a stage: get-togethers, heart scenes, the friends among themselves, the circus story, puppets, acts, the Card Cup. */
  const STORY = {
    party: () => { for (const id of Object.keys(D.GROUP_EVENTS)) if (S.groupEvents.ready(id) && !today.party && time('party')) { today.party = true; S.groupEvents.finish(id); news(`${id}${S.groupEvents.of(id).count}`, `${id === 'movie' ? 'movie night' : 'picnic'}${S.groupEvents.of(id).count > 1 ? ' again' : ''}`, S.groupEvents.of(id).count === 1); } },
    big: () => { for (const who of Object.keys(state.friends)) { const id = S.bigScenes.due(who); if (id && S.whereabouts.at(who)?.zone && time('scene')) { S.bigScenes.finish(id); news(`big_${id}`, `${D.VISITORS[who].name}’s ${D.BIG_SCENES[id].hearts}♥ scene`, true); } } },
    cross: () => { for (const place of ['park', 'circus_stage']) { const id = S.crossover.due(place); if (id && time('scene')) { S.crossover.finish(id); news(`cross_${id}`, `the friends: ${D.CROSS_SCENES[id].title}`, true); } } },
    ticket: () => { if (S.ticket.ready() && time('chat')) S.ticket.punch(); },
    circus: () => { for (const place of ['circus_gate', 'circus_stage', 'circus_stage']) if (S.circusStory.due(place) && time('scene')) { const r = S.circusStory.finish(); if (r) { news(`circus_${r.id}`, `circus story: ${r.title}`, true); heard('pierrot', r.scenes); } } },
    puppet: () => { if (S.puppetShows.today() && !S.puppetShows.away() && time('puppet')) { const n = state.puppets.count; heard('pierrot', S.friends.addPoints('pierrot', S.puppetShows.finish())); if (n < 5) news(`puppet${n}`, `puppet story ${n + 1}`); } },
    act: () => {
      for (const id of S.acts.ids()) if (!S.acts.lock(id) && !S.acts.away(id) && S.acts.paid(id) && time('act')) {
        const lvl = [2, 1, 0].find((l) => S.acts.open(id, l)), stars = roll(), r = S.acts.record(id, lvl, stars);
        S.friends.tally('act', { game: id, stars }); S.wallet.earn(r.coins); S.needs.add('energy', r.energy); for (const [k, v] of Object.entries(r.gain)) S.needs.add(k, v);
        news(`act_${id}`, `first circus act (${D.VISITORS[D.ACTS[id].who].name})`, true); if (r.opened) news(`act_${id}${lvl + 1}`, `act level ${lvl + 2}`);
        if (r.friend) heard(D.ACTS[id].who, S.friends.addPoints(D.ACTS[id].who, r.friend));
      }
    },
    cardcup: () => { if (S.cardCup.waiting() && time('battle', 2)) { const rank = S.cardCup.ranks().findIndex((r) => r.open && !r.won) ; const at = rank < 0 ? 0 : rank; if (S.cardCup.start(at)) { news('card_cup', 'the first Card Cup', true); let r; do { r = S.cardCup.finish(Math.random() < P.wins[at]); } while (r && !r.over && state.cardCup.run); if (r?.first) news(`card_cup${at}`, `wins Card Cup rank ${at + 1}`, true); } } },
  };
  /** All of them, the day's main thing (its kind) before the others. */
  const stories = (first) => { STORY[first === 'again' ? 'party' : first]?.(); for (const play of Object.values(STORY)) play(); };
  const shop = () => {
    if (shopping && S.bowShop.open()) {
      if (!seen.has('bow')) news('bow', 'the Bow Shop opens', true);
      for (const id of S.bowShop.shelf()) { const it = S.bowShop.item(id); if (it.price <= state.daddy.coins * 0.6 && today.bought < (kind === 'keen' ? 2 : 1) && time('shop') && S.bowShop.buy(id)) { today.bought++; today.bow = (today.bow || 0) + it.price; news(`buy_${id}`, `buys ${it.name}`); } }
    }
  };
  const extras = () => {
    if (S.prizes.ready().length) { const p = S.prizes.ready()[0]; S.prizes.take(p, S.prizes.idsOf(p)[0]); }
    if (!S.packs.blocked() && state.daddy.coins > 90 && (kind === 'keen' || state.clock.day % 2) && time('pack')) { S.packs.buy(); news('pack', 'first Friend Pack'); }
    stories();
    if (S.places.open('glitch_studio')) { const b = S.bloopers.print(); if (b) news(`reel_${b}`, 'a blooper'); }
    state.place = 'bedroom';
    if (S.visits.canKnock([]) && time('visit')) { const who = S.visits.roll(1e6); if (who) { const n = S.visits.of(who).n; S.visits.letIn(who); for (const [w, sc] of S.visits.meet()) heard(w, sc); S.visits.end('time'); if (n < 2) news(`visit_${who}${n}`, `${D.VISITORS[who].name} comes to the house`, seen.size && !seen.has('visit_any')); seen.add('visit_any'); } }
    for (const p of S.cardPages.list()) if (p.full && !p.taken && S.cardPages.take(p.id)) news(`page_${p.id}`, 'a full page in the binder');
    shop();
  };
  /** A friend's running quest that has to wait for an hour: its Go button offers a nap until then (ui/goThere.js). Once a day, for a quest that waited since yesterday or longer, with time left to do something there. */
  const nap = () => {
    if (today.nap || left < COST.shift + COST.chat * 2) return;
    const ways = Object.keys(state.friends).filter((id) => ['active', 'ready'].includes(S.friends.questState(id)) && S.friends.of(id).questDay < state.clock.day).map((id) => wayTo({ quest: id }));
    const from = ways.find((w) => w && w.from < BEDTIME.from && w.from - state.clock.minutes >= GUIDE.napFrom)?.from;
    if (!from || !time('chat')) return;
    today.nap = true; state.lara.activity = 'sleeping'; morning.pass(from); state.lara.activity = 'awake';
    if (work()) quests();   // that is what she got up for
  };
  /** The day's main thing first, as the morning card says (systems/chapter.js); what it has to wait for is slept away when that is offered. */
  const chapterFirst = () => {
    const main = S.chapter.today();
    if (!main || main.done) return;
    if (S.chapter.wait(main.key) > 0 && S.chapter.wait(main.key) < GUIDE.napFrom + 60 && !today.soon) { today.soon = true; care(); lesson(); const w = S.chapter.wait(main.key); if (w > 0) time('wait', Math.ceil(w / 5)); }   // soon: something short first
    const way = wayTo(main.go), n = main.id?.includes('/') && D.VISITORS[main.id.split('/')[0]]?.quests?.find((q) => q.id === main.id.split('/')[1])?.need;
    if (way?.from && way.from < BEDTIME.from && way.from - state.clock.minutes >= GUIDE.napFrom && !today.nap && time('chat')) { today.nap = true; state.lara.activity = 'sleeping'; morning.pass(way.from); state.lara.activity = 'awake'; }
    if (main.kind === 'meet') meet();
    else if (main.kind === 'place') { go(main.id); if (S.places.open(main.id)) time('scene', 0.5); }
    else if (main.kind === 'keep') follow();
    else if (['big', 'circus', 'cross', 'party', 'again', 'puppet', 'act', 'cardcup', 'newcup'].includes(main.kind)) stories(main.kind === 'newcup' ? 'cardcup' : main.kind);
    else if (main.kind === 'cup') showCups();
    else if (main.kind === 'battle') fights();
    else { quests(); if (n?.skill) lesson(); if (n?.dig) digging(); if (n && ['serve', 'great', 'clean', 'goose'].some((k) => n[k] !== undefined)) work(); if (n?.act) stories('act'); quests(); if (main.kind === 'talk' || main.kind === 'walk') chats(); }
  };
  const opened = () => { for (const [id, text] of [['town', 'the town opens'], ['circus_gate', 'the circus tent appears'], ['noodle_bar', 'the Noodle Bar hires'], ['mahito_burrow', 'Mahito’s burrow opens'], ['gojo_academy', 'Gojo’s academy opens'], ['lara_live', 'Vox’s studio opens'], ['glitch_studio', 'SMG4’s Edit Bay opens'], ['grinch_ledge', 'the Grinch’s mountain opens']]) if (id === 'noodle_bar' ? S.noodleBar.hiring() : S.places.open(id)) news(`open_${id}`, text, true); };

  onChapter = (key) => { if (today?.day === state.chapter.day) today.chapter = key; };   // the main thing of the day, told
  onGoodDay = (n) => news(`care${n}`, n === 7 ? 'the 7 good care days card' : `good care day ${n}`, n === 7);
  const newDay = () => {
    today = { day: state.clock.day, news: [], lessons: 0, digs: 0, shifts: 0, battles: 0, cups: 0, bought: 0, in: {}, out: {}, low: 100, hours: [], next: nextSteps().map((x) => x.id) };
    log.push(today);
    if (state.daddy.giftDay < state.clock.day) { state.daddy.giftDay = state.clock.day; why = 'morning'; S.wallet.earn(state.bakery.shifts ? D.ECONOMY.bakery.morning : D.ECONOMY.dailyGift); }
  };
  const closeDay = () => { if (today?.day === state.clock.day) S.chapter.today(); if (today) Object.assign(today, { coins: state.daddy.coins, cards: Object.keys(state.cards.owned).length, love: Math.round(state.lara.needs.affection), friends: Object.fromEntries(Object.entries(state.friends).map(([id, f]) => [id, [f.points, S.friends.quest(id)?.id || S.friends.next(id)?.id || '', S.friends.questState(id) || '-']])) }); };
  const turn = () => { if (today?.day !== state.clock.day) { closeDay(); newDay(); } };
  let slept = !sleepOn;
  const has = () => ({ coins: state.daddy.coins, needs: { ...state.lara.needs }, met: [...state.meetings.done], hearts: Object.fromEntries(Object.entries(state.friends).map(([id, f]) => [id, f.points])), quests: Object.keys(state.friends).filter((id) => ['active', 'ready'].includes(S.friends.questState(id))).map((id) => S.friends.next(id).id), cards: { ...state.cards.owned }, day: state.clock.day, next: nextSteps().map((x) => x.text) });
  for (let sitting = 0; state.clock.day <= days && sitting < 400; sitting++) {
    left = P.sitting * 60;
    turn();
    if (!slept && state.clock.day >= sleepOn) {
      slept = true;
      for (let i = 0; i < 3; i++) { const before = has(); state.lara.activity = 'sleeping'; morning.pass(); state.lara.activity = 'awake'; turn(); today.asleep = { before, after: has() }; }
    }
    today.hours.push(clock.time());
    for (let round = 0; round < 40 && left > 30; round++) {
      opened(); if (!today.led || (S.chapter.open() && !S.chapter.wait(S.chapter.today().key))) { today.led = true; chapterFirst(); } meet(); care(); quests(); if (!round && S.battles.lessonOpen() && !S.battles.lessonDone()) fights(); if (state.daddy.coins > 350) shop(); if (!round && asked()) work(); nap(); chats();
      if (round % 2 === 0) { work(); lesson(); follow(); digging(); }
      if (!today.toy) { today.toy = true; if (time('toy')) { S.needs.add('fun', 10); bus.emit('toy:played'); state.stats.pets++; bus.emit('lara:petted'); } }
      if (round % 3 === 2) showCups();
      if (round) { fights(); extras(); }
      today.low = Math.min(today.low, state.lara.needs.affection);
      if (state.clock.minutes > 1290 || state.clock.minutes < 360) { if (state.clock.minutes > 1290 && S.bakery.lateGuest()) work(); closeDay(); state.lara.activity = 'sleeping'; morning.skip(); state.lara.activity = 'awake'; }
      else if (left > 30) time('wait');
      turn();
      if (state.clock.day > days) break;
    }
    closeDay();
    catchUp(P.away);
    state.lara.activity = 'awake';
  }
  if (log.at(-1).day > days) log.pop();
  return log;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const days = +(process.argv[2] || 21);
  for (const kind of Object.keys(PLAYERS)) {
    const log = playGame(kind, days);
    console.log(`\n== ${kind}`);
    const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0), short = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' ');
    for (const d of log) console.log(`${String(d.day).padStart(2)} ${d.hours.join('+').padEnd(5)} | ${d.coins} (+${sum(d.in)} -${sum(d.out)}) | ${d.shifts}s ${d.lessons}l ${d.digs}d love ${d.low.toFixed(0)}-${d.love} | ${d.next.join(', ')} | ${d.news.filter((n) => n.text && n.big).map((n) => n.text.toUpperCase()).concat(d.news.filter((n) => n.text && !n.big).map((n) => n.text)).join('; ')}`);
    const all = (way) => log.reduce((t, d) => { for (const [k, v] of Object.entries(d[way])) t[k] = (t[k] || 0) + v; return t; }, {});
    console.log('in ', short(all('in')), '\nout', short(all('out')));
  }
}
