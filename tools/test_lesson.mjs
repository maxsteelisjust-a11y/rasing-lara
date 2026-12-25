// A lesson by taps, about a minute: `node tools/test_lesson.mjs [w]`: it starts within a second and a half, steps run into each other, no tip card once he knows it, one small card at the end, "Again" at once, a new
// level, too sleepy for more, she stays at the mat. `SLOW_CPU=6 node tools/test_lesson.mjs` also tells how smooth it is. Run after touching ui/training.js, ui/lessonEnd.js or minigames/engine.js. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';

const width = +(process.argv[2] || 360), height = width === 360 ? 820 : 880, slow = +(process.env.SLOW_CPU || 1);
let pics = 0;
const g = await openGame({ width, height }), bot = robot(g), { page } = g;
const shot = (name) => (process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/lesson_${width}_${pics++}_${name}.png` }) : null);
const until = (what, fn, arg = null, ms = 30000) => page.waitForFunction(fn, arg, { timeout: ms, polling: 30 }).catch(() => assert.fail(`${width}: never ${what}`));
const play = async () => { await g.ev(() => { window.keepLesson = true; }); for (let i = 0; i < 400 && !(await page.locator('.ask-card.lesson').count()); i++) await bot.mini(); await until('the card', () => document.querySelector('.ask-card.lesson')); };
const running = () => { const sc = window.__lara.game.scene.getScene('Minigame'); return sc.sys.isActive() && !!sc.mech; };
const st = () => g.ev(() => { const s = window.__lara.state, r = window.__lara.scenes.room(); return { skill: { ...s.skills.manners }, energy: s.lara.needs.energy, at: [Math.round(r.lara.x), Math.round(r.lara.y)] }; });

await finishedSave(g, { day: 12, minutes: 640 });
await g.ev(() => { const s = window.__lara.state; s.visits.day = s.puppets.day = s.cross.day = s.stories.day = s.circus.moment.day = 99; s.circus.story.n = 9; s.skills.manners = { level: 0, xp: 0 }; s.cups.manners = {}; s.help.cards = {}; s.help.tips = { longSleep: 9 }; });
await bot.settle(); await bot.go('park'); await bot.settle();
const start = async () => { await page.locator('#dock button', { hasText: 'Train' }).click(); await page.waitForSelector('.sheet.open [data-skill="manners"]'); await g.sleep(500); const t0 = Date.now(); await page.locator('.sheet [data-skill="manners"]').click(); return t0; };

// 1. The first lesson ever: tip cards, three hits, the card at the end; from nothing to Sit 1.
await start(); await until('a tip card', () => !!window.__lara.game.scene.getScene('Minigame').tip); await shot('tip');
await play(); await g.sleep(1900); await shot('level');
let now = await st(); assert.ok(now.skill.level >= 1, JSON.stringify(now)); assert.match(await page.locator('.ask-card.lesson').innerText(), new RegExp(`Sit ${now.skill.level}!`));
// 2. Again: at once, no walk, no picker.
let t0 = Date.now(); await page.locator('.ask-card.lesson [data-id="again"]').click();
await until('the second lesson', running); const again = Date.now() - t0;
await play(); now = await st(); assert.ok(Math.hypot(now.at[0] - 238, now.at[1] - 923) < 40, `she stays at the mat: ${now.at}`);
await page.locator('.ask-card.lesson [data-id="no"]').click(); await until('closed', () => !window.__lara.game.scene.isActive('Minigame'));
// 3. Known now: from the tap on the lesson to the first ring, no card in between.
await g.sleep(800); t0 = await start(); await until('the third lesson', running); const first = Date.now() - t0;
assert.ok(await g.ev(() => !window.__lara.game.scene.getScene('Minigame').tip), 'no card any more');
// every tap answers: one that comes too early too
await g.ev(async () => { const { bus } = await import('/src/core/bus.js'); window.taps = 0; for (const e of ['tap', 'minigame:hit']) bus.on(e, () => { window.taps++; }); });
const box = await page.locator('#app').boundingBox(); await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.45);
await until('heard: a tap that is too early', () => window.taps >= 1, null, 3000);
const smooth = await g.ev(() => new Promise((done) => { const t = []; let last = performance.now(); const f = (n) => { t.push(n - last); last = n; if (t.length < 90) requestAnimationFrame(f); else { t.sort((a, b) => a - b); done({ middle: Math.round(t[45]), slowest: Math.round(t[88]) }); } }; requestAnimationFrame(f); }));
// 4. Too sleepy for one more: no "Again", but the way to her bed.
await g.ev(() => { window.__lara.state.lara.needs.energy = 17; });
await play(); await g.sleep(900); await shot('tired'); assert.equal(await page.locator('.ask-card.lesson [data-id="again"]').count(), 0); assert.match(await page.locator('.ask-card.lesson').innerText(), /too sleepy/);
now = await st(); console.log(`     lesson starts after ${first} ms, again after ${again} ms, three lessons: Sit ${now.skill.level} (${now.skill.xp} XP); pictures: ${smooth.middle} ms in the middle, ${smooth.slowest} ms the slowest but one`);
await page.locator('.ask-card.lesson [data-id="nap"]').click(); await until('closed', () => !window.__lara.game.scene.isActive('Minigame'));
await until('at home, her bed glows', () => window.__lara.state.place === 'bedroom' && !window.__lara.scenes.moving && !!document.querySelector('#guidePaw.on'), null, 20000);
const busy = Math.max(1, smooth.middle / 40);      // other programs at work beside this one: then everything takes longer
if (slow === 1) assert.ok(first < 1500 * busy && again < 1000 * busy, `quick enough: ${first} and ${again} ms`);
assert.deepEqual(g.errors, []);
await closeGames();
console.log(`Lesson test passed (${width}).`);
