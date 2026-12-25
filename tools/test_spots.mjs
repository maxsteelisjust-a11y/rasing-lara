// Lara's own spots in the bedroom, kitchen and bathroom (the lounge's: tools/test_lounge.mjs), the steps of every spot, the cookie jar, asking, and the gentle rhythm of her day (door asks).
// Plain Node: `node tools/test_spots.mjs`. Run after touching data/homeSpots.js, systems/cosy.js or `painted` / exits in data/rooms.js.
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {} };
const load = (p) => import(`../${p}`);
const { default: manifest } = await load('assets/manifest.js');
const { state, freshState, replaceState } = await load('src/core/state.js');
const { sanitize } = await load('src/core/saveClean.js');
const { bus } = await load('src/core/bus.js');
const { pieceBox, decorateOptions, laraH, overlap } = await load('src/core/layout.js');
const { cosy } = await load('src/systems/cosy.js');
const { ROOMS, HOUSE } = await load('src/data/rooms.js');
const { FURNITURE, SLOT_TYPES } = await load('src/data/furniture.js');
const { HOME_SPOTS, WISHES, RHYTHM, ASK } = await load('src/data/homeSpots.js');
const { POSES } = await load('src/data/lara.js');
const { NEEDS } = await load('src/data/needs.js');
const { paintedImages } = await load('src/scenes/roomPainted.js');
const { ACTS } = await load('src/scenes/spotActs.js');

const at = (h) => { state.clock.minutes = h * 60; }, words = (s) => s.split(/\s+/).length;
const reset = (h = 11) => { replaceState(freshState()); state.clock.day = 10; at(h); for (const k of Object.keys(state.lara.needs)) state.lara.needs[k] = 90; };
const picks = (room, h) => { at(h); return cosy.choices(room).sort(); };
const lines = (id, daddy) => cosy.steps(id, daddy, 0).flatMap((s) => s.line || []).join(' ');
reset();

// 1. Every spot asked for is there, in one room only; taps that belong to something else still do.
assert.deepEqual(Object.keys(ROOMS.bedroom.painted), ['bed_window', 'bed_shelf', 'bed_moons']);
for (const id of ['cookie_jar', 'sink', 'stove', 'cushion']) assert.ok(ROOMS.kitchen.painted[id] && HOME_SPOTS[id], id);
for (const id of ['tub', 'towels', 'bath_window', 'rug']) assert.ok(ROOMS.bathroom.painted[id] && HOME_SPOTS[id], id);
const WITH = Object.keys(ROOMS).filter((r) => Object.keys(ROOMS[r].painted || {}).some((id) => HOME_SPOTS[id]));   // the house, the park (its training tunnel) and Mahito's burrow
assert.deepEqual(WITH.filter((r) => !HOUSE.includes(r)), ['park', 'mahito_burrow']);
for (const id of Object.keys(HOME_SPOTS)) assert.equal(WITH.filter((r) => ROOMS[r].painted[id]).length, 1, `${id} belongs to one room`);
assert.deepEqual(['fridge', 'stove', 'table'].map((id) => ROOMS.kitchen.painted[id].tap), ['fridge', 'cook', 'cook']);
assert.deepEqual(['tub', 'toilet'].map((id) => ROOMS.bathroom.painted[id].tap), ['bath', 'potty']);
assert.equal(ROOMS.bedroom.slots.bed.tap, 'bed');

// 2. Every step of every spot can be played: real poses, acts and pictures; lines short, two or three (or more) per spot; small gains, never coins.
for (const [id, s] of Object.entries(HOME_SPOTS)) {
  const p = WITH.map((r) => ROOMS[r].painted[id]).find(Boolean), lists = [s, ...(s.instead || [])].flatMap((v) => [v.steps, v.daddy, ...(v.own || [])]).filter(Boolean);
  if (!s.show) assert.ok(s.own && (s.daddy || p.tap), `${id}: something for each`);
  const said = lists.flat().flatMap((st) => [...(st.line || []), ...(st.host || []), ...(st.ask || []).flatMap((w) => WISHES[w].line)]);
  if (!s.show) assert.ok(new Set(said).size >= 2, `${id}: lines`);
  for (const l of said) assert.ok(l.length <= 110, `does not fit a small bubble: ${l}`);
  for (const st of lists.flat()) {
    assert.ok(st.cuddle || st.ask || (st.go && p.along) || (st.act && !st.pose) || (POSES[st.pose] && st.ms), `${id}: ${JSON.stringify(st)}`);
    if (st.act) assert.ok(ACTS[st.act], `${id}: ${st.act}`);
    if (['splash', 'bubble'].includes(st.act) || st.ask) assert.ok(p.at, `${id}: at`);
    if (st.act === 'birds') assert.ok(p.glass); if (st.act === 'twinkle') assert.ok(p.spots.length >= 3);
    for (const w of st.ask || []) assert.ok(WISHES[w] && (w === 'treat' || ACTS[w]), w);
  }
  for (const [k, v] of Object.entries(s.gain || {})) assert.ok(NEEDS[k] && v > 0 && v <= 4, `${id}: gain ${k}`);
}
for (const w of Object.values(WISHES)) { for (const l of [...w.line, ...(w.thanks || []), ...(w.none || [])]) assert.ok(words(l) <= 12, l); for (const v of Object.values(w.gain || {})) assert.ok(v <= 4); }
for (const r of ['bedroom', 'kitchen', 'bathroom', 'park', 'mahito_burrow']) for (const key of paintedImages(ROOMS[r])) { const [g, n] = key.split('/'); assert.ok(manifest[g]?.[n], key); }

// 3. Where she stands: on the floor, never inside a piece (whatever Daddy puts there; with a friend's present in the corner she stands aside), and never over an exit sign, also not while she asks at a door.
const stands = (R) => decorateOptions(Object.keys(ROOMS).find((k) => ROOMS[k] === R)).filter((o) => !SLOT_TYPES[FURNITURE[o.pieceId].slot].flat)
  .map((o) => ({ ...o, box: pieceBox(manifest, R, R.slots[o.slotId], FURNITURE[o.pieceId]) }));
const inside = ([x, y], b) => x > b.x0 && x < b.x1 && y < b.y1 + 12 && y > b.y1 - Math.max(30, (b.y1 - b.y0) * 0.35);
const signOf = (ex) => { const [x, y] = ex.sign || [ex.door.x, ex.door.y + ex.door.h * 0.18]; return { x0: x - 66, x1: x + 66, y0: y - 23, y1: y + 17 }; };
for (const r of WITH) {
  const R = ROOMS[r], f = R.floor, pieces = stands(R);
  const check = (what, pt, aside) => {
    assert.ok(pt[0] >= f.left && pt[0] <= f.right && pt[1] >= f.top && pt[1] <= f.bottom, `${r}: ${what} is on the floor`);
    for (const p of pieces) assert.ok(!inside(pt, p.box) || p.slotId === aside, `${r}: ${what} is inside ${p.pieceId} (${p.slotId})`);
    const h = laraH(R, pt[1]), me = { x0: pt[0] - h * 0.45, x1: pt[0] + h * 0.45, y0: pt[1] - h, y1: pt[1] };
    for (const ex of Object.values(R.exits)) assert.ok(!overlap(me, signOf(ex)), `${r}: ${what} covers the sign to the ${ex.label}`);
  };
  for (const [id, p] of Object.entries(R.painted)) if (HOME_SPOTS[id]) { check(id, p.stand, p.beside?.slot); if (p.beside) check(`${id} (aside)`, p.beside.stand); if (p.along) check(`${id} (along)`, p.along); }
  if (HOUSE.includes(r)) for (const side of new Set(RHYTHM.filter((x) => x.room && x.room !== r).map((x) => cosy.wayTo(r, x.room)))) check(`asking at the ${side}`, R.exits[side].ask);
}
const K = ROOMS.kitchen.painted, seat = cosy.place('kitchen', 'cushion');
assert.ok(K.cushion.seat[0] > K.cushion.box[0] && K.cushion.seat[0] < K.cushion.box[2] && seat.front === K.table.front.y, 'on the cushion, in front of the table');
assert.equal(cosy.place('lounge', 'sofa').front, 0);

// 4. By herself: the right things at the right time.
assert.deepEqual(picks('bedroom', 11), ['bed_moons', 'bed_shelf', 'bed_window']);
assert.deepEqual(picks('kitchen', 11), ['cookie_jar', 'sink'], 'full tummy, nothing cooked');
state.lara.needs.hunger = 50; assert.ok(picks('kitchen', 11).includes('cushion'), 'she waits for food');
bus.emit('cook:end', 'pancakes'); assert.ok(picks('kitchen', 11).includes('stove'), 'the oven smells');
at(12); assert.ok(cosy.weight('stove') > cosy.weight('cookie_jar') + cosy.weight('sink')); at(14); assert.ok(!cosy.choices('kitchen').includes('stove'), 'the smell is gone');
assert.deepEqual(picks('bathroom', 11), ['bath_window', 'rug', 'towels', 'tub']);
at(11); assert.match(lines('bed_window', true), /bird/); at(21); assert.match(lines('bed_window', true), /moon/); assert.match(lines('bed_window', false), /moon/);
at(11); assert.match(lines('tub', false), /bubble/i); state.lara.needs.hygiene = 30; assert.match(lines('tub', false), /I see no tub/);

// 5. One cookie a game day; after that the jar stays shut and she begs anyway.
reset(); assert.ok(cosy.jarOpen()); assert.ok(cosy.steps('cookie_jar', true).some((s) => s.ask)); assert.match(cosy.now('cookie_jar').note, /Tap the jar again/);
const coins = state.daddy.coins; assert.ok(cosy.takeCookie()); assert.ok(!cosy.takeCookie() && !cosy.jarOpen());
for (const byDaddy of [true, false]) { const st = cosy.steps('cookie_jar', byDaddy); assert.ok(!st.some((s) => s.ask) && st.some((s) => s.pose === 'paw')); } assert.match(cosy.now('cookie_jar').note, /tomorrow/);
state.clock.day++; assert.ok(cosy.jarOpen(), 'a new day, a new cookie'); assert.equal(state.daddy.coins, coins, 'no coins');
state.cookie.day = 'x'; sanitize(); assert.equal(state.cookie.day, 0); replaceState({ ...freshState(), cosy: { rug: { n: 2, day: 1 } } }); sanitize(); assert.ok(state.cosy.rug, 'habits for the new spots are kept');

// 6. The rhythm: stretch and window in the morning, kitchen at mealtimes, lounge in the evening, bedroom when sleepy.
const now = (h, needs = {}) => { reset(h); Object.assign(state.lara.needs, needs); return cosy.rhythm()?.id; };
assert.deepEqual([now(8), now(11), now(16)], ['morning', undefined, undefined]);
assert.deepEqual([now(9.5, { hunger: 60 }), now(12.5, { hunger: 60 }), now(18, { hunger: 60 }), now(12.5)], ['meal', 'meal', 'meal', undefined], 'not on a full tummy');
assert.deepEqual([now(20), now(21.5), now(14, { energy: 20 })], ['evening', 'bedtime', 'sleepy']);
reset(8); for (const [r, id] of [['bedroom', 'bed_window'], ['lounge', 'window'], ['bathroom', 'bath_window']]) { assert.equal(cosy.steps(id, false, 0)[0].pose, 'stretch'); assert.notEqual(cosy.steps(id, true, 0)[0].pose, 'stretch'); assert.ok(cosy.weight(id) >= Math.max(...cosy.choices(r).map((k) => cosy.weight(k))), `${id} first in the morning`); }

// 7. Asking at a door: the way there, at most twice, an hour apart; no asking when she is there already or out of the house.
assert.deepEqual([cosy.wayTo('bedroom', 'kitchen'), cosy.wayTo('bathroom', 'bedroom'), cosy.wayTo('kitchen', 'bathroom'), cosy.wayTo('lounge', 'kitchen')], ['right', 'left', 'right', 'right']);
for (const r of RHYTHM) if (r.room) { assert.ok(HOUSE.includes(r.room) && r.ask.length >= 2, r.id); for (const l of r.ask) assert.ok(words(l) <= 12, l); }
reset(19.2); assert.equal(cosy.wish('lounge'), null); assert.equal(cosy.wish('park'), null); assert.deepEqual([cosy.wish('bathroom').to, cosy.wish('bathroom').exit], ['lounge', 'left']);
cosy.askedFor('evening'); assert.equal(cosy.wish('kitchen'), null, 'not again at once'); state.clock.minutes += ASK.again; assert.ok(cosy.wish('kitchen')); cosy.askedFor('evening'); state.clock.minutes = 1259; assert.equal(cosy.wish('kitchen'), null, 'twice is enough');
state.clock.day++; state.clock.minutes = 1160; assert.ok(cosy.wish('kitchen'), 'a new evening');

console.log('Spots test passed.');
