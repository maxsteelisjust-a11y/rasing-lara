// The new park and Mahito's burrow (docs/REFINE_PLAN.md section 10), plain Node: `node tools/test_park.mjs`. Run after touching the park, the burrow, core/walk.js or a scene that plays in the park.
// Lara walks round the ring and the burrow, never through them; the middle and the whole front stay open; no scene, seat, crack or lost thing lies under them; the burrow opens at 4 hearts and not before.
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {}, Math: {}, GameObjects: { Container: class {} } };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { state, freshState, replaceState } = await import('../src/core/state.js');
const { dryPoint, waypoint, blocked } = await import('../src/core/walk.js');
const { laraH, standing, placeItems, overlap } = await import('../src/core/layout.js');
const { StrollPlan } = await import('../src/systems/strollPlan.js');
const { places } = await import('../src/systems/places.js');
const { friends } = await import('../src/systems/friends.js');
const { whereabouts } = await import('../src/systems/whereabouts.js');
const { endToday, stageOf } = await import('../src/systems/playShow.js');
const { VISITORS, FRIENDSHIP } = await import('../src/data/visitors.js');
const { ROOMS } = await import('../src/data/rooms.js');
const { MEETINGS } = await import('../src/data/meetings.js');
const { CLOSE_SCENES } = await import('../src/data/closeScenes.js');
const { BIG_SCENES } = await import('../src/data/bigScenes.js');
const { GROUP_EVENTS } = await import('../src/data/groupEvents.js');
const { PLAY_GAMES } = await import('../src/data/playGames.js');
const { CURTAIN, HELLO } = await import('../src/data/burrow.js');
const { FURNITURE } = await import('../src/data/furniture.js');
const { HOME_SPOTS } = await import('../src/data/homeSpots.js');
const { ZONE_OF, ZONE_DOCKS } = await import('../src/data/zoneDocks.js');
const { default: manifest } = await import('../assets/manifest.js');

const park = ROOMS.park, den = ROOMS.mahito_burrow, { floor, blocks } = park, inFloor = (p) => p.x >= floor.left && p.x <= floor.right && p.y >= floor.top && p.y <= floor.bottom;
const P = ([x, y]) => ({ x, y });

// 1. Walking: from anywhere to anywhere, in steps as the game takes them, never through a piece, and she always gets there.
const free = [];
for (let y = floor.top; y <= floor.bottom; y += 37) for (let x = floor.left; x <= floor.right; x += 42) if (!blocked(blocks, { x, y })) free.push({ x, y });
let walks = 0;
for (const from of free) for (const to of free) {
  if ((walks++ * 7) % 5 > 1) continue;
  let at = { ...from }, steps = 0;
  for (; Math.hypot(to.x - at.x, to.y - at.y) > 0.5; steps++) {
    assert.ok(steps < 400, `stuck between ${JSON.stringify(from)} and ${JSON.stringify(to)} at ${JSON.stringify(at)}`);
    const w = waypoint(park, at, to), d = Math.hypot(w.x - at.x, w.y - at.y), go = Math.min(1, 12 / d);
    at = { x: at.x + (w.x - at.x) * go, y: at.y + (w.y - at.y) * go };
    assert.ok(!blocks.some(([x0, y0, x1, y1]) => at.x > x0 + 0.6 && at.x < x1 - 0.6 && at.y > y0 + 0.6 && at.y < y1 - 0.6), `through a piece at ${at.x},${at.y}`);
  }
}
// 2. A tap on a piece lands beside it, on the floor; what she needs is not under one.
for (let y = 600; y < 1440; y += 13) for (let x = 0; x < 720; x += 17) { const p = dryPoint(floor, null, { x, y }, blocks); assert.ok(inFloor(p) && !blocked(blocks, p), `tap at ${x},${y}`); }
const { ring, burrow } = park.painted;
for (const [what, p] of [['the mat', ring.mat], ['the tunnel', ring.stand], ['the burrow', park.exits.burrow.spot], ...Object.entries(park.exits).map(([k, e]) => [k, e.spot]), ...Object.entries(park.entries).flatMap(([k, e]) => [[k, e.to]]),
  ...park.favourites.map((f) => ['a favourite', [f.x, f.y]]), ['home', [park.home.x, park.home.y]], ...park.digs.map((d) => ['a crack', d]), ...park.finds.duck.map((d) => ['a duck', d])]) assert.ok(!blocked(blocks, P(p)), `${what} at ${p} is free`);
// 3. The middle and the front stay open: a wide way from the arch down to the front, and nothing at all in front of the ring.
for (let y = floor.top; y <= floor.bottom; y += 5) { const open = [...Array(68)].map((_, i) => 30 + i * 10).filter((x) => !blocked(blocks, { x, y })); assert.ok(open.length >= 6, `a way through at y ${y}`); }
assert.ok(blocks.every((b) => b[3] <= 1000), 'the whole front is lawn');
// …and from every way out to every other one she goes nearly straight (round the hill to the arch is the longest detour).
const outs = Object.entries(park.exits);
for (const [a, A] of outs) for (const [b, B] of outs) {
  if (a === b) continue;
  let at = P(A.spot), way = 0; const to = P(B.spot), straight = Math.hypot(to.x - at.x, to.y - at.y);
  for (let i = 0; i < 40 && Math.hypot(to.x - at.x, to.y - at.y) > 0.5; i++) { const w = waypoint(park, at, to); way += Math.hypot(w.x - at.x, w.y - at.y); at = w; }
  assert.ok(way < straight * 1.05 || [a, b].includes('burrow') && way < straight * 1.17, `${a} to ${b}: ${Math.round(way)} for ${Math.round(straight)}`);
}
for (const it of placeItems(manifest, 'park').filter((i) => i.kind === 'exit' && i.id !== 'burrow')) for (const p of [ring, burrow]) assert.ok(!overlap(it.shown, { x0: p.box[0], y0: p.box[1], x1: p.box[2], y1: p.box[3] }), `the sign ${it.label} is free`);

// 4. Every scene in the park: nobody stands or walks in a piece (Lara may go onto the mat).
const scenes = [...Object.entries(MEETINGS).filter(([, m]) => m.trigger?.zone === 'park').map(([id, m]) => [id, m.steps, m.at]), ...Object.entries(BIG_SCENES).filter(([, s]) => (s.place || VISITORS[s.who].zone) === 'park').map(([id, s]) => [id, s.steps]),
  ...Object.entries(CLOSE_SCENES).filter(([id, s]) => { const q = VISITORS[s.who].quests.find((x) => x.found === id); return (q.need.visit || (q.need.find ? 'park' : VISITORS[s.who].zone)) === 'park'; }).map(([id, s]) => [id, s.steps]),
  ...Object.entries(PLAY_GAMES).filter(([, g]) => VISITORS[g.who]?.zone === 'park').flatMap(([id, g]) => (g.ends || []).map((e) => [`${id} ${e.id}`, e.steps]))];
assert.ok(scenes.length >= 10);
for (const [id, steps, mark] of scenes) for (const p of [mark, ...steps.flatMap((s) => [s.walk, s.actor && s.at, s.to, ...(s.path || [])])].filter((q) => Array.isArray(q) && q[0] > 0 && q[0] < 720 && q[1] >= floor.top)) assert.ok(!blocked(blocks, P(p)), `${id}: ${p} is in the ring or the burrow`);
const { picnic } = GROUP_EVENTS;
for (const p of [picnic.mark, ...picnic.seats]) assert.ok(!blocked(blocks, P(p)), `the picnic at ${p}`);
// 5. Friends on foot: each one finds many places, in front of the ring too, never with their feet in a piece, and no walk goes through one.
const plan = new StrollPlan(standing(manifest, 'park'));
for (const id of Object.keys(VISITORS)) {
  const spots = plan.spots(id).map((s) => s.spot);
  assert.ok(spots.length >= 25, `${id} has ${spots.length} places in the park`);
  assert.ok(spots.every((p) => !blocked(blocks, P(p))));
  for (const p of [ring, burrow]) assert.ok(!spots.some(([x, y]) => x > p.box[0] && x < p.box[2] && y > p.box[1] && y < p.box[3]), `${id} stands in it`);
}

// 6. The burrow: hers from 4 hearts on and not before, hidden until then, on the Map as a Friends' place, with its own dock and both ways of getting there.
const world = (points, met = true) => { replaceState(freshState()); state.clock.day = 20; if (met) state.friends.mahito = { ...friends.of('mahito'), met: true, points }; };
world(3.9 * FRIENDSHIP.perHeart); assert.ok(!places.open('mahito_burrow') && places.hidden('mahito_burrow')); assert.ok(places.lockText('mahito_burrow').length > 5);
assert.equal(whereabouts.note('mahito_burrow'), null, 'no note on a curtain that is still shut to her');
world(4 * FRIENDSHIP.perHeart); assert.ok(places.open('mahito_burrow') && !places.hidden('mahito_burrow'));
assert.equal(den.exits.out.to, 'park'); assert.equal(park.exits.burrow.to, 'mahito_burrow'); assert.ok(park.entries.mahito_burrow && den.entries.park);
assert.equal(ZONE_DOCKS[ZONE_OF.mahito_burrow].length, 3); assert.ok(den.opens.appear.startsWith('An invitation'));
const hours = (zone) => { let n = 0; for (let m = 0; m < 1440; m += 10) { state.clock.minutes = m; if (friends.here('mahito', zone)) n++; } return n / 6; };
for (let day = 20; day < 27; day++) {
  world(3 * FRIENDSHIP.perHeart); state.clock.day = day; const before = hours('park'); assert.equal(hours('mahito_burrow'), 0, 'nobody sees him in there while it is shut');
  world(5 * FRIENDSHIP.perHeart); state.clock.day = day; assert.ok(hours('mahito_burrow') >= 5 && hours('park') >= 3, `day ${day}: home ${hours('mahito_burrow')}, park ${hours('park')}`); assert.ok(before >= 6, `day ${day}: as often in the park as ever (${before})`);
}
// 7. Inside: every thing has its two sets of steps, a word of his, and a place in front of it; his game can be played there too, moved with him.
for (const [id, p] of Object.entries(den.painted)) { const s = HOME_SPOTS[id]; assert.ok(s.daddy.some((x) => x.host?.length >= 3) && s.own.length, id); assert.ok(p.stand[1] >= den.floor.top && laraH(den, p.stand[1]) > 0, id); }
state.place = 'mahito_burrow'; const inside = endToday('string'); state.place = 'park'; const outside = endToday('string');
assert.ok(inside.steps.every((s, i) => !s.at || !Array.isArray(s.at) || s.at[1] - outside.steps[i].at[1] === PLAY_GAMES.string.here.mahito_burrow.shift[1])); assert.equal(stageOf('mahito'), null, 'he plays wherever he is');
for (const s of inside.steps) for (const p of [s.at, s.walk].filter(Array.isArray)) assert.ok(p[1] >= den.floor.top && p[1] <= den.floor.bottom && p[0] < den.floor.right, `the string game inside: ${p}`);
const words = (l) => l.replace(/\[[a-z]+\]\s*/, '').split(/\s+/).filter(Boolean).length;
for (const l of [...Object.values(CURTAIN).flat(), ...HELLO]) assert.ok(words(l) <= 12, l);
assert.equal(HELLO[0], 'Like it? It’s yours. I copied it while you slept.');
// 8. The loose pieces of the old training spot are gone for good.
assert.ok(!Object.keys(FURNITURE).some((id) => /^train_|^burrow_/.test(id))); assert.deepEqual(park.slots, {});
console.log(`Park OK: ${Math.round(walks * 0.4)} walks round the ring and the burrow, ${scenes.length} scenes, the burrow opens at 4 hearts.`);
