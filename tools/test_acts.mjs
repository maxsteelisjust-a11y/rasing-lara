// Circus Acts test (DESIGN §7.2): plain Node, a second. `node tools/test_acts.mjs`, run after touching data/acts.js, ECONOMY.acts or ECONOMY.bakery,
// systems/acts.js or minigames/actPlans.js. Rules (guest rule, levels, paid shows, free play), fairness (every ball alone, every cheat in plain sight),
// and money: acts and the bakery must both be worth doing.
import assert from 'node:assert/strict';
import { ACTS } from '../src/data/acts.js';
import { ECONOMY } from '../src/data/economy.js';
import { GUESTS } from '../src/data/guests.js';
import { RATING } from '../src/data/minigames.js';
import { state, freshState, replaceState } from '../src/core/state.js';
import { acts } from '../src/systems/acts.js';
import { whereabouts } from '../src/systems/whereabouts.js';
import { bakery } from '../src/systems/bakery.js';
import { planBalls, planShuffle, follow, MIN_SWAP } from '../src/minigames/actPlans.js';

const E = ECONOMY.acts, B = ECONOMY.bakery;
let seed = 11;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;
const reset = (stars = 3, hearts = 2) => {
  replaceState(freshState());
  Object.assign(state.clock, { day: 5, minutes: 18 * 60 });
  Object.assign(state.bakery, { stars, shifts: 5 });
  state.lara.needs.energy = 100;
  for (const id of ['pomni', 'jax']) state.friends[id] = { met: true, from: 0, points: hearts * 10, quest: 0 };
};

// 1. Nothing opens before its friend qualifies by the guest rule, and the sheet never names someone she has not met.
replaceState(freshState());
for (const id of acts.ids()) { const l = acts.lock(id); assert.ok(l && !/Pomni|Jax/.test(l[0].text), `${id} is shut and nameless in a new game`); }
for (const id of acts.ids()) {
  const rule = GUESTS[ACTS[id].who];
  reset(rule.stars, rule.hearts); assert.equal(acts.lock(id), null, `${id} opens`);
  reset(rule.stars - 1, rule.hearts); assert.deepEqual(acts.lock(id).map((l) => l.met), [true, false], 'a bakery star short');
  reset(rule.stars, rule.hearts - 1); assert.deepEqual(acts.lock(id).map((l) => l.met), [false, true], 'a heart short');
  reset(); state.unlocked.rooms.push('circus_gate'); state.clock.minutes = 0;
  const { from, to } = whereabouts.next(ACTS[id].who, 'town');
  state.clock.minutes = from; assert.equal(acts.away(id), whereabouts.time(to), 'in town, so not on the stage');
  state.clock.minutes = to; assert.equal(acts.away(id), null, 'back at the circus');
}

// 2. Two paid shows a day of each act, then free play: no coins, no energy, still fun. Friendship once a day. Best stars never drop.
reset();
let r = acts.record('juggle', 0, 2);
assert.deepEqual([r.paid, r.coins, r.energy, r.friend, r.opened], [true, E.coins[2], -E.energy, E.friend, null]);
assert.equal(acts.left('hats'), E.perDay, 'the other act has its own shows');
r = acts.record('juggle', 0, 3);
assert.deepEqual([r.paid, r.friend, r.opened], [true, 0, ACTS.juggle.levels[1]], 'three stars open the next level');
r = acts.record('juggle', 0, 1);
assert.deepEqual([r.paid, r.coins, r.energy, r.gain, acts.of('juggle').best[0]], [false, 0, 0, E.funGain, 3], 'for fun');
assert.ok(acts.open('juggle', 1) && !acts.open('juggle', 2) && !acts.open('hats', 1));
state.clock.day++;
assert.equal(acts.left('juggle'), E.perDay, 'a new day');
assert.equal(acts.record('juggle', 1, 3).coins, E.coins[3] + E.levelCoins, 'a harder level pays more');
state.lara.needs.energy = E.energyMin - 1;
assert.equal(acts.paid('juggle'), false, 'tired: for fun only');
assert.equal(acts.record('juggle', 1, 3).paid, false);
assert.equal(acts.left('juggle'), E.perDay - 1, 'playing for fun uses nothing up');

// 3. Juggling is fair: two balls never share a tap window, at any level, and the round only ever speeds up gently.
const grown = (step, level) => { const s = { ...step }; for (const [k, d] of Object.entries(step.grow || {})) s[k] += d * (level - 1); return s; };   // like the engine
for (const level of [1, 2, 3]) for (const step of ACTS.juggle.game.steps) for (let i = 0; i < 200; i++) {
  const s = grown(step, level), balls = planBalls(s, random), gaps = balls.slice(1).map((b, k) => b.at - balls[k].at);
  assert.equal(balls.length, step.count);
  assert.equal(balls.filter((b) => b.odd).length, (step.odd || []).length, 'every odd thing flies once');
  assert.ok(gaps.every((g) => g > RATING.timing.good * 2), `level ${level}: balls ${Math.min(...gaps)} ms apart`);
  assert.ok(gaps.every((g, k) => !k || (g <= gaps[k - 1] && g > gaps[k - 1] * 0.9)), 'a gentle speed-up');
  assert.ok(s.fall >= 1000, 'a ball is in the air for at least a second');
}

// 4. The shuffle is fair: whoever watches always knows the hat, swaps never get too quick, the biscuit only hops from where it is, and he only lies when he points.
const seen = {};
for (const level of [1, 2, 3]) for (const [n, step] of ACTS.hats.game.steps.entries()) for (let i = 0; i < 1500; i++) {
  const s = grown(step, level), p = planShuffle(s, random);
  let slot = p.start, last = null;
  for (const [k, m] of p.moves.entries()) {
    seen[m.kind] = (seen[m.kind] || 0) + 1;
    if (m.kind === 'sneak') { assert.equal(m.from, slot, 'it hops out of its own hat'); assert.ok(m.to !== m.from && m.ms >= 900, 'slow enough to see'); }
    else assert.ok(m.ms >= MIN_SWAP && m.a !== m.b, `a swap of ${m.ms} ms`);
    if (m.kind !== 'swap') assert.ok(k > 0 && step.cheats.includes(m.kind), 'only the cheats of this round, never first');
    if (m.kind === 'duck') assert.ok(m.ms >= s.ms * 1.6, 'slower under the duck');
    if (m.kind === 'swap' || m.kind === 'duck') { assert.notDeepEqual([m.a, m.b], last, 'never straight back'); last = [m.a, m.b]; }
    slot = follow(slot, m);
  }
  assert.equal(slot, p.end, 'the eye is never fooled');
  if (p.point !== null) { seen.point = (seen.point || 0) + 1; assert.notEqual(p.point, p.end, 'he always lies when he points'); assert.ok(step.cheats.includes('point')); }
  const cheats = p.moves.filter((m) => m.kind !== 'swap').length + (p.point === null ? 0 : 1);
  assert.equal(cheats, Math.floor(s.tricks), `round ${n + 1}, level ${level}: ${cheats} cheats`);
}
for (const k of ['fake', 'sneak', 'duck', 'point']) assert.ok(seen[k] > 100, `${k} is used`);

// 5. Money. Per shift and per show, for the three players of test_bakery.mjs; an act level goes with a bakery star (1 with 3, 2 with 4, 3 with 5).
const PLAYERS = [{ name: 'new', wrong: 0.34, great: 0.19, stars: [0.45, 0.4, 0.15] }, { name: 'steady', wrong: 0.21, great: 0.29, stars: [0.2, 0.45, 0.35] }, { name: 'sharp', wrong: 0.08, great: 0.48, stars: [0.05, 0.3, 0.65] }];
const rows = [], checks = [];
for (const p of PLAYERS) for (const [level, star] of [[0, 3], [1, 4], [2, 5]]) {
  reset(star);
  const shift = mean(Array.from({ length: 1500 }, () => { state.clock.day++; return bakery.plan().customers.reduce((t, c) => { const x = Math.random(), j = bakery.judge(c, x < p.wrong ? [] : c.want, x > 1 - p.great ? 1 : 0); return t + j.coins + j.tip; }, 0); }));
  const show = p.stars.reduce((t, share, i) => t + share * acts.coins(level, i + 1), 0);
  const perEnergy = (show / E.energy) / (shift / B.energy), perShow = show / shift, day = (show * E.perDay * acts.ids().length) / (shift * B.perDay);
  rows.push(`${p.name.padEnd(6)} bakery ${star}★ shift ${shift.toFixed(0)} 🪙 · act level ${level + 1} show ${show.toFixed(0)} 🪙 · per energy ×${perEnergy.toFixed(2)} · whole day ×${day.toFixed(2)}`);
  checks.push(() => {
  assert.ok(perShow > 0.3 && perShow < 0.6, `a show is about half a shift: ${perShow.toFixed(2)}`);
  assert.ok(perEnergy > 0.65 && perEnergy < 1.2, `energy is worth about the same in both: ${perEnergy.toFixed(2)}`);
  assert.ok(day > 0.4 && day < 0.8, `a day of acts pays less than a day of shifts, but not nothing: ${day.toFixed(2)}`);
  });
}
console.log(rows.join('\n'));   // before the checks, so a wrong number shows its whole table
checks.forEach((c) => c());
console.log('Circus acts test passed.');
