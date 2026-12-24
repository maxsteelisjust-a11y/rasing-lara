// The friends' places (docs/FRIENDS_PLAN.md §4): Gojo's academy, the Lara Live studio, SMG4's Edit Bay: opened by their 6-heart quest and nothing else, old saves too, the friend is there,
// what moved there, and the Blooper reel. Plain Node: `node tools/test_friend_places.mjs`. Run after touching those zones, `den` in data/visitors.js, data/bloopers.js or data/playGames.js.
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
globalThis.Phaser = { Scene: class {} };
const { state, freshState, replaceState } = await import('../src/core/state.js');
const { places } = await import('../src/systems/places.js');
const { friends } = await import('../src/systems/friends.js');
const { whereabouts } = await import('../src/systems/whereabouts.js');
const { guests } = await import('../src/systems/guests.js');
const { bigScenes } = await import('../src/systems/bigScenes.js');
const { bloopers } = await import('../src/systems/bloopers.js');
const { memories } = await import('../src/systems/memories.js');
const { stageOf, endToday } = await import('../src/systems/playShow.js');
const { VISITORS } = await import('../src/data/visitors.js');
const { CLOSE_QUESTS } = await import('../src/data/closeFriends.js');
const { BIG_SCENES } = await import('../src/data/bigScenes.js');
const { PLAY_GAMES } = await import('../src/data/playGames.js');
const { BLOOPERS } = await import('../src/data/bloopers.js');
const { HOMES, MEETINGS } = await import('../src/data/meetings.js');
const { ZONES } = await import('../src/data/zones.js');
const { ZONE_OF, ZONE_DOCKS } = await import('../src/data/zoneDocks.js');

const PLACES = { gojo: 'gojo_academy', vox: 'lara_live', smg4: 'glitch_studio' };
const meet = (who, quest, points = 75) => { state.friends[who] = { ...friends.of(who), met: true, quest, points }; };
const reset = () => { replaceState(freshState()); state.clock.day = 20; };

for (const [who, place] of Object.entries(PLACES)) {
  const z = ZONES[place], v = VISITORS[who], chain = v.quests.length;
  // 1. Opens with the 6-heart quest: not with hearts alone, not one quest early, only this friend's; then it stays.
  reset(); meet(who, chain - 1, 100);
  assert.ok(!places.open(place), `${place}: hearts alone do not open it`); assert.ok(places.lockText(place));
  for (const other of Object.keys(PLACES)) if (other !== who) meet(other, 99);
  assert.ok(!places.open(place), `${place}: other friends' quests do not open it`);
  friends.accept(who); friends.complete(who);
  assert.ok(places.open(place), `${place}: open once "${CLOSE_QUESTS[who].title}" is done`);
  // 2. An old save where the quest is done already: open without any event (ui/map.js then sends the invitation once).
  reset(); meet(who, chain); assert.ok(places.open(place)); assert.ok(z.opens.appear.startsWith('An invitation'));
  // 3. On the Map as a Friends' place only, with its own dock, and a way back.
  assert.equal(z.map, false); assert.ok(Object.values(HOMES).some((h) => h.zone === place && h.spot)); assert.ok(Object.values(MEETINGS).some((m) => m.result?.unlock === who && HOMES[m.result.home]?.zone === place));
  assert.equal(ZONE_DOCKS[ZONE_OF[place]].length, 3); assert.equal(z.exits.down.to, 'park');
  assert.ok(!Object.values(ZONES).some((o) => Object.values(o.exits || {}).some((e) => e.to === place)), 'no walking way in');
  // 4. Pictures small enough for an entry-level phone.
  for (const img of [z.day, z.night]) { const f = new URL(`../assets/${img}.webp`, import.meta.url); assert.ok(existsSync(f) && statSync(f).size < 450e3, `${img} is under 450 KB`); }
  // 5. The friend is there a good part of the day, never while in town, and still comes to the park.
  let home = 0, clash = 0;
  for (let m = 0; m < 1440; m += 10) { state.clock.minutes = m; const here = friends.here(who, place); if (here) home++; if (here && guests.may(who)) clash++; }
  assert.equal(clash, 0); assert.ok(home >= 90, `${who} is home ${home / 6} hours`);
  state.clock.minutes = 0; state.clock.minutes = whereabouts.next(who, 'park').from; assert.ok(friends.here(who, 'park') && !friends.here(who, place));
}
// 6. What moved: Gojo's 8-heart scene and the duet, Lara Live once the studio is open (before that the park, as always), the longer throw.
assert.equal(BIG_SCENES.gojo_quiet.place, 'gojo_academy'); assert.equal(BIG_SCENES.vox_duet.place, 'lara_live');
reset(); meet('gojo', VISITORS.gojo.quests.length, 85); state.clock.minutes = 0; state.clock.minutes = whereabouts.next('gojo', 'gojo_academy').from;
assert.deepEqual(bigScenes.here('gojo_academy'), ['gojo_quiet']); assert.deepEqual(bigScenes.here('park'), []);
reset(); meet('vox', 0); assert.equal(stageOf('vox'), null);
meet('vox', VISITORS.vox.quests.length); assert.equal(stageOf('vox').zone, 'lara_live'); assert.equal(stageOf('gojo'), null); assert.equal(stageOf('mahito'), null);
assert.ok(ZONES.gojo_academy.orbReach.x[0] >= 320, 'every throw is at least as long as the longest in the park');

// 7. The friends' own games: once a day, friendship only; Mahito's three endings take turns.
for (const who of ['mahito', 'vox']) { reset(); meet(who, 0, 10); const coins = state.daddy.coins; assert.ok(friends.canPlay(who)); friends.played(who); assert.ok(!friends.canPlay(who)); assert.ok(state.friends[who].points > 10); assert.equal(state.daddy.coins, coins); state.clock.day++; assert.ok(friends.canPlay(who)); }
assert.equal(new Set([1, 2, 3].map((d) => { state.clock.day = 20 + d; return endToday('string').id; })).size, PLAY_GAMES.string.ends.length);

// 8. The Blooper reel: one a day, today's moments first, none twice, an empty tape costs nothing, and it can be finished.
reset(); state.memories = []; memories.add('bath');
assert.deepEqual(bloopers.tape(), ['shake'], 'what she did today comes first');
assert.equal(bloopers.print(), 'shake'); assert.equal(bloopers.print(), null, 'one a day');
state.clock.day++; assert.ok(bloopers.tape().length && bloopers.tape().every((id) => !BLOOPERS[id].did), 'yesterday’s bath is off the tape');
while (!bloopers.spent() && bloopers.print()) state.clock.day++;
assert.equal(bloopers.print(), null); assert.ok(!bloopers.spent() && !bloopers.full(), 'nothing new on tape: today is not used up');
for (const { did } of Object.values(BLOOPERS).filter((b) => b.did && b.img !== 'lara/shake')) { state.clock.day++; state.memories = []; memories.add(did[0]); assert.ok(bloopers.print()); }
assert.ok(bloopers.full()); assert.equal(new Set(state.reel.got).size, Object.keys(BLOOPERS).length);
console.log(`Friends' places OK: 3 places, ${Object.keys(BLOOPERS).length} bloopers, one a day.`);
