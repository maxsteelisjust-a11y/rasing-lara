// Close friends (docs/FRIENDS_PLAN.md): the 6-heart quests, the closer talk and the 8 / 10 heart scenes: one a game day, in order, never missed, old saves included.
// Plain Node: `node tools/test_close_friends.mjs`. Run after touching data/closeFriends.js, closeScenes.js, bigScenes.js, systems/bigScenes.js or friends.js.
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {} };   // systems/skills.js can start a minigame; the rules under test never do
const { state, freshState, replaceState } = await import('../src/core/state.js');
const { friends } = await import('../src/systems/friends.js');
const { bigScenes } = await import('../src/systems/bigScenes.js');
const { guests } = await import('../src/systems/guests.js');
const { VISITORS, FRIENDSHIP } = await import('../src/data/visitors.js');
const { CLOSE_QUESTS, CLOSER, LATER_QUESTS } = await import('../src/data/closeFriends.js');
const { BIG_SCENES } = await import('../src/data/bigScenes.js');
const { ECONOMY } = await import('../src/data/economy.js');

bigScenes.init();
const SEVEN = ['gojo', 'mahito', 'vox', 'pierrot', 'pomni', 'jax', 'smg4'];
const THEIRS = Object.keys(BIG_SCENES).filter((id) => SEVEN.includes(BIG_SCENES[id].who));   // the Grinch's two: tools/test_christmas.mjs
const chain = (id) => VISITORS[id].quests.length;
/** Everybody met, with these hearts, their older quests done. */
const reset = (hearts, day = 20) => {
  replaceState(freshState());
  state.clock.day = day;
  state.bakery.stars = 5; state.bakery.shifts = 9;
  for (const id of SEVEN) Object.assign(friends.of(id), { met: true, points: hearts * FRIENDSHIP.perHeart, quest: VISITORS[id].quests.indexOf(CLOSE_QUESTS[id]), scenes: [2, 4, 6] });
};
assert.deepEqual(Object.keys(CLOSE_QUESTS).sort(), [...SEVEN, 'grinch'].sort(), 'all seven have a quest, and the Grinch his (tools/test_christmas.mjs)');

// 1. The 6-heart quest is the last of the chain but for Jax's one more (a save remembers a number), pays coins and friendship only, and waits for 6 hearts.
for (const id of SEVEN) {
  assert.deepEqual(VISITORS[id].quests.slice(-2).filter((q) => q === CLOSE_QUESTS[id] || q === LATER_QUESTS[id]), [CLOSE_QUESTS[id], LATER_QUESTS[id]].filter(Boolean), `${id}: at the end`);
  assert.deepEqual(Object.keys(CLOSE_QUESTS[id].reward).sort(), ['coins', 'points'], `${id}: coins and friendship only`);
  assert.equal(CLOSE_QUESTS[id].need.dig, undefined, 'no digging again');
  reset(5.9); assert.equal(friends.questState(id), null, `${id}: not before 6 hearts`);
  assert.match(friends.held(id), /6 ♥/);
  reset(6); assert.equal(friends.questState(id), 'new', `${id}: at 6 hearts`);
  reset(10); friends.of(id).quest = 0; assert.notEqual(friends.quest(id)?.id, CLOSE_QUESTS[id].id, 'the older quests come first');
}
// Jax's one more: for an old save that had finished his chain too, on another day than the 6-heart quest, in the park; it neither opens nor blocks a big scene.
reset(8); state.friends.jax.quest--; for (let i = 0; i < FRIENDSHIP.quests; i++) { friends.accept('jax'); friends.complete('jax'); } assert.equal(friends.questState('jax'), null, 'two quests a day');
state.clock.day++; assert.equal(friends.quest('jax').id, 'jax_landing'); assert.equal(bigScenes.due('jax'), bigScenes.owed('jax')); assert.ok(bigScenes.due('jax'), 'the 8-heart scene does not wait for it');
friends.accept('jax'); assert.equal(friends.visiting('park'), 'jax'); state.place = 'park'; assert.equal(friends.questState('jax'), 'ready'); assert.equal(friends.sceneAt('jax'), 'park');
friends.complete('jax'); assert.ok(bigScenes.due('jax'), 'nor is today spent'); assert.equal(friends.quest('jax'), null);
// 2. Each need.
reset(6); for (const id of SEVEN) friends.accept(id);
const st = (id) => friends.questState(id);
assert.ok(SEVEN.every((id) => st(id) === 'active'), 'nothing is done before Lara does it');
state.skills.come.level = 2; assert.equal(st('gojo'), 'ready');
state.skills.jump.level = 2; assert.equal(st('smg4'), 'ready');
for (const [id, place] of [['vox', 'lounge'], ['pierrot', 'circus_willow_bridge'], ['jax', 'circus_lantern_lane']]) { assert.equal(friends.visiting(place), id); state.place = place; assert.equal(st(id), 'ready'); state.place = 'bedroom'; assert.equal(st(id), 'active'); }
friends.pickUp('mahito', 0); friends.pickUp('mahito', 0); friends.pickUp('mahito', 2); assert.equal(st('mahito'), 'active', 'the same duck counts once');
friends.pickUp('mahito', 1); assert.equal(st('mahito'), 'ready');
friends.tally('act', { game: 'juggle', stars: 1 }); friends.tally('act', { game: 'hats', stars: 3 }); assert.equal(st('pomni'), 'active', 'one star, or Jax’s act, is not enough');
friends.tally('act', { game: 'juggle', stars: 2 }); assert.equal(st('pomni'), 'ready');
reset(6); friends.tally('act', { game: 'juggle', stars: 3 }); friends.accept('pomni'); assert.equal(st('pomni'), 'active', 'only shows while the quest runs count');
reset(6); delete state.friends.pomni; assert.equal(st('jax'), null, 'Jax waits until Pomni is met');
reset(6); state.bakery.stars = 0; assert.equal(st('pomni'), null, 'Pomni waits until her act can be open');

// 3. Finishing: a new heart, coins, and today's big moment is spent.
reset(7); friends.accept('gojo'); const coins = state.daddy.coins;
friends.complete('gojo');
assert.equal(state.daddy.coins, coins + 40); assert.equal(friends.hearts('gojo'), 8);
assert.ok(bigScenes.owed('gojo') && !bigScenes.due('gojo'), 'the 8-heart scene waits until tomorrow');
state.clock.day++; assert.equal(bigScenes.due('gojo'), 'gojo_quiet');

// 4. The scenes wait for the quest, for the hearts, and for each other.
reset(10); assert.ok(SEVEN.every((id) => !bigScenes.owed(id)), 'no scene before the 6-heart quest');
const close = () => SEVEN.forEach((id) => { state.friends[id].quest = chain(id); });
for (const [hearts, want] of [[7.9, null], [8, 8], [9.9, 8], [10, 8]]) { reset(hearts); close(); for (const id of SEVEN) assert.equal(BIG_SCENES[bigScenes.due(id)]?.hearts ?? null, want, `${id} at ${hearts}`); }
state.stories.seen = ['gojo_quiet']; assert.equal(bigScenes.due('gojo'), 'gojo_race');
reset(9); close(); state.stories.seen = ['gojo_quiet']; assert.equal(bigScenes.due('gojo'), null, '10 waits for 10 hearts');

// 5. An old save with every heart: fourteen scenes on fourteen different days, 8 always before 10, none missed, none twice.
reset(10); close();
const seen = []; let before = state.daddy.coins;
for (let day = 21; day <= 60; day++) {
  state.clock.day = day;
  const due = SEVEN.map((id) => bigScenes.due(id)).filter(Boolean);
  if (!due.length) continue;
  const id = due[Math.floor(Math.random() * due.length)];
  assert.ok(bigScenes.finish(id) > 0); seen.push(id);
  assert.ok(SEVEN.every((who) => !bigScenes.due(who)), 'one a day for everybody together');
  assert.equal(bigScenes.finish(id), 0, 'never paid twice');
}
assert.deepEqual([...seen].sort(), THEIRS.sort()); assert.equal(state.clock.day, 60);
for (const id of SEVEN) assert.ok(seen.findIndex((s) => BIG_SCENES[s].who === id && BIG_SCENES[s].hearts === 8) < seen.findIndex((s) => BIG_SCENES[s].who === id && BIG_SCENES[s].hearts === 10), `${id}: 8 before 10`);
assert.equal(state.daddy.coins - before, 7 * (ECONOMY.stories[8] + ECONOMY.stories[10]));

// 6. Where: each one can really be reached at some hour, only where that friend is (never while they are in town).
for (const id of THEIRS) {
  reset(10); close(); state.stories.seen = Object.keys(BIG_SCENES).filter((x) => x !== id);
  const { who } = BIG_SCENES[id], place = bigScenes.place(id); let hours = 0;
  for (let h = 0; h < 24; h += 0.5) {
    state.clock.minutes = h * 60; state.place = place;
    const here = bigScenes.here(place);
    if (here.length) { hours += 0.5; assert.deepEqual(here, [id]); assert.ok(!guests.may(who), `${id}: not while ${who} is in town`); }
    assert.deepEqual(bigScenes.here('kitchen'), []);
  }
  assert.ok(hours >= 4, `${id} can be played ${hours} hours a day`);
}

// 7. Closer talk: three lines of their own and those about the others, only from 6 hearts, and names only once met.
for (const id of SEVEN) {
  const texts = CLOSER[id].flatMap((l) => [l.text, l.words]).filter(Boolean), said = () => friends.voice(id, VISITORS[id].lines.chat).filter((l) => texts.includes(l)).length;
  const all = CLOSER[id].length; assert.ok(all >= 3 && CLOSER[id].some((l) => !l.needs), `${id}: something of their own`);
  reset(5); assert.equal(said(), 0, `${id}: silent about it at 5 hearts`);
  reset(6); state.friends.grinch = { met: true, points: 0, from: 0, quest: 0 }; assert.equal(said(), all, `${id}: all of them at 6 hearts`);
  for (const other of [...SEVEN, 'grinch']) if (other !== id) delete state.friends[other];
  assert.equal(said(), all - CLOSER[id].filter((l) => l.needs).length, `${id}: no names of strangers`);
}
console.log('Close friends OK: 7 quests, 14 scenes on 14 days, closer talk from 6 hearts.');
