// Her tricks by taps, about a minute: `node tools/test_tricks_play.mjs [w] [untrained | learned | every]`, run after touching actors/tricks.js, the talk box or a friend's talk. The rules on paper: tools/test_tricks.mjs.
// 1. A new game: every trick asked for, all wrong, nothing sticks. 2. An old save: Gojo teaches her Untouchable, she jumps away from a tap, a friend has a word to it,
// the Journal tells. 3. Every trick runs to its end, and she can be called away. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';
import { TRICKS } from '../src/data/tricks.js';

const width = +(process.argv[2] || 360), height = width === 360 ? 820 : 880;
let pics = 0;
const shot = (g, name) => (process.env.SHOTS ? g.page.screenshot({ path: `${process.env.SHOTS}/tricks_${width}_${pics++}_${name}.png` }) : null);
const until = (g, what, fn, arg = null, ms = 30000) => g.page.waitForFunction(fn, arg, { timeout: ms, polling: 60 }).catch(() => assert.fail(`${width}: never ${what}`));
const idle = (g) => g.page.waitForFunction(() => !window.__lara.scenes.room().tricks.busy, null, { timeout: 30000, polling: 60 }).catch(async () => {
  assert.fail(`${width}: never done with it: ${JSON.stringify(await g.ev(() => { const r = window.__lara.scenes.room(), b = r.brain; return { place: r.place, trick: r.tricks.last, plan: b.plan, goal: b.goal, timer: b.timer, at: [r.lara.x, r.lara.y], hopping: !!b.hopping, following: b.following, active: r.sys.isActive(), t: r.time.now }; }))}`);
});

/** Ask with the talk box, as Daddy does. */
async function ask(g, words) {
  const bot = robot(g), button = '#ring [data-act="talk"]';
  for (let k = 0; k < 14; k++) {   // she may be on her way somewhere
    if (!(await g.page.locator(button).count())) await g.tapRoom(...(await g.ev(() => { const { lara } = window.__lara.scenes.room(), h = lara.headPoint(); return [h.x, h.y + (lara.y - h.y) * 0.4]; })));
    if (!(await g.page.waitForSelector(button, { timeout: 1500 }).catch(() => null))) continue;
    await g.sleep(250); await bot.tap(button);   // like a finger: the buttons follow her head, so they never stand quite still
    if (await g.page.waitForSelector('.sheet.open .talk', { timeout: 2500 }).catch(() => null)) break;
  }
  await g.page.waitForSelector('.sheet.open .talk'); await g.sleep(350);
  if (words) { await g.page.fill('.talk input', words); await g.page.locator('.talk .go').click(); }
}

async function untrained() {
  const g = await openGame({ width, height }), bot = robot(g);
  await g.ev(() => { window.__lara.state.clock.minutes = 600; });
  await bot.settle();
  await ask(g); await shot(g, 'talk_new');
  assert.equal(await g.page.locator('.chip.trick').count(), 6, 'her lessons, nothing the friends teach');
  await g.page.locator('.chip.trick').first().click();
  await until(g, 'a try', () => window.__lara.scenes.room().tricks.busy); await g.sleep(900); await shot(g, 'wrong'); await idle(g);
  for (const id of Object.keys(TRICKS)) assert.equal(await g.ev((t) => window.__lara.scenes.room().tricks.perform(t), id), true, id);
  assert.deepEqual((await g.state()).tricks, {});
  assert.deepEqual(g.errors, []);
}

async function learned() {
  const g = await openGame({ width, height }), bot = robot(g);
  await finishedSave(g, { day: 12, minutes: 660 });
  await g.ev(() => { const s = window.__lara.state; s.cross.day = 12; s.friends.gojo.points = 50; s.skills.manners.level = 2; s.skills.come.level = 4; s.tricks.bow = 3; for (let d = 9; d < 12; d++) s.habits[d] = { dig: 9, cuddle: 3 }; window.__lara.saveGame(); });
  await g.page.reload(); await g.settled(null); await bot.settle();
  // Gojo in his own place: the lesson out of the middle of a talk
  await g.ev(async () => { const { whereabouts } = await import('/src/systems/whereabouts.js'), { state } = window.__lara; for (let m = 540; m < 1260; m += 30) { state.clock.minutes = m; if (whereabouts.in('gojo', 'gojo_academy')) return; } throw new Error('Gojo is never home'); });
  await bot.go('gojo_academy'); await bot.settle();
  await until(g, 'Gojo', () => window.__lara.scenes.room().visitors.list.gojo);
  await g.ev(() => window.__lara.scenes.room().visitors.tap('gojo'));
  await until(g, 'the talk', () => document.querySelector('.dialogue:not(.out)'));
  let seen = 0;
  await bot.settle({ answers: ['trick'], quiet: 9000, until: async () => {
    if (!seen && await g.page.locator('.dialogue [data-id="trick"]').count()) { seen = 1; await shot(g, 'offer'); }
    if (seen === 1 && await g.ev(() => window.__lara.scenes.room().tricks.busy)) { seen = 2; await shot(g, 'try'); }
    return !!(await g.state()).tricks.untouchable;
  } });
  assert.equal((await g.state()).tricks.untouchable, 1, 'she has it');
  await g.sleep(500); await shot(g, 'done');
  await bot.settle();
  // Untouchable: a tap on her, and she is not there any more
  await g.ev(() => { Math.random = ((r) => () => r() * 0.69)(Math.random); });   // somebody who is there always has a word (tricks.js REACT_CHANCE)
  let away = false;
  for (let k = 0; k < 4 && !away; k++) {   // on a slow computer the first tap may come too late
    await idle(g); await ask(g, 'untouchable');
    await until(g, 'she waits for the tap', () => window.__lara.scenes.room().tricks.waiting); await shot(g, 'waiting');
    const [x0, x, y] = await g.ev(() => { const { lara } = window.__lara.scenes.room(); return [lara.x, lara.x, lara.y - lara.dh * lara.scaleY * 0.42]; });
    await g.tapRoom(x, y);
    away = await g.page.waitForFunction((from) => Math.abs(window.__lara.scenes.room().lara.x - from) > 40, x0, { timeout: 1500, polling: 40 }).then(() => true, () => false);
  }
  assert.ok(away, 'she jumped away'); await shot(g, 'missed');
  assert.equal(await g.page.locator('#ring button').count(), 0, 'the tap did not open her ring');
  await idle(g); await until(g, 'Gojo has a word', () => window.__lara.scenes.room().visitors.bubble?.on, null, 5000); await shot(g, 'gojo_says');
  assert.ok((await g.state()).tricks.untouchable > 1);
  await bot.go('park'); await bot.settle(); await g.sleep(500);
  await ask(g); await shot(g, 'talk_old');
  const box = await g.page.locator('.sheet.open').boundingBox(); assert.ok(box.y >= 0 && box.y + box.height <= height + 1, 'the talk box fits');
  await g.page.locator('.chip.trick', { hasText: 'The bow' }).click(); await until(g, 'the bow', () => window.__lara.scenes.room().tricks.busy); await idle(g);
  await bot.settle();
  await g.page.locator('#journalBtn').click(); await g.sleep(500); await g.page.locator('.sheet.open .tabs button').first().click();
  await g.sleep(700); await shot(g, 'journal');
  assert.ok((await g.page.locator('body').innerText()).includes('a proper little digger'), 'the Journal tells her habit');
  assert.deepEqual(g.errors, []);
}

async function every(half) {
  const g = await openGame({ width, height }), bot = robot(g);
  await finishedSave(g, { day: 12, minutes: 660 });
  await bot.settle();
  // every trick runs to its end, and Daddy may call her away in the middle
  await g.ev(() => { const { state } = window.__lara; Object.assign(state.tricks, { untouchable: 3, puppet: 1, star: 3, bow: 8, breath: 8, innocent: 3, taketwo: 3, grumble: 1 }); state.skills.jump.level = 7; });
  for (const id of Object.keys(TRICKS).filter((_, i) => i % 2 === half)) { const run = g.ev((t) => window.__lara.scenes.room().tricks.perform(t), id); if (['star', 'bow', 'breath'].includes(id)) { await g.sleep(1500); await shot(g, id); } assert.equal(await run, true, id); }
  assert.equal(await g.ev(async () => { const r = window.__lara.scenes.room(), p = r.tricks.perform('star'); setTimeout(() => r.brain.command(r.homePoint()), 500); return p; }), false, 'called away');
  await g.sleep(800);
  assert.equal(await g.ev(() => window.__lara.scenes.room().lara.flip.scaleY), 1);
  await g.ev(() => { window.__lara.scenes.room().tricks.solo(); }); await idle(g);   // practising by herself
  assert.deepEqual(g.errors, []);
}

const only = process.argv[3];   // one of them alone: … 360 learned
await Promise.all([untrained, learned, () => every(0), () => every(1)].filter((f) => !only || (f.name || 'every') === only).map((f) => f())).then(() => console.log(`${width}: tricks, a lesson, the dodge and her habit are fine`)).finally(closeGames);
