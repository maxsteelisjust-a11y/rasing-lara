// Noodle Bar test (docs/TOWN_PLAN.md §8): plain Node, a few seconds. `node tools/test_noodle.mjs`, run after touching data/noodleBar.js, data/noodleLines.js,
// systems/shiftJob.js or ECONOMY.bakery. Opens at four stars and in the evening only, every dish from the first shift with no recipe or quest, three paid shifts a
// day together with the bakery, only visitors who qualify, and the same money as the bakery.
import assert from 'node:assert/strict';
import { bakery } from '../src/systems/bakery.js';
import { noodleBar } from '../src/systems/noodleBar.js';
import { NOODLE_BAR, OPENS_AT } from '../src/data/noodleBar.js';
import { TOUCHES } from '../src/data/bakery.js';
import { ECONOMY } from '../src/data/economy.js';
import { FOLK } from '../src/data/townsfolk.js';
import { GUESTS } from '../src/data/guests.js';
import { VISITORS, FRIENDSHIP } from '../src/data/visitors.js';
import { state, freshState, replaceState } from '../src/core/state.js';

// The pay-out and the places reach the minigame engine through the friends: it only needs a name to hang on to here.
globalThis.Phaser = { Scene: class {} };
const { settle } = await import('../src/systems/shiftPay.js');
const { places } = await import('../src/systems/places.js');

const E = ECONOMY.bakery, P = NOODLE_BAR.pieces;
const reset = (stars = 4, hour = 19) => { replaceState(freshState()); state.clock.day = 5; state.clock.minutes = hour * 60; Object.assign(state.bakery, { stars, shifts: stars ? 30 : 0 }); state.noodle.shifts = 3; };
const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;

// 1. The way in: four stars and 18:00 to 21:00, both; the job sheet and the zone agree.
for (let stars = 0; stars <= 5; stars++) for (let h = 0; h < 24; h += 0.5) {
  reset(stars, h);
  const evening = h >= 18 && h < 21;
  assert.equal(noodleBar.hiring(), stars >= OPENS_AT);
  assert.equal(places.open('noodle_bar'), stars >= 4 && evening, `${stars} stars, ${h}h`);
  assert.equal(noodleBar.blocked(), evening ? null : 'shut', `${h}h`);
  if (!places.open('noodle_bar')) assert.match(places.lockText('noodle_bar'), stars < 4 ? /4 bakery stars/ : /18:00/, 'says what is missing');
}

// 2. Every dish and topping from the first shift, with nothing learned and no quest done; orders and queue as in the bakery.
const asked = new Set();
for (const star of [4, 5]) for (let i = 0; i < 500; i++) {
  reset(star); state.noodle.shifts = 0;
  assert.deepEqual([state.bag.recipes, Object.keys(state.friends)], [[], []], 'nothing learned, nobody met');
  const { customers, surprise } = noodleBar.plan();
  assert.equal(customers.length, E.customers[star - 1]);
  assert.equal(surprise, null, 'a calm first evening');
  for (const { who, want, guest } of customers) {
    assert.ok(FOLK[who] && !guest, 'only townsfolk while nobody qualifies');
    want.forEach((id) => { assert.ok(P[id], `${id} is on the noodle shelf`); asked.add(id); });
    assert.equal(want.filter((id) => P[id].kind === 'base').length, 1);
    assert.ok(want.some((id) => P[id].kind === 'topping') && new Set(want).size === want.length);
  }
  assert.ok(customers.some((c) => noodleBar.isSpecial(c.want)), 'the special is asked for');
}
assert.deepEqual([...asked].sort(), Object.keys(P).sort(), 'everything on the shelf gets ordered');

// 3. Three paid shifts a day, however they are mixed; each job keeps its own special and shift count, stars and points are shared.
const serve = (job) => { const { customers } = job.plan(); return settle(job, customers.map((c) => ({ ...c, ...job.judge(c, c.want, 1) })), customers.length); };
// Once the Noodle Bar is hiring one of the three can only be worked there; before that the bakery has all of them.
for (const mix of [[bakery, noodleBar, noodleBar], [noodleBar, noodleBar, noodleBar], [bakery, bakery, noodleBar], [noodleBar, bakery, bakery]]) {
  reset(4);
  const before = { b: state.bakery.shifts, n: state.noodle.shifts, coins: state.daddy.coins };
  mix.forEach((job, i) => {
    const day = mix.slice(0, i).filter((j) => j === bakery).length;
    assert.deepEqual([bakery.left(), noodleBar.left()], [Math.min(3 - i, 2 - day), 3 - i], 'one is kept for the evening');
    state.lara.needs.energy = 100;
    const r = serve(job);
    assert.equal(r.points, 3, 'the same star points');
    assert.equal(state.lara.needs.energy, 100 - E.energy, 'the same energy');
  });
  assert.deepEqual([bakery.blocked(), noodleBar.blocked()], ['sold', 'sold'], 'sold out, both');
  assert.equal(state.bakery.points, 9);
  assert.equal(state.bakery.shifts - before.b + state.noodle.shifts - before.n, 3);
  assert.ok(state.daddy.coins > before.coins);
  state.clock.day++;
  assert.deepEqual([bakery.blocked(), noodleBar.blocked()], [null, null], 'a new day');
}
reset(4); serve(bakery); state.lara.needs.energy = 100; serve(bakery);
assert.deepEqual([bakery.left(), bakery.blocked(), bakery.doorOpen(), noodleBar.left()], [0, 'kept', false, 1], 'the last one waits for the evening');
reset(3); for (let i = 0; i < 3; i++) { state.lara.needs.energy = 100; assert.equal(bakery.blocked(), null, 'no Noodle Bar yet: the bakery has all three'); serve(bakery); state.bakery.stars = 3; }
assert.equal(bakery.blocked(), 'sold');
reset(4); noodleBar.special(); assert.equal(state.bakery.special.id, null, 'its own special'); assert.ok(P[state.noodle.special.id]);
reset(4); state.lara.needs.energy = E.energyMin - 1; assert.equal(noodleBar.blocked(), 'tired');

// 4. The guest rule: only visitors who are met, have the hearts and are in town at that hour; never more than two, and a bakery quest neither sends nor counts them here.
const came = new Set();
for (let h = 18; h < 21; h += 0.5) for (let i = 0; i < 300; i++) {
  reset(5, h);
  for (const id of Object.keys(GUESTS)) state.friends[id] = { points: 10 * FRIENDSHIP.perHeart, met: true, from: 0 };
  const guests = noodleBar.plan().customers.filter((c) => c.guest).map((c) => c.who);
  assert.ok(guests.length <= 2);
  for (const id of guests) {
    came.add(id);
    const now = h * 60, [from, to] = GUESTS[id].at?.noodle_bar || GUESTS[id].hours, park = VISITORS[id].hours;
    assert.ok(now >= from && now < to && !(now >= park[0] && now < park[1]), `${id} at ${h}h is in town and nowhere else`);
  }
}
assert.deepEqual([...came].sort(), ['gojo', 'smg4', 'vox'], 'the evening visitors, nobody else');
assert.deepEqual(noodleBar.wants(), {}, 'quests are about the bakery');

// 5. Money: a noodle shift is worth what a bakery shift is (within 8%), for the three players of test_bakery.mjs, with and without evening visitors.
const PLAYERS = [{ name: 'new', wrong: 0.34, great: 0.19 }, { name: 'steady', wrong: 0.21, great: 0.29 }, { name: 'sharp', wrong: 0.08, great: 0.48 }];
const shift = (job, p) => { state.clock.day++; return job.plan().customers.reduce((t, c) => { const x = Math.random(), j = job.judge(c, x < p.wrong ? [] : c.want, x > 1 - p.great ? 1 : 0); return t + j.coins + j.tip; }, 0); };
const rows = [], checks = [];
for (const friends of [false, true]) for (const p of PLAYERS) for (const star of [4, 5]) {
  const pay = [bakery, noodleBar].map((job) => {
    reset(star, friends ? 20 : 19);
    if (friends) for (const id of Object.keys(GUESTS)) state.friends[id] = { points: 10 * FRIENDSHIP.perHeart, met: true, from: 0 };
    return mean(Array.from({ length: 4000 }, () => shift(job, p)));
  });
  const k = pay[1] / pay[0];
  rows.push(`${p.name.padEnd(6)} ${star}★ ${friends ? 'visitors ' : 'townsfolk'} bakery ${pay[0].toFixed(1)} 🪙 · noodles ${pay[1].toFixed(1)} 🪙 · ×${k.toFixed(2)}`);
  checks.push(() => assert.ok(k > 0.92 && k < 1.08, `noodles pay ×${k.toFixed(2)}`));
}
console.log(rows.join('\n'));
checks.forEach((c) => c());

// 6. The touches are the bakery's, so the evening is as hard as the day.
const bare = (t) => ({ ...t.step });
assert.deepEqual(NOODLE_BAR.touches.map(bare), TOUCHES.map(bare));
console.log('Noodle Bar test passed.');
