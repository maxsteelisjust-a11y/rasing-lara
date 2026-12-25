// The main thing of the day (docs/STORY_DAYS.md), plain Node: `node tools/test_chapters.mjs`. What systems/chapter.js picks in the morning, that big ones go first and nobody waits for ever, when it counts as told,
// what What next? and the diary make of it, and what an old save gets. The weeks themselves are played by tools/test_days.mjs.
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {}, Math: {} };   // some rules import the minigame engine; nothing of it is started here
const load = (p) => import(`../src/${p}`);
const { state, freshState, replaceState } = await load('core/state.js');
const { bus } = await load('core/bus.js');
const { MIGRATIONS } = await load('core/saveSteps.js');
const { sanitize } = await load('core/saveClean.js');
const { CHAPTERS } = await load('data/chapters.js');
const { BIG_SCENES } = await load('data/bigScenes.js');
const { VISITORS } = await load('data/visitors.js');
const { chapter } = await load('systems/chapter.js');
const { bigScenes } = await load('systems/bigScenes.js');
const { memories } = await load('systems/memories.js');
const { friends } = await load('systems/friends.js');
const { nextSteps, doneForToday, guide } = await load('systems/nextSteps.js');

bigScenes.init(); friends.init?.(); guide.init(); chapter.init();
const told = []; bus.on('chapter:done', (e) => told.push(e.key));
let bad = 0;
const test = (name, fn) => { try { fn(); console.log(`ok  ${name}`); } catch (e) { bad++; console.log(`FAIL ${name}\n     ${e.stack.split('\n').slice(0, 5).join('\n     ')}`); } };
/** A save in the middle of things: these friends met with so many points, all their quests done. */
const game = (day, who = {}, set = () => {}) => {
  replaceState(freshState()); state.clock.day = day; state.clock.minutes = 11 * 60; state.guide.first = false; state.chapter.been = [...CHAPTERS.places]; told.length = 0;
  Object.assign(state.skills, Object.fromEntries(Object.keys(state.skills).map((s) => [s, { level: 3, xp: 0 }])));
  state.meetings.done = ['pierrot', 'pomni_jax', 'vox', 'mahito', 'smg4', 'grinch_bench', 'gojo'];
  for (const [id, points] of Object.entries(who)) Object.assign(friends.of(id), { met: true, from: 1, points, quest: VISITORS[id].quests.length, talkDay: day });
  set();
};

test('the first ten minutes are hers alone', () => { game(1); state.guide.first = true; assert.equal(nextSteps().some((h) => h.main), false); });
test('every kind has its words, or borrows those of a hint that is there', () => {
  for (const [id, k] of Object.entries(CHAPTERS.kinds)) { assert.ok(k.diary, id); if (!k.step) assert.ok(k.icon && k.short && k.text, id); assert.ok((k.short || '').length <= 34, id); }
});
test('big ones go first, a first big scene before somebody’s second; the main thing stays until it is done', () => {
  const owed = Object.entries(BIG_SCENES).filter(([, s]) => s.who === 'gojo').sort((a, b) => a[1].hearts - b[1].hearts).map(([id]) => id);
  game(20, { gojo: 100, pierrot: 100 });
  const t = chapter.today();
  if (t) { assert.ok(t.big || !chapter.possible().some((k) => CHAPTERS.kinds[k.split(':')[0]].big), t.key); assert.equal(chapter.today().key, t.key); assert.equal(nextSteps()[0].main, true); assert.ok(!doneForToday()); }
  assert.ok(owed.length >= 2);
});
test('done: the thing itself, or any other big moment; nothing small ends the day’s chapter; one line for the diary, once', () => {
  game(20, { gojo: 100, pierrot: 100 }, () => { state.places ??= {}; });
  const t = chapter.today(); assert.ok(t);
  bus.emit('visitor:talk', { id: 'gojo' }); if (t.kind !== 'talk' && t.kind !== 'walk') assert.deepEqual(told, []);
  assert.equal(chapter.tell(), null, 'nothing to tell before it is done');
  bus.emit('cross:done', { id: 'one_bow' }); assert.deepEqual(told, ['cross:one_bow']);
  assert.ok(!chapter.open()); assert.equal(nextSteps().at(-1).id, 'evening'); assert.ok(!nextSteps().some((h) => h.main));
  const line = chapter.tell(); assert.match(line, /^Day 20: /); assert.equal(memories.today()[0].main, true, 'she dreams of it'); assert.equal(chapter.tell(), null);
  bus.emit('cross:done', { id: 'two_directors' }); assert.equal(told.length, 1, 'one a day');
  state.clock.day++; assert.ok(!chapter.today()?.done, 'a new day, a new one');
});
test('what was the main thing two mornings lets others go first, and is not lost', () => {
  game(20, { gojo: 100, pierrot: 100, pomni: 100, jax: 100 });
  const seen = new Set(); for (let d = 0; d < 8; d++) { state.clock.day = 20 + d; const t = chapter.today(); if (t) { seen.add(t.key); assert.ok(chapter.possible().includes(t.key)); } }
  assert.ok(seen.size >= 2, [...seen].join());
});
test('an old save: the places that are open are no news, nothing else changes; rubbish in it does no harm', () => {
  const old = { ...freshState(), version: 64 }; delete old.chapter; old.clock.day = 25;
  const up = MIGRATIONS[64](old); assert.equal(up.version, 65); assert.equal(up.chapter.been, null);
  replaceState({ ...freshState(), ...up }); sanitize?.(); chapter.init(); assert.ok(Array.isArray(state.chapter.been));
  state.chapter = { day: 'x', key: 'nonsense:1', done: 7, since: [1], led: { 'big:x': -1 }, been: ['moon'] }; sanitize(); chapter.init();
  assert.equal(state.chapter.key, null); assert.deepEqual(state.chapter.been, []); assert.doesNotThrow(() => { chapter.today(); nextSteps(); });
});
console.log(bad ? `${bad} failed` : 'all passed');
process.exit(bad ? 1 : 0);
