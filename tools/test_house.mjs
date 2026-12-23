// Kitchen and bathroom: the painted kitchen pieces (taps, open fridge, lit stove, table cut-out), nothing loose left of them, the tub and toilet out of Lara's way, the lounge cups' pictures, the v38 save.
// Plain Node: `node tools/test_house.mjs`. Run after touching the kitchen or bathroom in data/rooms.js or their furniture. (Overlaps, screen edges, bar and dock: tools/check_content.mjs.)
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {} };
const load = (p) => import(`../${p}`);
const { default: manifest } = await load('assets/manifest.js');
const { viewOf, pieceBox, decorateOptions } = await load('src/core/layout.js');
const { ROOMS } = await load('src/data/rooms.js');
const { FURNITURE, SLOT_TYPES } = await load('src/data/furniture.js');
const { SAFE } = await load('src/data/roomFit.js');
const { SHELF, TROPHY } = await load('src/data/cups.js');
const { CIRCUS_CUPS } = await load('src/data/circusCups.js');
const { paintedImages } = await load('src/scenes/roomPainted.js');
const pic = (key) => { const [g, n] = key.split('/'); return manifest[g]?.[n]; };
const K = ROOMS.kitchen, B = ROOMS.bathroom, P = K.painted;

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

// 3. The bathroom: tub under the window between door and nook, toilet inside the nook, and the whole floor in front of both (whichever piece stands there).
for (const o of decorateOptions('bathroom').filter((d) => /^(tub|toilet)$/.test(d.slotId))) {
  const b = pieceBox(manifest, B, B.slots[o.slotId], FURNITURE[o.pieceId]);
  assert.ok(B.floor.top >= b.y1 + 20, `${o.pieceId}: Lara could stand in it`);
  if (o.slotId === 'tub') assert.ok(b.x0 > B.exits.left.door.x + B.exits.left.door.w / 2 && b.x1 < 513, 'tub clear of the door and the nook');
  else assert.ok(b.x0 > 540 && b.x1 < 680 && b.y0 > 480, 'toilet fits the nook');
}
assert.ok(B.exits.left.spot[1] >= B.floor.top);

// 4. Every cup has its own little picture for the lounge shelf.
assert.deepEqual(Object.keys(SHELF), Object.keys(TROPHY));
const shelf = [...Object.values(SHELF), ...Object.values(CIRCUS_CUPS).map((c) => c.shelf)];
assert.equal(new Set(shelf).size, 7); for (const key of shelf) assert.ok(pic(key), key);

console.log('House test passed.');
