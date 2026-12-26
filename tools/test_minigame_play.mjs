// Every cooking, care and training game played from start to finish by the robot in headless Chrome, each with one of its small surprises, and Skip, Retry and leaving in the middle: `node tools/test_minigame_play.mjs`
// (names = only those, fiddle with them = also Retry, Skip and leaving; 1/2 and 2/2 = one half of them each, to run side by side). Looks for errors, missing pictures, a result at the end, and nothing left behind in the scene (it is used again for the next game). Run it after touching src/minigames/.
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';
import { MINIGAMES } from '../src/data/minigames.js';
import { FUN } from '../src/data/surprises.js';

const args = process.argv.slice(2), part = args.find((a) => /^\d\/\d$/.test(a))?.split('/').map(Number), only = args.filter((a) => !a.includes('/')), PAGES = 2, PATIENCE = 90000;
const jobs = Object.keys(MINIGAMES).filter((id) => !only.length || only.includes(id)).map((id, i) => ({ id, surprise: FUN[MINIGAMES[id].fun]?.[i % FUN[MINIGAMES[id].fun].length] || null }));
if (!only.length || only.includes('fiddle')) jobs.push(...['cook_pizza', 'cook_spaghetti', 'cook_pancakes', 'bath', 'brush', 'train_come'].filter((id) => !only.length || only.includes(id)).map((id) => ({ id, fiddle: true })));
if (!only.length) for (const [id, kinds] of Object.entries({ bath: FUN.bath, brush: FUN.brush, cook_stew: FUN.cook })) for (const surprise of kinds) if (!jobs.some((j) => j.id === id && j.surprise === surprise)) jobs.push({ id, surprise });
if (part) jobs.splice(0, jobs.length, ...jobs.filter((_, i) => i % part[1] === part[0] - 1));
const bad = [];

const start = (g, id, surprise) => g.ev(async ([gid, sur]) => {
  const { startMinigame } = await import('/src/minigames/engine.js'); window.result = null;
  return startMinigame(gid, { surprise: sur, level: gid.startsWith('train') ? 4 : undefined, onDone: (o) => { window.result = o; } });
}, [id, surprise]);
const scene = (g, fn) => g.ev(`(() => { const sc = window.__lara.game.scene.getScene('Minigame'); return (${fn})(sc); })()`);
/** What a game may not leave behind: listeners on the scene and pictures made for one game. */
const left = (g) => scene(g, "(sc) => ({ follow: sc.events.listenerCount('postupdate'), slices: Object.keys(sc.textures.list).filter((k) => k.startsWith('mg-slice')).length })");

async function play(g, bot, { id, surprise = null, fiddle }) {
  const before = await left(g), t0 = Date.now();
  await g.ev((home) => { window.__lara.state.visits.now = home ? { who: 'jax', v: 0 } : null; }, surprise === 'friend');     // somebody has to be there to put in a word
  await start(g, id, surprise);
  await g.page.waitForFunction(() => window.__lara.game.scene.getScene('Minigame')?.index >= 0 && window.__lara.game.scene.isActive('Minigame'), null, { timeout: 15000 });
  if (fiddle) {   // every step: begin it, start it again, skip it; the last time the scene is stopped in the middle
    const steps = MINIGAMES[id].steps.length;
    for (let i = 0; i < steps; i++) {
      await g.page.waitForFunction((n) => { const sc = window.__lara.game.scene.getScene('Minigame'); if (sc.tip) sc.closeTip(); return sc.index === n && !!sc.mech; }, i, { timeout: 15000 });
      await bot.mini(); if (await scene(g, '(sc) => !!sc.mech')) { await scene(g, '(sc) => sc.retry()'); await g.sleep(150); }
      if (i === steps - 1) break;
      if (await scene(g, '(sc) => !!sc.mech && sc.index') === i) await scene(g, '(sc) => sc.skip()');
    }
    await scene(g, '(sc) => sc.scene.stop()');
  } else {
    while (await g.ev(() => window.__lara.game.scene.isActive('Minigame'))) { if (Date.now() - t0 > PATIENCE) throw new Error('never ends'); await bot.mini(); }
    const r = await g.ev(() => window.result);
    if (!(r?.stars >= 1)) bad.push(`${id}: no result at the end`);
  }
  await g.sleep(300);
  const after = await left(g);
  if (after.follow > before.follow || after.slices) bad.push(`${id}${fiddle ? ' (stopped in the middle)' : ''}: left behind ${JSON.stringify([before, after])}`);
  if (g.errors.length) bad.push(`${id}${surprise ? ` + ${surprise}` : ''}: ${g.errors.splice(0).slice(0, 2).join(' | ')}`);
  console.log(`${id}${surprise ? ` + ${surprise}` : ''}${fiddle ? ' retry, skip, stop' : ''} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}

await Promise.all(Array.from({ length: Math.min(PAGES, jobs.length) }, async () => {
  const g = await openGame({}), bot = robot(g);
  await finishedSave(g, { day: 10, minutes: 720 });
  for (let job; (job = jobs.shift());) { try { await play(g, bot, job); } catch (e) { bad.push(`${job.id}: ${e.message.split('\n')[0]}`); await g.ev(() => window.__lara.game.scene.stop('Minigame')); await g.sleep(400); } }
}));
await closeGames();
for (const b of bad) console.log(`BAD  ${b}`);
console.log(bad.length ? `${bad.length} to mend` : 'Every minigame plays to the end');
process.exit(bad.length ? 1 : 0);
