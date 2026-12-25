// Tracking by taps, about a minute: `node tools/test_tracking_play.mjs [w]`, run after touching scenes/scentTrail.js, the training mat, Gojo's first scene or the lounge's shelves. The rules on paper: tools/test_tracking.mjs.
// 1. A new game: a lesson on the mat, Gojo strolls over by himself, he is met. 2. An old save: a trail of three prints, the game closed in the middle of it, the keepsake comes and stands on the shelf; the long trail
// of a very good nose; a scene and a walk away in the middle. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';
import { KEEPSAKES } from '../src/data/scents.js';

const width = +(process.argv[2] || 360), height = width === 360 ? 820 : 880;
let pics = 0;
const shot = (g, name) => (process.env.SHOTS ? g.page.screenshot({ path: `${process.env.SHOTS}/track_${width}_${pics++}_${name}.png` }) : null);
const until = (g, what, fn, arg = null, ms = 30000) => g.page.waitForFunction(fn, arg, { timeout: ms, polling: 80 }).catch(() => assert.fail(`${width}: never ${what}`));

async function lesson() {
  const g = await openGame({ width, height }), bot = robot(g);
  await g.ev(() => { window.__lara.state.clock.minutes = 600; });
  await bot.go('park');
  await bot.settle();
  assert.equal(await g.ev(() => window.__lara.state.meetings.done.includes('gojo')), false, 'he waits for her first lesson');
  await bot.tap('#dock button:nth-child(2)'); await g.page.waitForSelector('.sheet.open [data-skill="track"]'); await g.sleep(400);
  await shot(g, 'lessons');
  await g.page.locator('[data-skill="track"]').click();
  await until(g, 'a lesson', () => window.__lara.game.scene.isActive('Minigame'));
  if (process.env.SHOTS) { for (const [i, ms] of [[0, 2500], [1, 6000]]) { const t0 = Date.now(); while (Date.now() - t0 < ms) await bot.mini(); await shot(g, `lesson${i}`); } }
  await bot.settle({ until: () => g.ev(() => !!window.__lara.scenes.room()?.meetings.running) });
  await until(g, 'Gojo comes over', () => document.querySelector('.dialogue:not(.out)')); await g.sleep(500);
  await shot(g, 'gojo');
  await bot.settle({ quiet: 1500 });
  const s = await g.state();
  assert.ok(s.friends.gojo?.met && s.meetings.done.includes('gojo'), 'he is met');
  assert.ok(s.skills.track.xp > 0 || s.skills.track.level > 0);
  assert.deepEqual(g.errors, []);
}

async function trails() {
  const g = await openGame({ width, height }), bot = robot(g);
  await finishedSave(g, { day: 12, minutes: 600 });
  await g.ev(() => { const s = window.__lara.state; s.skills.track = { level: 1, xp: 0 }; s.cross.day = 12; window.__lara.saveGame(); });
  await g.page.reload(); await g.settled(null);
  await bot.settle(); await bot.go('park'); await bot.settle();
  await until(g, 'paw prints', () => window.__lara.scenes.room().scent.on);
  assert.equal(await g.ev(() => window.__lara.scenes.room().scent.on.points.length), 3);
  await g.sleep(500); await shot(g, 'prints');
  await bot.tapAt((room) => ({ x: room.scent.nose.x, y: room.scent.nose.y }));
  await until(g, 'the second print', () => window.__lara.scenes.room().scent.on?.i === 1, null, 8000);
  await g.ev(() => window.__lara.saveGame()); await g.page.reload(); await g.settled('park'); await bot.settle();   // closed in the middle: it is still there, from the start
  assert.ok(await bot.follow());
  let s = await g.state();
  assert.deepEqual([s.scents.n, s.scents.found.length, s.scents.last], [1, 1, 12]);
  assert.equal(await g.ev(() => window.__lara.scenes.room().scent.on), null, 'one a day');
  await bot.go('lounge'); await g.sleep(700); await shot(g, 'shelf');
  assert.equal(await g.ev(() => window.__lara.scenes.room().painted.things.filter((t) => t.texture?.key.includes('keepsake')).length), 1, 'it stands on the shelf');
  await bot.tapAt((room) => { const [a, b, c, d] = room.painted.defs.keepsakes.box; return { x: (a + c) / 2, y: (b + d) / 2 }; });
  await until(g, 'the shelf opens', () => document.querySelector('.sheet.open .keepsake')); await g.sleep(400); await shot(g, 'keepsakes');
  assert.ok((await g.page.locator('.keepsakes').innerText()).includes(KEEPSAKES[s.scents.found[0]].name));
  await bot.tap('.sheet .x'); await g.sleep(400);
  // the longest trail, in every place where a scent may lie, a walk away and back in the middle of the first
  await g.ev(() => { const { state } = window.__lara; state.skills.track.level = 10; state.scents.n = 9; state.scents.last = 11; state.scents.now = { thing: null, zone: 'gojo_academy', day: 12 }; });
  await bot.go('gojo_academy'); await until(g, 'paw prints', () => window.__lara.scenes.room().scent.on);
  assert.equal(await g.ev(() => window.__lara.scenes.room().scent.on.points.length), 7);
  await bot.go('park'); await bot.go('gojo_academy');
  for (let k = 0; k < 3 && (await g.state()).scents.n === 9; k++) { await bot.go('gojo_academy'); await bot.follow(async (i) => { if (i === 2 && !k) await shot(g, 'long'); }); }   // on a slow computer a tap may land on the way out
  s = await g.state();
  assert.deepEqual([s.scents.n, s.scents.last], [10, 12]);
  assert.deepEqual(g.errors, []);
}

await Promise.all([lesson(), trails()]).then(() => console.log(`${width}: the lesson, Gojo, two trails and the shelf are fine`)).finally(closeGames);
