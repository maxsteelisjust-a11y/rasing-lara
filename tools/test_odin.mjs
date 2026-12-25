// Odin's rules (data/odin.js, docs/REFINE_PLAN.md §11), plain Node, a few seconds: `node tools/test_odin.mjs`, run after touching systems/odin.js, odinSpots.js, his numbers or a room of the house.
// An old save opens with him; he always finds a free spot in every room and never lies in the way; two game weeks of care, done and ignored; jokes never twice running, new ones by kindness; every picture and line is there.
import assert from 'node:assert/strict';
import manifest from '../assets/manifest.js';
import { state, freshState, replaceState } from '../src/core/state.js';
import { sanitize } from '../src/core/saveClean.js';
import { MIGRATIONS } from '../src/core/saveSteps.js';
import { laraH, placeItems, overlap } from '../src/core/layout.js';
import { herBox, hides } from '../src/core/cover.js';
import { ROOMS, HOUSE } from '../src/data/rooms.js';
import { VISITORS } from '../src/data/visitors.js';
import { VISITS } from '../src/data/visits.js';
import { ODIN, SPOTS, JOKES, LOOT, CARE, LEARN_EVERY, FOOD } from '../src/data/odin.js';
import { ODIN_SEEN, BEGS, NOTES, LARA } from '../src/data/odinLines.js';
import { odin } from '../src/systems/odin.js';
import { OdinSpots, odinBox } from '../src/systems/odinSpots.js';

const tests = [], test = (name, fn) => tests.push([name, fn]);
const world = (day = 10, minutes = 600) => { replaceState(freshState()); state.clock.day = day; state.clock.minutes = minutes; odin.before = 'bedroom'; odin.glad = false; };
const has = (id) => { const [g, n] = id.split('/'); return !!manifest[g]?.[n]; };
const spots = (place) => new OdinSpots(place, ROOMS[place].floor, {}, (y) => laraH(ROOMS[place], y));
const POSES = ['sit', 'tilt', 'happy', 'stand', 'beg', 'sleep', 'belly', 'blanket', 'faint', 'play', 'muddy', 'bowl', 'foam', 'walk1', 'walk2'];

test('an old save opens with him, and nothing of it is lost', () => {
  world(); state.daddy.coins = 77; state.lara.name = 'Lara';
  const old = JSON.parse(JSON.stringify(state)); delete old.odin; old.version = 57;
  const up = MIGRATIONS[57](old);
  assert.equal(up.version, 58);
  replaceState(up); sanitize(); odin.morning();
  assert.equal(state.daddy.coins, 77);
  assert.equal(state.odin.room, 'lounge');
  assert.equal(state.odin.need, null, 'he needs nothing on his first day');
  state.odin = { room: 'moon', need: { id: 'vet' }, next: 4, last: 'x', cares: 'a', fed: 999 }; sanitize();
  assert.equal(state.odin.room, 'lounge'); assert.equal(state.odin.need, null); assert.equal(state.odin.cares, 0); assert.ok(state.odin.fed <= state.clock.day);
});

test('every picture of him and of what he borrows is there', () => {
  for (const p of POSES) assert.ok(has(`odin/${p}`), p);
  for (const l of LOOT) assert.ok(has(l.img), l.img);
  for (const c of Object.values(CARE)) for (const s of [c.sign].flat()) assert.ok(!s.includes('/') || has(s), s);
  assert.ok(has(FOOD.sign) && has('odin/dish_full'));
});

test('in every room he finds a place in every pose, clear of everything to tap, wherever Lara stands', () => {
  for (const place of HOUSE) {
    const room = ROOMS[place], sp = spots(place), taps = placeItems(manifest, place).filter((it) => it.tap && !room.painted?.[it.id]?.anywhere).map((it) => it.box);
    for (const pose of POSES) {
      let found = 0;
      for (let i = 0; i < 12; i++) {
        const x = room.floor.left + 40 + Math.random() * (room.floor.right - room.floor.left - 80), y = room.floor.top + Math.random() * (room.floor.bottom - room.floor.top), her = herBox({ x, y }, laraH(room, y));
        const at = sp.find(pose, { her });
        if (!at) continue;
        found++;
        for (const flip of [false, true]) {
          const box = odinBox(pose, at, laraH(room, at[1]), flip);
          assert.equal(hides(box, her), 0, `${place} ${pose}: hides her`);
          for (const t of taps) assert.ok(!overlap(box, t), `${place} ${pose} at ${at} stands before something to tap`);
        }
      }
      assert.ok(found >= 11, `${place}: ${pose} found a place ${found} times of 12`);
    }
  }
});

test('his own favourite spots are good ones', () => {
  for (const place of HOUSE) {
    const sp = spots(place), s = SPOTS[place];
    for (const [key, pose] of [['nap', 'sleep'], ['foot', 'sleep'], ['tub', 'foam']]) if (s[key]) assert.ok(s[key].some((p) => sp.fits(pose, p) && sp.fits(pose, p, true)), `${place}: ${key}`);
    assert.ok(sp.fits('sleep', s.sun) || sp.fits('sleep', s.sun, true), `${place}: the sunny spot`);
    if (s.jar) assert.ok(sp.fits('sit', s.jar), 'the jar');
  }
});

test('two game weeks: at most one thing a day, each at its rhythm, and whatever is left is gone in the morning', () => {
  for (const kind of [true, false]) {
    world(1, 0); const seen = {}, days = {};
    for (let d = 1; d <= 60; d++) {
      state.clock.day = d; state.clock.minutes = 0; odin.morning(() => 0.5);
      const n = state.odin.need;
      if (n) { (seen[n.id] ||= []).push(d); days[d] = n.id; assert.ok(n.from < 900, 'in the daytime'); }
      state.clock.minutes = 900;
      if (n) assert.equal(odin.need(), n.id);
      if (kind) { odin.cared('food'); if (n) { odin.cared(n.id); assert.equal(odin.need(), null); } }
    }
    assert.ok(!days[1] && !days[2], 'the first days are quiet');
    assert.ok(seen.poorly[0] >= 7, 'never ill in the first six days');
    for (const [id, c] of Object.entries(CARE)) { const gaps = seen[id].slice(1).map((d, i) => d - seen[id][i]); assert.ok(gaps.every((g) => g >= c.every && g <= c.every + 4), `${id}: ${seen[id]}`); }
    const busy = Object.keys(days).filter((d) => d <= 14).length;
    assert.ok(busy >= 4 && busy <= 9, `${busy} of 14 days`);
    if (!kind) { assert.equal(state.odin.cares, 0); assert.deepEqual(state.lara.needs, freshState().lara.needs); assert.equal(state.daddy.coins, freshState().daddy.coins); }
  }
});

test('a day in the blanket is over the next morning, and Lara always comes first', () => {
  world(20); state.odin.day = 19; state.odin.next = { muddy: 99, brush: 99, nails: 99, ears: 99, poorly: 20 }; odin.morning();
  assert.ok(odin.ill()); assert.equal(state.odin.room, 'lounge'); assert.equal(odin.need(), 'poorly');
  state.lara.needs.hunger = 5; assert.equal(odin.need(), null, 'Lara is hungry'); state.lara.needs.hunger = 90;
  state.lara.activity = 'sleeping'; assert.equal(odin.need(), null, 'Lara sleeps'); state.lara.activity = 'awake';
  const first = state.odin.ill; state.clock.day = 21; odin.morning();
  assert.ok(!odin.ill()); assert.equal(state.odin.well, 21);
  state.odin.next.poorly = 22; state.clock.day = 22; odin.morning(); assert.notEqual(state.odin.ill, first, 'something else the next time');
});

test('fed once a day, one bite a day; nothing happens when nobody does it', () => {
  world(); odin.morning();
  assert.ok(odin.hungry()); odin.cared('food'); assert.ok(!odin.hungry()); assert.equal(odin.cared('food'), null); assert.equal(state.odin.cares, 1);
  assert.ok(odin.canBite()); odin.bite(); assert.ok(!odin.canBite());
  state.clock.day++; odin.morning(); assert.ok(odin.hungry() && odin.canBite());
  assert.ok(!odin.stares()); state.clock.minutes = 1000; assert.ok(odin.stares()); state.odin.stared = state.clock.day; assert.ok(!odin.stares(), 'once');
});

test('jokes: half the list from the start, one more for every fifth care, never one of the last two', () => {
  world();
  const all = Object.keys(JOKES), known = () => all.filter((id) => odin.knows(id)).length;
  assert.equal(known(), all.length / 2);
  let learned = 0;
  for (let i = 0; i < 30; i++) { state.clock.day++; if (odin.cared('food')) learned++; }
  assert.equal(learned, all.length / 2); assert.equal(known(), all.length); assert.equal(30 / learned, LEARN_EVERY);
  for (const room of HOUSE) for (let i = 0; i < 40; i++) {
    const list = odin.jokes(room, { free: i % 2 === 0, toy: i % 3 > 0 });
    assert.ok(list.length >= 2, room);
    for (const id of list) { assert.ok(!state.odin.last.includes(id)); assert.ok(!JOKES[id].rooms || JOKES[id].rooms.includes(room)); if (i % 2) assert.ok(!JOKES[id].lara); }
    odin.joked(list[i % list.length]);
  }
});

test('he waits by the door when she comes home, and not when the setting is off', () => {
  world(); state.odin.room = 'bathroom'; odin.before = 'park'; odin.moved('bedroom');
  assert.equal(state.odin.room, 'bedroom'); assert.ok(odin.glad);
  world(); state.odin.room = 'bathroom'; odin.before = 'lounge'; odin.moved('bedroom'); assert.equal(state.odin.room, 'bathroom');
  world(); state.settings.odin = false; state.odin.room = 'bathroom'; odin.before = 'park'; odin.moved('bedroom'); assert.equal(state.odin.room, 'bathroom');
  state.clock.day = 50; odin.morning(); assert.equal(state.odin.need, null); assert.ok(!odin.hungry());
});

test('what friends say: everybody who comes to the house, two at least, lines that fit a small bubble, Pierrot in mime', () => {
  for (const id of Object.keys(VISITS)) if (id !== 'max') assert.ok(ODIN_SEEN[id]?.lines.length >= 2, id);
  const words = (l) => l.replace(/\*[^*]*\*/g, '').split(/\s+/).filter((w) => /\w/.test(w)).length, fits = (l) => assert.ok((l.text || l).length <= 110, l);
  for (const [id, { lines }] of Object.entries(ODIN_SEEN)) { assert.ok(VISITORS[id]); for (const l of lines) { fits(l); if (id === 'pierrot') assert.match(l.text || l, /^\*/); } }
  for (const [id, b] of Object.entries(BEGS)) { assert.ok(VISITORS[id]); fits(b.line); }
  for (const l of Object.values(LARA).flat()) assert.ok(words(l) <= 9, l);
  for (const id of [...Object.keys(CARE), 'food']) assert.ok(NOTES[id].length >= 2, id);
  assert.ok(ODIN.size < 1);
});

let bad = 0;
for (const [name, fn] of tests) try { fn(); console.log(`ok  ${name}`); } catch (e) { bad++; console.log(`NOT ok  ${name}\n    ${e.message}`); }
if (bad) process.exit(1);
