// The phone's back button with nothing open (ask once, then leave) and the messages (src/ui/toast.js: news waits its turn, an answer to a tap shows at once), in headless Chrome: `node tools/test_back.mjs`.
// That back closes every screen is part of tools/test_screens.mjs. Run after touching ui/back.js or ui/toast.js.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';

const g = await openGame({});
await finishedSave(g, { day: 13, minutes: 11 * 60 });
await g.page.reload(); await g.settled(null, 30000);   // not the first hello of a new game
const said = () => g.ev(() => { const t = document.getElementById('toast'); return t.classList.contains('show') ? t.textContent : ''; });
const top = () => g.ev(() => document.getElementById('toast').classList.contains('top'));
const say = (fn, ...a) => g.ev(async ([f, v]) => { (await import('/src/ui/toast.js'))[f](...v); }, [fn, a]);
for (let quiet = 0, n = 0; quiet < 12 && n < 160; n++) { await g.sleep(200); quiet = await said() ? 0 : quiet + 1; }   // the news of the day is told first
const sheet = (open) => g.ev(async (o) => { if (o) (await import('/src/ui/map.js')).openMap(); else (await import('/src/ui/sheet.js')).closeSheet(); }, open);
const until = async (want, ms = 9000) => { for (const t = Date.now(); Date.now() - t < ms;) { if (await said() === want) return; await g.sleep(80); } assert.fail(`“${want}” never came, there is “${await said()}”`); };

// 1. News waits while a sheet is open, comes one after another, and an answer to a tap goes first (the news it cut short comes back).
await sheet(true); await g.sleep(500);
await say('news', 'one', 1500); await say('news', 'two', 1500); await say('news', 'two', 1500);
await g.sleep(900); assert.equal(['one', 'two'].includes(await said()), false, 'news over an open sheet');
await say('toast', 'answer', 700); assert.equal(await said(), 'answer'); assert.equal(await top(), true, 'at the top while a sheet is open');
await g.sleep(1300); await sheet(false);
await until('one'); await say('toast', 'tap', 600); assert.equal(await said(), 'tap'); assert.equal(await top(), false);
await until('one'); await until('two');
await g.sleep(2300); assert.notEqual(await said(), 'two', 'said twice');
// 2. News that is on screen steps aside for a sheet and comes back.
await say('news', 'three', 2500); await until('three'); await sheet(true); await g.sleep(700); assert.equal(await said(), ''); await sheet(false); await until('three');
await g.sleep(3000);
// 3. The needs card: tap a ring, the button does what helps.
await g.page.click('#portrait'); await g.page.click('#needsCard [data-need="hunger"]'); await g.sleep(150);
assert.match(await g.ev(() => document.getElementById('needGo').textContent), /Cook a meal/);
await g.page.click('#needsCard [data-need="affection"]'); assert.equal(await g.ev(() => document.getElementById('needGo').hidden), true);
await g.page.click('#needsCard [data-need="fun"]'); await g.page.click('#needGo'); await g.sleep(500);
assert.ok(await g.ev(() => !!document.querySelector('.sheet.open') && !document.getElementById('needsCard').classList.contains('open')), 'her toys open, the card is away');
// 4. Back: the sheet closes, then a message, then the game is left. A tap in between takes the question back.
const back = async () => { await g.page.goBack({ waitUntil: 'commit', timeout: 3000 }).catch(() => {}); await g.sleep(500); };
const here = () => g.page.url().startsWith('http');
await back(); assert.ok(here() && !await g.ev(() => !!document.querySelector('.sheet.open')), 'back closes the sheet');
await back(); assert.ok(here()); assert.match(await said(), /back once more/);
await g.page.mouse.click(180, 700); await g.sleep(600);
await g.ev(async () => { const { bus } = await import('/src/core/bus.js'); bus.emit('place:changed', 'bedroom'); (await import('/src/ui/sheet.js')).closeSheet(); });
await back(); assert.ok(here(), 'after a tap it asks again');
assert.equal(await g.ev(() => window.history.state?.lara || 0), 0, 'no step is left in reserve, so the next press leaves');
await closeGames();
console.log('Messages and the back button: all checks passed.');
