// Odin in the house, in the real game (data/odin.js): `node tools/test_odin_play.mjs [w] [hour | acts | care | food | taps | friends]`, about a minute each, run after touching his scripts, his numbers, a room of the house or Lara's plans.
// hour: a quarter of an hour in every room in fast motion: seen often enough, never in front of Lara, a door or anything to tap, every joke in its turn. acts: every joke and game once, to its end, by day and by night.
// care, food: everything he needs, done with taps and strokes, and left undone. taps: a scratch, a belly rub, a bite, taps meant for something under him, her bed, her sofa, the potty, the setting. friends: what everybody who visits says about him. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';
import { HOUSE } from '../src/data/rooms.js';
import { ODIN_SEEN } from '../src/data/odinLines.js';
import { VISITS } from '../src/data/visits.js';
import { JOKES, GAMES } from '../src/data/odin.js';

const width = +(process.argv[2] || 360), height = width === 360 ? 820 : 880, QUIET = { muddy: 999, brush: 999, nails: 999, ears: 999, poorly: 999 };
let pics = 0;
const shot = (g, name) => (process.env.SHOTS ? g.page.screenshot({ path: `${process.env.SHOTS}/odin_${width}_${String(pics++).padStart(2, '0')}_${name}.png` }) : null);
const until = (g, what, fn, arg = null, ms = 25000) => g.page.waitForFunction(fn, arg, { timeout: ms, polling: 60 }).catch(async () => assert.fail(`${width}: never ${what}: ${JSON.stringify(await now(g))}`));
const now = (g) => g.ev(() => { const r = window.__lara.scenes.room(), { fig, turn } = r.odin, b = r.brain; return { place: r.place, he: fig && [Math.round(fig.x), Math.round(fig.y), fig.pose, fig.wants], turn: turn?.name, lara: [Math.round(r.lara.x), Math.round(r.lara.y), r.lara.pose, b.planOwner], odin: { ...window.__lara.state.odin, heard: 0 } }; });

const QUIETLY = [];
async function game({ day = 12, minutes = 660, place = 'lounge', next = QUIET } = {}) {
  const g = await openGame({ width, height }), bot = robot(g);
  await finishedSave(g, { day, minutes });
  await g.ev(([d, p, n]) => { const s = window.__lara.state; s.cross.day = d; s.visits.day = d; s.stories.day = d; Object.assign(s.odin, { room: p, day: d, next: { ...s.odin.next, ...n }, need: null, cares: 60, met: true, fed: d }); s.place = p; window.__lara.saveGame(); }, [day, place, next]);
  await g.page.reload(); await g.settled(null); await bot.settle();
  await g.ev(fast);
  await until(g, 'there', () => window.__lara.scenes.room().odin.fig);
  return { g, bot };
}

/** In the page: ff(ms, look) plays so much time at once, look() after every fifth picture. */
function fast() {
  const { game, state } = window.__lara, real = Date.now.bind(Date);
  let ahead = 0;
  Date.now = () => real() + ahead;
  window.ff = async (ms, look = null, step = 40) => {
    const { loop } = game;
    loop.sleep();
    let t = loop.time;
    for (let done = 0, n = 0; done < ms; done += step, n++) {
      t += step; ahead += step; loop.time = t; loop.now = t;
      game.headlessStep(t, step);
      for (let k = 0; k < 16; k++) await null;      // as between two real pictures: everything that was promised has happened
      if (look && n % 5 === 0) look(step * 5);
      if (n % 400 === 0) { await new Promise((r) => setTimeout(r, 0)); for (const k of Object.keys(state.lara.needs)) state.lara.needs[k] = 90; }
    }
    loop.wake(true);
  };
}

async function hour() {
  const { g, bot } = await game({ place: 'bedroom' }), seen = {};
  for (const place of HOUSE) {
    if ((await g.place()).room !== place) { await bot.go(place); await bot.settle(); }
    const out = await g.ev(async (p) => {
      const { placeItems, overlap } = await import('/src/core/layout.js'), { herBox, hides } = await import('/src/core/cover.js'), { default: manifest } = await import('/assets/manifest.js'), { ROOMS } = await import('/src/data/rooms.js');
      const { odin } = await import('/src/systems/odin.js'), room = window.__lara.scenes.room(), life = room.odin, taps = placeItems(manifest, p).filter((i) => i.tap && !ROOMS[p].painted?.[i.id]?.anywhere);
      const r = { ms: 0, there: 0, hid: 0, worstHid: 0, inWay: 0, worst: null, acts: {}, jokes: [], comes: 0 };
      let was = null, how = [], hid = 0, stood = 0, last = window.__lara.state.odin.last[0], there = false;
      window.__lara.state.clock.minutes = 660;
      await window.ff(15 * 60000, (dt) => {
        r.ms += dt;
        const f = life.fig, t = life.turn;
        if (!!f !== there) { there = !!f; if (there) r.comes++; }
        if (!f) { hid = stood = 0; return; }
        r.there += dt;
        if (t && t !== was) { was = t; r.acts[t.name] = (r.acts[t.name] || 0) + 1; }
        const joke = window.__lara.state.odin.last[0];
        if (joke !== last) { last = joke; r.jokes.push(joke); }
        const L = room.lara, box = f.box();
        hid = hides(box, herBox(L, room.props.laraHeightAt(L.y))) > 0.1 && f.body.depth > L.depth ? hid + dt : 0;
        if (!hid) how = []; else { const now = `${t?.name}${t?.with ? '+her' : ''} ${f.pose}${f.walking ? '…' : ''}`; if (how.at(-1) !== now) how.push(now); }
        if (hid > r.worstHid) { r.worstHid = hid; r.hidBy = `${how.join(' → ')} ${Math.round(f.x)},${Math.round(f.y)}`; }
        const on = !f.walking && !t?.seat && taps.find((i) => overlap(box, i.box, -12));
        stood = on ? stood + dt : 0;
        if (stood > r.inWay) { r.inWay = stood; r.worst = `${t?.name} ${f.pose} on ${on.id}`; }
      });
      return r;
    }, place);
    console.log(`${width} ${place}: there ${Math.round(100 * out.there / out.ms)}% of the time, came ${out.comes}×, hid her ${out.worstHid} ms at worst (${out.hidBy}), before a thing ${out.inWay} ms (${out.worst})\n    ${JSON.stringify(out.acts)}\n    ${out.jokes.join(' ')}`);
    assert.ok(out.worstHid <= 2200, `${place}: he hid Lara for ${out.worstHid} ms (${out.hidBy})`);
    assert.ok(out.inWay <= 6500, `${place}: he was in the way for ${out.inWay} ms: ${out.worst}`);
    assert.ok(out.there / out.ms > 0.2, `${place}: hardly ever there`);
    out.jokes.forEach((j, i) => assert.ok(!i || j !== out.jokes[i - 1], 'the same joke twice'));
    for (const k of Object.keys(out.acts)) seen[k] = (seen[k] || 0) + out.acts[k];
  }
  assert.ok(Object.keys(seen).length >= 9, `more to see than ${Object.keys(seen)}`);
  assert.deepEqual(g.errors, []);
}

/** Run one thing in fast motion to its end; a picture `at` ms into it. */
async function play(g, list, name, { at = 0, args = [], free = true } = {}) {
  await g.ev(async ([from, id, a, f]) => {
    const life = window.__lara.scenes.room().odin, { ACTS } = await import('/src/scenes/odinActs.js'), { PLAY } = await import('/src/scenes/odinJokes.js'), { LOOKED_AFTER } = await import('/src/scenes/odinCare.js'), all = { ACTS, PLAY, LOOKED_AFTER };
    life.todo = [];
    if (f) window.__lara.scenes.room().brain.setPlan([{ pose: 'idle', ms: 2500 }]);
    window.over = false; window.cut = null;
    window.mine = life.run(id, all[from][id], ...a).then(() => { window.over = true; });
    window.turn = life.turn;
    const stop = window.turn.stop.bind(window.turn); window.turn.stop = () => { if (!window.turn.over) window.cut = new Error().stack.split('\n').slice(2, 5).map((l) => l.trim().split(' ')[1]).join(' < '); stop(); };
  }, [list, name, args, free]);
  if (at && process.env.SHOTS) { await g.ev((ms) => window.ff(ms), at); await g.sleep(60); await shot(g, name); }
  const r = await g.ev(async () => {
    let ms = 0;
    for (; !window.over && ms < 150000; ms += 1000) await window.ff(1000);
    const t = window.turn; await window.ff(6000);
    return { over: window.over, ms, name: t.name, cut: window.cut, load: window.__lara.scenes.room().odin.fig?.load || null };
  });
  assert.ok(r.over, `${width}: ${name} never ends`);
  if (r.cut && !QUIETLY.includes(name)) console.log(`    ${name} was broken off: ${r.cut}`);
  return r;
}

async function acts() {
  const { g } = await game({ place: 'bedroom' }), log = [];
  const room = async (p) => { await g.ev((x) => { window.__lara.state.odin.room = x; if (!window.__lara.scenes.go(x, 0)) window.__lara.scenes.room().odin.arrive(); }, p); await g.settled(p); await until(g, 'there', () => window.__lara.scenes.room().odin.fig); await g.ev(async () => { const { odin } = await import('/src/systems/odin.js'); odin.time.move = 1e12; odin.time.joke = 1e12; odin.time.play = 1e12; }); };
  const count = () => g.ev(() => window.__lara.scenes.room().children.length);
  const at = { carry: 6000, jar: 5000, lieon: 5000, inout: 3000, sofa: 5000, hide: 9000, faint: 6000, shadow: 9000, ghost: 9000, boo: 5000, heap: 30000, tug: 6000, thief: 7000, chase: 6000, zoomies: 3000 };
  const where = { jar: 'kitchen', sofa: 'lounge', hide: 'bedroom', bed: 'bedroom', tug: 'lounge', inout: 'lounge' };
  await room('bedroom');
  for (const p of HOUSE) {
    const here = [...Object.keys(JOKES).filter((id) => id !== 'copycat'), 'bed'].filter((id) => (where[id] || 'kitchen') === p).map((id) => ['PLAY', id]).concat(GAMES.filter((id) => (where[id] || 'bathroom') === p).map((id) => ['ACTS', id]));
    if (!here.length) continue;
    if ((await g.place()).room !== p) await room(p);
    await g.ev(() => window.ff(2000));
    const before = await count();
    for (const [list, id] of here) {
      const r = await play(g, list, id, { at: at[id] || 4000 });
      log.push(`${id} ${Math.round(r.ms / 1000)}s`);
      assert.equal(r.load, null, `${id}: he still has it in his mouth`);
      if (id === 'inout') await room(p);
    }
    const after = await count();
    assert.ok(after <= before + 6, `${p}: ${after - before} things left lying about`);
  }
  console.log(`    ${log.join(' · ')}`);
  // begging, step by step; the night; coming home; the evening after a care; a trick
  await room('kitchen');
  await play(g, 'ACTS', 'beg', { at: 12000, args: [{ at: [300, 1125] }] });
  await g.ev(() => { window.__lara.state.clock.minutes = 1290; });
  await play(g, 'ACTS', 'thanks', { at: 9000 });
  await play(g, 'PLAY', 'copycat', { at: 3500, args: ['paw'] });
  await play(g, 'ACTS', 'welcome', { at: 1500 });
  assert.deepEqual(g.errors, []);
}

/** A finger on him: a tap on his middle, or a stroke over him. */
const him = (g) => g.ev(() => { const b = window.__lara.scenes.room().odin.fig.box(); return [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2 + 12]; });
async function touch(g) { await g.tapRoom(...(await him(g))); await g.sleep(420); }
async function stroke(g) {
  const [x, y] = await him(g), app = await g.page.locator('#app').boundingBox(), at = async (dx) => { const p = await g.ev(([a, b]) => window.__lara.scenes.room().screenPoint({ x: a, y: b }), [x + dx, y]); return [app.x + p.x, app.y + p.y]; };
  await g.page.mouse.move(...(await at(-24))); await g.page.mouse.down();
  for (const dx of [0, 24, 0, -24, 0]) { await g.page.mouse.move(...(await at(dx)), { steps: 2 }); await g.sleep(60); }
  await g.page.mouse.up(); await g.sleep(420);
}
const calm = (g, room = null) => g.ev(async (p) => {   // nothing else on his mind, Lara a little way off
  const { odin } = await import('/src/systems/odin.js'), r = window.__lara.scenes.room(), t = odin.time, f = r.room.floor;
  t.move = t.joke = t.play = 1e12; r.odin.todo = []; r.odin.turn?.stop();
  const at = r.odin.spots.find('sit', { near: [360, 1080], her: null });
  r.odin.fig.halt(); r.odin.fig.place(...at).show('sit');
  r.lara.setPosition(at[0] < 330 ? f.right - 90 : f.left + 90, f.bottom - 60); r.brain.setPlan([{ pose: 'idle', ms: 600000 }], 'test');
}, room);

/** What the parts `care` and `food` share: a need of today, right now. */
const needNow = (g) => (id, extra = {}) => g.ev(([i, e]) => { const s = window.__lara.state; Object.assign(s.odin, { need: { id: i, from: 0, done: false }, cares: 3, sweet: 0 }, e); s.clock.minutes = 700; for (const k of Object.keys(s.lara.needs)) s.lara.needs[k] = 90; }, [id, extra]);

async function care(ids = ['brush', 'nails', 'ears', 'poorly']) {
  const { g } = await game({ place: 'lounge' }), need = needNow(g);
  for (const id of ids) {
    await calm(g); await need(id, id === 'poorly' ? { ill: 'cold' } : {});
    if (id === 'poorly') await until(g, 'in his blanket', () => window.__lara.scenes.room().odin.fig?.pose === 'blanket');
    await until(g, `the sign for ${id}`, () => window.__lara.scenes.room().odin.fig?.wants); await g.sleep(300); await shot(g, `${id}_sign`);
    for (let k = 0; k < 6 && !await g.ev((x) => { const r = window.__lara.scenes.room(); return !r || r.odin.turn?.name === x || (r.place === 'bathroom' && x === 'muddy'); }, id); k++) await touch(g).catch(() => {});   // the picture may still be gliding after Lara, or already be the bathroom
    if (id === 'muddy') { await g.settled('bathroom'); await until(g, 'in the foam', () => window.__lara.scenes.room().odin.fig?.pose === 'foam'); }
    await until(g, `ready for ${id}`, () => window.__lara.scenes.room().odin.touched);
    for (let i = 0; i < 40 && !(await g.state()).odin.need?.done; i++) { if (i === 3 || (id === 'ears' && i === 1)) await shot(g, id); if (await g.ev(() => !!window.__lara.scenes.room().odin.touched)) await (i % 2 ? touch(g) : stroke(g)); else await g.sleep(500); }
    assert.ok((await g.state()).odin.need?.done, `${id}: done: ${JSON.stringify(await now(g))}`); assert.equal((await g.state()).odin.cares, 4);
    await g.sleep(1500); await shot(g, `${id}_after`);
    assert.equal(await g.ev(() => window.__lara.scenes.room().odin.fig.wants), null, `${id}: the sign is gone`);
  }
  assert.deepEqual(g.errors, []);
  return g;
}

async function food() {
  const g = await care(['muddy']), need = needNow(g);
  // his bowl: he comes running from wherever he is; the second time it is only a joke; and the day it was forgotten
  await g.ev(() => { const o = window.__lara.state.odin; o.need = null; o.fed = 0; o.room = 'bedroom'; window.__lara.scenes.go('kitchen', 0); }); await g.settled('kitchen'); await g.sleep(600);
  const dish = () => g.ev(() => { const { o } = window.__lara.scenes.room().odin.dish; return [o.x, o.y - 14]; });
  await g.tapRoom(...(await dish()));
  await until(g, 'fed', () => window.__lara.state.odin.fed === window.__lara.state.clock.day); await g.sleep(1700); await shot(g, 'food');
  await until(g, 'hungry again', () => window.__lara.scenes.room().odin.fig?.pose === 'tilt'); await shot(g, 'never_fed');
  await calm(g); await g.sleep(1200); await g.tapRoom(...(await dish())); await g.sleep(300); assert.match(await g.page.locator('#toast').textContent(), /says he hasn/);
  await g.ev(() => { const s = window.__lara.state; s.odin.fed = s.odin.stared = 0; s.clock.minutes = 1000; s.odin.room = 'bedroom'; window.__lara.scenes.go('bedroom', 0); }); await g.settled('bedroom');
  await until(g, 'the stare', () => { const l = window.__lara.scenes.room().odin; return l.turn?.name === 'stare' && l.fig.pose === 'sit'; }); await shot(g, 'stare');
  await touch(g); await g.sleep(300); assert.equal((await g.state()).odin.fed, (await g.state()).clock.day);
  // nobody does anything: tomorrow it is over, and nothing is lost
  await calm(g); await need('brush');
  const [before, after] = await g.ev(async () => {
    const { odin } = await import('/src/systems/odin.js'), s = window.__lara.state, look = () => JSON.parse(JSON.stringify({ odin: s.odin, coins: s.coins, needs: s.lara.needs, notes: s.notes }));
    s.clock.day++; const a = look(); odin.morning(); return [a, look()];
  });
  assert.equal(after.odin.need, null); assert.equal(after.odin.cares, before.odin.cares); assert.deepEqual([after.coins, after.needs, after.notes], [before.coins, before.needs, before.notes]);
  assert.deepEqual(g.errors, []);
}

async function taps() {
  const { g, bot } = await game({ place: 'lounge' }), life = (fn, arg) => g.ev(fn, arg);
  const doing = (name) => until(g, `doing ${name}`, (n) => window.__lara.scenes.room().odin.turn?.name === n, name);
  // a scratch, and another one: his tummy
  const petted = async (how) => { for (let k = 0; k < 6; k++) { await calm(g); await how(g); if (await g.page.waitForFunction(() => window.__lara.scenes.room().odin.turn?.name === 'pet', null, { timeout: 3000, polling: 60 }).then(() => true, () => false)) return; await g.sleep(1500); } await doing('pet'); };   // he may just have dozed off
  await petted(touch); await shot(g, 'scratch'); await touch(g);
  await until(g, 'on his back', () => window.__lara.scenes.room().odin.fig.pose === 'belly'); await shot(g, 'belly');
  await g.sleep(6500); await petted(stroke);
  // asleep: one ear, no more
  await calm(g); await g.sleep(6500); await life(async () => { const { ACTS } = await import('/src/scenes/odinActs.js'), l = window.__lara.scenes.room().odin; l.run('nap', ACTS.sleep, 'sleep', 60000); }); await g.sleep(400);
  await touch(g); assert.equal(await life(() => window.__lara.scenes.room().odin.fig.pose), 'sleep');
  await touch(g); await until(g, 'awake for a belly rub', () => window.__lara.scenes.room().odin.fig.pose === 'belly');
  // a tap on something behind him, and on Lara, goes where it was meant; a finger that moves on steers her
  await calm(g);
  const got = await life(async () => { const r = window.__lara.scenes.room(), f = r.odin.fig, L = r.lara; r.odin.turn?.stop(); f.place(L.x, L.y + 1).show('sit'); const b = f.box(), s = r.screenPoint({ x: L.x, y: L.y - 60 }); return { s, box: b }; });
  assert.ok(got.s); await g.tapRoom(...(await life(() => { const L = window.__lara.scenes.room().lara; return [L.x, L.y - 60]; })));
  await until(g, 'her ring', () => document.querySelector('#ring button')); await g.page.keyboard.press('Escape'); await bot.settle();
  await calm(g); await life(() => { const r = window.__lara.scenes.room(), [x0, y0, x1, y1] = r.painted.defs.tv.box; r.odin.turn?.stop(); r.odin.run('sit', (t) => { t.first = false; return t.wait(20000); }); r.odin.fig.place((x0 + x1) / 2, y1 + 10); });
  await g.tapRoom(...(await life(() => { const [x0, y0, x1, y1] = window.__lara.scenes.room().painted.defs.tv.box; return [(x0 + x1) / 2, (y0 + y1) / 2 + 20]; })));
  await until(g, 'off to the TV', () => window.__lara.scenes.room().brain.planOwner === 'cosy:tv');
  await calm(g); { const [x, y] = await him(g), app = await g.page.locator('#app').boundingBox(), p = await life(([a, b]) => window.__lara.scenes.room().screenPoint({ x: a, y: b }), [x, y]); await g.page.mouse.move(app.x + p.x, app.y + p.y); await g.page.mouse.down(); await g.page.mouse.move(app.x + p.x + (x > 360 ? -110 : 110), app.y + p.y + 30, { steps: 8 }); await until(g, 'following', () => !!window.__lara.scenes.room().brain.following); await g.page.mouse.up(); }
  // the sofa is hers when she wants it
  await calm(g); await life(async () => { const { PLAY } = await import('/src/scenes/odinJokes.js'); window.__lara.scenes.room().odin.run('sofa', PLAY.sofa); }); await until(g, 'on her sofa', () => window.__lara.scenes.room().odin.turn?.seat === 'sofa'); await g.sleep(300); await shot(g, 'sofa');
  await life(() => window.__lara.scenes.room().cosy.daddy('sofa')); await until(g, 'off her sofa', () => window.__lara.scenes.room().odin.turn?.seat !== 'sofa'); await until(g, 'she is up', () => !!window.__lara.scenes.room().cosy.seat); await shot(g, 'sofa_hers');
  // … and her bed
  await life(() => { window.__lara.state.odin.room = 'bedroom'; window.__lara.scenes.go('bedroom', 0); }); await g.settled('bedroom'); await until(g, 'there', () => window.__lara.scenes.room().odin.fig); await calm(g);
  await life(async () => { const { PLAY } = await import('/src/scenes/odinJokes.js'), r = window.__lara.scenes.room(); r.brain.setPlan([{ pose: 'idle', ms: 500 }]); r.odin.run('bed', PLAY.bed); }); await until(g, 'in her bed', () => window.__lara.scenes.room().odin.turn?.seat === 'bed'); await g.sleep(5500); await shot(g, 'bed');
  await life(() => { window.__lara.state.clock.minutes = 1330; window.__lara.scenes.room().brain.goToBed(); }); await until(g, 'she sleeps', () => window.__lara.scenes.room().brain.sleeping, null, 40000);
  const den = await life(() => { const r = window.__lara.scenes.room(), d = r.denPoint(), f = r.odin.fig; return { d: f ? Math.hypot(f.x - d.x, f.y - d.y) : 999, seat: r.odin.turn?.seat }; });
  assert.ok(!den.seat && den.d > 90, 'her bed is hers'); await g.sleep(9000); await shot(g, 'night');
  // the potty: out of the bathroom he goes
  await life(() => { const s = window.__lara.state; s.clock.minutes = 700; window.__lara.scenes.room().brain.wake(false); s.odin.room = 'bathroom'; s.lara.needs.bladder = 20; window.__lara.scenes.go('bathroom', 0); }); await g.settled('bathroom'); await until(g, 'there', () => window.__lara.scenes.room().odin.fig); await calm(g);
  await life(async () => { const { potty } = await import('/src/systems/potty.js'); potty.go(); }); await until(g, 'out', () => !window.__lara.scenes.room().odin.fig, null, 12000);
  // switched off: gone, his bowl too; on again: there
  await bot.settle(); await life(async () => { const { settings } = await import('/src/core/settings.js'); settings.set('odin', false); }); await bot.go('kitchen'); await g.sleep(700);
  assert.deepEqual(await life(() => { const o = window.__lara.scenes.room().odin; return [!!o.fig, !!o.dish?.o.visible]; }), [false, false]);
  await life(async () => { const { settings } = await import('/src/core/settings.js'); settings.set('odin', true); }); await until(g, 'back', () => window.__lara.scenes.room().odin.fig && window.__lara.scenes.room().odin.dish?.o.visible);
  assert.deepEqual(g.errors, []);
}

/** Everybody who comes to the house sees him: one line, no more, and what they do when he begs. */
async function friends(ids = Object.keys(VISITS).filter((id) => ODIN_SEEN[id])) {
  const { g } = await game({ place: 'lounge' });
  for (const id of ids) {
    const { room } = VISITS[id];
    await g.ev(async ([who, place]) => {
      const { visits } = await import('/src/systems/visits.js'), s = window.__lara.state;
      if (s.visits.now) visits.end('time');
      const he = window.__lara.scenes.room().odin; he.turn?.stop(); he.turn = null;   // on his way out of the old room he would say afterwards that he is elsewhere
      s.clock.minutes = 1100; s.visits.day = 0; s.odin.room = place;
      visits.letIn(who); s.visits.now.met = true; visits.fresh = false;
      if (s.place !== place) window.__lara.scenes.go(place, 0); else window.__lara.scenes.room().odin.arrive();
    }, [id, room]);
    await g.ev(async () => { (await import('/src/systems/odin.js')).odin.time.move = 1e12; window.gave = null; });
    await g.settled(room); await until(g, `${id} here`, (w) => { const r = window.__lara.scenes.room(); return r.visit.on && r.visit.who(w) && r.odin.fig; }, id);
    await until(g, 'nothing holds him', () => { const l = window.__lara.scenes.room().odin; return l.fig && !l.turn?.with; });
    if (id === ids[0]) {   // once the real way: the quiet moment of the visit
      await g.ev(() => { const v = window.__lara.scenes.room().visit; Math.random = ((r) => () => Math.max(0.36, r()))(Math.random); return v.idle(); });
      assert.ok((await g.state()).odin.heard[id] === 0, `${id} said something about him`);
      console.log(`    ${id}: in a quiet moment`); continue;
    }
    const said = await g.ev(async (who) => { const r = window.__lara.scenes.room(); r.visit.idleAt = 1e12; r.odin.said = null; if (r.odin.turn) r.odin.turn.with = false; const out = []; for (let i = 0; i < 60; i++) { const l = r.odin.line(who); if (l) out.push(l); } if (out[0]) r.visit.speak(who, out[0]); return out; }, id);
    assert.equal(said.length, 1, `${id}: once a visit, not ${said.length}×: ${JSON.stringify(await now(g))}`);
    await g.sleep(1500); await shot(g, `friend_${id}`);
    for (let i = 0; i < 4 && !(await g.ev(() => typeof window.gave === 'boolean')); i++) {   // Lara eating beside them makes him beg from her instead: then once more
    await g.ev(async (who) => { const { ACTS } = await import('/src/scenes/odinActs.js'), r = window.__lara.scenes.room(), { img } = r.visit.who(who); window.gave = null; r.odin.run('beg', async (t) => { window.gave = await ACTS.friendGives(t, who); }); return img.x; }, id);
    await g.page.waitForFunction(() => typeof window.gave === 'boolean', null, { timeout: 6000, polling: 60 }).catch(() => null);
    }
    assert.equal(await g.ev(() => typeof window.gave), 'boolean', `${id} never answers him`);
    console.log(`    ${id}: ${said[0]}`);
  }
  assert.deepEqual(g.errors, []);
}

const PARTS = { hour, acts, care, food, taps, friends };
for (const p of process.argv[3] ? [process.argv[3]] : Object.keys(PARTS)) { await PARTS[p](process.argv[4]?.split(',')); console.log(`ok  ${width} ${p}`); }
await closeGames();
