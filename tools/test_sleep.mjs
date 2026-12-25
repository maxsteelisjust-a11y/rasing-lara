// The long sleep by taps, about two minutes: `node tools/test_sleep.mjs [w]`: hold her bed (the ring, the card), a nap until evening, a sleep until tomorrow, a short tap, not while a friend is here or she is on
// the potty, the time flies while she sleeps, the tip. Run after touching ui/longSleep.js, systems/morning.js, her sleep in actors/brain.js or roomInput.js. On paper: tools/test_day.mjs. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';

const width = +(process.argv[2] || 360), height = width === 360 ? 820 : 880, only = process.argv[3];
let pics = 0;
const shot = (g, name) => (process.env.SHOTS ? g.page.screenshot({ path: `${process.env.SHOTS}/sleep_${width}_${pics++}_${name}.png` }) : null);
const until = (g, what, fn, arg = null, ms = 30000) => g.page.waitForFunction(fn, arg, { timeout: ms, polling: 60 }).catch(() => assert.fail(`${width}: never ${what}`));
const look = (g) => g.ev(() => { const { state: s } = window.__lara; return { day: s.clock.day, min: Math.round(s.clock.minutes), act: s.lara.activity, energy: Math.round(s.lara.needs.energy), low: Math.min(...Object.values(s.lara.needs)), coins: s.daddy.coins }; });
const buttons = (g) => g.page.locator('.ask-card button').allInnerTexts();
/** A finger rests on her bed (Lara stands elsewhere). */
async function hold(g, ms = 900, at = [474, 850]) {
  await g.ev(() => { const r = window.__lara.scenes.room(); if (!r.brain.sleeping) { r.lara.setPosition(300, 1180); r.brain.setPlan([{ pose: 'idle', ms: 4000 }]); } });
  const p = await g.ev(([x, y]) => window.__lara.scenes.room().screenPoint({ x, y }), at), app = await g.page.locator('#app').boundingBox();
  await g.page.mouse.move(app.x + p.x, app.y + p.y); await g.page.mouse.down(); await g.sleep(ms / 2); if (ms > 600) await shot(g, 'ring'); await g.sleep(ms / 2); await g.page.mouse.up(); await g.sleep(350);
}
const quiet = (day) => { const s = window.__lara.state; s.visits.day = s.puppets.day = s.cross.day = s.stories.day = s.circus.moment.day = 99; s.circus.story.n = 9; s.help.tips.longSleep = 9; s.odin.day = 99; if (day) s.clock.day = day; };

const parts = {
  async sleep() {
    const g = await openGame({ width, height }), bot = robot(g);
    await finishedSave(g, { day: 12, minutes: 640 }); await g.ev(quiet); await bot.settle(); await bot.go('bedroom');
    await hold(g, 160); assert.equal((await buttons(g)).length, 0, 'a short tap opens no card'); await g.sleep(400);
    await hold(g); assert.equal((await buttons(g)).length, 3, `the card: ${await buttons(g)}`); await shot(g, 'card');
    await g.tapText('Not now'); await g.sleep(500); assert.equal((await look(g)).act, 'awake');
    // a nap until the evening
    await g.ev(() => { Object.assign(window.__lara.state.lara.needs, { hunger: 24, thirst: 60, energy: 88 }); });
    await hold(g); await g.tapText('Nap until evening'); await until(g, 'dark', () => document.getElementById('nightfall')); await g.sleep(700); await shot(g, 'dark');
    await until(g, 'the evening', () => window.__lara.state.clock.minutes >= 1019 && !document.getElementById('nightfall'));
    let now = await look(g); assert.ok(now.day === 12 && now.min < 1040 && now.energy > 95 && now.low >= 23, JSON.stringify(now));
    await until(g, 'awake after the nap', () => window.__lara.state.lara.activity === 'awake'); await g.sleep(4500);
    // too late for a nap; the long sleep, and what comes with the new day
    await g.ev(() => { window.__lara.state.clock.minutes = 1030; });
    await hold(g); assert.deepEqual((await buttons(g)).length, 2, `no nap in the evening: ${await buttons(g)}`);
    const t0 = Date.now(); await g.tapText('Long sleep'); await until(g, 'the next day', () => window.__lara.state.clock.day === 13 && !document.getElementById('nightfall'));
    console.log(`     the night took ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    now = await look(g); assert.ok(now.min >= 425 && now.min < 445 && now.energy > 95, JSON.stringify(now));
    await until(g, 'awake in the morning', () => window.__lara.state.lara.activity === 'awake'); await g.sleep(1500); await shot(g, 'morning');
    // three in a row: nothing breaks and nothing is earned by sleeping
    await g.ev(() => { window.__lara.state.daddy.busyDay = 11; }); await bot.settle(); const { coins } = await look(g);
    for (let d = 14; d < 17; d++) { await hold(g); await g.tapText('Long sleep'); await until(g, `day ${d}`, (n) => window.__lara.state.clock.day === n && !document.getElementById('nightfall'), d); await until(g, 'awake', () => window.__lara.state.lara.activity === 'awake'); await bot.settle(); }
    assert.equal((await look(g)).coins, coins, 'sleeping earns nothing');
    assert.deepEqual(g.errors, []);
  },
  async notNow() {
    const g = await openGame({ width, height }), bot = robot(g);
    await finishedSave(g, { day: 12, minutes: 640 }); await g.ev(quiet); await bot.settle(); await bot.go('bedroom');
    const says = () => g.ev(() => document.getElementById('toast').textContent);
    await g.ev(async () => { const { visits } = await import('/src/systems/visits.js'), { VISITS } = await import('/src/data/visits.js'); const id = Object.keys(VISITS)[0]; window.__lara.state.visits.now = { who: id, v: 0, left: 0, until: 12 * 1440 + 900 }; });
    await hold(g); assert.equal((await buttons(g)).length, 0, 'not while a friend is here'); assert.match(await says(), /still here/);
    assert.equal(await g.ev(async () => { const { clock } = await import('/src/core/clock.js'), s = window.__lara.state, a = s.lara.activity; s.lara.activity = 'sleeping'; const f = clock.flies(); s.lara.activity = a; return f; }), false, 'nor does the time fly');
    await g.ev(() => { window.__lara.state.visits.now = null; });
    await g.ev(async () => { (await import('/src/systems/potty.js')).potty.trip = true; }); await g.sleep(2600);
    await hold(g); assert.equal((await buttons(g)).length, 0, 'the potty first'); await g.ev(async () => { (await import('/src/systems/potty.js')).potty.trip = false; });
    // an ordinary nap: the time flies, until he wakes her
    await g.ev(() => { window.__lara.state.lara.needs.energy = 30; window.__lara.scenes.room().brain.sleepNow(true); window.__lara.scenes.room().brain.nap = true; });
    await g.sleep(500); const a = await look(g); await g.sleep(6000); const b = await look(g), flown = b.min - a.min;
    console.log(`     six seconds of sleep: ${flown} minutes, energy ${a.energy} to ${b.energy}`); assert.ok(flown > 9 && flown < 45, `the time flies: ${flown}`);
    assert.match(await g.ev(() => document.getElementById('hud').textContent), /./); await shot(g, 'flies');
    assert.deepEqual(g.errors, []);
  },
  async tip() {
    const g = await openGame({ width, height }), bot = robot(g);
    await finishedSave(g, { day: 30, minutes: 640 }); await g.ev(quiet); await bot.settle(); await bot.go('bedroom');
    const heard = () => g.ev(() => window.__lara.state.help.tips.longSleep || 0), on = (text) => { const el = document.getElementById('toast'); return el.classList.contains('show') && el.textContent.includes('long sleep'); };
    await g.ev(() => { window.__lara.state.help.tips.longSleep = 0; window.__lara.state.lara.needs.energy = 20; });
    await until(g, 'the tip', on); await shot(g, 'tip'); assert.equal(await heard(), 1);
    await g.sleep(11000); assert.equal(await heard(), 1, 'an old save hears it once');
    await g.ev(() => { window.__lara.state.clock.day = 2; }); await g.sleep(6000); await g.sleep(5000); assert.equal(await heard(), 2, 'in the first days once a day');
    assert.deepEqual(g.errors, []);
  },
};
for (const [name, part] of Object.entries(parts)) if (!only || only === name) { await part(); console.log(`ok   ${name}`); }
await closeGames();
console.log(`Sleep test passed (${width}).`);
