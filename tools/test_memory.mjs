// The game stays light (core/pictures.js): a walk through every place twice, by day and in the evening, with a minigame and a card battle on the way: never more than 120 MB of pictures, nothing let go that is still
// needed (a missing picture is a mistake: game_page.mjs), and the place before is still there. `node tools/test_memory.mjs [w] [day|evening|stay|slow]`, about a minute each. Run after touching core/pictures.js, core/assets.js, ensure() or roomImages.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';

const MOST = 120, width = +(process.argv[2] || 360), height = width === 360 ? 820 : 880;
async function game(minutes) {
  const g = await openGame({ width, height }), bot = robot(g);
  await finishedSave(g, { day: 12, minutes }); await g.ev(() => window.__lara.saveGame()); await g.page.reload(); await g.settled(null); await bot.settle();
  await g.ev(async () => {
    const { pictures } = await import('/src/core/pictures.js'), { ROOMS } = await import('/src/data/rooms.js');
    window.most = [0, '']; window.pics = pictures;
    setInterval(() => { const mb = pictures.mb(); if (mb > window.most[0]) window.most = [mb, `${window.__lara.state.place}${document.body.classList.contains('minigame') ? ' (minigame)' : ''}`]; }, 100);
    window.dayAndNight = (p) => [ROOMS[p].day, ROOMS[p].night].filter((k) => window.__lara.game.textures.exists(k)).length;
  });
  return { g, bot };
}
const mb = async (g) => +(await g.ev(() => window.pics.mb())).toFixed(1);
const open = (g) => g.ev(async () => { const { places } = await import('/src/systems/places.js'), { ROOMS } = await import('/src/data/rooms.js'); return Object.keys(ROOMS).filter((p) => places.open(p)); });
const go = async (g, p) => { await g.ev((x) => window.__lara.scenes.go(x, 0), p); await g.settled(p); };

/** Every place twice, the second time the other way round. */
async function walk(minutes) {
  const { g } = await game(minutes), start = await mb(g), all = await open(g), list = [...all, ...[...all].reverse()], seen = [];
  assert.ok(all.length >= 16, `only ${all.length} places are open`);
  for (const [i, p] of list.entries()) {
    await go(g, p); await g.sleep(1500);
    if (i && list[i - 1] !== p) assert.ok(await g.ev((x) => window.dayAndNight(x) > 0, list[i - 1]), `${list[i - 1]} is let go too early`);
    if (i > 2) assert.equal(await g.ev(([x, near]) => (near.includes(x) ? 0 : window.dayAndNight(x)), [list[i - 3], await near(g, p, [list[i - 1], p])]), 0, `${list[i - 3]} is still there in ${p}`);
    seen.push(`${p} ${await mb(g)}`);
  }
  return [g, `${start} MB at the start; ${seen.slice(0, all.length).join(', ')}`];
}
const near = (g, p, more) => g.ev(async ([x, m]) => { const { ROOMS } = await import('/src/data/rooms.js'); return [...m, ...Object.values(ROOMS[x].exits || {}).map((e) => e.to)]; }, [p, more]);

/** Long in one place: every minigame's pictures, one after the other; new furniture; the evening comes. */
async function stay() {
  const { g } = await game(1000), ids = await g.ev(async () => Object.keys((await import('/src/data/minigames.js')).MINIGAMES));
  await go(g, 'kitchen'); await g.sleep(1500);
  for (const id of ids) {
    await g.ev((x) => window.__lara.startMinigame(x), id); await g.page.waitForFunction(() => window.__lara.game.scene.isActive('Minigame'), null, { timeout: 20000 }); await g.sleep(700);
    await g.ev(() => { window.__lara.game.scene.getScene('Minigame').close(); }); await g.page.waitForFunction(() => !window.__lara.game.scene.isActive('Minigame'), null, { timeout: 8000 }); await g.ev(() => window.pics.sweep());
  }
  await go(g, 'bedroom'); await g.sleep(1500);
  const n = await g.ev(async () => { const { FURNITURE } = await import('/src/data/furniture.js'), r = window.__lara.scenes.room(), s = window.__lara.state, wait = (ms) => new Promise((ok) => setTimeout(ok, ms)); let k = 0; for (const [id, d] of Object.entries(FURNITURE)) if (r.room.slots[d.slot]) { if (!s.bag.furniture.includes(id)) s.bag.furniture.push(id); (s.home.bedroom ||= {})[d.slot] = id; r.props.swap(d.slot, id); k++; await wait(260); window.pics.sweep(); } return k; });
  assert.ok(n > 5, 'furniture tried');
  const { ready } = await g.ev(() => ({ ready: window.dayAndNight('bedroom') })); assert.equal(ready, 1, 'by day only the day picture');
  await g.ev(() => { window.__lara.state.clock.minutes = 1100; }); await g.page.waitForFunction(() => window.dayAndNight('bedroom') === 2, null, { timeout: 8000 });
  await g.ev(() => { window.__lara.state.clock.minutes = 1290; }); await g.sleep(900);
  assert.ok(await g.ev(() => { const b = window.__lara.scenes.room().backdrop; return b.shown > 0.7 && b.nightBg.visible && b.nightBg.texture.key === 'rooms/bedroom_night'; }), 'the night picture shows');
  return [g, `${ids.length} minigames, ${n} pieces of furniture, ${await mb(g)} MB at the end`];
}

/** A minigame whose pictures come slowly, while Daddy already walks her through three rooms: they wait for it. */
async function slow() {
  const { g } = await game(660);
  for (const p of ['bedroom', 'bathroom']) { await go(g, p); await g.sleep(1500); }
  g.slow = 300;
  await g.ev(() => window.__lara.startMinigame('brush'));
  for (const p of ['bedroom', 'bathroom', 'bedroom']) await go(g, p);
  await g.page.waitForFunction(() => window.__lara.game.scene.isActive('Minigame'), null, { timeout: 60000 }); await g.sleep(3000);
  assert.ok(await g.ev(() => ['ui/fb_star_burst', 'ui/fb_tap_ripple', 'items/comb_cream'].every((k) => window.__lara.game.textures.exists(k))), 'the minigame keeps its pictures');
  return [g, 'an open minigame keeps its pictures, wherever she goes'];
}

const PARTS = { day: () => walk(660), evening: () => walk(1200), stay, slow };
for (const p of process.argv[3] ? [process.argv[3]] : Object.keys(PARTS)) {
  const [g, says] = await PARTS[p](), [most, where] = await g.ev(() => window.most);
  assert.deepEqual(g.errors, []);
  assert.ok(most < MOST, `${p}: ${most.toFixed(1)} MB in ${where}`);
  console.log(`ok  ${width} ${p}: at most ${most.toFixed(1)} MB (${where}). ${says}`);
}
await closeGames();
