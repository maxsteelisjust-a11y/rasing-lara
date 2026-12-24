// Willow Bridge and the circus chain, plain Node (`node tools/test_creek.mjs`): the water is never walkable, every walk across goes over the bridge and arrives,
// the stepping stones are behind Jump 3, the chain is walkable both ways, and it opens exactly when the Tent Gate does (an open circus stays open).
import assert from 'node:assert/strict';
import { ZONES } from '../src/data/zones.js';
import { dryPoint, waypoint, deckAt, sideOf } from '../src/core/walk.js';
import { state, freshState, replaceState } from '../src/core/state.js';

globalThis.Phaser = { Scene: class {} };   // systems/skills.js can start a minigame; the rules under test never do
const { places } = await import('../src/systems/places.js');
const { skills } = await import('../src/systems/skills.js');

const Z = ZONES.circus_willow_bridge, { floor, creek } = Z;
const dry = (p) => {
  const side = sideOf(creek, p.y), [l, r] = side === 'deck' ? deckAt(creek, p.y) : side === 'far' ? creek.farX : [floor.left, floor.right];
  return p.x >= l - 0.6 && p.x <= r + 0.6;   // core/walk.js counts half a unit from a bridge end as there
};

// every tap anywhere lands on dry ground, and a dry spot stays where it is
const spots = [];
for (let x = -40; x <= 760; x += 20) for (let y = 500; y <= 1500; y += 14) {
  const p = dryPoint(floor, creek, { x, y });
  assert.ok(dry(p), `tap ${x},${y} left her in the water at ${p.x},${p.y}`);
  assert.deepEqual(dryPoint(floor, creek, p), p);
  if (x % 60 === 0 && y % 4 === 0) spots.push(p);
}
assert.ok(!dry({ x: 120, y: 780 }) && !dry({ x: 640, y: 780 }), 'water on both sides of the bridge');

// walking from any spot to any other: dry at every step, and she arrives
for (const from of spots) for (const to of spots) {
  let at = { ...from }, n = 0;
  for (; Math.hypot(to.x - at.x, to.y - at.y) > 0.6; n++) {
    assert.ok(n < 2000, `never arrives: ${from.x},${from.y} → ${to.x},${to.y}`);
    const w = waypoint({ creek, floor }, at, to), d = Math.hypot(w.x - at.x, w.y - at.y), step = 9;
    at = d <= step ? { x: w.x, y: w.y } : { x: at.x + ((w.x - at.x) / d) * step, y: at.y + ((w.y - at.y) / d) * step };
    assert.ok(dry(at), `walked into the water ${from.x},${from.y} → ${to.x},${to.y} at ${at.x.toFixed()},${at.y.toFixed()}`);
  }
}
assert.equal(waypoint({ floor }, spots[0], spots[1]), spots[1], 'other rooms walk straight');

// the stones: from bank to bank, behind Jump 3
const { gate, path } = creek.stones, at = ([x, y]) => ({ x, y });
assert.deepEqual(gate, { skill: 'jump', level: 3 });
assert.equal(sideOf(creek, at(path[0]).y), 'near');
assert.equal(sideOf(creek, at(path.at(-1)).y), 'far');
for (const [level, open] of [[0, false], [2, false], [3, true]]) { replaceState(freshState()); state.skills.jump.level = level; assert.equal(skills.meets(gate), open, `Jump ${level}`); }

// the chain park ⇄ bridge ⇄ lane ⇄ gate, each step with a set arrival spot
const chain = ['park', 'circus_willow_bridge', 'circus_lantern_lane', 'circus_gate'];
for (let i = 1; i < chain.length; i++) for (const [a, b] of [[chain[i - 1], chain[i]], [chain[i], chain[i - 1]]]) {
  assert.ok(Object.values(ZONES[a].exits).some((e) => e.to === b), `${a} has a way to ${b}`);
  assert.ok(ZONES[b].entries[a], `${b} has an arrival spot from ${a}`);
}
assert.ok(!Object.values(ZONES.park.exits).some((e) => e.to === 'circus_gate'), 'the park leads to the bridge, not the gate');

// open together with the Tent Gate, never before
const approaches = chain.slice(1);
replaceState(freshState());
for (const id of approaches) assert.ok(!places.open(id) && places.hidden(id), `${id} is hidden in a new game`);
assert.equal(places.lockText('circus_willow_bridge'), places.lockText('circus_gate'));
state.friends.pierrot = { points: 20, quest: 1 };   // two hearts and his flyers
state.clock.day = 3;
for (const id of approaches) assert.ok(!places.open(id), `${id} waits for day 4`);
state.clock.day = 4;
state.friends.pierrot.quest = 0;
for (const id of approaches) assert.ok(!places.open(id), `${id} waits for his flyers`);
state.friends.pierrot.quest = 1;
for (const id of approaches) assert.ok(places.open(id), `${id} opens`);
replaceState(freshState());
state.unlocked.rooms.push('circus_gate');   // a circus that has appeared stays
for (const id of approaches) assert.ok(places.open(id), `${id} stays open for an old save`);

console.log('Creek and circus chain test passed');
