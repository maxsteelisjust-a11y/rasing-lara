// Big and small rewards by the real game (data/bigMoments.js): big moments come one at a time, never over a talk or a page, a tap ends them and so does time; small finds fly to the top bar without
// a window and "finds:done" still comes; a new card keeps its window. `node tools/test_rewards.mjs [412] [shots folder]`: about a minute.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';

const w = Number(process.argv.slice(2).find((a) => /^\d+$/.test(a)) || 360), shots = process.argv.slice(2).find((a) => !/^\d+$/.test(a));
const g = await openGame({ width: w, height: w === 360 ? 820 : 880, scale: shots ? 2 : 1 }), { ev, sleep, page } = g;
const shot = async (name) => { if (shots) await page.screenshot({ path: `${shots}/big_${w}_${name}.png` }); };
await finishedSave(g, { day: 10, minutes: 720 });
await sleep(1500);
await ev(async () => {
  const { bus } = await import('/src/core/bus.js');
  Object.assign(window, { B: bus, M: await import('/src/ui/bigMoment.js'), done: 0, seen: [] });
  bus.on('finds:done', () => { window.done++; }); bus.on('moment:big', (k) => window.seen.push(k));
});
const up = () => ev(() => document.querySelectorAll('.bigmoment:not(.out)').length), gone = (sel, ms = 6000) => page.waitForFunction((s) => !document.querySelector(s), sel, { timeout: ms });
await page.waitForFunction(() => !document.querySelector('.bigmoment, .sheet, .dialogue, #dayCard'), null, { timeout: 20000 });

await ev(() => { B.emit('friend:heart', { id: 'gojo', hearts: 5, from: 4 }); }); await sleep(800);     // whatever this made-up save still has to tell comes first
await page.waitForFunction(() => { document.querySelector('.bigmoment')?.click(); return !document.querySelector('.bigmoment'); }, null, { timeout: 20000, polling: 500 }); await sleep(900); await gone('.bigmoment', 12000);
await ev(() => { window.seen.length = 0; });

// ---- hearts: 4, 6, 8, 10 are big, the others are not; two at once wait for each other ----
await ev(() => { B.emit('friend:heart', { id: 'gojo', hearts: 5, from: 4 }); }); await sleep(600);
assert.equal(await up(), 0, 'a fifth heart has no moment');
await ev(() => { B.emit('friend:heart', { id: 'gojo', hearts: 9, from: 6 }); B.emit('friend:heart', { id: 'pomni', hearts: 4, from: 3 }); }); await sleep(900);
assert.equal(await up(), 1, 'one at a time');
assert.match(await ev(() => document.querySelector('.bigmoment h3').textContent), /8 hearts/);
await shot('heart');
await page.mouse.click(w / 2, 300); await sleep(900);
assert.match(await ev(() => document.querySelector('.bigmoment:not(.out) h3')?.textContent || ''), /4 hearts/, 'a tap ends it and the next one comes');
const t0 = Date.now(); await gone('.bigmoment', 9000);
assert.ok(Date.now() - t0 > 900, 'the second one stays its time');

// ---- it waits while a page is open ----
await ev(async () => { (await import('/src/ui/map.js')).openMap(); }); await sleep(500);
await ev(() => { M.bigMoment('place', { img: 'rooms/town_day', title: 'Moonlit Town', sub: 'The town is open! Take the path on the left of the park.' }); }); await sleep(900);
assert.equal(await up(), 0, 'not over a page');
await ev(async () => { (await import('/src/ui/sheet.js')).closeSheet(); }); await page.waitForSelector('.bigmoment', { timeout: 6000 }); await sleep(600);
await shot('place');
await gone('.bigmoment');
await ev(() => { M.bigMoment('cup', { img: 'items/trophy_big_top', sub: 'Moon Cup' }, { now: true }).then(() => { window.cupOver = 1; }); }).catch(() => {}); await sleep(700);
await shot('cup');
await gone('.bigmoment'); assert.equal(await ev(() => window.cupOver), 1, 'whoever waits for it goes on');

// ---- small finds: no window, the purse and the book ----
const before = await ev(() => done);
const common = await ev(async () => { const { CARDS } = await import('/src/data/cards.js'); return Object.keys(CARDS).find((c) => CARDS[c].rarity === 'common'); });
const find = await ev(async () => Object.keys((await import('/src/data/loot.js')).FINDS)[0]);
await ev(([c, f]) => { B.emit('finds:show', [{ kind: 'coins', amount: 12 }, { kind: 'find', id: f }, { kind: 'card', id: c, isNew: false }]); }, [common, find]);
await page.waitForSelector('.flyin', { timeout: 4000 }); await sleep(450);
assert.equal(await ev(() => document.querySelectorAll('.reveal').length), 0, 'no window for small finds');
await shot('small');
await page.waitForFunction((n) => window.done > n, before, { timeout: 6000 });
await gone('.flyin');
// ---- a new card and coins: the card has its window, the coins fly after it; two lots wait for each other ----
await ev((c) => { B.emit('finds:show', [{ kind: 'coins', amount: 5 }, { kind: 'card', id: c, isNew: true }]); B.emit('finds:show', [{ kind: 'card', id: c, isNew: true }]); }, common);
await page.waitForSelector('.reveal', { timeout: 4000 }); await sleep(1500);
assert.equal(await ev(() => document.querySelectorAll('.reveal').length), 1, 'one window at a time');
for (let i = 0; i < 40 && await ev((n) => window.done < n + 3, before); i++) { await page.mouse.click(w / 2, 300); await sleep(300); }
assert.equal(await ev(() => done), before + 3, 'every lot says when it is over, once');
await gone('.reveal');
assert.deepEqual(await ev(() => seen), ['heart', 'heart', 'place', 'cup']);
assert.deepEqual(g.errors, []);
await closeGames();
console.log(`Rewards OK at ${w}: big ones one at a time and skippable, small ones fly`);
process.exit(0);
