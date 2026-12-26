// Cooking explains itself (docs/PLAYTEST_3.md part 4), by a real finger in headless Chrome: `node tools/test_cooking.mjs [width] [height]`, about three minutes (one part: `… 360 820 lines|finger|dish`). Run after touching a move of the kitchen, care/sign.js, care/dish.js or the engine's help.
// Every move has its line from the start, also when he knows it, inside the window and off Lara's face; the hand is there the first times until it was done right once, later after 4 seconds; and a careless finger gets on:
// a wrong tap, a finger that stays on the pot, a swipe or a tap that comes too early, icing rubbed only in part, a berry on the moon or beside the cake.
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { MINIGAMES } from '../src/data/minigames.js';
import { HELP } from '../src/data/help.js';
import { KITCHEN } from '../src/data/careGames.js';

const [width = 360, height = 820] = process.argv.slice(2, 4).map(Number), only = process.argv[4], part = (name) => !only || only === name, SAY = KITCHEN.says, bad = [];
let checks = 0;
const ok = (yes, what) => { checks++; if (!yes) { bad.push(what); console.log(`BAD  ${what}`); } };
const g = await openGame({ width, height }), mouse = g.page.mouse;
await finishedSave(g, { day: 10, minutes: 720 });

/** What stands on the screen just now. */
const look = () => g.ev(() => {
  const sc = window.__lara.game.scene.getScene('Minigame'), m = sc.mech, s = sc.set?.sign, r = window.__lara.game.canvas.getBoundingClientRect(), k = r.width / sc.scale.width;
  if (!m || !s) return { on: false };
  const b = s.strip.getBounds?.() || {}, box = s.box, w = sc.window.rect, t = s.text, half = t.displayWidth / 2 + 24, f = sc.her.nose();
  return { on: true, says: box.visible ? t.text : '', gold: s.look === 'now', hand: !!sc.guide, left: s.signs.filter((o) => o.alpha === 1).length, k, title: sc.title.text, t: m.t,
    inside: box.x - half > 0 && box.x + half < w.w && box.y > 0 && box.y < w.h, offFace: w.y + box.y - 36 > f.y + 30 || w.y + box.y + 36 < f.y - sc.her.h * 0.5, n: m.n, over: m.over, state: m.state, heat: m.heat, b: m.b, id: sc.def.steps[sc.index].mechanic };
});
const until = (fn, arg = null, ms = 20000) => g.page.waitForFunction(fn, arg, { timeout: ms, polling: 'raf' }).then(() => true, () => false);
/** A game with only this one move of a dish; known = he has cooked it often. */
async function begin(game, i, known = false) {
  await g.ev(() => window.__lara.game.scene.stop('Minigame'));
  await g.sleep(250);
  await g.ev(async ([id, n, old]) => {
    const { startMinigame } = await import('/src/minigames/engine.js'), { MINIGAMES } = await import('/src/data/minigames.js'), { state } = await import('/src/core/state.js');
    state.help.cards = {}; state.help.poor = {};
    if (old) for (const s of MINIGAMES[id].steps) state.help.cards[s.mechanic] = 9;
    window.__lara.game.loop.smoothStep = false;
    startMinigame({ ...MINIGAMES[id], fun: null, swap: null, steps: [MINIGAMES[id].steps[n]] }, {});
  }, [game, i, known]);
  await until(() => !!window.__lara.game.scene.getScene('Minigame')?.mech);
}
/** A point of the counter (px from its middle) on the page. */
const at = (x, y) => g.ev(([a, b]) => { const sc = window.__lara.game.scene.getScene('Minigame'), r = window.__lara.game.canvas.getBoundingClientRect(), k = r.width / sc.scale.width, p = sc.mech.out(a, b); return [r.x + p.x * k, r.y + p.y * k]; }, [x, y]);
const tap = async (x, y) => { await mouse.move(...await at(x, y)); await mouse.down(); await g.sleep(40); await mouse.up(); await g.sleep(60); };
const said = (words, ms = 6000) => until((w) => { const s = window.__lara.game.scene.getScene('Minigame')?.set?.sign; return s?.box.visible && s.text.text === w; }, words, ms);

// ---- a line for every move, new and known ----------------------------------------------------------------------------------
const seen = new Set();
if (part('lines')) for (const [id, d] of Object.entries(MINIGAMES)) if (d.set === 'kitchen') for (const [i, s] of d.steps.entries()) {
  if (seen.has(s.mechanic + (s.sauce ? '+' : ''))) continue;
  seen.add(s.mechanic + (s.sauce ? '+' : ''));
  for (const known of [false, true]) {
    await begin(id, i, known);
    await g.sleep(s.mechanic === 'pot' ? 1100 : 400);
    const now = await look(), name = `${id} ${s.mechanic}${known ? ' (known)' : ''}`;
    ok(now.says.length > 4, `${name}: a line from the start (${now.says})`);
    ok(now.inside && now.offFace, `${name}: the line is in the window and off her face`);
    ok(now.title === s.title, `${name}: the step's name is the title`);
    if (s.mechanic === 'oven' || s.mechanic === 'pan') continue;                    // there the hand waits for its moment
    ok(now.hand === !known, `${name}: ${known ? 'no hand at first' : 'the hand shows it'}`);
    if (known) { await g.ev((ms) => { window.__lara.game.scene.getScene('Minigame').mech.still += ms; }, HELP.wait - 1200); ok(await until(() => !!window.__lara.game.scene.getScene('Minigame').guide, null, HELP.wait + 2500), `${name}: the hand comes when nothing happens`); }
  }
}

// ---- the hand stays till it was right ---------------------------------------------------------------------------------------
if (part('finger')) {
await begin('cook_cake', 0);
await tap(-250, 200); ok((await look()).says === SAY.crack.pull || (await look()).hand, 'crack: one tap and the hand is still there');
await tap(0, -244); ok(await said(SAY.crack.pull), 'crack: then it says pull');
ok((await look()).hand, 'crack: and the hand pulls');
await mouse.move(...await at(0, -244)); await mouse.down(); for (let x = 0; x <= 130; x += 13) { await mouse.move(...await at(x, -244)); await g.sleep(20); } await mouse.up();
ok(!(await look()).hand, 'crack: done right once, the hand goes');
await until(() => window.__lara.game.scene.getScene('Minigame').mech?.n === 1);
await g.sleep(700);
ok((await look()).left === MINIGAMES.cook_cake.steps[0].count - 1, 'crack: the signs show how many eggs are left');

// ---- a finger that stays on the pot -----------------------------------------------------------------------------------------
await begin('cook_stew', 2);
await mouse.move(...await at(0, 100)); await mouse.down();
ok(await said(SAY.pot.on), 'pot: hold');
ok(await said(SAY.pot.now) && (await look()).gold, 'pot: the moment to let go is told, in gold');
ok(await said(SAY.pot.over), 'pot: it says that it boiled over');
ok(await until(() => window.__lara.game.scene.getScene('Minigame').mech?.n >= 2, null, 12000), 'pot: a finger that stays down heats it again');
await mouse.up();
await begin('cook_stew', 2);
await until(() => window.__lara.game.scene.getScene('Minigame').mech.shut);
await mouse.move(...await at(0, 100)); await mouse.down();
await until(() => window.__lara.game.scene.getScene('Minigame').mech.heat > 0.76); await mouse.up();
await g.sleep(120);
ok((await look()).n === 1 && (await look()).says !== SAY.pot.over, 'pot: let go in time counts');

// ---- too early in the pan and at the oven -----------------------------------------------------------------------------------
await begin('cook_pancakes', 3);
await mouse.move(...await at(0, 60)); await mouse.down(); for (let y = 60; y >= -80; y -= 20) await mouse.move(...await at(0, y)); await mouse.up();
ok(await said(SAY.pan.catch, 4000), 'pan: a swipe that comes too early throws it as soon as it is done');
ok(await said(SAY.pan.miss, 4000) || (await look()).n === 1, 'pan: a miss says so');
ok(await said(SAY.pan.now, 5000), 'pan: then it says swipe up again');
await begin('cook_cake', 2);
await g.sleep(500); await tap(0, 60);
ok((await look()).says === SAY.oven.raw && !(await look()).over, 'oven: raw, a tap does nothing yet');
ok(await said(SAY.oven.now, 9000) && (await look()).gold, 'oven: it says when');
await tap(0, 60); ok((await look()).over || !(await look()).on, 'oven: and then a tap takes it out');

}

// ---- the cake: icing rubbed in part, a berry on the moon, one beside it ------------------------------------------------------
const dish = (fn) => g.ev(`(() => { const sc = window.__lara.game.scene.getScene('Minigame'), d = sc.set.dish, m = sc.mech; return (${fn})(d, m); })()`);
if (part('dish')) for (const [game, i] of [['cook_cake', 3], ['cook_pizza', 1]]) {
  const step = MINIGAMES[game].steps[i];
  await begin(game, i);
  await mouse.move(...await at(-60, 0)); await mouse.down(); for (let x = -60; x < 0; x += 15) await mouse.move(...await at(x, 0)); await mouse.up();
  ok(await dish('(d, m) => m.wet') && (await look()).says === step.tip, `${game}: rubbed a little, it still says rub`);
  await g.sleep(600);
  await mouse.move(...await at(-150, -90)); await mouse.down();
  for (let y = -110, n = 0; y <= 60 && await dish('(d, m) => m.wet'); y += 42, n++) for (let x = -170; x <= 170; x += 34) await mouse.move(...await at(n % 2 ? -x : x, y));
  ok(await said(step.then), `${game}: then the line for the second half`);
  await mouse.up();
  const holes = await dish(`(d) => { d.update(); const a = d.mask.getContext('2d').getImageData(0, 0, 600, 520).data; let n = 0; for (let i = 3; i < a.length; i += 4) if (a[i] < 250) n++; return n; }`);
  ok(holes === 0, `${game}: no bare patches (${holes})`);
  if (game === 'cook_cake') {
    const moon = await dish('(d, m) => m.offDish(290, 90)');
    await tap(moon.x, moon.y + 14);
    await until(() => window.__lara.game.scene.getScene('Minigame').mech.n === 1);
    ok(await dish('(d) => d.laid[0].y > 200 && d.laid.length === 1'), 'cake: a berry for the moon lies in front of it');
  }
  await tap(-310, 330);
  ok((await look()).says === SAY.top.beside, `${game}: beside it, and it says so`);
}
ok(!g.errors.length, `errors: ${g.errors.slice(0, 3).join(' | ')}`);
await closeGames();
console.log(bad.length ? `${bad.length} of ${checks} to mend` : `Cooking explains itself (${checks} checks, ${width}x${height})`);
process.exit(bad.length ? 1 : 0);
