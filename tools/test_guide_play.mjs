// The guidance by taps (plain part: tools/test_guide.mjs): `node tools/test_guide_play.mjs [w] [first|ways|button|wait|impatient]`, everything about four minutes. first = a new game in which only what glows is
// tapped, until Lara has been stroked, has eaten, learned Sit and dug; ways = every kind of Go leads there and the thing glows on the screen; button = the 🧭 opens, closes and keeps quiet when it should,
// and a locked thing says what opens it; wait = somebody who isn't there yet: the card says when, the nap brings Lara to that hour; impatient = a finger that taps the same thing four times a second still gets it. Run after touching ui/guide*.js, ui/goThere.js or systems/wayTo.js. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';

const width = +(process.argv[2] || 360), only = process.argv[3], height = width === 360 ? 820 : 880, wanted = (id) => !only || only === id;
const errors = [];
const start = async (opts = {}) => { const g = await openGame({ width, height, date: '2027-03-01', ...opts }); return { g, bot: robot(g) }; };
const end = async (g) => { errors.push(...g.errors); await g.context.close(); };
const shot = (g, name) => (process.env.SHOTS ? g.page.screenshot({ path: `${process.env.SHOTS}/guide_${width}_${name}.png` }) : null);
const middle = (g, sel) => g.ev((s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return b.width ? [b.x + b.width / 2, b.y + b.height / 2] : null; }, sel);
/** What shows now: where, the light, the button it lights up in a page, a card, a message, the 🧭. */
const now = (g) => g.ev(() => {
  const mid = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2)]; }, paw = document.querySelector('#guidePaw.on b');
  return { place: window.__lara.state.place, moving: window.__lara.scenes.moving, glow: mid(document.querySelector('#guidePaw.on i')), paw: mid(paw), pick: mid(document.querySelector('.guide-on')), card: document.querySelector('.ask-card')?.innerText || '',
    toast: document.querySelector('#toast.show')?.innerText || '', page: document.querySelector('.sheet.open h2')?.innerText || document.querySelector('.reveal h3')?.innerText || '', guide: document.getElementById('guide').className, line: document.querySelector('#guide .line').innerText };
});
const until = async (g, ok, ms = 9000) => { for (const t0 = Date.now(); ;) { const s = await now(g); if (ok(s)) return s; if (Date.now() - t0 > ms) return { ...s, late: true }; await g.sleep(120); } };
const go = (g, way) => g.ev(async (w) => { (await import('/src/core/bus.js')).bus.emit('guide:go', w); }, way);

if (wanted('first')) {
  const { g, bot } = await start(), t0 = Date.now(), steps = [];
  const first = () => g.ev(async () => (await import('/src/systems/nextSteps.js')).guide.first()?.id || null);
  let quiet = Date.now();
  for (let id = await first(); id; id = await first()) {
    if (steps.at(-1) !== id) steps.push(id);
    assert.ok(Date.now() - t0 < 240000, `stuck at "${id}"`);
    const s = await now(g);
    assert.ok(await g.ev(() => document.querySelectorAll('#guidePaw.on').length + document.querySelectorAll('.guide-on').length) <= 1, 'one thing glows');
    if (!s.pick && await bot.busy() !== 'free') { await bot.settle(); quiet = Date.now(); continue; }
    const at = s.pick || s.glow;
    if (!at) { assert.ok(Date.now() - quiet < 25000, `nothing glows at "${id}" in ${s.place}`); await g.sleep(200); continue; }
    quiet = Date.now();
    await g.page.mouse.click(...at); await g.sleep(700);
  }
  await bot.settle();
  assert.deepEqual(steps, ['pet', 'eat', 'sit', 'dig1', 'dig']);
  const s = await until(g, (x) => !x.glow);
  assert.ok(!s.glow && !s.pick, 'nothing glows after the first ten minutes');
  console.log(`  a new game, only by what glows: ${steps.join(', ')} in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  await end(g);
}

if (wanted('ways')) {
  const { g, bot } = await start();
  await finishedSave(g, { day: 21, minutes: 12 * 60 });
  await g.ev(async () => {   // a trail, a cup of cards, a quest of every kind of need
    const { state } = window.__lara; state.duels.lesson = true; state.stats.digs = 3; state.guide = { first: false, fed: true, lead: {} }; state.cross.day = state.stories.day = 21; state.settings.guide = false; state.circus.story.n = 4;
    for (const f of Object.values(state.friends)) f.scenes = [2, 4, 6, 8, 10];
    for (const p of ['stories', 'big']) if (state.bigScenes?.[p]) state.bigScenes[p] = {};
  });
  await bot.settle(); await bot.go('lounge'); await bot.settle();
  const friends = await g.ev(async () => Object.keys((await import('/src/data/visitors.js')).VISITORS));
  const list = [['jump', { train: 'jump' }], ['pet', { care: 'pet' }], ['food', { care: 'food' }], ['drink', { care: 'drink' }], ['bath', { care: 'clean' }], ['toys', { care: 'play' }], ['bed', { nap: true }], ['bakery', { shift: 'bakery' }], ['noodles', { shift: 'noodle_bar' }],
    ['bow', { shop: 'bow' }], ['curio', { shop: 'curio' }], ['cup', { cup: 'manners' }], ['circus cup', { cup: 'circus' }], ['ticket', { ticket: true }], ['crack', { crack: true }], ['scent', { scent: true }], ['cookie', { buy: 'biscuit' }], ['puppets', { puppets: true }], ['cards', { cardCup: true }],
    ['reel', { to: 'glitch_studio', at: 'dock:reel' }], ['battle', { open: 'battle' }], ['binder', { open: 'cards' }], ['movie', { party: 'movie' }], ['chat', { friend: 'gojo', ask: 'chat' }], ...friends.map((id) => [id, { friend: id }])];
  const how = {};
  for (const [name, way] of list) {
    const to = await g.ev(async (w) => (await import('/src/systems/wayTo.js')).wayTo(w), way);
    await go(g, way);
    const s = await until(g, (x) => !x.moving && (x.card || x.page || (!to && x.toast) || (to?.to === x.place && (x.glow || !to.at))), 12000);
    const kind = s.card ? 'later' : s.page ? 'page' : !to ? 'message' : s.glow ? 'glows' : s.late ? 'LATE' : 'message';
    (how[kind] ||= []).push(name);
    assert.ok(!s.late, `${name}: ${JSON.stringify(to)} → ${JSON.stringify(s)}`);
    if (kind === 'glows') {
      assert.equal(s.place, to.to, name);
      for (const [x, y] of [s.paw]) assert.ok(x > 8 && x < width - 8 && y > 60 && y < height - 8, `${name}: the paw is off the screen: ${x}, ${y}`);
      await shot(g, name.replace(' ', '_'));
      if (to.pick) {   // the button inside lights up too
        await bot.settle();
        const t = (await now(g)).glow;
        if (t) {
          await g.page.mouse.click(...t);
          if (way.friend) for (let i = 0; i < 60 && !await g.ev(() => !!document.querySelector('.choices button')); i++) { await bot.tap('.dialogue:not(.out) .bubble'); await g.sleep(150); }   // hello first
          const in2 = await until(g, (x) => x.pick, 12000);
          assert.ok(in2.pick, `${name}: nothing lit in the page (${JSON.stringify(in2)})`);
          assert.ok(in2.pick[1] < height && in2.pick[0] > 0, name);
          await shot(g, `${name}_in`);
        }
      }
    }
    if (kind === 'later') { assert.match(s.card, /\d+:\d\d|tomorrow|in \d+/, name); await shot(g, `${name}_later`); await g.page.locator('.ask-card [data-id="no"]').click(); }
    await g.ev(async () => { (await import('/src/ui/sheet.js')).closeSheet(); document.querySelector('.reveal [data-later]')?.click(); });
    await bot.settle();
  }
  console.log(`  ${list.length} ways: ${Object.entries(how).map(([k, v]) => `${v.length} ${k} (${v.join(', ')})`).join(' · ')}`);
  await end(g);
}

if (wanted('button')) {
  const { g, bot } = await start();
  await bot.settle();
  let s = await until(g, (x) => x.guide.includes('open'), 25000);
  assert.ok(!s.late && s.line.includes('Stroke Lara'), `it opens by itself for the first hint: ${JSON.stringify(s)}`);
  assert.ok(!s.toast, 'not together with a message');
  s = await until(g, (x) => !x.guide.includes('open'), 8000);
  assert.ok(!s.late, 'and closes again');
  await g.page.locator('#guide .fab').click();
  s = await now(g); assert.ok(s.guide.includes('open'), 'a tap opens it');
  const box = await g.page.locator('#guide').boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= width, 'inside the screen');
  await g.page.locator('#guide .fab').click(); assert.ok(!(await now(g)).guide.includes('open'), 'and closes it');
  // the town on the Map on day 1: what opens it, and there
  await g.page.locator('#dock [data-act="map"]').click(); await g.sleep(400);
  assert.ok((await now(g)).guide.includes('away'), 'gone while a page is open');
  await g.page.locator('.sheet [data-go="town"]').click();
  s = await until(g, (x) => x.toast); assert.match(s.toast, /Go$/);
  await shot(g, 'locked');
  await g.page.locator('#toast .way').click();
  s = await until(g, (x) => x.place === 'park' && !x.moving && x.glow); assert.ok(!s.late, `the training ring: ${JSON.stringify(s)}`);
  // switched off
  await g.ev(() => { window.__lara.state.settings.guide = false; });
  s = await until(g, (x) => x.guide.includes('away')); assert.ok(!s.late, 'the switch in Settings');
  await g.sleep(16000); assert.ok(!(await now(g)).glow, 'and nothing glows by itself then');
  await g.ev(() => { window.__lara.state.settings.guide = true; });
  // quiet while she sleeps
  await bot.go('bedroom'); await bot.settle();
  await g.ev(() => { window.__lara.state.guide.first = false; window.__lara.scenes.room().brain.sleepNow(true); });
  await g.sleep(6000);
  for (let i = 0; i < 10; i++) { assert.ok(!(await now(g)).guide.includes('open'), 'never while she sleeps'); await g.sleep(500); }
  await shot(g, 'asleep');
  console.log('  the 🧭: opens for a new hint and at a tap, keeps quiet beside pages and sleep, a locked place leads to what opens it');
  await end(g);
}

if (wanted('wait')) {
  const { g, bot } = await start();
  await finishedSave(g, { day: 12, minutes: 9 * 60 });
  await g.ev(() => { const { state } = window.__lara; for (const f of Object.values(state.friends)) Object.assign(f, { scenes: [2, 4, 6, 8, 10], points: 15, quest: 0 }); state.unlocked.rooms = []; state.cross.day = 12; state.guide = { first: false, fed: true, lead: {} }; });   // nobody's own place is open yet
  await bot.settle();
  const who = await g.ev(async () => { const { wayTo } = await import('/src/systems/wayTo.js'), { state } = window.__lara; return Object.keys(state.friends).map((id) => ({ id, way: wayTo({ friend: id }) })).filter((x) => x.way?.from > state.clock.minutes + 45 && x.way.from < 1200).sort((a, b) => a.way.from - b.way.from)[0]; });
  assert.ok(who, 'somebody comes later today');
  await go(g, { friend: who.id });
  let s = await until(g, (x) => x.card); assert.match(s.card, /comes later[\s\S]*from \d+:\d\d[\s\S]*Nap until/);
  await shot(g, 'nap');
  await g.page.locator('.ask-card [data-id="nap"]').click();
  s = await until(g, (x) => /is there now/.test(x.toast), 40000); assert.ok(!s.late, JSON.stringify(s));
  const m = await g.ev(() => window.__lara.state.clock.minutes); assert.ok(m >= who.way.from && m < who.way.from + 30, `${m} for ${who.way.from}`);
  await g.page.locator('#toast .way').click();
  s = await until(g, (x) => x.place === who.way.to && !x.moving && x.glow, 15000); assert.ok(!s.late, `${who.id} is there: ${JSON.stringify(s)}`);
  await shot(g, 'there');
  console.log(`  ${who.id} from ${Math.floor(who.way.from / 60)}:00: the card says so, she naps until then, and there they are`);
  await end(g);
}

if (wanted('impatient')) {
  const { g } = await start();
  await finishedSave(g, { day: 21, minutes: 12 * 60 });
  const go = (p) => g.ev((x) => { window.__lara.state.cross.day = 21; window.__lara.scenes.go(x, 0); }, p), opens = async (what, at, sel) => {
    const t0 = Date.now();
    while (!await g.ev((s) => !!document.querySelector(s), sel)) { assert.ok(Date.now() - t0 < 20000, `${what}: tapped again and again and nothing happens`); const p = await g.ev(at); if (p) await g.tapRoom(...p); await g.sleep(250); }
  };
  await go('park'); await g.settled('park'); await g.sleep(1200);
  await g.ev(() => { const r = window.__lara.scenes.room(); r.lara.setPosition(300, 1300); r.digs.sync(); });
  await opens('the crack', () => { const c = window.__lara.scenes.room().digs.crack; return c && [c.x, c.y - 4]; }, '.digtap');
  console.log('  an impatient finger digs too');
  await end(g);
}

assert.deepEqual(errors.slice(0, 4), []);
console.log(`Guide by taps OK at ${width}`);
await closeGames();
process.exit(0);
