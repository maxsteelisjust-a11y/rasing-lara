// Tracking and the keepsakes (data/scents.js, docs/REFINE_PLAN.md §6), plain Node, a few seconds: `node tools/test_tracking.mjs`, run after touching scents, zones, friends' places or Track.
// Every keepsake can be found, in a new game and in any old save; one scent a day; the trail fits in every place; the cap, the rug, what a small one brings; Gojo comes over after a lesson.
import assert from 'node:assert/strict';
import manifest from '../assets/manifest.js';
import { state, freshState, replaceState } from '../src/core/state.js';
import { sanitize } from '../src/core/saveClean.js';
import { MIGRATIONS } from '../src/core/saveSteps.js';
import { lying } from '../src/core/layout.js';
import { blocked } from '../src/core/walk.js';
import { SCENTS, KEEPSAKES } from '../src/data/scents.js';
import { SKILLS, TIERS } from '../src/data/skills.js';
import { FURNITURE } from '../src/data/furniture.js';
import { ECONOMY } from '../src/data/economy.js';
import { VISITORS } from '../src/data/visitors.js';
import { MEETINGS } from '../src/data/meetings.js';
import { ROOMS } from '../src/data/rooms.js';
import { ZONES } from '../src/data/zones.js';
import { places } from '../src/systems/places.js';
import { scents } from '../src/systems/scents.js';
import { skills } from '../src/systems/skills.js';
import { meetings } from '../src/systems/meetings.js';
import { trailPlan } from '../src/systems/trailPlan.js';

const all = Object.keys(KEEPSAKES);
const meet = (...ids) => { for (const id of ids) state.friends[id] = { ...(state.friends[id] || {}), met: true, points: 0, from: 0 }; };
const world = ({ track = 1, day = 10, met = [], rooms = [] } = {}) => { replaceState(freshState()); state.clock.day = day; state.skills.track.level = track; meet(...met); state.unlocked.rooms.push(...rooms); };
const tests = [], test = (name, fn) => tests.push([name, fn]);

test('the data: one from every friend, real pictures, places that exist, a last place that is always open', () => {
  const whose = Object.values(KEEPSAKES).flatMap((k) => [k.who, k.also?.who]).filter(Boolean);
  assert.deepEqual(whose.sort(), Object.keys(VISITORS).sort());
  for (const [id, k] of Object.entries(KEEPSAKES)) {
    const [g, n] = k.img.split('/');
    assert.ok(manifest[g][n], `${id}: picture`);
    assert.ok(k.at.every((z) => SCENTS.zones.includes(z)), `${id}: places`);
    assert.ok(['park', 'town'].includes(k.at.at(-1)), `${id}: ends in the park or in town`);
    for (const l of [k.line, k.also?.line].filter(Boolean)) assert.ok(l.replace(/[*[\]]/g, '').split(/\s+/).filter((w) => /\p{L}/u.test(w)).length <= 14, `${id}: "${l}" is short`);
  }
  assert.ok(SCENTS.zones.every((z) => ZONES[z]));
  assert.ok(FURNITURE[SCENTS.rug].unlock.scent);
});
test('nothing before she has learned it; at most one a game day; whatever is not followed waits', () => {
  world({ track: 0, met: ['gojo'] });
  assert.equal(scents.today(), null);
  state.skills.track.level = 1;
  const a = scents.today();
  assert.equal(a.zone, 'park', 'the first one lies where she learned it');
  assert.deepEqual(scents.today(), a, 'it stays the same all day');
  assert.ok(scents.here('park') && !scents.here('town'));
  assert.ok(scents.finish().finds.length);
  assert.equal(scents.today(), null); assert.equal(scents.finish(), null);
  state.clock.day++; assert.ok(scents.today());
});
test('a trail nobody follows moves to another place or thing after a while', () => {
  world({ met: ['gojo', 'pomni', 'vox', 'jax'], rooms: ['circus_gate', 'gojo_academy', 'lara_live', 'town'] });
  state.scents.n = 1;
  const seen = new Set();
  for (let d = 0; d < 30; d++) { const t = scents.today(); seen.add(`${t.zone}`); state.clock.day++; }
  assert.ok(seen.size >= 3, [...seen].join());
});
test('every keepsake is found in the end: a new game that grows, an old save with everything, one with nearly nothing', () => {
  const play = (days, each = () => {}) => { for (let d = 0; d < days; d++) { state.clock.day++; each(d); const t = scents.today(); if (!t) continue; assert.ok(places.open(t.zone), `${t.zone} is open`); if (t.thing) assert.ok(state.friends[KEEPSAKES[t.thing].who].met, 'only from friends she knows'); scents.finish(); } };
  for (let round = 0; round < 40; round++) {
    world({ met: all, rooms: Object.keys(ROOMS) });
    play(16); assert.deepEqual([...state.scents.found].sort(), [...all].sort(), 'an old save: all eight within 16 scents');
    assert.ok(scents.full()); play(6); assert.equal(state.scents.found.length, 8);
    world({ day: 3 }); state.skills.manners.level = 1;                                   // everybody met, no friend's place open at all
    const order = ['gojo', 'pierrot', 'mahito', 'vox', 'jax', 'pomni', 'smg4', 'grinch'];
    play(45, (d) => { if (d % 4 === 0 && order[d / 4]) meet(order[d / 4]); if (order[d / 4] === 'pierrot') state.unlocked.rooms.push('town'); });
    assert.ok(all.every((id) => scents.found(id)), `a new game: ${state.scents.found}`);
  }
  world({ met: [] }); play(12);
  assert.equal(state.scents.found.length, 0, 'nobody met: small things only, and no error');
});
test('the shelf: only friends she knows, nothing twice, the rug beside the fourth', () => {
  world({ met: all, rooms: Object.keys(ROOMS) });
  assert.ok(!state.bag.furniture.includes(SCENTS.rug));
  const rugs = [];
  for (let d = 0; d < 20; d++) { state.clock.day++; const r = scents.finish(); for (const f of r.finds) if (f.kind === 'prize') rugs.push([state.scents.found.length, f]); }
  assert.equal(rugs.length, 1); assert.equal(rugs[0][0], SCENTS.rugAt); assert.equal(rugs[0][1].had, false);
  assert.ok(state.bag.furniture.includes(SCENTS.rug));
  assert.equal(new Set(state.scents.found).size, 8);
  world({ met: all, rooms: Object.keys(ROOMS) }); state.bag.furniture.push(SCENTS.rug);
  const before = state.daddy.coins; let got = null;
  for (let d = 0; d < 20 && !got; d++) { state.clock.day++; const c = state.daddy.coins, r = scents.finish(); if (r.finds.some((f) => f.kind === 'prize')) got = state.daddy.coins - c; }
  assert.equal(got, ECONOMY.scents.rugCoins, 'who bought it in the shop gets coins'); assert.ok(state.daddy.coins > before);
  assert.equal(state.bag.furniture.filter((f) => f === SCENTS.rug).length, 1);
});
test('a scent without a keepsake brings one small thing, never the strength of a card battle', () => {
  world({ met: [] });
  const kinds = new Set();
  for (let d = 0; d < 300; d++) { state.clock.day++; const { finds } = scents.finish(); assert.equal(finds.length, 1); kinds.add(finds[0].kind); if (finds[0].kind === 'coins') assert.ok(finds[0].amount <= ECONOMY.scents.coins[1]); }
  assert.deepEqual([...kinds].sort(), ['card', 'coins', 'treat']);
});
test('Track grows with the scents: no cup, no dead end, up to the top', () => {
  world({ met: all, rooms: Object.keys(ROOMS), track: 0 });
  assert.equal(skills.cap('track'), TIERS[0]);
  let told = 0;
  for (let d = 0; d < 400 && skills.level('track') < TIERS.at(-1); d++) { state.clock.day++; skills.addXp('track', 12); if (scents.today()) { const r = scents.finish(); if (r.cap) told++; } }
  assert.equal(skills.level('track'), TIERS.at(-1)); assert.equal(told, 2);
  assert.match(skills.capText('manners'), /Cup/); assert.ok(!/NaN|undefined/.test(skills.capText('track')));
  assert.match(skills.capText('track'), /top/); state.skills.manners.level = 9; state.cups.manners = undefined;
  state.skills.track = { level: 3, xp: 0 }; state.scents.n = 1; assert.match(skills.capText('track'), /2 more scents/);
  world({ track: 5 }); state.scents.n = 4; sanitize(); assert.equal(state.skills.track.level, 5, 'a loaded save keeps her level');
});
test('longer and fainter trails for a better nose', () => {
  world({ track: 1 }); const a = scents.look(); state.skills.track.level = 10; const b = scents.look();
  assert.deepEqual([a.n, a.hint, a.fade], [3, 0, 1]); assert.equal(b.n, 7); assert.ok(b.fade < a.fade && b.hint > 4000);
});
test('the prints: in every place, from wherever she stands, on free floor, never behind her', () => {
  for (const z of SCENTS.zones) {
    const room = ROOMS[z], free = lying(manifest, z), { floor } = room, tall = () => 190;
    const starts = [[room.home.x, room.home.y], ...Object.values(room.entries || {}).map((e) => e.to), [floor.left, floor.bottom], [floor.right, floor.bottom], [360, floor.top]].filter(Boolean);
    for (const from of starts) for (let i = 0; i < 12; i++) {
      const way = trailPlan({ floor, free, from, n: 7, first: SCENTS.first, step: SCENTS.step, tall });
      assert.equal(way.length, 7, `${z} from ${from}: ${way.length} prints`);
      for (const [k, p] of way.entries()) {
        assert.ok(free(p) && p[0] >= floor.left && p[0] <= floor.right && p[1] >= floor.top && p[1] <= floor.bottom, `${z}: ${p}`);
        assert.ok(!blocked(room.blocks || [], { x: p[0], y: p[1] }), `${z}: ${p} is under a piece`);
        assert.ok(way.every((q, j) => j === k || Math.hypot(p[0] - q[0], p[1] - q[1]) >= 80), `${z}: two prints on one spot`);
      }
    }
  }
});
test('Gojo strolls over after her first lesson, in a new game and in an old save; nothing speaks of the meadow any more', () => {
  world({ track: 0, day: 1 });
  assert.equal(meetings.ready('gojo', { place: 'park' }), false);
  state.skills.manners.xp = 6; assert.ok(meetings.ready('gojo', { place: 'park' }));
  world({ track: 0, day: 40 }); state.skills.dig.level = 3; assert.ok(meetings.ready('gojo', { place: 'park' }), 'an old save that trained but never met him');
  assert.ok(MEETINGS.gojo.auto);
  assert.ok(!Object.values(ROOMS).some((r) => Object.values(r.exits || {}).some((e) => !ROOMS[e.to] || e.gate)), 'every way out leads somewhere');
  for (const m of Object.values(MEETINGS)) assert.ok(!m.trigger.gate, m.who);
});
test('old saves lose nothing', () => {
  const old = { version: 55, bag: { furniture: ['carpet_lilac'] }, shop: { hold: 'carpet_lilac', shelf: ['carpet_lilac', 'x'] }, skills: { track: { level: 0, xp: 0 } } };
  const up = MIGRATIONS[55](structuredClone(old));
  assert.equal(up.version, 56); assert.deepEqual(up.bag, old.bag); assert.deepEqual(up.shop, { hold: null, shelf: ['x'] }); assert.deepEqual(up.scents, freshState().scents);
  world(); state.scents = { n: 'x', last: 99, now: { thing: 'nobody', zone: 'moon' }, zone: 7, found: ['gojo', 'gojo', 'x'], rug: 1 }; sanitize();
  assert.deepEqual(state.scents, { n: 1, last: 10, now: null, zone: null, found: ['gojo'], rug: false });
  assert.ok(SKILLS.track.game);
});

let bad = 0;
for (const [name, fn] of tests) { try { fn(); console.log(`✔ ${name}`); } catch (e) { bad++; console.log(`✗ ${name}\n   ${e.stack.split('\n').slice(0, 4).join('\n   ')}`); } }
process.exit(bad ? 1 : 0);
