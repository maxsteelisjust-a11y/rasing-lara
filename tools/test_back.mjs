// The phone's back button with nothing open (ask once, then leave) and the messages (src/ui/toast.js: news waits its turn, an answer to a tap shows at once), in headless Chrome: `node tools/test_back.mjs`.
// That back closes every screen is part of tools/test_screens.mjs. Run after touching ui/back.js or ui/toast.js.
// It writes down every message the moment it shows and acts on it inside the page, so a slow computer gives the same result (try SLOW_CPU=6).
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';

const g = await openGame({});
await finishedSave(g, { day: 13, minutes: 11 * 60 });
await g.page.reload(); await g.settled(null, 30000);   // not the first hello of a new game
/** Every message in the order they showed: { text, top }. `then`: what to do the moment one shows. */
await g.ev(async () => {
  const { toast, news } = await import('/src/ui/toast.js'), { openMap } = await import('/src/ui/map.js'), { closeSheet } = await import('/src/ui/sheet.js');
  const t = document.getElementById('toast'), T = window.T = { log: [], then: {}, toast, news, openMap, closeSheet, on: () => (t.classList.contains('show') ? t.textContent : '') };
  let was = '';
  new MutationObserver(() => { const text = T.on(); if (text === was) return; was = text; if (!text) return; T.log.push({ text, top: t.classList.contains('top') }); const f = T.then[text]; delete T.then[text]; f?.(); }).observe(t, { attributes: true, childList: true });
});
const page = g.page, until = (what, fn, arg) => page.waitForFunction(fn, arg, { timeout: 30000, polling: 50 }).catch(() => assert.fail(`never: ${what}`));
const OURS = ['one', 'two', 'answer', 'tap'];   // the day may have real news of its own in between
const log = () => g.ev((ours) => window.T.log.filter((m) => ours.includes(m.text)), OURS), sheetOpen = (open) => until(open ? 'the sheet opens' : 'the sheet is away', (o) => !!document.querySelector('.sheet.open') === o, open);
const shows = (text, n = 1) => until(`“${text}” for the ${n}. time`, ([x, k]) => window.T.log.filter((m) => m.text === x).length >= k, [text, n]);
const quiet = () => until('no message', () => !window.T.on());
for (let calm = 0, n = 0; calm < 12 && n < 160; n++) { await g.sleep(200); calm = await g.ev(() => window.T.on()) ? 0 : calm + 1; }   // the news of the day is told first

// 1. News waits while a sheet is open, comes one after another, and an answer to a tap goes first (the news it cut short comes back).
await g.ev(() => { window.T.log.length = 0; window.T.openMap(); }); await sheetOpen(true);
await g.ev(() => { const { T } = window; T.news('one', 1500); T.news('two', 1500); T.news('two', 1500); });
await g.sleep(900); assert.deepEqual(await log(), [], 'news over an open sheet');
await g.ev(() => window.T.toast('answer', 700)); await shows('answer'); assert.equal((await log())[0].top, true, 'at the top while a sheet is open');
await quiet(); await g.sleep(600);
await g.ev(() => { window.T.then.one = () => window.T.toast('tap', 600); window.T.closeSheet(); });
await shows('two'); await quiet(); await g.sleep(1200);
assert.deepEqual((await log()).map((m) => m.text), ['answer', 'one', 'tap', 'one', 'two'], 'the order, and nothing twice');
assert.equal((await log())[2].top, false, 'low without a sheet');
// 2. News that is on screen steps aside for a sheet and comes back. A moment in which the phone stands still does not count as read.
await g.ev(() => { window.T.then.three = () => window.T.openMap(); window.T.news('three', 2500); }); await shows('three'); await sheetOpen(true); await quiet();
await g.ev(() => window.T.closeSheet()); await shows('three', 2); await quiet();
await g.ev(() => { window.T.then.four = () => { const t0 = performance.now(); while (performance.now() - t0 < 1500); window.T.openMap(); }; window.T.news('four', 1300); }); await shows('four'); await quiet();
await g.ev(() => window.T.closeSheet()); await shows('four', 2); await quiet();
// 3. The needs card: tap a ring, the button does what helps.
await page.click('#portrait'); await page.click('#needsCard [data-need="hunger"]');
await until('Cook a meal', () => /Cook a meal/.test(document.getElementById('needGo').textContent));
await page.click('#needsCard [data-need="affection"]'); await until('no button for love', () => document.getElementById('needGo').hidden);
await page.click('#needsCard [data-need="fun"]'); await page.click('#needGo');
await until('her toys open, the card is away', () => !!document.querySelector('.sheet.open') && !document.getElementById('needsCard').classList.contains('open'));
// 4. Back: the sheet closes, then a message, then the game is left. A tap in between takes the question back.
const back = () => page.goBack({ waitUntil: 'commit', timeout: 3000 }).catch(() => {}), ASKS = 'Press back once more to leave the game 💗';
const reserve = (n) => until(`${n} steps of back in reserve`, (k) => (window.history.state?.lara || 0) === k, n);
await reserve(4); await back(); await sheetOpen(false);
await g.sleep(400); await back(); await shows(ASKS); await reserve(0);
await page.mouse.click(180, 700); await reserve(4);
await g.ev(async () => { const { bus } = await import('/src/core/bus.js'); bus.emit('place:changed', 'bedroom'); window.T.closeSheet(); }); await sheetOpen(false); await quiet();
await back(); await shows(ASKS, 2); await reserve(0);   // after a tap it asks again, and no step is left: the next press leaves
assert.ok(page.url().startsWith('http'));
await closeGames();
console.log('Messages and the back button: all checks passed.');
