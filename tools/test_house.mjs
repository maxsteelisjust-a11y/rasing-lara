// Bedroom, kitchen and bathroom: the painted pieces (taps, open fridge, lit stove, table cut-out, foam in the tub, the toilet's seat), nothing loose left of them, Lara never inside a piece (also while she eats, drinks or goes to bed), the potty trip's lines, the lounge cups' pictures.
// Plain Node: `node tools/test_house.mjs`. Run after touching those rooms in data/rooms.js, their furniture or the potty trip. (Overlaps, screen edges, bar and dock: tools/check_content.mjs.)
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {} };
const load = (p) => import(`../${p}`);
const { default: manifest } = await load('assets/manifest.js');
const { viewOf, pieceBox, decorateOptions, laraH } = await load('src/core/layout.js');
const { ROOMS } = await load('src/data/rooms.js');
const { FURNITURE, SLOT_TYPES } = await load('src/data/furniture.js');
const { SAFE } = await load('src/data/roomFit.js');
const { SHELF, TROPHY } = await load('src/data/cups.js');
const { CIRCUS_CUPS } = await load('src/data/circusCups.js');
const { paintedImages } = await load('src/scenes/roomPainted.js');
const pic = (key) => { const [g, n] = key.split('/'); return manifest[g]?.[n]; };
const { POSES, SIZE } = await load('src/data/lara.js');
const { ECONOMY } = await load('src/data/economy.js');
const { SPEECH } = await load('src/data/speech.js');
const R0 = ROOMS.bedroom, K = ROOMS.kitchen, B = ROOMS.bathroom, P = K.painted;

// 1. The kitchen: the old loose pieces are gone, the painted ones do the same things, and every picture laid over the painting exists.
for (const id of ['fridge_rose', 'stove_cream', 'kitchen_table', 'stool_sage', 'stool_rose']) assert.ok(!FURNITURE[id], id);
for (const s of ['fridge', 'stove', 'table', 'stool']) assert.ok(!K.slots[s] && !SLOT_TYPES[s], s);
assert.deepEqual([P.fridge.tap, P.stove.tap, P.table.tap], ['fridge', 'cook', 'cook']);
for (const key of ['kitchen_fridge_open_day', 'kitchen_fridge_open_night', 'kitchen_stove_lit', 'kitchen_table_front_day', 'kitchen_table_front_night']) assert.ok(paintedImages(K).includes(`furniture/${key}`), key);
for (const key of paintedImages(K)) assert.ok(pic(key), key);

// 2. The fridge and stove are on screen from side to side on both phones with Lara at home, and no exit sign hangs over them.
for (const [w, h] of SAFE.phones) {
  const v = viewOf(K, w, h), x = Math.min(720 - v.halfW, Math.max(v.halfW, K.home.x));
  assert.ok(P.fridge.box[0] >= x - v.halfW && P.stove.box[2] <= x + v.halfW, `${w}x${h}`);
}
for (const ex of Object.values(K.exits)) for (const id of ['fridge', 'stove', 'table']) assert.ok(ex.sign[1] - 54 > P[id].box[3], `sign ${ex.label} over the ${id}`);
assert.ok(K.floor.top > P.fridge.box[3], 'she stands in front of the units');

// 2b. A friend's present stands whole on the screen in every room and corner, wherever Lara walks (the camera glides with her).
for (const [place, R] of Object.entries(ROOMS)) for (const [sid, slot] of Object.entries(R.slots || {})) if ((slot.type || sid) === 'friend') for (const [w, h] of SAFE.phones) {
  const v = viewOf(R, w, h);
  for (const [id, def] of Object.entries(FURNITURE)) if (def.slot === 'friend') { const b = pieceBox(manifest, R, slot, def); assert.ok(b.x0 >= 720 - v.halfW * 2 && b.x1 <= v.halfW * 2, `${id} is cut off in the ${place} (${sid}), ${w}x${h}: ${Math.round(b.x0)}..${Math.round(b.x1)}`); }
}

// 3. The bathroom: tub, toilet and corner pieces are painted in, the loose ones are gone, and the floor lies in front of the tub and toilet and ends before the towels.
for (const id of ['tub_rose', 'toilet_rose']) assert.ok(!FURNITURE[id], id);
for (const s of ['tub', 'toilet']) assert.ok(!B.slots[s] && !SLOT_TYPES[s], s);
assert.ok(!B.scenery, 'no loose corner plants');
const { tub, toilet } = B.painted;
assert.deepEqual([tub.tap, toilet.tap], ['bath', 'potty']);
for (const key of paintedImages(B)) assert.ok(pic(key), key);
assert.ok(paintedImages(B).includes('furniture/bathroom_tub_foam_night'));
for (const p of [tub, toilet]) assert.ok(B.floor.top >= p.box[3] + 20, 'Lara could stand in it');
for (const p of [tub, toilet]) assert.ok(p.stand[1] >= B.floor.top && p.stand[1] <= B.floor.bottom);
assert.ok(toilet.seat[0] > toilet.box[0] && toilet.seat[0] < toilet.box[2] && toilet.seat[1] > toilet.box[1] && toilet.seat[1] < toilet.box[3], 'she sits on it');
assert.ok(B.floor.bottom <= 1300, 'the painted towels start at y 1300');
assert.ok(tub.box[0] > B.exits.left.door.x + B.exits.left.door.w / 2 && tub.box[2] < toilet.box[0], 'tub between the door and the nook');

// 3b. The bathroom's rug: cream from the start and free for everyone, swapped like any rug, clear of the tub and of whatever stands in the corners; the whole room is on screen from side to side.
const rug = B.slots.carpet, rugY = [rug.y - rug.w * rug.tilt / 2, rug.y + rug.w * rug.tilt / 2];
assert.deepEqual([rug.default, FURNITURE[rug.default].unlock.start, rug.w, rug.tilt, rug.taper], ['carpet_cream', true, 600, R0.slots.carpet.tilt, R0.slots.carpet.taper]);
assert.ok(decorateOptions('bathroom').filter((o) => o.slotId === 'carpet').length >= 3);
assert.ok(rugY[0] > tub.stand[1] && rugY[0] > toilet.stand[1] && rugY[1] < 1300, 'between the tub and the painted towels');
for (const o of decorateOptions('bathroom').filter((d) => /^friend/.test(d.slotId))) { const b = pieceBox(manifest, B, B.slots[o.slotId], FURNITURE[o.pieceId]); assert.ok(b.y1 - Math.max(30, (b.y1 - b.y0) * 0.35) > rugY[1], `the rug runs under ${o.pieceId} (${o.slotId})`); }
for (const [w, h] of SAFE.phones) assert.ok(viewOf(B, w, h).halfW >= 350 && viewOf(B, w, h).halfW === viewOf(K, w, h).halfW, `the whole bathroom on ${w}x${h}`);

// 4. The bedroom: whichever bed, lamp or basket stands there, the middle of the floor stays open, and both ways out are free.
for (const [id, R] of Object.entries({ bedroom: R0, bathroom: B })) for (const ex of Object.values(R.exits)) {
  const [x, y] = ex.spot;
  assert.ok(x >= R.floor.left && x <= R.floor.right && y >= R.floor.top, `${id}: ${ex.label} spot`);
  for (const o of decorateOptions(id)) { const d = FURNITURE[o.pieceId], b = pieceBox(manifest, R, R.slots[o.slotId], d); assert.ok(SLOT_TYPES[d.slot].flat || !(x > b.x0 && x < b.x1 && y > b.y1 - Math.max(30, (b.y1 - b.y0) * 0.35) && y < b.y1 + 12), `${id}: ${o.pieceId} stands in the way to the ${ex.label}`); }
}
for (const o of decorateOptions('bedroom').filter((d) => d.slotId !== 'carpet')) {
  const b = pieceBox(manifest, R0, R0.slots[o.slotId], FURNITURE[o.pieceId]);
  assert.ok(!(b.x0 < 420 && b.x1 > 290 && b.y1 > 960 && b.y0 < 1200), `${o.pieceId} stands in the middle of the bedroom`);
}

// 5. Eating or drinking, she never stands in the other bowl.
for (const R of [R0, K]) {
  const box = (id) => pieceBox(manifest, R, R.slots[id], FURNITURE[R.slots[id].default]);
  for (const [mine, other, pose, dy] of [['food_bowl', 'water_bowl', 'eat', 2], ['water_bowl', 'food_bowl', 'lap', -4]]) {
    const s = R.slots[mine], p = POSES[pose], t = manifest.lara[pose], y = s.y + dy, w = p.h * SIZE.base * (t.w / t.h) * (laraH(R, y) / (POSES.idle.h * SIZE.base));
    const x = s.x - ((pose === 'lap' ? p.mouth[0] : p.bowl[0]) - 0.5) * w, o = box(other);
    assert.ok(x + w / 2 < o.x0 || x - w / 2 > o.x1 || Math.abs(y - o.y1) > 60, `${R.name}: she stands in the ${other} at the ${mine}`);
  }
}

// 6. The potty trip: taps only fill the bar, every stage has its own lines, and there are enough of them.
const T = ECONOMY.potty, S = SPEECH.potty;
assert.ok(T.taps >= 6 && T.taps <= 20 && T.stages[0].from === 0);
for (const k of [...T.stages.map((x) => x.say), 'coax', 'go', 'good', 'happy']) { assert.ok(S[k].length >= 4, k); for (const l of S[k]) assert.ok(l.split(/\s+/).length <= 12, l); }
const all = T.stages.flatMap((x) => S[x.say]);
assert.equal(new Set(all).size, all.length, 'no line twice');

// 7. Every cup has its own little picture for the lounge shelf.
assert.deepEqual(Object.keys(SHELF), Object.keys(TROPHY));
const shelf = [...Object.values(SHELF), ...Object.values(CIRCUS_CUPS).map((c) => c.shelf)];
assert.equal(new Set(shelf).size, 7); for (const key of shelf) assert.ok(pic(key), key);

console.log('House test passed.');
