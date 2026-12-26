// The beginning and the end of a day by taps (docs/STORY_DAYS.md §2; what is picked: tools/test_chapters.mjs): `node tools/test_chapters_play.mjs [w] [morning|evening]`, about two minutes. morning = she sleeps until it is
// light, the card "Day 9" says the main thing, news waits behind it, a tap beside it puts it away, it comes once, Go leads there, and a scene never has it on top; evening = the main thing is told: What next? offers
// her bed, the night writes the line, she dreams of it, the next day has a new one. Run after touching ui/dayCard.js, systems/chapter.js, ui/longSleep.js or systems/nextSteps.js. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';

const width = +(process.argv[2] || 360), only = process.argv[3], height = width === 360 ? 820 : 880, wanted = (id) => !only || only === id;
const errors = [];
const shot = (g, name) => (process.env.SHOTS ? g.page.screenshot({ path: `${process.env.SHOTS}/chapter_${width}_${name}.png` }) : null);
/** A save in the middle of things: everybody met, no quest left, two friends with a big scene to tell. */
const start = async (minutes) => {
  const g = await openGame({ width, height, date: '2027-03-01' }), bot = robot(g);
  await g.ev(() => { window.__lara.state.chapter.card = 8; });   // before the day changes: the card would come up at once
  await finishedSave(g, { day: 8, minutes });
  await g.ev(async () => {
    const { state } = window.__lara, { BIG_SCENES } = await import('/src/data/bigScenes.js'), { STORY } = await import('/src/data/circusStory.js'), { CROSS_SCENES } = await import('/src/data/crossScenes.js');
    state.guide.first = false; state.stories.seen = Object.keys(BIG_SCENES).filter((id) => !['gojo_quiet', 'vox_lights'].includes(id)); state.stories.day = 0; state.circus.story.n = STORY.length; state.cross.seen = Object.keys(CROSS_SCENES);
    state.chapter = { day: 0, key: null, done: null, line: null, card: 8, told: 0, since: {}, led: {}, been: ['noodle_bar', 'mahito_burrow', 'gojo_academy', 'lara_live', 'glitch_studio', 'grinch_ledge'] };
    state.events = { movie: { day: 7, count: 1, told: true }, picnic: { day: 7, count: 1, told: true } };
  });
  await bot.settle?.();
  return { g, bot };
};
const end = async (g) => { errors.push(...g.errors); await g.context.close(); };
const card = (g) => g.ev(() => document.querySelector('#dayCard:not(.out)')?.innerText || '');
const wait = async (g, fn, ms = 15000, arg) => { for (const t0 = Date.now(); ;) { const v = await g.ev(fn, arg); if (v || Date.now() - t0 > ms) return v; await g.sleep(150); } };
const longSleep = async (g) => {   // hold her bed: the card, "until tomorrow"
  await g.ev(async () => (await import('/src/core/bus.js')).bus.emit('bed:hold'));
  await g.page.locator('.ask-card [data-id="night"]').click();
};

if (wanted('morning')) {
  const { g } = await start(21 * 60);
  assert.equal(await card(g), '', 'day 8 had its card');
  await longSleep(g);
  const text = await wait(g, () => document.querySelector('#dayCard:not(.out)')?.innerText, 30000);
  assert.match(text || '', /^Day 9\n/); assert.match(text, /Go/);
  const s = await g.ev(async () => { const { chapter } = await import('/src/systems/chapter.js'), { nextSteps } = await import('/src/systems/nextSteps.js'), b = document.getElementById('dayCard').getBoundingClientRect(); return { t: chapter.today(), first: nextSteps()[0], box: [b.left, b.top, b.right, b.bottom], awake: window.__lara.state.lara.activity }; });
  assert.equal(s.awake, 'awake'); assert.ok(s.first.main && text.includes(s.first.short), text); assert.ok(s.box[0] >= 0 && s.box[2] <= width, String(s.box));
  await g.sleep(500); await shot(g, 'card');
  await g.ev(async () => (await import('/src/ui/toast.js')).news('Something new'));
  await g.sleep(700); assert.ok(!(await g.ev(() => document.querySelector('#toast.show')?.innerText || '')).includes('Something new'), 'news waits behind it');
  await g.page.touchscreen.tap(width / 2, height * 0.62); await g.sleep(500);
  assert.equal(await card(g), '', 'a tap beside it puts it away'); await g.sleep(1500); assert.equal(await card(g), '', 'and it does not come back');
  // again: Go leads there
  await g.ev(() => { window.__lara.state.chapter.card = 8; });
  await wait(g, () => !!document.querySelector('#dayCard:not(.out) .go')); await g.sleep(500);
  const from = await g.ev(() => window.__lara.state.place);
  await g.page.locator('#dayCard .go').click(); await g.sleep(400); assert.equal(await card(g), '', 'gone with Go');
  assert.ok(await wait(g, (f) => window.__lara.state.place !== f || !!document.querySelector('.ask-card'), 15000, from), 'Go leads somewhere, or says when');
  // a scene never has it on top
  await g.ev(() => { document.querySelector('.ask-card [data-id="no"]')?.click(); window.__lara.state.chapter.card = 8; const d = document.createElement('div'); d.className = 'cutscene'; d.id = 'fake'; document.getElementById('app').append(d); });
  await g.sleep(2500); assert.equal(await card(g), '', 'not on top of a scene');
  await g.ev(() => document.getElementById('fake').remove()); assert.ok(await wait(g, () => !!document.querySelector('#dayCard:not(.out)'), 12000), 'it comes once the scene is over');
  await g.ev(() => { const d = document.createElement('div'); d.className = 'cutscene'; d.id = 'fake'; document.getElementById('app').append(d); });
  await g.sleep(1300); assert.equal(await card(g), '', 'it steps aside for a scene');
  console.log(`  ${text.replace(/\n/g, ' · ')}: once, away with a tap, Go leads there, never on a scene`);
  await end(g);
}

if (wanted('evening')) {
  const { g } = await start(15 * 60);
  const key = await g.ev(async () => { const { chapter } = await import('/src/systems/chapter.js'), { bus } = await import('/src/core/bus.js'), { bigScenes } = await import('/src/systems/bigScenes.js'), t = chapter.today(); bigScenes.finish(t?.kind === 'big' ? t.id : 'gojo_quiet'); bus.emit('save:now'); return window.__lara.state.chapter.done; });
  assert.match(key, /^big:/);
  assert.ok(await wait(g, () => /today’s chapter/i.test(document.querySelector('#toast.show')?.innerText || ''), 20000), `it says so: ${JSON.stringify(await g.ev(() => [document.querySelector('#toast')?.innerText, document.getElementById('app').className, [...document.getElementById('app').children].map((e) => e.id || e.className).join(' '), window.__lara.state.help.tips]))}`);
  await shot(g, 'told');
  const last = await g.ev(async () => { const { nextSteps } = await import('/src/systems/nextSteps.js'); return nextSteps().map((h) => [h.id, h.short, !!h.main]); });
  assert.equal(last.at(-1)[0], 'evening', JSON.stringify(last)); assert.ok(!last.some((h) => h[2]));
  await longSleep(g);
  assert.ok(await wait(g, () => window.__lara.state.clock.day === 9, 20000));
  const s = await g.ev(() => { const { state } = window.__lara; return { note: state.notes.find((n) => n.icon === '📖'), dream: state.memories.find((m) => m.main) }; });
  assert.match(s.note?.text || '', /^Day 8: /); assert.match(s.note.when, /^Day 8 /); assert.equal(s.dream.id, 'friend');
  const next = await wait(g, () => document.querySelector('#dayCard:not(.out)')?.innerText, 30000); assert.match(next || '', /^Day 9/);
  await shot(g, 'next');
  console.log(`  "${s.note.text}" in the diary, she dreams of ${s.dream.key}, and then: ${next.replace(/\n/g, ' · ')}`);
  await end(g);
}
await closeGames();
assert.deepEqual(errors, []);
console.log('all passed');
