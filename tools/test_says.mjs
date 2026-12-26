// "Daddy says" explains itself, by taps, about a minute: `node tools/test_says.mjs [w] [h]`. The first hold, row and goose wait for him and cost nothing, once in a save (also in one that knows the lesson); a short tap on Wait is never a mistake, letting go
// while the thing is near her is one; a mistake lights up the right button; in a row he does the same place again and only the first slip counts; slow is no mistake for beginners. Run after touching minigames/mechanics/says.js, lessons/pads.js, lessons/once.js or LESSONS.says. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';

const width = +(process.argv[2] || 360), height = +(process.argv[3] || (width === 360 ? 820 : 880));
const g = await openGame({ width, height }), { page } = g;
let pics = 0;
const shot = (name) => (process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/says_${width}_${String(pics++).padStart(2, '0')}_${name}.png` }) : null);
await finishedSave(g, { day: 12, minutes: 640 });
await g.ev(() => { const s = window.__lara.state; s.help.tips = { lesson_manners: 9 }; s.help.cards = { says: 9 }; });

/** Begin with just these rounds. */
const begin = async (level, turns) => {
  await g.ev(async ([lv]) => { const { startMinigame } = await import('/src/minigames/engine.js'); window.__lara.game.loop.smoothStep = false; startMinigame('train_manners', { level: lv, known: true, surprise: 'none' }); }, [level]);
  await page.waitForFunction(() => { const sc = window.__lara.game.scene.getScene('Minigame'); return sc.sys.isActive() && !!sc.mech; }, null, { polling: 20 });
  await g.ev((t) => { const m = window.m = window.__lara.game.scene.getScene('Minigame').mech; m.says.hide(); m.noGoose(); m.once.hide(); m.pads.fade(false); m.call(null); m.turns = t.map(([orders, wrong = null]) => ({ orders, wrong })); m.count = t.flatMap(([o]) => o).length; m.i = -1; m.state = 'pause'; m.t = 200; }, turns);
};
const stop = async () => { await g.ev(() => window.__lara.game.scene.stop('Minigame')); await page.waitForFunction(() => !window.__lara.game.scene.isActive('Minigame')); await g.sleep(150); };
const now = () => g.ev(() => { const m = window.m; return { state: m.state, i: m.i, done: m.done.length, right: m.done.map((d) => d.right), hits: m.mg.scene.hits.length, once: m.once.id, lit: m.pads?.list.find((p) => p.lit)?.id || null, pale: m.pads?.pale, clock: m.left !== null, cry: m.cry?.text || null, words: m.world.box.list.filter((o) => o.text && o.alpha > 0.3).map((o) => o.text) }; });
const until = (what, fn, arg = null, ms = 15000) => page.waitForFunction(fn, arg, { timeout: ms, polling: 16 }).catch(async () => assert.fail(`never ${what}: ${JSON.stringify(await now())}`));
const asked = (i, done = 0) => until(`order ${i}/${done}`, ([a, b]) => window.m.i === a && window.m.state === 'ask' && window.m.done.length === b, [i, done]);
const at = (id) => g.ev((k) => { const sc = window.__lara.game.scene.getScene('Minigame'), box = window.__lara.game.canvas.getBoundingClientRect(), k2 = box.width / sc.scale.width, p = window.m.pads.of(k); return [box.x + p.x * k2, box.y + p.y * k2]; }, id);
const press = async (id) => { await page.mouse.move(...await at(id)); await page.mouse.down(); };
const tap = async (id, ms = 60) => { await press(id); await g.sleep(ms); await page.mouse.up(); await g.sleep(40); };
const tips = () => g.ev(() => Object.keys(window.__lara.state.help.tips).filter((k) => k.startsWith('new_')).sort());

// 1. Beginner, single orders. Slow is no mistake: she tilts her head, the bubble bounces, and he has the time once more.
await begin(1, [[['sit']], [['wait']], [['wait']], [['wait']], [['paw']], [['paw']]]);
await asked(0); let s = await now(); assert.ok(s.clock && !s.once); await shot('order');
assert.equal(await g.ev(() => window.__lara.game.scene.getScene('Minigame').tipText.text), 'Do what Daddy’s bubble says');
await until('nudged', () => window.m.nudged); s = await now(); assert.deepEqual([s.state, s.hits], ['ask', 0], 'too slow once is no mistake');
await tap('sit'); s = await now(); assert.deepEqual([s.hits, s.right], [1, [true]]);
// the first hold: it waits as long as he likes, a short tap costs nothing, and it does not let go by itself
await asked(1); s = await now(); assert.deepEqual([s.once, s.clock], ['hold', false]); await shot('first_hold');
await g.sleep(5200); assert.deepEqual([(await now()).state, (await now()).hits], ['ask', 1], 'no clock the first time');
await tap('sit'); assert.deepEqual([(await now()).state, (await now()).hits], ['ask', 1], 'nor a mistake');
await tap('wait', 120); await asked(1); s = await now(); assert.deepEqual([s.hits, s.once], [1, 'hold'], 'a short tap: the same order goes on');
await press('wait'); await until('near her', () => window.m.pass > 0.45); await shot('holding');
await until('gone', () => window.m.gone > 300); s = await now(); assert.equal(s.cry, 'Let go!'); await shot('let_go');
await g.sleep(2300); assert.equal((await now()).state, 'tempt', 'the first time it waits for him');
await page.mouse.up(); await g.sleep(60); s = await now(); assert.deepEqual([s.hits, s.right, await tips()], [2, [true], ['new_hold']]);
// the next one: no hint. A short tap is no mistake; letting go while it is near is one, and the button says which
await asked(2); s = await now(); assert.deepEqual([s.once, s.clock], [null, true]);
for (let i = 0; i < 3; i++) { await tap('wait', 150); await asked(2); }
s = await now(); assert.equal(s.hits, 2, 'three short taps on Wait: no mistake'); assert.ok(s.words.includes('Hold it!'), s.words.join()); await shot('hold_it');
await press('wait'); await until('near her', () => window.m.pass > 0.45); await page.mouse.up(); await g.sleep(60);
s = await now(); assert.deepEqual([s.hits, s.right, s.lit], [3, [false], 'wait']); assert.ok(s.words.includes('Too early!')); await shot('too_early');
await asked(3); assert.equal((await now()).lit, null); await press('wait'); await until('past her', () => window.m.pass > 0.86 && !window.m.gone); await page.mouse.up(); await g.sleep(40);
s = await now(); assert.deepEqual([s.hits, s.right], [4, [true]], 'past her: he may');
// a wrong button, and too slow twice
await asked(4); await tap('sit'); s = await now(); assert.deepEqual([s.hits, s.right, s.lit], [5, [false], 'paw']); assert.ok(s.words.includes('It was Paw!'), s.words.join()); await shot('it_was');
await asked(5); await until('over', () => window.m.done.length === 1); s = await now(); assert.deepEqual([s.right, s.lit], [[false], 'paw'], 'too slow twice counts');
await until('the end', () => window.m.state === 'over'); await stop();

// 2. Rows: pale while they are shown, the first one explained; the same place again after a slip.
await begin(4, [[['paw', 'sit']], [['sit', 'wait', 'paw']]]);
await until('shown', () => window.m.state === 'show' && window.m.shown === 0); s = await now(); assert.ok(s.pale && s.cry === 'Watch…'); await g.sleep(200); await shot('watch'); await tap('sit'); assert.equal((await now()).hits, 0, 'a tap while it is shown costs nothing');
await asked(0); s = await now(); assert.deepEqual([s.once, s.clock, s.pale], ['row', false, false]); assert.ok(s.words.includes('Your turn!')); await g.sleep(250); await shot('first_row');
await tap('sit'); assert.deepEqual([(await now()).hits, (await now()).done], [0, 0]); await tap('paw'); await asked(0, 1); assert.equal((await now()).once, 'row'); await tap('sit'); assert.deepEqual(await tips(), ['new_hold', 'new_row']);
await asked(1); s = await now(); assert.deepEqual([s.once, s.clock], [null, true]); await tap('paw'); await g.sleep(80);
s = await now(); assert.deepEqual([s.hits, s.done, s.lit, s.clock, s.state], [3, 0, 'sit', false, 'ask'], 'the same place again'); await shot('row_again');
await tap('paw'); assert.equal((await now()).hits, 3, 'a slip counts once'); await tap('sit'); s = await now(); assert.deepEqual([s.hits, s.right, s.lit], [3, [false], null]);
await asked(1, 1); await press('wait'); await until('near her', () => window.m.pass > 0.45); await page.mouse.up(); await g.sleep(60); s = await now(); assert.deepEqual([s.hits, s.done], [4, 1]);
await asked(1, 1); assert.equal((await now()).lit, 'wait'); await press('wait'); await until('gone', () => window.m.gone > 60); await page.mouse.up(); await g.sleep(60); assert.deepEqual([(await now()).hits, (await now()).done], [4, 2]);
await asked(1, 2); await tap('paw'); s = await now(); assert.deepEqual([s.hits, s.right], [5, [false, false, true]], 'one slip does not spoil the rest');
await until('the end', () => window.m.state === 'over'); await stop();

// 3. The goose: only the first time an arrow to Daddy's bubble; higher up slow counts at once.
await begin(6, [[['sit'], 'paw'], [['paw'], 'wait'], [['sit']]]);
await asked(0); s = await now(); assert.deepEqual([s.once, s.clock], ['goose', false]); await g.sleep(500); await shot('goose');
await tap('paw'); assert.equal((await now()).hits, 0); await tap('sit'); assert.deepEqual([(await now()).right, await tips()], [[true], ['new_goose', 'new_hold', 'new_row']]);
await asked(1); s = await now(); assert.deepEqual([s.once, s.clock], [null, true]); await g.sleep(400); await tap('wait'); await g.sleep(60); s = await now(); assert.deepEqual([s.right, s.lit], [[false], 'paw']); await shot('goose_wrong');
await asked(2); const t0 = Date.now(); await until('over', () => window.m.done.length === 1); assert.ok(Date.now() - t0 < 4600, 'once, from level 4 on'); await stop();

assert.deepEqual(g.errors, []);
await closeGames();
console.log(`"Daddy says" test passed (${width}).`);
