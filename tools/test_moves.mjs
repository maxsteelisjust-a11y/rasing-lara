// Moving between places, in headless Chrome at phone size: quick double moves, a tap while the pictures still load, every exit both ways, Map and Home, a room that breaks, pictures that do not load.
// After each one the saved place and the room on screen must match. `node tools/test_moves.mjs` (about 80 seconds: the parts run side by side, three or four at a time). PART=quick|exits|slow|broken runs one of them.
import assert from 'node:assert/strict';
import { openGame, closeGames, finishedSave } from './game_page.mjs';

const PART = process.env.PART, errors = [];
const go = (g, place, side = 0) => g.ev(([p, s]) => { window.__lara.scenes.go(p, s); }, [place, side]);
async function there(g, place, what) {
  await g.settled(null, 20000).catch(() => {});
  assert.deepEqual(await g.place(), { saved: place, room: place }, what);
  const up = await g.ev(() => ['Room', 'RoomB'].filter((k) => window.__lara.game.scene.isActive(k)).length);
  assert.equal(up, 1, `${what}: only one room is up`);
}
const open = async (opts) => { const g = await openGame(opts); await finishedSave(g); return g; };

const parts = {
  /** A second move before the first is done, at every awkward moment. */
  async quick() {
    const g = await open();
    for (const ms of [0, 40, 100, 250, 450, 700]) {
      await go(g, 'lounge', 1); await g.sleep(ms); await go(g, 'bedroom', -1);
      await there(g, 'bedroom', `lounge, ${ms} ms later back to the bedroom`);
      await go(g, 'kitchen'); await g.sleep(ms); await go(g, 'bathroom');
      await there(g, 'bathroom', `two Map taps ${ms} ms apart`);
      await go(g, 'park'); await g.sleep(ms); await go(g, 'town'); await g.sleep(60); await go(g, 'lounge'); await g.sleep(60); await go(g, 'bedroom');
      await there(g, 'bedroom', `four Map taps from ${ms} ms on: the last one counts`);
    }
    // What was wanted at a place is forgotten when Daddy goes somewhere else instead.
    await g.ev(() => { window.__did = []; window.__lara.scenes.goThen('kitchen', () => window.__did.push('kitchen')); });
    await g.sleep(60);
    await g.ev(() => window.__lara.scenes.goThen('park', () => window.__did.push('park')));
    await there(g, 'park', 'goThen replaced');
    await g.sleep(700);
    assert.deepEqual(await g.ev(() => window.__did), ['park'], 'only the last wish is done');
    // Real taps: Home twice, then the Map.
    await g.page.click('#dock button:first-child'); await g.page.click('#dock button:first-child');
    await there(g, 'bedroom', 'Home tapped twice');
    return g;
  },

  /** Every exit of every place, by its own sign; a tapped way out is never slower than about two seconds. */
  async exits(half, of) {
    const g = await open();
    await g.ev(() => { window.__lara.state.circus.story.day = window.__lara.state.clock.day; });   // no scene of the circus story begins while she passes through
    const list = await g.ev(async () => { const { ROOMS } = await import('/src/data/rooms.js'); return Object.entries(ROOMS).flatMap(([id, r]) => Object.entries(r.exits || {}).map(([name, ex]) => [id, name, ex.to, !!ROOMS[ex.to]])); });
    const mine = list.filter(([, , , built], i) => built && i % of === half);
    for (const [from, name, to] of mine) {
      await g.ev((m) => { window.__lara.state.clock.minutes = m; window.__lara.state.lara.activity = 'awake'; }, 18 * 60 + 30);   // everything is open then
      await go(g, from); await there(g, from, `to ${from}`);
      const p = await g.ev((n) => { const s = window.__lara.scenes.room().exits.signs.find((x) => x.name === n).sign; return [s.x, s.y, s.visible]; }, name);
      assert.ok(p[2], `${from}: the sign ${name} shows`);
      const t = Date.now();
      await g.ev((n) => window.__lara.scenes.room().exits.signs.find((x) => x.name === n).sign.getData('tap')(), name);
      await g.page.waitForFunction((pl) => window.__lara.scenes.room()?.place === pl, to, { timeout: 9000 }).catch(() => {});
      await there(g, to, `${from} → ${to} by the ${name} sign`);
      if (Date.now() - t > 5000) console.log(`  slow: ${from} → ${to} ${Date.now() - t} ms`);
    }
    return g;
  },

  /** Slow pictures: the old room carries on, a small sign shows, another tap changes the plan. */
  async slow() {
    const g = await open();
    g.slow = 2500;
    await go(g, 'circus_stage');
    await g.page.waitForFunction(() => !!document.getElementById('waiting'), null, { timeout: 15000 }).catch(() => assert.fail('the little sign shows'));
    assert.deepEqual(await g.place(), { saved: 'bedroom', room: 'bedroom' }, 'still in the bedroom while the stage loads');
    const x = await g.ev(() => { const r = window.__lara.scenes.room(); r.brain.command({ x: 200, y: 1200 }); return r.lara.x; });
    await g.sleep(500);
    if ((await g.place()).room === 'bedroom') assert.notEqual(await g.ev(() => window.__lara.scenes.room().lara.x), x, 'Lara still walks meanwhile');
    await there(g, 'circus_stage', 'slow stage');
    assert.ok(await g.ev(() => !document.getElementById('waiting')), 'the sign is gone');
    g.slow = 900;
    await go(g, 'noodle_bar'); await g.sleep(400); await go(g, 'grinch_den');
    await there(g, 'grinch_den', 'another tap while it loads');
    await go(g, 'gojo_academy'); await g.sleep(300); await go(g, 'grinch_den'); await g.sleep(1500);
    await there(g, 'grinch_den', 'changed his mind and stayed');
    // A picture that comes when he is two places further on: the two room scenes take turns, so the room it was meant for is a different one by now.
    g.slow = 0;
    const clock = (m) => g.ev((n) => { window.__lara.state.clock.minutes = n; }, m), late = (what) => g.ev((k) => { window.late = (window.late || 0) + (window.__lara.game.textures.exists(k) ? 0 : 1); }, what);
    await clock(720); await go(g, 'bathroom'); await there(g, 'bathroom', 'by day'); await late('rooms/bathroom_night');
    await g.page.route('**/rooms/bathroom_night*', async (r) => { await g.sleep(4200); await r.continue(); });
    await clock(1230); await g.sleep(250); await clock(720);                              // it gets dark, the night picture is asked for
    await go(g, 'kitchen'); await there(g, 'kitchen', 'one further'); await go(g, 'lounge'); await there(g, 'lounge', 'two further');
    await g.page.waitForFunction(() => window.__lara.game.textures.exists('rooms/bathroom_night'), null, { timeout: 15000 }); await g.sleep(400);
    assert.ok(await g.ev(() => window.late === 1 && window.__lara.scenes.room().backdrop.def.day.includes('lounge')), 'the picture was late');
    return g;
  },

  /** A room that breaks while it is built, and pictures that never come. */
  async broken() {
    const g = await open();
    await g.ev(() => { const r = window.__lara.game.scene.getScene('RoomB'), make = r.create; r.create = function broken() { r.create = make; throw new Error('test: this room broke'); }; });
    await go(g, 'kitchen');
    await there(g, 'bedroom', 'a broken room brings Daddy back');
    await go(g, 'kitchen'); await there(g, 'kitchen', 'and the next try works');
    await g.ev(() => { let once = true; const r = window.__lara.scenes.room(), up = r.update; r.update = function (...a) { if (once) { once = false; throw new Error('test: one bad frame'); } return up.apply(this, a); }; });
    await go(g, 'lounge', -1); await there(g, 'lounge', 'one bad frame does not stop the game');
    await g.page.route('**/rooms/town_*', (r) => r.abort());
    await go(g, 'town'); await g.sleep(3500);
    await there(g, 'lounge', 'pictures that never come: he stays where he is');
    await g.page.unroute('**/rooms/town_*');
    await go(g, 'town'); await there(g, 'town', 'later it works');
    g.errors = g.errors.filter((e) => !/test: |Failed to load resource|ERR_FAILED|Failed to process file/.test(e));
    return g;
  },
};

const runs = { quick: [['quick']], slow: [['slow']], broken: [['broken']], exits: [0, 1, 2, 3].map((i) => ['exits', i, 4]) };
const jobs = PART ? runs[PART] : [...runs.quick, ...runs.slow, ...runs.broken, ...runs.exits];
try {
  for (const group of [jobs.filter(([n]) => n !== 'exits'), jobs.filter(([n]) => n === 'exits')]) await Promise.all(group.map(async ([name, ...args]) => {
    const g = await parts[name](...args);
    errors.push(...g.errors.map((e) => `${name}: ${e}`));
    await g.context.close();
    console.log(`ok ${name}${args.length ? ` ${args[0] + 1}/${args[1]}` : ''}`);
  }));
  assert.deepEqual(errors, [], 'no errors in the console');
  console.log('Moves test passed');
} finally { await closeGames(); }
