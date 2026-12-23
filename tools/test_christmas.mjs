// Christmas: The Present Job (docs/REFINE_PLAN.md §2): the dates, three a day, any order, few friends, rewards once, finishing after the season, old saves, and who stands where.
// Plain Node: `node tools/test_christmas.mjs`. Run after touching data/seasons.js, data/presentJob.js, systems/presentJob.js, ECONOMY.presentJob or a friend's spot.
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {} };
const { state, freshState, replaceState } = await import('../src/core/state.js');
const { sanitize } = await import('../src/core/saveClean.js');
const { seasons } = await import('../src/systems/seasons.js');
const { friends } = await import('../src/systems/friends.js');
const { meetings } = await import('../src/systems/meetings.js');
const { presentJob: job } = await import('../src/systems/presentJob.js');
const { groupEvents } = await import('../src/systems/groupEvents.js');
const { nextSteps } = await import('../src/systems/nextSteps.js');
const { places } = await import('../src/systems/places.js');
const { decor } = await import('../src/systems/decor.js');
const { standOf, restOf } = await import('../src/systems/stands.js');
const { VISITORS } = await import('../src/data/visitors.js');
const { ACTORS } = await import('../src/data/meetings.js');
const { JOBS } = await import('../src/data/presentJob.js');
const { ROOMS } = await import('../src/data/rooms.js');
const { battles } = await import('../src/systems/battles.js');
const { bigScenes } = await import('../src/systems/bigScenes.js');
const { playGame, endToday } = await import('../src/systems/playShow.js');
const { FOES } = await import('../src/data/duelFoes.js');
const { PLAY_GAMES } = await import('../src/data/playGames.js');
const { ECONOMY } = await import('../src/data/economy.js');

const E = ECONOMY.presentJob, ALL = Object.keys(JOBS);
const date = (m, d, y = 2026) => { seasons.today = () => new Date(y, m - 1, d, 12); };
const reset = (who = []) => { replaceState(freshState()); state.clock.day = 20; for (const id of who) friends.of(id).met = true; };
const hire = () => { assert.ok(meetings.dueHere('park').includes('grinch_job'), 'he waits in the park'); return meetings.finish('grinch_job'); };
const has = (id) => state.bag.accessories.includes(id) || state.bag.furniture.includes(id);
const pts = (id) => state.friends[id].points;

// 1. The dates: 20 December to 6 January, every year; counting from the 24th.
for (const [m, d, on, count] of [[12, 19, false, false], [12, 20, true, false], [12, 23, true, false], [12, 24, true, true], [12, 31, true, true], [1, 1, true, true], [1, 6, true, true], [1, 7, false, false], [7, 1, false, false]]) {
  date(m, d); assert.equal(seasons.active('christmas'), on, `${d}.${m}. season`); assert.equal(seasons.sceneOpen('christmas'), count, `${d}.${m}. counting`);
}
date(12, 20, 2027); assert.ok(seasons.active('christmas'), 'and next year');

// 2. Who is in the park: the Job in the season, the bench outside it; never both. Unmet in time: the bench now, the Job next Christmas, even though she knows him by then.
date(12, 19); reset(); assert.deepEqual(meetings.dueHere('park').filter((id) => id.startsWith('grinch')), ['grinch_bench']);
date(12, 20); reset(['gojo']); assert.equal(job.stage(), 'hire'); assert.ok(nextSteps().some((s) => s.id === 'job_hire'));
state.stats.digs = 99; assert.ok(!meetings.dueHere('park').includes('grinch_bench'), 'no bench at Christmas');
date(1, 7, 2027); assert.equal(job.stage(), null); assert.ok(!meetings.dueHere('park').includes('grinch_job'));
friends.of('grinch').met = friends.of('max').met = true; state.friends.grinch.points = 25; state.meetings.done.push('grinch_bench');
date(12, 21, 2027); const again = hire(); assert.equal(again.again, undefined); assert.equal(pts('grinch'), 35); assert.ok(job.stage() === 'take');

// 3. The whole job with all seven, in any order: three a day, one Santa hat, the scarf at the third, the rest at the end.
date(12, 20); reset(ALL); const coins0 = state.daddy.coins;
assert.ok(!has('santa_hat') && !has('winter_scarf') && !has('reindeer_antlers') && !has('tree_christmas'), 'nothing of it in a new game');
hire(); assert.ok(has('santa_hat')); assert.deepEqual([pts('grinch'), pts('max')], [10, 10]);
assert.deepEqual(job.left(), ALL); assert.ok(!job.can('baker'));
const order = [...ALL].reverse(), before = Object.fromEntries(ALL.map((id) => [id, pts(id)]));
order.forEach((id, i) => {
  if (i && i % E.perDay === 0) { assert.equal(job.stage(), 'tomorrow'); assert.equal(job.take(id), null, 'not a fourth'); state.clock.day++; }
  const r = job.take(id); assert.deepEqual([r.n, r.of, r.scarf], [i + 1, 7, i + 1 === 3]); assert.equal(job.take(id), null, 'not twice');
  assert.equal(has('winter_scarf'), i >= 2);
});
assert.ok(ALL.every((id) => pts(id) === before[id] + E.friend)); assert.equal(pts('max'), 10 + 7 * E.each);
date(12, 23); assert.equal(job.stage(), 'wait'); assert.ok(job.ask()[0]); date(12, 24); assert.equal(job.stage(), 'turn');
assert.deepEqual(job.finish(), { coins: 0, scenes: [] }, 'not before he has counted');
job.turn(); assert.equal(job.stage(), 'home');
const r = job.finish(); assert.equal(r.coins, E.coins); assert.equal(state.daddy.coins, coins0 + 20 + E.coins); assert.equal(pts('grinch'), 10 + 7 * E.each + E.end);
assert.ok(has('reindeer_antlers') && has('tree_christmas')); assert.equal(job.stage(), 'over'); assert.equal(job.finish().coins, 0, 'paid once');
assert.ok(decor.choose('lounge', 'tree', 'tree_christmas') && decor.chosen('lounge', 'tree') === 'tree_christmas');
date(12, 20, 2027); assert.equal(job.stage(), 'over'); assert.ok(!meetings.dueHere('park').includes('grinch_job'), 'once per save');

// 4. Few friends: nobody = the bread alone; one = that friend and the bread; two = no bread. All get every reward. The bread hangs where she can reach it.
for (const [who, want] of [[[], ['baker']], [['gojo'], ['gojo', 'baker']], [['gojo', 'pierrot'], ['gojo', 'pierrot']]]) {
  for (const day of [1, 20]) {
    date(12, 24); reset(who); state.clock.day = day; hire(); assert.deepEqual(job.left(), want);
    assert.equal(job.bakerPlace(), places.open('town') ? 'town' : 'park');
    for (const id of want) assert.ok(job.take(id)); assert.equal(job.stage(), 'turn'); job.turn(); job.finish();
    assert.ok(['santa_hat', 'winter_scarf', 'reindeer_antlers', 'tree_christmas'].every(has), `${who.length} friends: every reward`);
    assert.equal(new Set(state.bag.accessories).size, state.bag.accessories.length);
  }
}
reset(['gojo']); friends.of('pomni').met = true; state.friends.pomni.from = 21; hire(); assert.deepEqual(job.left(), ['gojo', 'baker'], 'somebody who only comes tomorrow is not asked yet');
job.take('baker'); state.clock.day = 21; assert.deepEqual(job.left(), ['gojo', 'pomni'], 'a new friend joins in');

// 5. Begun in time, finished whenever: after 6 January nothing is locked, and there is no waiting for the 24th.
date(1, 6, 2027); reset(['gojo', 'jax']); hire(); date(1, 7, 2027); assert.equal(job.stage(), 'take');
job.take('gojo'); job.take('jax'); assert.equal(job.stage(), 'turn'); job.turn(); date(3, 3, 2027); assert.equal(job.stage(), 'home'); assert.equal(job.finish().coins, E.coins);
date(12, 20); reset(['gojo', 'jax']); hire(); job.take('gojo'); job.take('jax'); assert.equal(job.stage(), 'wait'); date(11, 1, 2027); assert.equal(job.stage(), 'turn', 'left lying for a year');

// 6. The scenes, for every friend at every place they stand, 0 to 7 presents: on the picture, everybody in them exists, no { by } left over.
const known = (n) => VISITORS[n] || ACTORS[n];
function play(steps, from, room) {
  const there = new Set(['tv']);
  for (const s of steps) {
    for (const p of [s.at, s.walk, s.to, ...(s.trail || [])]) if (p && p !== 'lara') { assert.ok(Array.isArray(p) && p.every(Number.isFinite), `${from}: ${JSON.stringify(s)}`); if (!s.leave) assert.ok(p[0] >= 60 && p[0] <= 670 && p[1] <= room.floor.bottom + 90, `${from}: off the picture ${p}`); }
    if (s.actor) { assert.ok(known(s.actor)); there.add(s.as || s.actor); }
    for (const n of [s.sprite?.actor && s.sprite.actor, s.leave, s.move, s.mime, s.bag, s.hand].filter((x) => typeof x === 'string' && !(x === s.actor))) assert.ok(there.has(n), `${from}: ${n} is not there`);
    if (s.leave || s.bag) there.delete(s.leave || s.bag);
    assert.ok(there.size - 1 <= 14);
  }
}
date(12, 24);
for (const id of ALL) for (const zone of [VISITORS[id].zone, VISITORS[id].den?.zone].filter(Boolean)) for (const n of [0, 6]) { reset(ALL); state.job.on = true; state.job.got = ALL.filter((x) => x !== id).slice(0, n); play(job.steps(id, zone), `${id} in ${zone}`, ROOMS[zone]); }
for (const place of ['town', 'park']) { reset(); play(job.steps('baker', place), `bread in ${place}`, ROOMS[place]); }
for (let n = 0; n <= 7; n++) {
  reset(ALL); state.job.got = n ? ALL.slice(0, n) : ['baker'];
  play(job.turnSteps(), `turn ${n}`, ROOMS.park); const home = job.homeSteps('items/toy_ball'); play(home, `home ${n}`, ROOMS.lounge);
  const people = new Set(home.filter((s) => VISITORS[s.actor]).map((s) => s.actor)); assert.ok(people.size <= 4, 'with Lara five figures at most');
  const { stand, tv, waved } = job.crowd(); assert.equal(stand.length + waved.length + (tv ? 1 : 0), n); assert.ok(stand.length + (tv ? 1 : 0) <= 4);
}

// 7. Old and broken saves: a save without the job gets a fresh one; nonsense is repaired.
reset(); state.job = { on: 'yes', got: ['gojo', 'gojo', 'nobody', 'baker'], day: 'x', today: -4, turned: 1, done: null }; sanitize();
assert.deepEqual(state.job, { on: false, got: ['gojo', 'baker'], day: 0, today: 0, turned: false, done: false });

// 8. The Grinch and Max: they stand elsewhere, dressed up, at Christmas; they never join a get-together or stand in town.
date(12, 25); const xmas = standOf('grinch', 'park'); assert.equal(xmas.hours[0], 19 * 60); assert.equal(restOf('max'), VISITORS.max.sprites.antlers);
date(1, 7); assert.equal(standOf('grinch', 'park').hours[0], 22 * 60); assert.equal(restOf('grinch'), VISITORS.grinch.sprites.idle);
reset(ALL); friends.of('grinch').met = friends.of('max').met = true; assert.ok(!groupEvents.cast().includes('grinch') && !groupEvents.cast().includes('max'));

// 9. Up to standard: one battle for the two of them, a game each once a day, the sock instead of the plush, the later hearts without the quest that waits for the mountain.
date(1, 7); reset(ALL); for (const id of ['grinch', 'max']) Object.assign(friends.of(id), { met: true, points: 79 });
state.duels.lesson = true; assert.ok(battles.ids().includes('grinch') && !battles.ids().includes('max') && FOES.grinch.pal === 'max' && !battles.blocked('grinch'));
assert.equal(VISITORS.grinch.quests.find((q) => q.id === 'grinch_treat').reward.toy, 'chewed_sock'); assert.ok(!state.bag.toys.includes('chewed_sock'), 'a new game has to earn it');
state.friends.grinch.quest = 3; assert.equal(friends.questState('grinch'), null, '“One guest” is off until the mountain is there'); assert.equal(friends.held('grinch', null), null);
assert.equal(bigScenes.due('grinch'), null, 'not before 8 hearts'); state.friends.grinch.points = 80; assert.equal(bigScenes.due('grinch'), 'grinch_hat'); assert.equal(bigScenes.place('grinch_hat'), 'park');
state.friends.grinch.points = 100; assert.equal(bigScenes.due('grinch'), 'grinch_hat', '8 before 10'); assert.ok(bigScenes.finish('grinch_hat') > 0); assert.equal(bigScenes.due('grinch'), null, 'one a day');
state.clock.day++; assert.equal(bigScenes.due('grinch'), 'grinch_evening'); assert.deepEqual(bigScenes.here('lounge'), ['grinch_evening']);
for (const id of ['grinch', 'max']) assert.ok(PLAY_GAMES[VISITORS[id].play.kind].who === id && friends.canPlay(id));
const romp = await playGame('max'), had = pts('max'); assert.ok(romp.end.steps.length && friends.canPlay('max'), 'it counts once they have played'); romp.scenes(); assert.equal(pts('max'), had + 3); assert.ok(!friends.canPlay('max'));
assert.equal(new Set([1, 2].map((d) => { state.clock.day = 30 + d; return endToday('romp').id; })).size, 2, 'the chase and the tug take turns');

console.log('Christmas test passed.');
