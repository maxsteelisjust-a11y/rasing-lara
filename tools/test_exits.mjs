// Leaving a place (core/exitArea.js, scenes/roomExits.js): `node tools/test_exits.mjs` = on paper, with the game's own rules: 50 thumbs and 50 fingers per place, all out at the first try and through the right way;
// 50 walks along the edges and past the doors, and nobody leaves by accident. `node tools/test_exits.mjs play [w] [1/3]` = the same by real taps in headless Chrome: every way out of every place by its sign, by a tap near it
// and by walking there, then walks past it (about four minutes a third). Run after touching exits, roomInput, floors or signs.
import assert from 'node:assert/strict';

/** A thumb is wide: where it lands round what it wants to hit (room units, about 25 px at most). */
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const rnd = seeded(20261225), thumb = (p, r = 40) => { const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r; return { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; };
const play = process.argv[2] === 'play';

if (!play) {
  globalThis.Phaser = { Scene: class {}, Math: { Clamp: (v, a, b) => Math.max(a, Math.min(b, v)) }, GameObjects: { Container: class {} } };
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  globalThis.document ??= { getElementById: () => null, createElement: () => ({ style: {}, classList: { add() {} }, append() {} }), addEventListener() {} };
  const { ROOMS } = await import('../src/data/rooms.js'), { EXITS } = await import('../src/data/roomFit.js'), { dryPoint, waypoint } = await import('../src/core/walk.js'), { exitAt } = await import('../src/core/exitArea.js');
  const { RoomExits } = await import('../src/scenes/roomExits.js'), { places } = await import('../src/systems/places.js'), { scenes } = await import('../src/core/scenes.js'), { STEER } = await import('../src/data/behaviours.js');
  let shut = new Set(), out = null;
  places.open = (id) => !shut.has(id); places.hidden = () => false; places.lockText = () => 'shut'; scenes.go = (to) => { out = to; };

  /** The room as the exits see it: Lara walks where she is sent, the clock goes on. */
  const world = (def, at) => {
    const w = { room: def, time: { now: 5000 }, lara: { ...at }, tapMark() {}, touch: { hush() {} } };
    w.brain = { goal: null, sleeping: false, hopping: false, command(p) { this.goal = p; }, setPlan() {} };
    w.exits = Object.assign(Object.create(RoomExits.prototype), { room: w, signs: [], quietUntil: 0, cameAt: 0, rest: null, pending: null, hushed: false });
    w.step = (ms) => { w.time.now += ms; const g = w.brain.goal; if (g) { const n = waypoint(def, w.lara, g), d = Math.hypot(n.x - w.lara.x, n.y - w.lara.y), v = (ms / 1000) * 260, k = Math.min(1, v / (d || 1)); w.lara.x += (n.x - w.lara.x) * k; w.lara.y += (n.y - w.lara.y) * k; } w.exits.update(); };
    w.follow = (p) => { w.exits.point(p); w.brain.goal = dryPoint(def.floor, def.creek, p, def.blocks); };
    return w;
  };
  const inside = ({ floor: f }) => ({ x: f.left + 170 + rnd() * (f.right - f.left - 340), y: f.top + 130 + rnd() * (f.bottom - f.top - 260) });
  let left = 0, walks = 0;
  for (const [id, def] of Object.entries(ROOMS)) {
    const ways = Object.entries(def.exits || {}), f = def.floor;
    for (let i = 0; i < 50 && ways.length; i++) {
      const [name, ex] = ways[i % ways.length], side = name === 'left' ? f.left : name === 'right' ? f.right : null;
      const front = ex.spot ? { x: ex.spot[0], y: ex.spot[1] } : { x: side, y: f.top + 60 + rnd() * (f.bottom - f.top - 120) };
      // 1. a tap somewhere at the way out
      const a = world(def, inside(def)), p = thumb(front); out = null;
      assert.ok(a.exits.tap(p), `${id}: a tap at ${Math.round(p.x)},${Math.round(p.y)} means ${name}`);
      for (let t = 0; t < 1500 && !out; t += 50) a.step(50);
      assert.equal(out, ex.to, `${id}: a tap near ${name}`);
      // 2. a finger that leads her there and stays, a little unsteady
      const b = world(def, inside(def)), rest = thumb(front, 30); out = null;
      for (let t = 0; t < 9000 && !out; t += 50) { b.follow({ x: rest.x + rnd() * 16 - 8, y: rest.y + rnd() * 16 - 8 }); b.step(50); }
      assert.equal(out, ex.to, `${id}: walking her to ${name} (she is at ${Math.round(b.lara.x)},${Math.round(b.lara.y)})`);
      left += 2;
    }
    // 3. fingers that pass by: up and down both sides, along the bottom, past every door, and let go back on the floor
    for (let i = 0, done = 0; done < 50; i++) {
      assert.ok(i < 3000, `${id}: nowhere to walk past`);
      const v = 160 + rnd() * 270, lane = 20 + rnd() * 130, kind = i % 4, w = world(def, inside(def)), near = ways.length && ways[(i >> 2) % ways.length][1].spot, door = near && Math.min(near[0] - f.left, f.right - near[0]) > 140 ? near : null;   // a door in a corner is passed along the edge
      const line = kind === 0 ? [[f.left + lane, f.top], [f.left + lane, f.bottom - 130]] : kind === 1 ? [[f.right - lane, f.top], [f.right - lane, f.bottom - 130]] : kind === 2 || !door ? [[f.left + 60, f.bottom - lane * 0.7], [f.right - 60, f.bottom - lane * 0.7]] : [[Math.max(f.left, door[0] - 260), door[1] + 20], [Math.min(f.right, door[0] + 260), door[1] + 20]];
      if (rnd() < 0.5) line.reverse();
      if (line.some(([x, y]) => exitAt(def, { x, y }, undefined, 0.8))) continue;   // starting or ending at a way out is no walk past it
      done++;
      const len = Math.hypot(line[1][0] - line[0][0], line[1][1] - line[0][1]); out = null;
      const mid = { x: 360, y: f.top + (f.bottom - f.top) * 0.55 };
      for (let d = 0; d <= len; d += v * 0.05) { const k = d / len; w.follow({ x: line[0][0] + (line[1][0] - line[0][0]) * k, y: line[0][1] + (line[1][1] - line[0][1]) * k }); w.step(50); }
      for (let k = 0; k <= 1; k += (v * 0.05) / 200) { w.follow({ x: line[1][0] + (mid.x - line[1][0]) * k, y: line[1][1] + (mid.y - line[1][1]) * k }); w.step(50); }
      w.exits.release(mid); for (let t = 0; t < 1500; t += 50) w.step(50);
      assert.equal(out, null, `${id}: walking past at ${line} takes her out to ${out}`);
      walks++;
    }
    // 4. Her own ideas, and coming in: standing at a way out is no reason to leave; a tap too many right after she came in is none either.
    for (const [name, ex] of ways) {
      const at = ex.spot ? { x: ex.spot[0], y: ex.spot[1] } : { x: name === 'left' ? f.left : f.right, y: f.top + 200 }, w = world(def, at); out = null;
      w.exits.letGo(); for (let t = 0; t < 3000; t += 50) w.step(50);
      w.exits.cameAt = w.time.now; assert.ok(!w.exits.tap(at)); for (let t = 0; t < 1500; t += 50) w.step(50);
      assert.equal(out, null, `${id}: ${name} by itself`);
      // 5. A place that is shut says so only at the very edge; on the floor near it she just walks.
      shut = new Set([ex.to]); assert.equal(w.exits.at({ x: 360, y: f.bottom - 200 }), null); if (ex.spot) assert.notEqual(w.exits.at(at), name, `${id}: ${ex.to} is shut`); shut = new Set();
    }
  }
  const [w, h] = EXITS.tap, px = 360 / (720 * 0.85); assert.ok(w * px >= 64 && h * px >= 64, 'a sign is at least 64 px each way'); assert.ok(STEER.holdMs + EXITS.hold[0] < 900);
  console.log(`Exits OK: ${left} times out at the first try, ${walks} walks past without leaving, ${Object.keys(ROOMS).length} places.`);
} else {
  const { openGame, finishedSave, closeGames } = await import('./game_page.mjs');
  const width = +(process.argv[3] || 360), [part, of] = (process.argv[4] || '1/1').split('/').map(Number), g = await openGame({ width, height: width === 360 ? 820 : 880, date: '2027-03-01' }), { page, ev, sleep } = g;
  await finishedSave(g, { day: 10, minutes: 18 * 60 + 30 });
  // A quiet day: nobody at the door, nobody at home to interrupt, no scene that begins by itself, B.'s first notes read.
  const stay = () => ev(() => { const s = window.__lara.state; s.bakery.sign.noted = s.noodle.sign.noted = true; s.visits.day = s.puppets.day = s.cross.day = s.stories.day = 99; s.circus.moment.day = s.clock.day; s.circus.story.n = 9; s.clock.minutes = 18 * 60 + 30; s.settings.odin = false; s.lara.activity = 'awake'; Object.keys(s.lara.needs).forEach((k) => { s.lara.needs[k] = 90; }); });
  const ways = await ev(async () => { const { ROOMS } = await import('/src/data/rooms.js'), { places } = await import('/src/systems/places.js'); return Object.entries(ROOMS).filter(([id]) => places.open(id)).flatMap(([id, r]) => Object.entries(r.exits || {}).filter(([, e]) => places.open(e.to)).map(([name, e]) => [id, name, e.to])); });
  const at = async (p) => { const s = await ev(([x, y]) => window.__lara.scenes.room().screenPoint({ x, y }), [p.x, p.y]), box = await page.locator('#app').boundingBox(); return [Math.max(2, Math.min(width - 2, box.x + s.x)), Math.max(70, Math.min(box.height - 90, box.y + s.y))]; };
  const enter = async (id) => { await stay(); await ev((p) => window.__lara.scenes.go(p), id); await g.settled(id); await sleep(1100); await ev(() => { document.querySelector('.sheet [data-back], .dialogue [data-back]')?.click();
    const r = window.__lara.scenes.room(); Object.assign(r.lara, r.room.home); r.brain.setPlan([{ pose: 'idle', ms: 8000 }]); }); await sleep(900); };   // she stands in the middle (a tap on her in the doorway is a pet), the view has come to rest
  const place = async () => (await g.place()).room;
  let n = 0, late = 0;
  for (const [i, [id, name, to]] of ways.entries()) {
    if (i % of !== part - 1) continue;
    const spot = () => ev(([k, id]) => { const r = window.__lara.scenes.room(); if (r?.place !== id || window.__lara.scenes.moving) return null; const e = r.exits.exit(k), f = r.room.floor, s = r.exits.signs.find((x) => x.name === k).sign; return { sign: { x: s.x, y: s.y }, front: e.spot ? { x: e.spot[0], y: e.spot[1] } : { x: k === 'left' ? f.left + 40 : f.right - 40, y: r.lara.y } }; }, [name, id]);
    for (const how of ['sign', 'near', 'walk']) {
      await enter(id);
      const start = await at((await spot()).front);
      if (how === 'sign') await page.mouse.click(...await at(thumb((await spot()).sign, 26)));
      else if (how === 'near') await page.mouse.click(...await at(thumb((await spot()).front, 34)));
      else {
        const from = await at(await ev(() => { const { lara, room } = window.__lara.scenes.room(); return { x: lara.x, y: Math.min(room.floor.bottom, lara.y + 60) }; }));     // on the floor before her: a finger on her would stroke her
        await page.mouse.move(...from); await page.mouse.down(); await sleep(250);
        for (let k = 1; k <= 8; k++) { await page.mouse.move(from[0] + ((start[0] - from[0]) * k) / 8, from[1] + ((start[1] - from[1]) * k) / 8); await sleep(40); }
        for (let t = 0; t < 60; t++) { const s = await spot(), p = s && await at(s.front).catch(() => null); if (!p) break; await page.mouse.move(p[0] + (t % 2) * 2, p[1]); await sleep(150); }
        await page.mouse.up();
      }
      const t0 = Date.now(); await page.waitForFunction((p) => window.__lara.scenes.room()?.place === p, to, { timeout: 7000 }).catch(() => {});
      const now = await place(); if (now !== to) { console.log(`FAIL ${id} → ${to} (${name}) by ${how}: she is in ${now}, ${await ev(() => { const r = window.__lara.scenes.room(); return `at ${Math.round(r.lara.x)},${Math.round(r.lara.y)}, finger ${Math.round(r.touch.pointer?.upTime - r.touch.pointer?.downTime)} ms, on her way ${JSON.stringify(r.exits.pending)}, over it: ${[...document.querySelectorAll('#app > *')].map((e) => e.className).filter(Boolean).join(' ')}`; })}`); late++; } else n++;
      if (Date.now() - t0 > 4000) console.log(`  slow: ${id} → ${to} by ${how}: ${Date.now() - t0} ms`);
      await g.settled(null);
    }
  }
  assert.deepEqual(g.errors, []); await closeGames();
  assert.equal(late, 0, `${late} ways out did not work`);
  console.log(`Exits by taps OK (${width}, ${part}/${of}): ${n} times out at the first try.`);
}
