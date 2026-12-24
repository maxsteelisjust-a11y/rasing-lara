// The lounge (docs/REFINE_PLAN.md "the house"): the painted pieces, Lara's cosy spots (her own pick, Daddy's habits, the hours, the tree), TV shows, cups on the shelf, friends in the frames, the rug,
// fairy lights under the top bar, and nobody in a scene hidden behind a piece. Plain Node: `node tools/test_lounge.mjs`. Run after touching data/homeSpots.js, data/tvShows.js, systems/cosy.js or the lounge in data/rooms.js.
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {} };
const load = (p) => import(`../${p}`);
const { default: manifest } = await load('assets/manifest.js');
const { state, freshState, replaceState } = await load('src/core/state.js');
const { sanitize } = await load('src/core/saveClean.js');
const { viewOf, camY, bars, pieceBox, decorateOptions } = await load('src/core/layout.js');
const { cosy } = await load('src/systems/cosy.js');
const { decor } = await load('src/systems/decor.js');
const { seasons } = await load('src/systems/seasons.js');
const { presentJob } = await load('src/systems/presentJob.js');
const { ROOMS } = await load('src/data/rooms.js');
const { FURNITURE, SLOT_TYPES } = await load('src/data/furniture.js');
const { HOME_SPOTS, COSY } = await load('src/data/homeSpots.js');
const { TV_SHOWS } = await load('src/data/tvShows.js');
const { POSES } = await load('src/data/lara.js');
const { GROUP_EVENTS } = await load('src/data/groupEvents.js');
const { HOME } = await load('src/data/presentJob.js');
const { BIG_SCENES } = await load('src/data/bigScenes.js');
const { MEETINGS, QUEST_SCENES } = await load('src/data/meetings.js');
const { SAFE } = await load('src/data/roomFit.js');

const R = ROOMS.lounge, P = R.painted, at = (h) => { state.clock.minutes = h * 60; }, xmas = (on) => { seasons.today = () => (on ? new Date(2026, 11, 26) : new Date(2026, 5, 10)); };
const reset = () => { replaceState(freshState()); state.clock.day = 10; at(12); xmas(false); };
const pic = (key) => { const [g, n] = key.split('/'); return manifest[g]?.[n]; };
const words = (s) => s.split(/\s+/).length;
reset();

// 1. Painted in: the old sprites, their slots and their picks are gone; the rest of the room is still there.
for (const id of ['sofa_lilac', 'tv_rose', 'binder_moon']) assert.ok(!FURNITURE[id], id);
for (const s of ['sofa', 'tv', 'card_binder']) assert.ok(!R.slots[s] && !SLOT_TYPES[s] && (P[s] || s === 'card_binder'), s);
for (const s of ['carpet', 'plush_shelf', 'tree', 'friend_left', 'friend_right']) assert.ok(R.slots[s], s);
assert.deepEqual([P.binder.tap, P.trophies.tap, P.photos.tap, P.tv.tap], ['cards', 'trophies', 'photos', 'tv']);
for (const key of Object.values(P.tv.states)) assert.ok(pic(key), key);
for (const [id, p] of Object.entries(P)) {
  if (!HOME_SPOTS[id]) { assert.ok(p.tap, id); continue; }
  for (const [x, y] of [p.stand, p.beside?.stand].filter(Boolean)) assert.ok(x >= R.floor.left && x <= R.floor.right && y >= R.floor.top && y <= R.floor.bottom, `${id}: she stands on the floor`);
  if (p.seat) assert.ok(p.seat[0] > P.sofa.box[0] && p.seat[0] < P.sofa.box[2] && p.seat[1] > P.sofa.box[1] && p.seat[1] < P.sofa.box[3], `${id}: up on the sofa`);
}

// 2. Her own pick: the hours, never the same twice, and more often what Daddy uses most; that fades by itself.
at(12); assert.deepEqual(cosy.choices('lounge').sort(), ['sofa', 'tv', 'window']); assert.ok(!cosy.choices('lounge', 'sofa').includes('sofa'));
at(20); assert.deepEqual(cosy.choices('lounge').sort(), ['fire', 'sofa', 'tv']); at(3); assert.deepEqual(cosy.choices('lounge').sort(), ['fire', 'sofa']);
assert.deepEqual(cosy.choices('kitchen'), []); assert.equal(cosy.pick('kitchen'), null);
at(12); assert.equal(cosy.weight('tv'), HOME_SPOTS.tv.weight, 'no habits yet');
const share = (id) => { let n = 0; for (let i = 0; i < 1000; i++) if (cosy.pick('lounge', null, (i + 0.5) / 1000) === id) n++; return n / 1000; };
const before = share('tv'); for (let i = 0; i < 8; i++) cosy.use('tv');
assert.ok(share('tv') > before * 1.8, 'the TV is Daddy’s favourite, so hers too'); assert.ok(share('sofa') > 0.05 && share('window') > 0.05, 'the others still happen');
for (let i = 0; i < 40; i++) cosy.use('tv'); assert.ok(cosy.liking('tv') <= COSY.most);
const strong = cosy.weight('tv'); state.clock.day += 14; assert.ok(cosy.weight('tv') < strong * 0.55, 'it drifts back'); for (let i = 0; i < 6; i++) cosy.use('window'); assert.ok(cosy.weight('window') / HOME_SPOTS.window.weight > cosy.weight('tv') / HOME_SPOTS.tv.weight, 'a new habit wins');
state.cosy = { sofa: { n: 'x', day: 1 }, throne: { n: 3, day: 1 }, tv: { n: 99, day: 2 }, fire: null }; sanitize(); assert.deepEqual(state.cosy, { tv: { n: COSY.most, day: 2 } }, 'broken habits repaired');

// 3. What happens there: a cuddle on the sofa, a nap by the fire in the evening, the moon at night; every pose exists, short lines.
const poses = (id, daddy) => cosy.steps(id, daddy, 0).map((s) => (s.cuddle ? 'cuddle' : s.pose));
at(12); assert.ok(poses('sofa', true).includes('cuddle')); assert.ok(!poses('fire', true).includes('sleep') && poses('window', true).includes('look'));
at(20); assert.ok(poses('fire', true).includes('sleep') && poses('fire', false).includes('sleep') && poses('window', true).includes('howl')); at(2); assert.ok(poses('fire', false).includes('sleep'));
for (const [id, s] of Object.entries(HOME_SPOTS)) for (const st of [s.daddy, ...(s.own || []), s.late?.steps].filter(Boolean).flat()) {
  assert.ok(st.cuddle || (POSES[st.pose] && st.ms), `${id}: ${st.pose}`); for (const l of st.line || []) assert.ok(words(l) <= 12, l);
}

// 4. The fire is where she sleeps in the lounge; the tree moves her aside only while it stands there.
assert.deepEqual(cosy.den('lounge'), P.fire.stand); assert.equal(cosy.den('bedroom'), null);
state.bag.furniture.push('tree_christmas'); assert.ok(decor.choose('lounge', 'tree', 'tree_christmas')); assert.deepEqual(cosy.den('lounge'), P.fire.stand, 'packed away in June');
xmas(true); assert.deepEqual(cosy.den('lounge'), P.fire.beside.stand); state.bag.furniture = state.bag.furniture.filter((id) => id !== 'tree_christmas'); assert.deepEqual(cosy.den('lounge'), P.fire.stand, 'no tree yet');
xmas(false);

// 5. TV shows: real pictures and poses, short, no repeats; Vox only for those who know him.
assert.equal(new Set(TV_SHOWS.map((s) => s.id)).size, TV_SHOWS.length); assert.ok(TV_SHOWS.length >= 8);
for (const s of TV_SHOWS) { assert.ok(words(s.title) <= 13, s.title); assert.ok(s.scenes.length >= 3 && s.scenes.length <= 5, s.id); for (const c of s.scenes) { assert.ok(POSES[c.pose], `${s.id}: ${c.pose}`); assert.ok(c.state ? P.tv.states[c.state] : c.on && c.glass !== undefined, s.id); if (c.line) assert.ok(words(c.line) <= 8, c.line); } }
const shows = () => new Set(Array.from({ length: 200 }, (_, i) => cosy.show('cat', (i + 0.5) / 200).id));
reset(); assert.ok(!shows().has('cat') && !shows().has('vox_ad')); state.friends.vox = { met: true, points: 5 }; assert.ok(shows().has('vox_ad'));

// 6. The shelf starts empty, then one trophy per skill and per circus cup; a lost show wins nothing. The frames: the two closest, only friends she has met.
reset(); assert.deepEqual([cosy.trophies(), cosy.closest()], [[], []], 'both empty in a new game');
state.cups = { jump: { puppy: { best: 1 } } }; assert.deepEqual(cosy.trophies(), []);
state.cups = { jump: { puppy: { best: 2 }, garden: { best: 3 } }, dig: { puppy: { best: 3 } }, circus: { ticket: { best: 2 }, bigtop: { best: 0 } } };
assert.deepEqual(cosy.trophies().map((t) => [t.circus, t.cups.length]), [[false, 2], [false, 1], [true, 1]]); assert.ok(cosy.trophies().every((t) => pic(t.img)));
state.friends = { gojo: { met: true, points: 20 }, jax: { met: true, points: 60 }, pomni: { met: false, points: 90 }, max: { met: true, points: 35 }, vox: { met: true, points: 0 } };
assert.deepEqual(cosy.closest(), ['jax', 'max']);
assert.equal(P.photos.frames.length, 2); assert.equal(P.trophies.boards.length, 2);

// 7. The rug: the carpets of the bedroom, and one can lie in both rooms.
reset(); assert.equal(decor.chosen('lounge', 'carpet'), 'carpet_rose'); assert.ok(decor.owns('carpet_rose'));
assert.deepEqual(decor.options('lounge', 'carpet').sort(), decor.options('bedroom', 'carpet').sort()); assert.ok(decor.options('lounge', 'carpet').length >= 3);
assert.ok(decor.choose('lounge', 'carpet', 'carpet_lilac') && decor.choose('bedroom', 'carpet', 'carpet_lilac')); assert.equal(decor.chosen('lounge', 'carpet'), 'carpet_lilac');
assert.ok(!decor.choose('lounge', 'carpet', 'carpet_nobody'), 'only what she owns');

// 8. The fairy lights and the frames' bottom half stay below the top bar on both phones, with Lara at home in the middle; the lights cover no frame and no shelf.
for (const [w, h] of SAFE.phones) {
  const v = viewOf(R, w, h), top = camY(v, R.home.y) + ((bars(v).top * v.H) / h - v.H / 2) / v.zoom;
  for (const l of R.walls) { const m = pic(l.img), half = (l.w * m.h) / m.w / 2; assert.ok(l.y - half >= top - 1, `lights at y ${l.y} on ${w}x${h}: the bar ends at ${Math.round(top)}`);
    for (const id of ['photos', 'trophies', 'binder']) { const [x0, y0, x1, y1] = P[id].box; assert.ok(l.x + l.w / 2 <= x0 || l.x - l.w / 2 >= x1 || l.y + half <= y0 || l.y - half >= y1, `lights over ${id}`); } }
}

// 9. Scenes: a TV step names a real screen picture, and nobody sits behind the tree or a friend's present (whichever piece stands there).
const inLounge = { vox: MEETINGS.vox.steps, viewer: QUEST_SCENES.vox_one_viewer.steps, evening: BIG_SCENES.grinch_evening.steps, movie: [GROUP_EVENTS.movie.first, ...GROUP_EVENTS.movie.again].flat(), home: [...HOME.start, ...HOME.drop, ...HOME.gifts] };
state.job.got = ['vox', 'gojo', 'jax']; for (const id of state.job.got) state.friends[id] = { met: true, points: 9 }; inLounge.job = presentJob.homeSteps('items/toy_ball');
for (const [n, steps] of Object.entries(inLounge)) for (const s of steps) { if (s.prop) assert.ok(s.prop === 'tv' && (s.state === null || P.tv.states[s.state]), `${n}: ${s.prop} ${s.state}`); if (s.up) assert.ok(P[s.up]?.seat, `${n}: up on ${s.up}`); }
const pieces = decorateOptions('lounge').filter((o) => /^(tree|friend)/.test(o.slotId)).map((o) => ({ ...o, y: R.slots[o.slotId].y, box: pieceBox(manifest, R, R.slots[o.slotId], FURNITURE[o.pieceId]) }));
for (const [n, seats] of [['movie', GROUP_EVENTS.movie.seats], ['home', HOME.seats]]) for (const [x, y] of seats) for (const p of pieces) assert.ok(!(p.y > y && p.box.y0 < y - 20 && x > p.box.x0 && x < p.box.x1), `${n}: seat ${x},${y} is behind ${p.pieceId} (${p.slotId})`);

console.log('Lounge test passed.');
