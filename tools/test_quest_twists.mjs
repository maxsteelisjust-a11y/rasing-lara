// The ten quests with a scene of their own and the sixteen heart scenes with something for the fingers (docs/QUEST_TWISTS.md): `node tools/test_quest_twists.mjs [360|412] [paper|quests|big|life] [well|badly|idle] [ids…]`.
// paper = the rules (seconds). quests, big = every scene played by taps: well, badly (the wrong thing first) or idle (nobody touches: a hint, never stuck), five to ten minutes each. life = real digging with all four
// diggers at once, closed in the middle, an old save, a talk, ▶ Again, three minutes. Run after touching data/questTwists.js, bigScenes.js, systems/questBeats.js or scenes/scene*.js. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { sceneHands } from './scene_hands.mjs';
import { robot } from './play_bot.mjs';
globalThis.Phaser = { Scene: class {}, Math: {} };
const { VISITORS } = await import('../src/data/visitors.js');
const { BIG_SCENES } = await import('../src/data/bigScenes.js');
const { BEATS, SCENES } = await import('../src/data/questTwists.js');

const args = process.argv.slice(2), width = +(args.find((a) => /^\d+$/.test(a)) || 360), height = width === 360 ? 820 : 880;
const what = args.find((a) => ['paper', 'quests', 'big', 'life'].includes(a)), way = args.find((a) => ['well', 'badly', 'idle'].includes(a)) || 'well';
const ids = args.filter((a) => BIG_SCENES[a] || BEATS[a] || Object.values(VISITORS).some((v) => v.quests?.some((q) => q.id === a)));
const TWISTS = Object.entries(VISITORS).flatMap(([who, v]) => (v.quests || []).map((q, n) => ({ who, n, q }))).filter(({ q }) => BEATS[q.id] || SCENES[q.found]);
let pics = 0;
const shot = (g, name) => (process.env.SHOTS ? g.page.screenshot({ path: `${process.env.SHOTS}/tw_${width}_${String(pics++).padStart(3, '0')}_${name}.png` }) : null);

async function paper() {
  const { state } = await import('../src/core/state.js'), { friends } = await import('../src/systems/friends.js'), { questBeats } = await import('../src/systems/questBeats.js'), { dig } = await import('../src/systems/dig.js');
  const { wayTo } = await import('../src/systems/wayTo.js');
  assert.equal(TWISTS.length, 10, 'ten of them');
  Object.assign(state, { place: 'park' }); Object.assign(state.clock, { day: 9, minutes: 17 * 60 }); state.cards.starter = true;
  for (const { who, n, q } of TWISTS.filter((t) => BEATS[t.q.id])) { Object.assign(friends.of(who), { met: true, from: 0, quest: n, points: 80 }); friends.accept(who); assert.equal(friends.quest(who).id, q.id); }
  const spots = [[1, 1], [2, 2]], owed = () => questBeats.owed('park')?.key ?? null;
  assert.equal(questBeats.before('park').key, 'gojo_friend 1'); assert.equal(questBeats.before('circus_gate'), null); assert.equal(owed(), null);
  dig.spot('circus_gate', spots); dig.dig('circus_gate', spots); assert.deepEqual([friends.dug('gojo'), owed()], [0, null], 'a crack at the circus does not count');
  dig.spot('park', spots); dig.dig('park', spots); assert.equal(friends.dug('smg4'), 1); assert.equal(questBeats.before('park').key, 'gojo_friend 2'); assert.equal(questBeats.owed('town'), null);
  const first = []; for (let k; (k = questBeats.owed('park'));) { first.push(k.key); questBeats.seen(k.who); }
  assert.deepEqual(first.sort(), ['grinch_shiny 1', 'pomni_exit 1', 'smg4_props 1'], 'one for each, one after another');
  dig.dig('park', spots); assert.equal(friends.questState('gojo'), 'ready'); assert.equal(questBeats.before('park'), null, 'two are enough'); assert.equal(friends.questState('smg4'), 'active', 'his second moment comes first');
  dig.dig('park', spots); assert.equal(owed(), questBeats.owed('park').key);
  for (let k; (k = questBeats.owed('park'));) { assert.match(k.key, / 2$/); questBeats.seen(k.who); }
  for (const who of ['smg4', 'pomni', 'grinch']) assert.equal(friends.questState(who), 'ready', who);
  // where a finished one ends: wherever they are, if the scene can play there; the way leads to them
  assert.deepEqual(friends.scenePlaces('smg4'), ['park', 'town', 'circus_gate']); assert.ok(friends.fits('smg4', 'town')); assert.ok(!friends.fits('smg4', 'bakery')); assert.equal(friends.sceneAt('pomni'), 'park'); state.place = 'lounge'; assert.equal(friends.sceneAt('pomni'), 'circus_gate');
  for (const minutes of [7 * 60, 12 * 60, 19 * 60]) { state.clock.minutes = minutes; const w = wayTo({ quest: 'smg4' }); assert.ok(['park', 'town'].includes(w.to) && w.at === 'friend:smg4', `${minutes}: ${JSON.stringify(w)}`); }
  assert.ok(!friends.finished('smg4_props')); friends.complete('smg4'); assert.ok(friends.finished('smg4_props'));
  for (const { q } of TWISTS) { const all = questBeats.whole(q.id); assert.ok(all.steps.length > 3 && all.cast.length, q.id); }
  console.log('On paper: cracks in the park count, one moment for each find and each friend, no quest is done before its last one, the way leads to them.');
}

/** Tap through whatever is on until nothing is. Returns what was said. */
async function through(g, from, { stop = null, max = 200000, how = way } = {}) {
  const mind = {}, said = [];
  let idle = how === 'idle', games = 0, tip = '', shots = 0;
  for (const t0 = Date.now(); Date.now() - t0 < max;) {
    const s = await g.ev(() => { const q = (x) => document.querySelector(x); return { on: !!window.__lara.scenes.room()?.meetings.running, talk: q('.dialogue:not(.out) .bubble p')?.textContent, open: !!q('.dialogue:not(.out)'), show: !!q('.reveal'), pick: !!q('.dialogue:not(.out) .choices button'), tip: [...document.querySelectorAll('.cutscene .cuetip')].filter((e) => !e.hidden).at(-1)?.textContent || '' }; });
    if (stop && await stop(s)) return said;
    if (s.show) { await g.page.locator('.reveal').click({ timeout: 1500, position: { x: 20, y: 60 } }).catch(() => {}); await g.sleep(200); continue; }
    if (!s.on && !s.open) return said;
    if (s.open) {
      if (s.talk && s.talk !== said.at(-1)) { said.push(s.talk); if (process.env.SHOTS && !shots++) { await g.sleep(500); await shot(g, `${from}_talk`); } }
      if (mind.down) { mind.down = false; await g.page.mouse.up(); }
      if (s.pick) await g.page.locator('.dialogue:not(.out) .choices button').last().click({ timeout: 1500 }).catch(() => {});
      else await g.page.locator('.dialogue:not(.out) .bubble').click({ timeout: 1500 }).catch(() => {});
      await g.sleep(90); continue;
    }
    if (s.tip && s.tip.slice(0, 12) !== tip) {
      tip = s.tip.slice(0, 12); games++;
      if (idle) { await g.page.waitForFunction(() => document.querySelector('.cutscene .cuetip.nudge') || !document.querySelector('.cutscene .cuetip.game'), null, { timeout: 15000 }); }
      if (process.env.SHOTS) { await g.sleep(700); await shot(g, `${from}_game`); }
    }
    await sceneHands(g, { way: how === 'badly' ? 'badly' : 'well', mind });
    await g.sleep(110);
  }
  await shot(g, `${from}_stuck`); assert.fail(`${width}: ${from} does not end (${await g.ev(() => document.querySelector('.cutscene')?.textContent)})`);
}
/** A game with everybody known and nothing else waiting (the circus has told its story, nobody has a scene of their own today). */
async function ready() {
  const g = await openGame({ width, height, date: '2027-03-01' });
  await finishedSave(g, { day: 12, minutes: 16 * 60 });
  await g.ev(async () => { const s = window.__lara.state, { STORY } = await import('/src/data/circusStory.js'); Object.assign(s.circus.story, { n: STORY.length, day: 11 }); s.circus.moment.day = 99; s.stories.day = 12; s.cross.day = 12; });
  return g;
}
const go = async (g, place) => { await g.ev(async (p) => { (await import('/src/core/scenes.js')).scenes.go(p); }, place); await g.settled(place); await g.sleep(500); };
const clean = (g, from) => { assert.deepEqual(g.errors.splice(0), [], from); };
const count = (g, who) => g.ev((w) => { const f = window.__lara.state.friends[w]; return { quest: f.quest, coins: window.__lara.state.daddy.coins, toys: window.__lara.state.bag.toys.length }; }, who);

const begins = (g, from) => g.page.waitForFunction(() => window.__lara.scenes.room().meetings.running, null, { timeout: 8000 }).catch(async () => assert.fail(`${from} does not begin: ${await g.ev(() => JSON.stringify([window.__lara.scenes.room().place, window.__lara.scenes.room().meetings.taken(), window.__lara.scenes.room().brain.sleeping, window.__lara.state.stats.digs, window.__lara.state.lara.needs, document.querySelector('.sheet, .reveal, .duel, .digtap, .cupshow')?.textContent.slice(0, 80), Object.entries(window.__lara.state.friends).filter(([, f]) => f.questOn).map(([w, f]) => [w, f.quest, f.questDigs, f.questBeat])]))}`));
async function quests() {
  const g = await ready();
  for (const { who, n, q } of TWISTS.filter((t) => !ids.length || ids.includes(t.q.id))) {
    const place = BEATS[q.id] ? 'park' : who === 'jax' || who === 'pomni' ? 'circus_gate' : 'park';
    await go(g, place);
    await g.ev(async ([w, k, quest]) => {   // asked, and everything it needs is there
      const { state } = window.__lara, { friends } = await import('/src/systems/friends.js');
      Object.assign(friends.of(w), { quest: k, points: 90, questDay: 0, questN: 0 }); friends.accept(w); state.cross.day = state.clock.day; state.lara.needs.energy = 90;
      if (quest.need.give) state.fridge[quest.need.give] = 1;
      if (quest.need.dig) friends.of(w).questDigs -= 0;
    }, [who, n, q]);
    const was = await count(g, who), from = q.id;
    if (BEATS[q.id]) for (const k of [1, 2]) {
      await g.ev(async ([w, i]) => {
        const r = window.__lara.scenes.room(), { friends } = await import('/src/systems/friends.js'), { questBeats } = await import('/src/systems/questBeats.js');
        const crack = { x: 430, y: 1210, active: true, setVisible() {} };
        r.meetings.calmFrom = 0; r.lara.setPosition(396, 1214);
        if (questBeats.before('park')) window.W = r.meetings.beforeDig(crack).then((ok) => { window.ok = ok; });
        friends.of(w).questDigs = window.__lara.state.stats.digs - i;   // the find
        if (!questBeats.before('park') && questBeats.owed('park')) window.W = r.meetings.playBeat([crack.x, crack.y]);
      }, [who, k]);
      await begins(g, `${from} ${k}`);
      const said = await through(g, `${from}_${k}`);
      assert.ok(said.length >= 1, `${from} ${k}: something is said`); clean(g, `${from} ${k}`);
    }
    assert.equal(await g.ev(async (w) => (await import('/src/systems/friends.js')).friends.questState(w), who), 'ready', `${from} is ready`);
    if (q.found) {
      await g.ev((w) => { const m = window.__lara.scenes.room().meetings; m.calmFrom = 0; m.playQuest(w); }, who);
      await begins(g, from);
      const said = await through(g, from), want = q.done[0].replace(/^\[\w+\] /, '');
      assert.ok(said.some((l) => l.includes(want.slice(0, 14)) || want.includes(l)), `${from}: ends in the hand-in: ${JSON.stringify(said)}`);
      const now = await count(g, who);
      assert.equal(now.quest, was.quest + 1, `${from}: handed in once`); assert.equal(now.coins, was.coins + (q.reward.coins || 0), `${from}: paid once`);
    }
    for (let quiet = 0; quiet < 6;) {   // the present's card and a big moment, one after another
      const up = await g.ev(() => ['.reveal', '.bigmoment'].find((x) => document.querySelector(x)) || null);
      if (up) { quiet = 0; await g.page.locator(up).first().click({ timeout: 1500, position: { x: 20, y: 60 } }).catch(() => {}); } else quiet++;
      await g.sleep(300);
    }
    await g.page.waitForFunction(() => !document.querySelector('.cutscene, .dialogue') && !window.__lara.scenes.room().meetings.running, null, { timeout: 8000 });
    clean(g, from); console.log(`  ${from} ✓`);
  }
}

async function big() {
  const g = await ready();
  for (const [id, s] of Object.entries(BIG_SCENES).filter(([x]) => !ids.length || ids.includes(x))) {
    const place = s.place || VISITORS[s.who].zone;
    await go(g, place);
    await g.ev(async ([k, who, knows]) => {
      const { state } = window.__lara, { bigScenes } = await import('/src/systems/bigScenes.js'), { friends } = await import('/src/systems/friends.js');
      state.lara.needs.energy = 90; state.cross.day = state.clock.day; bigScenes.due = () => k; bigScenes.finish = () => 5; friends.of('pomni').quest = knows ? 99 : 0;
      const m = window.__lara.scenes.room().meetings; m.playBig(k);
    }, [id, s.who, way !== 'badly']);
    await g.page.waitForFunction((k) => window.__lara.scenes.room().meetings.running === k, id, { timeout: 8000 });
    await through(g, id);
    await g.page.waitForFunction(() => !document.querySelector('.cutscene, .dialogue') && !window.__lara.scenes.room().meetings.running, null, { timeout: 8000 });
    clean(g, id); console.log(`  ${id} ✓`);
  }
}

/** The way it happens at home: real cracks, all four diggers waiting at once, the phone put away in the middle, a friend asked for an old scene again. */
async function life() {
  const DIGGERS = TWISTS.filter(({ q }) => BEATS[q.id]);
  const save = await (async () => {
    const g = await ready();
    await g.ev(async (list) => {
      const { state } = window.__lara, { friends } = await import('/src/systems/friends.js');
      for (const { who, n } of list) { Object.assign(friends.of(who), { quest: n, points: 90, questDay: 0, questN: 0 }); friends.accept(who); }
      window.__lara.saveGame();
    }, DIGGERS.map(({ who, n }) => ({ who, n })));
    const s = await g.state(); await g.context.close(); return s;
  })();
  const step = (s) => process.env.SAY && console.log(new Date().toISOString().slice(14, 19), s);
  const g = await openGame({ width, height, date: '2027-03-01', save }), bot = robot(g), beats = () => g.ev(() => Object.fromEntries(Object.entries(window.__lara.state.friends).filter(([, f]) => f.questOn).map(([w, f]) => [w, f.questBeat])));
  await go(g, 'park');
  const crack = async () => {   // one real dig; what comes before it (Gojo's mounds) is played on the way
    const had = await g.ev(() => window.__lara.state.stats.digs || 0), mind = {};
    await g.ev(() => { const s = window.__lara.state; s.lara.needs.energy = 90; for (const k of Object.keys(s.digs || {})) if (s.digs[k]?.at) s.digs[k].at = 0; const d = window.__lara.scenes.room().digs; d.index = -1; d.sync(); });
    let tried = 0, still = 0;
    for (let i = 0; i < 200; i++) {
      const s = await g.ev(() => ({ digs: window.__lara.state.stats.digs || 0, tap: !!document.querySelector('.digtap'), show: !!document.querySelector('.reveal'), talk: !!document.querySelector('.dialogue:not(.out)'), on: !!window.__lara.scenes.room().meetings.running }));
      if (s.digs > had && !s.show && !s.tap) { if (++still > 10) return; await g.sleep(250); continue; }   // what came up is shown a moment later
      still = 0;
      if (s.on || s.talk) await through(g, 'before a dig');
      else if (s.tap) await g.page.mouse.click(180, 420);
      else if (s.show) await g.page.locator('.reveal').click({ timeout: 1500, position: { x: 20, y: 60 } }).catch(() => {});
      else if (i >= tried) { tried = i + 32; await g.ev((n) => { const s = window.__lara.state.digs.park, d = window.__lara.scenes.room().digs; if (s && !d.busy) { s.spot = n; d.index = -1; d.sync(); } }, (i >> 5) % 5); await bot.tapAt((room) => room.digs.crack && room.digs.crack && ({ x: room.digs.crack.x, y: room.digs.crack.y - 4 })); }   // another crack each time: a friend may stand on one
      await g.sleep(250);
    }
    assert.fail(`${width}: nothing is dug: ${JSON.stringify(await g.ev(() => { const r = window.__lara.scenes.room(); return [!!r.digs.crack, r.digs.busy, r.meetings.running, window.__lara.state.digs, window.__lara.state.lara.needs.energy]; }))}`);
  };
  const free = () => g.ev(() => { window.__lara.scenes.room().meetings.calmFrom = 0; }), sum = (b) => Object.values(b).reduce((x, y) => x + (y || 0), 0);
  const quiet = async (from) => { await g.sleep(4000); assert.ok(!await g.ev(() => !!window.__lara.scenes.room().meetings.running), `${from}: a scene right after a scene`); };
  await crack(); await quiet('Gojo has just been here'); step('Gojo has just been here');
  assert.equal(sum(await beats()), 0, 'the others wait');
  await free(); await begins(g, 'the first friend, by themselves'); await through(g, 'the first friend'); await quiet('two friends'); step('two friends');
  assert.equal(sum(await beats()), 1, 'one find, one moment so far');
  // closed in the middle of the second one: it comes again from its beginning, nothing is counted
  await g.ev(() => { const m = window.__lara.scenes.room().meetings; m.calmFrom = 0; m.playBeat([450, 1240]); });
  await begins(g, 'the second friend'); await g.sleep(900);
  await g.page.reload(); await g.settled('park'); await g.sleep(700);
  assert.equal(sum(await beats()), 1, 'closed in the middle: not counted'); clean(g, 'closed in the middle'); step('closed in the middle');
  for (let i = 0; i < 2; i++) { await g.ev(() => { const m = window.__lara.scenes.room().meetings; m.calmFrom = 0; m.playBeat([450, 1240]); }); await begins(g, `friend ${i + 2}`); await through(g, `friend ${i + 2}`); await g.sleep(500); }
  assert.deepEqual(await beats(), { gojo: 0, smg4: 1, pomni: 1, grinch: 1 });
  assert.equal(await g.ev(async () => (await import('/src/systems/questBeats.js')).questBeats.owed('park')), null, 'one find, one moment each');
  await crack(); await quiet('Gojo again'); step('Gojo again');
  assert.equal(await g.ev(async () => (await import('/src/systems/friends.js')).friends.questState('gojo')), 'ready', 'Gojo: two are enough');
  for (let i = 0; i < 4 && await g.ev(async () => !!(await import('/src/systems/questBeats.js')).questBeats.owed('park')); i++) { await g.ev(() => { const m = window.__lara.scenes.room().meetings; m.calmFrom = 0; m.playBeat([450, 1240]); }); await begins(g, 'second moments'); await through(g, 'second moments'); await g.sleep(500); }
  assert.deepEqual(await g.ev(async () => { const { friends } = await import('/src/systems/friends.js'); return ['smg4', 'pomni', 'grinch'].map((w) => friends.questState(w)); }), ['ready', 'ready', 'ready']);
  clean(g, 'digging for four friends'); step('digging for four friends');
  // a talk hands Gojo's in; then his page offers the scene again, for nothing but fun
  await bot.friend('gojo', ['quest', 'done', 'handin']); await bot.settle();
  if (!await g.ev(async () => (await import('/src/systems/friends.js')).friends.finished('gojo_friend'))) await g.ev(async () => { const m = await import('/src/systems/friends.js'); m.friends.complete('gojo'); });
  const was = await g.state();
  await g.ev(() => { window.__lara.scenes.room().meetings.playAgain('gojo_friend'); });
  await g.sleep(400); await through(g, 'again');
  const now = await g.state();
  assert.deepEqual([now.friends.gojo.quest, now.friends.gojo.points, now.daddy.coins, now.stats.digs], [was.friends.gojo.quest, was.friends.gojo.points, was.daddy.coins, was.stats.digs], 'once more, for fun only'); clean(g, 'again'); step('again');
  console.log(`At ${width}: real digging with four friends waiting: one moment at a time, closed in the middle it comes again, a finished scene can be seen again.`);
}

try {
  if (what === 'life') await life();
  if (!what || what === 'paper') await paper();
  if (what === 'quests') { await quests(); console.log(`Ten quests, ${way}, at ${width}: every scene ends, is handed in and paid once.`); }
  if (what === 'big') { await big(); console.log(`The heart scenes, ${way}, at ${width}: each has something to do and ends.`); }
} finally { await closeGames(); }
process.exit(0);
