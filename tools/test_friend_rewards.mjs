// The friends' presents (DESIGN §18.3, §18.4): a house piece at 4 hearts and a costume at 6, once each, old saves too, and the Friends' corners they stand in.
// Plain Node: `node tools/test_friend_rewards.mjs`. Run after touching data/presents.js, a present in data/furniture.js or data/accessories.js, or systems/decor.js.
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {} };
const { state, freshState, replaceState } = await import('../src/core/state.js');
const { bus } = await import('../src/core/bus.js');
const { friends } = await import('../src/systems/friends.js');
const { presents } = await import('../src/systems/presents.js');
const { decor } = await import('../src/systems/decor.js');
const { VISITORS } = await import('../src/data/visitors.js');
const { FURNITURE } = await import('../src/data/furniture.js');
const { ACCESSORIES } = await import('../src/data/accessories.js');
const { liveIds } = await import('../src/core/content.js');

const reset = () => { replaceState(freshState()); state.clock.day = 20; };
const meet = (who, points = 0) => { state.friends[who] = { ...friends.of(who), met: true, points }; };
const owned = () => [...state.bag.furniture, ...state.bag.accessories];
const WHO = liveIds(VISITORS);

// 1. Fourteen presents, two per friend, and a new game owns none of them.
reset();
assert.equal(WHO.length, 7); assert.equal(presents.list.length, 14);
assert.ok(presents.list.every((p) => !owned().includes(p.id)), 'nothing owned at the start');

// 2. Each comes exactly when its hearts are reached, with two lines and one reveal, and never twice; hearts, quests and card gifts are as before.
for (const who of WHO) {
  const [piece, costume] = presents.list.filter((p) => p.who === who);
  reset(); meet(who, 39);
  const got = friends.addPoints(who, 1).filter((s) => s.finds.some((f) => f.kind === 'present'));
  assert.deepEqual(got.map((s) => [s.hearts, s.finds, s.lines.length]), [[4, [{ kind: 'present', id: piece.id }], 2]], `${who} gives ${piece.id} at 4 hearts`);
  assert.ok(decor.owns(piece.id) && !owned().includes(costume.id));
  assert.ok(!friends.addPoints(who, 19).some((s) => s.finds.some((f) => f.kind === 'present')), 'nothing at 5 hearts');
  assert.deepEqual(friends.addPoints(who, 1).flatMap((s) => s.finds).filter((f) => f.kind === 'present').map((f) => f.id), [costume.id], `${who} gives ${costume.id} at 6 hearts`);
  assert.ok(!friends.addPoints(who, 40).some((s) => s.finds.some((f) => f.kind === 'present')), 'never again');
  assert.deepEqual(state.presents.tell, [], 'said on the spot');
  assert.equal(new Set(owned()).size, owned().length, 'no doubles');
}

// 3. An old save: everything owed comes at once, silently (one event, one save), and each friend says their words later, one present a chat, without a reveal.
reset(); for (const who of WHO) meet(who, 100);
let events = 0; bus.on('presents:owed', (l) => { events++; assert.equal(l.length, 14); });
friends.init(); friends.init();
assert.equal(events, 1, 'one message, once'); assert.ok(presents.list.every((p) => owned().includes(p.id)));
const told = [1, 2, 3].map(() => { state.clock.day++; return friends.chat('gojo').scenes.filter((s) => s.present); });
assert.deepEqual(told.map((l) => l.map((s) => s.present)), [['star_lantern'], ['blindfold_ribbon'], []]);
assert.ok(told.flat().every((s) => s.finds.length === 0 && s.lines.length === 2));
reset(); meet('jax', 100); state.friends.jax.met = false; assert.deepEqual(presents.catchUp(), [], 'nothing from somebody she never met');

// 4. The Friends' corners: empty until Daddy puts something there, one piece in one corner at a time, and they can be emptied. Other slots work as always.
reset(); meet('gojo', 60); meet('jax', 0); presents.catchUp();
const swaps = []; bus.on('decor:changed', (e) => swaps.push([e.room, e.slot, e.id]));
assert.equal(decor.chosen('bedroom', 'friend_left'), null);
assert.deepEqual(decor.options('bedroom', 'friend_left'), ['star_lantern', 'prank_crate'], 'only the pieces of friends she knows');
assert.ok(!decor.choose('bedroom', 'friend_left', 'prank_crate'), 'not owned yet');
assert.ok(decor.choose('bedroom', 'friend_left', 'star_lantern')); assert.equal(decor.chosen('bedroom', 'friend_left'), 'star_lantern');
assert.ok(decor.choose('lounge', 'friend_right', 'star_lantern'));
assert.deepEqual([decor.chosen('bedroom', 'friend_left'), decor.chosen('lounge', 'friend_right')], [null, 'star_lantern'], 'moved, not copied');
assert.ok(decor.choose('lounge', 'friend_right', null)); assert.equal(decor.chosen('lounge', 'friend_right'), null);
assert.deepEqual(swaps, [['bedroom', 'friend_left', 'star_lantern'], ['bedroom', 'friend_left', null], ['lounge', 'friend_right', 'star_lantern'], ['lounge', 'friend_right', null]]);
assert.ok(!decor.choose('bedroom', 'bed', null) && decor.chosen('bedroom', 'bed'), 'a bed cannot be left out');
assert.ok(Object.values(FURNITURE).filter((f) => f.slot === 'friend').length === 7 && Object.values(ACCESSORIES).filter((a) => a.unlock?.visitor).every((a) => a.slot === 'head'));

console.log('Friend rewards test passed');
