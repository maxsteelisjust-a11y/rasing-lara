// Her needs in the story (docs/STORY_DAYS.md §3), in the browser: `node tools/test_needs.mjs`, about a minute and a half. They stand still in a talk, a page and a scene, go down by a third less while the day's main thing is
// to come, she asks once and then only shows the picture by her head, asks again after he has looked after it, no message, one line a day in the Diary. Run after touching systems/needs*.js, actors/brain.js or ui/notes.js.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';

const g = await openGame({ width: 360, height: 820, date: '2027-03-01' });
await robot(g).settle?.();
await finishedSave(g, { day: 8, minutes: 10 * 60 });
const setup = (main) => g.ev((m) => { const { state } = window.__lara; state.guide.first = false; state.notes = []; state.chapter.card = 99; Object.assign(state.chapter, { day: 8, key: 'again:movie', done: m ? null : 'again:movie' }); }, main);
/** Points a need loses in one game hour right now. */
const drop = (ms = 4000) => g.ev(async (t) => { const { state } = window.__lara, m = () => state.clock.day * 1440 + state.clock.minutes; for (const k in state.lara.needs) state.lara.needs[k] = 80; await new Promise((r) => setTimeout(r, 700)); const a = state.lara.needs.thirst, from = m(); await new Promise((r) => setTimeout(r, t)); return (a - state.lara.needs.thirst) / ((m() - from) / 60); }, ms);
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 0.35, `${what}: ${a.toFixed(2)}, not ${b}`);
await g.ev(() => { window.__lara.state.settings.speed = 4; });

await setup(false); const done = await drop(); near(done, 5, 'the day’s chapter is told: as ever');
await g.ev(async () => { const { chapter } = await import('/src/systems/chapter.js'); chapter.open = () => true; }); const open = await drop(); near(open, 5 * 2 / 3, 'the main thing is to come: a third slower');
for (const [cls, what] of [['cutscene', 'a scene'], ['dialogue', 'a talk'], ['sheet open', 'a page'], ['shift', 'a shift'], ['duel', 'a battle']]) {
  await g.ev((c) => { const d = document.createElement('div'); d.className = c; d.id = 'fake'; d.style.display = 'none'; document.getElementById('app').append(d); }, cls);
  near(await drop(1800), 0, what);
  await g.ev(() => document.getElementById('fake').remove());
}
// she asks once
await g.ev(() => { const { state } = window.__lara; state.settings.speed = 1; for (const k in state.lara.needs) state.lara.needs[k] = 80; });
const listen = (ms, hunger) => g.ev(async ([t, h]) => {
  const { SPEECH } = await import('/src/data/speech.js'), { scenes } = window.__lara, said = [], L = scenes.room().lara, say = L.say, toasts = new Set(); let pic = 0, n = 0;
  const all = []; L.say = function (x, ...more) { all.push(x); if (SPEECH.low.hunger.includes(x)) said.push(x); return say.call(this, x, ...more); };
  const { brain } = scenes.room(), until = performance.now() + t; window.__lara.state.lara.needs.hunger = h;
  while (performance.now() < until) { brain.talkCd = 0; if (n % 6 === 5) { brain.stopWalk(); brain.plan = []; brain.timer = 0; } await new Promise((r) => setTimeout(r, 200)); n++; if (scenes.room().needBubble?.key === 'hunger') pic++; toasts.add(document.querySelector('#toast.show')?.innerText || ''); }
  L.say = say; return { said, pic: pic / n, toasts: [...toasts], all, low: window.__lara.state.lara.needs.hunger, act: window.__lara.state.lara.activity, plan: brain.last?.id, visit: document.querySelector('.dialogue, .sheet, .cutscene')?.className };
}, [ms, hunger]);
const a = await listen(22000, 22);
assert.equal(a.said.length, 1, `she asks once: ${JSON.stringify(a)}`); assert.ok(!a.toasts.some((t) => /empty|low/i.test(t)), a.toasts.join());
await listen(5000, 90);
const b = await listen(22000, 8);
assert.equal(b.said.length, 1, `and again another time: ${b.said}`); assert.notEqual(b.said[0], a.said[0]);
const notes = await g.ev(async () => { const { needs } = await import('/src/systems/needs.js'); needs.checkLow(); return window.__lara.state.notes.map((n) => n.text); });
assert.equal(notes.filter((t) => /tummy/.test(t)).length, 1, notes.join(' | '));
assert.deepEqual(g.errors, []);
await closeGames();
console.log(`Needs OK: ${done.toFixed(1)} an hour, ${open.toFixed(1)} while the main thing is to come, 0 in scenes; she said "${a.said[0]}" and later "${b.said[0]}"`);
