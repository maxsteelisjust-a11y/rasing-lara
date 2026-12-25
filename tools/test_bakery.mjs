// Bakery test (docs/TOWN_PLAN.md §5, §7, §14): plain Node, a few seconds. `node tools/test_bakery.mjs`, run after touching ECONOMY.bakery, data/bakery.js,
// data/townsfolk.js or systems/bakery.js. First the rules (orders, stars, specials, limits), then the money table: three players, 300 games each, must
// come out within 20% of TOWN_PLAN §7 (or a day either way for small numbers). Like the plan it leaves out packs, skills and cups.
import assert from 'node:assert/strict';
import { bakery } from '../src/systems/bakery.js';
import { settle } from '../src/systems/shiftPay.js';
import { jobHours } from '../src/systems/jobHours.js';
import { ECONOMY } from '../src/data/economy.js';
import { PIECES, STARS } from '../src/data/bakery.js';
import { FOLK } from '../src/data/townsfolk.js';
import { VISITORS } from '../src/data/visitors.js';
import { state, freshState, replaceState } from '../src/core/state.js';

const E = ECONOMY.bakery;
const reset = (stars = 0) => { replaceState(freshState()); state.clock.day = 5; state.clock.minutes = 10 * 60; Object.assign(state.bakery, { stars, shifts: stars ? 3 : 0 }); };

// 1. Orders: one base, toppings that are open, nothing twice; the special is always asked for; the queue grows.
for (let star = 0; star <= 5; star++) {
  let surprises = 0;
  for (let i = 0; i < 400; i++) {
    reset(star);
    state.bakery.last = Object.keys(FOLK).slice(i % 4, (i % 4) + 5);
    const { customers, surprise } = bakery.plan(), open = Math.max(1, star);
    assert.equal(customers.length, E.customers[open - 1], `${star} stars: queue`);
    assert.equal(new Set(customers.map((c) => c.who)).size, customers.length, 'nobody comes twice');
    for (const { who, want } of customers) {
      assert.ok(FOLK[who], `${who} is one of the townsfolk`);
      assert.equal(want.filter((p) => PIECES[p].kind === 'base').length, 1, 'one base');
      assert.ok(want.some((p) => PIECES[p].kind === 'topping') && new Set(want).size === want.length, 'toppings, none twice');
      assert.ok(want.every((p) => PIECES[p].star <= open), `${want} is on the shelf at ${star} stars`);
      assert.equal(want.includes('milk'), FOLK[who].extra === 'milk', 'only one regular drinks milk');
      if (FOLK[who].greedy) assert.ok(want.length > 2, 'the greedy one always wants more');
    }
    assert.ok(customers.some((c) => bakery.isSpecial(c.want)), 'the special is asked for');
    if (surprise) { surprises++; assert.ok(surprise.at < customers.length); }
  }
  assert.ok(star ? surprises > 60 && surprises < 240 : !surprises, `${star} stars: surprises ${surprises}`);
}

// 2. What a tray is worth, always something.
reset(1);
state.bakery.special = { day: 5, id: 'cream', berry: false };
const o = { who: 'yuji', want: ['bun', 'berry'] };
assert.deepEqual(bakery.judge(o, ['berry', 'bun'], 0.9), { stars: 3, right: true, coins: 6, tip: 4 }, 'right and a good touch, in any order');
assert.deepEqual(bakery.judge(o, ['bun', 'berry'], 0.4), { stars: 2, right: true, coins: 6, tip: 2 });
assert.deepEqual(bakery.judge(o, ['bun'], 1), { stars: 1, right: false, coins: 6, tip: 0 }, 'wrong is still paid');
assert.equal(bakery.judge({ who: 'yuji', want: ['bun', 'cream'] }, ['bun', 'cream'], 1).tip, 8, 'the special doubles the tip');
assert.equal(bakery.judge({ who: 'husk', want: ['bun', 'berry', 'milk'] }, ['bun', 'berry', 'milk'], 0).tip, 2 + E.huskTip, 'the secret tip');
assert.equal(bakery.rating([{ stars: 3 }], 3), 1, 'closing early gives fewer points');

// 3. The wild berry: one berry, one second special, once a day.
assert.ok(!bakery.useBerry(), 'no berry, no second special');
state.bag.finds.forage_berry = 1;
assert.ok(bakery.useBerry() && !state.bag.finds.forage_berry && bakery.isSpecial(o.want) && !bakery.canBerry());
state.clock.day = 6;
assert.ok(bakery.special().id !== 'cream' && !state.bakery.special.berry, 'a new day, a new special');

// 4. Hours, three a day, tired, asleep.
reset(1);
assert.equal(bakery.blocked(), null);
for (const [h, want] of [[7.9, 'shut'], [8, null], [23.9, null], [0, 'shut']]) { state.clock.minutes = h * 60; assert.equal(bakery.blocked(), want, `${h}h`); }
state.clock.minutes = 600;
Object.assign(state.bakery, { day: 5, today: 3 }); assert.equal(bakery.blocked(), 'sold');
state.clock.day = 6; assert.equal(bakery.blocked(), null, 'a new day');
// A shift that began before midnight belongs to that evening to its end: her three of the new day stay whole, and today's special does not change under a customer.
{
  Object.assign(state.clock, { day: 6, minutes: 1435 }); Object.assign(state.bakery, { day: 6, today: 1 });
  bakery.since = 6; const plan = bakery.plan(), special = bakery.special().id;
  Object.assign(state.clock, { day: 7, minutes: 12 });
  assert.equal(bakery.special().id, special);
  settle(bakery, plan.customers.map((c) => ({ who: c.who, guest: false, right: true, flawless: true, stars: 3, coins: 5, tip: 0 })), plan.customers.length);
  bakery.since = null;
  assert.deepEqual([state.bakery.day, state.bakery.today, bakery.left()], [6, 2, 3]);
  Object.assign(state.clock, { day: 6, minutes: 600 }); reset(1); Object.assign(state.clock, { day: 6, minutes: 600 });
}
// The door says it in words, from the data's own hours.
{
  const [from, to] = bakery.def.hours, at = (m) => { state.clock.minutes = m; };
  state.bakery.shifts = 1;
  at(from); assert.deepEqual(jobHours.door('bakery'), { open: true, text: 'Open 8:00 to 24:00' }); assert.equal(jobHours.brief('bakery'), 'Open until 24:00');
  at(to - 30); assert.equal(jobHours.now('bakery'), '🕐 23:30 · Closes at 24:00');
  at(from - 60); assert.deepEqual(jobHours.door('bakery'), { open: false, text: 'Closed · opens at 8:00' }); assert.equal(jobHours.brief('bakery'), 'Opens at 8:00');
  at(600); Object.assign(state.bakery, { day: 6, today: 3 }); assert.deepEqual(jobHours.door('bakery'), { open: false, text: 'Sold out · opens at 8:00' });
  Object.assign(state.bakery, { day: 0, today: 0 });
}
state.lara.needs.energy = E.energyMin - 1; assert.equal(bakery.blocked(), 'tired');
state.lara.activity = 'sleeping'; assert.equal(bakery.blocked(), 'asleep');

// 5. Stars: points and the other half are both needed, and a star is never lost.
reset();
assert.ok(!bakery.promote(), 'no shift, no star');
state.bakery.shifts = 1; assert.equal(bakery.promote(), 1);
state.bakery.points = 100; assert.equal(bakery.promote(), 0, 'points alone are not enough');
state.skills.come.level = 1; assert.equal(bakery.promote(), 2);
state.skills.manners.level = 3; assert.equal(bakery.promote(), 3);
state.cups.jump = { puppy: { best: 1 } }; assert.equal(bakery.promote(), 0, 'a lost cup does not count');
state.cups.jump.puppy.best = 2; assert.equal(bakery.promote(), 4);
state.cups.come = { garden: { best: 3 } }; assert.equal(bakery.promote(), 5);
assert.equal(bakery.next(), null);
state.bakery.points = 0; state.skills.come.level = 0; bakery.promote(); assert.equal(state.bakery.stars, 5, 'stars stay');

// 6. A job only after the goose scene, also for a save that is owed it again.
reset();
assert.ok(!bakery.hiring()); state.meetings.done = ['pierrot']; assert.ok(bakery.hiring()); state.meetings.again = ['pierrot']; assert.ok(!bakery.hiring());

// 7. The money. wrong / great = how often a tray is wrong, or right with a good touch. food = coins a day for her meals. shop = every price in TOWN_PLAN §6.
const PLAYERS = [
  { shifts: 1, wrong: 0.34, great: 0.19, food: 18, plan: { one: 23, five: 58, first: 3, stars: 54, all: 95 } },
  { shifts: 2, wrong: 0.21, great: 0.29, food: 26, plan: { one: 50, five: 123, first: 2, stars: 24, all: 48 } },
  { shifts: 3, wrong: 0.08, great: 0.48, food: 35, plan: { one: 82, five: 194, first: 1, stars: 14, all: 29 } },
];
const SHOP = [70, 80, 80, 90, 170, 180, 200, 220, 240, 380, 450, 600, 90, 110, 120, 160, 140, 160, 380];
const FIRST = Math.min(...SHOP), ALL = SHOP.reduce((a, b) => a + b);
const RUNS = 300;
const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;

function shift(p) {
  const { customers } = bakery.plan();
  const served = customers.map((c) => {
    const r = Math.random();
    return bakery.judge(c, r < p.wrong ? [] : c.want, r > 1 - p.great ? 1 : 0);
  });
  Object.assign(state.bakery, { shifts: state.bakery.shifts + 1, points: state.bakery.points + bakery.rating(served, customers.length), last: customers.map((c) => c.who) });
  return served.reduce((t, s) => t + s.coins + s.tip, 0);
}
const dayAt = (p, star) => { reset(star); let t = 0; for (let i = 0; i < p.shifts; i++) t += shift(p); return t; };
function life(p) {
  reset();
  Object.assign(state.skills.come, { level: 9 }); Object.assign(state.skills.manners, { level: 9 });
  state.cups.jump = { puppy: { best: 3 }, garden: { best: 3 } };   // the table looks at points only
  let coins = ECONOMY.startCoins, total = coins, first = 0, stars = 0, all = 0;
  for (let day = 1; day <= 400 && !(first && stars && all); day++) {
    state.clock.day = day;
    let got = day > 1 ? (state.bakery.shifts ? E.morning : ECONOMY.dailyGift) : 0;
    for (let i = 0; i < p.shifts; i++) { got += shift(p); bakery.promote(); }
    if (!first && total + got >= FIRST) first = day;
    total += got - p.food;
    if (!stars && state.bakery.stars === 5) stars = day;
    if (!all && total >= ALL) all = day;
  }
  return { first, stars, all };
}
const rows = [];
for (const p of PLAYERS) {
  const runs = Array.from({ length: RUNS }, () => life(p));
  const got = { one: mean(runs.map(() => dayAt(p, 1))), five: mean(runs.map(() => dayAt(p, 5))) };
  for (const k of ['first', 'stars', 'all']) got[k] = mean(runs.map((r) => r[k]));
  for (const [k, want] of Object.entries(p.plan)) {
    rows.push(`${p.shifts} a day ${k.padEnd(5)} plan ${String(want).padStart(3)} now ${got[k].toFixed(1)}`);
    if (Math.abs(got[k] - want) > Math.max(want * 0.2, k === 'first' ? 1 : 0)) { console.log(rows.join('\n')); assert.fail(`${p.shifts} shifts a day, ${k}: ${got[k].toFixed(1)} is not near ${want}`); }
  }
}

// 8. Every customer has words for every moment.
for (const [id, f] of Object.entries(FOLK)) for (const k of ['hello', 'order', 'happy', 'wrong', 'joke']) assert.ok(f[k]?.length && !VISITORS[id], `${id}.${k}`);
assert.equal(STARS.length, E.points.length);
console.log(rows.join('\n'));
console.log('Bakery test passed.');
