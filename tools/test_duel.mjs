// Card duel rules test: plain Node, no browser, about a minute (each visitor is played in a process of its own, four side by side). `node tools/test_duel.mjs`
// Part 1 checks every rule of docs/CARDS.md §4 + §7 with made-up cards (so the engine is proven to know no real card by name).
// Part 2 plays the real test decks, and random decks from every live card, against the real opponents: nothing breaks, no
// duel drags on, and the three opponents are easy, fair and hard. Part 3 plays Gojo's lesson, every visitor (data/duelFoes.js) and the
// Card Cup as an ordinary player who makes mistakes (ORDINARY) and holds every friend to the owner's goals: Clever 60 to 65%, Tricky and Friend's rules 55 to 60%. Change a number in data/duels.js, a deck or a card? Read what this prints.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const swaps = !process.env.NO_SWAP;                                        // Daddy may change cards of his first hand; NO_SWAP=1 measures without
const visitor = process.argv[2] === 'visitor' ? process.argv[3] : null;      // how the test calls itself: only this visitor's battles, printed as JSON
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const load = async (p) => import(pathToFileURL(path.join(root, p)).href);
const { Duel, HERO } = await load('src/systems/duel.js');
const { chooseMove } = await load('src/systems/duelAI.js');
const { RULES, WORDS, POWERS, LEVELS, AFTER, TEST_DUEL } = await load('src/data/duels.js');
const { noteTurn, lossTip } = await load('src/systems/duelTip.js');
const { battles } = await load('src/systems/battles.js'), { freshState, replaceState } = await load('src/core/state.js');
const { CARDS, RARITY, STARTER } = await load('src/data/cards.js');
const { FOES, STEPS, LESSON, stepsOf } = await load('src/data/duelFoes.js');
const { CARD_CUP } = await load('src/data/cardCup.js');
const { cupFoe, ...cupRules } = await load('src/systems/cardCup.js');
const cupPlayers = cupRules.cupPlayers();
const { FRIEND_RULES } = await load('src/data/friendRules.js');
const { autoFill, clean } = await load('src/systems/decks.js');
const { liveIds } = await load('src/core/content.js');

const on = (kind, target, more = {}) => ({ when: 'onPlay', kind, target, ...more });
const friend = (cost, power, heart, more = {}) => ({ type: 'friend', cost, power, heart, ...more });
const T = {
  a: friend(1, 2, 3), wall: friend(1, 1, 9), zoom: friend(1, 2, 2, { keywords: ['Zoomies'] }), fluff: friend(1, 1, 5, { keywords: ['Fluffy'] }), big: friend(6, 9, 9),
  left: friend(1, 1, 5, { keywords: ['Duo'], duo: 'right' }), right: friend(1, 2, 5, { keywords: ['Duo'], duo: 'left' }),
  nurse: friend(1, 1, 2, { effects: [on('heal', 'friend', { amount: 2 })] }), nurseAll: friend(1, 1, 2, { effects: [on('heal', 'allFriends', { amount: 2 })] }),
  shush: friend(1, 1, 2, { effects: [on('sleepy', 'enemy')] }), prank: friend(1, 1, 2, { effects: [on('swap', 'enemy')] }),
  coach: friend(1, 1, 4, { effects: [{ when: 'startTurn', kind: 'boost', heart: 1, target: 'friend' }] }),
  sprite: friend(1, 1, 4, { effects: [{ when: 'whileInPlay', kind: 'heroCost', amount: -1 }] }),
  show: friend(1, 1, 4, { effects: [on('draw', undefined, { amount: 2 }), on('boost', 'friend', { power: 2, turn: true })] }),
  hop: { type: 'move', cost: 1, effects: [on('boost', 'friend', { power: 2, turn: true })] },
  hug: { type: 'move', cost: 1, effects: [on('heal', 'laraAndFriends', { amount: 4 })] },
  tickle: { type: 'move', cost: 1, effects: [on('sleepy', 'enemy'), on('draw', undefined, { amount: 1 })] },
  collar: { type: 'gift', cost: 1, effects: [on('boost', 'friend', { power: 3, heart: 3, word: 'Fluffy' })] },
  mask: { type: 'gift', cost: 1, effects: [on('boost', 'friend', { power: 1, word: 'Infinity' }), on('sleepy', 'enemy')] },
  boss: friend(1, 1, 5, { effects: [on('weaken', 'allEnemies', { amount: 1 })] }), copycat: friend(1, 2, 5, { effects: [on('mimic', 'enemy')] }), late: friend(1, 2, 9, { keywords: ['Overtime'] }),
  ticket: { type: 'move', cost: 1, effects: [on('ticket', undefined, { amount: 3 })] },
  gone: { ...friend(1, 1, 1), off: true },
};
const seeded = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // the same duels every run
const ten = (id) => Array(10).fill(id);
function table({ mine = 'a', yours = 'a', hearts = [15, 15], rules = {}, power = 'cuddle' } = {}) {
  const d = new Duel({ cards: T, words: WORDS, powers: POWERS, rules: { ...RULES, ...rules }, rng: seeded(7),
    sides: [{ name: 'Lara', hearts: hearts[0], power, cards: ten(mine) }, { name: 'Foe', hearts: hearts[1], power: 'cuddle', cards: ten(yours) }] });
  d.start();
  return d;
}
/** Put a card in the active side's hand (with Stars to spare) and play it. */
function put(d, id, lane, picks) { const s = d.sides[d.active]; s.hand = [id, ...s.hand.slice(0, 3)]; s.stars = 9; return d.play(0, { lane, picks }); }
const lane = (d, side, i) => d.sides[side].lanes[i];
const types = (log) => log.map((e) => e.type);
const live = liveIds(CARDS);
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('setup: 3 and 4 cards, Lara first, one card and two Stars on turn 1', () => {
  const d = table();
  assert.equal(d.active, 0);
  assert.deepEqual(d.sides.map((s) => s.hand.length), [4, 4]);      // 3 + the turn's draw; the other side waits with 4
  assert.deepEqual([d.sides[0].stars, d.sides[0].deck.length], [2, 6]);
});
test('the first hand always has a friend for turn 1', () => {
  for (let i = 1; i < 60; i++) {
    const d = new Duel({ cards: T, words: WORDS, powers: POWERS, rules: RULES, rng: seeded(i), sides: [0, 1].map(() => ({ name: '', hearts: 15, power: 'cuddle', cards: [...Array(9).fill('big'), 'a'] })) });
    d.start();
    assert.ok(d.sides.every((s) => s.hand.includes('a')));
  }
});
test('Stars grow by one a turn, stop at 6 and do not carry over', () => {
  const d = table({ hearts: [99, 99] }), seen = [];
  for (let i = 0; i < 7; i++) { seen.push(d.sides[0].stars); d.endTurn(); d.endTurn(); }
  assert.deepEqual(seen, [2, 3, 4, 5, 6, 6, 6]);
  const other = table(); other.endTurn();
  assert.equal(other.sides[1].stars, 3);                              // going second: one extra Star, on the first turn only
  other.endTurn(); other.endTurn();
  assert.equal(other.sides[1].stars, 3);
});
test('hand limit: extra draws wait in the deck', () => {
  const d = table();
  for (let i = 0; i < 6; i++) d.endTurn();
  assert.deepEqual(d.sides.map((s) => s.hand.length), [5, 5]);
  assert.equal(d.sides[0].deck.length, 5);
});
test('a card needs enough Stars; a friend takes an empty lane, or somebody goes to bed when all are full', () => {
  const d = table({ mine: 'big' });
  assert.equal(d.blocked(0), 'stars');
  assert.throws(() => d.play(0, { lane: 0 }));
  put(d, 'a', 0);
  d.sides[0].hand[0] = 'a';
  assert.throws(() => d.play(0, { lane: 0 }), /not free/);
  put(d, 'a', 1); put(d, 'a', 2); put(d, 'collar', undefined, { friend: [{ side: 0, lane: 1 }] });
  assert.deepEqual(d.openLanes(), [0, 1, 2]);
  put(d, 'wall', 1);
  assert.deepEqual(d.sides[0].lanes.map((f) => f.id), ['a', 'wall', 'a']);
  assert.deepEqual(d.sides[0].discard, ['a', 'collar']);
});
test('paying takes the Stars', () => { const d = table(); d.play(0, { lane: 1 }); assert.equal(d.sides[0].stars, 1); });
test('a friend bops the turn it arrives; Zoomies runs past everyone that turn only', () => {
  const d = table();
  put(d, 'a', 0); d.endTurn();
  assert.equal(d.sides[1].heart, 13);
  put(d, 'wall', 1); d.endTurn();
  put(d, 'zoom', 1); d.endTurn();
  assert.deepEqual([d.sides[1].heart, lane(d, 1, 1).heart], [9, 9]);   // 2 from the open lane, 2 from Zoomies past the wall
  d.endTurn(); d.endTurn();
  assert.deepEqual([d.sides[1].heart, lane(d, 1, 1).heart], [7, 7]);   // now it bops the wall
});
test('a friend bops the one across, nobody bops back, what is left over tumbles on to the hero', () => {
  const d = table({ hearts: [30, 15] });
  d.endTurn(); put(d, 'wall', 0); lane(d, 1, 0).heart = 1; put(d, 'wall', 1); lane(d, 1, 1).heart = 2; d.endTurn();
  put(d, 'a', 0); put(d, 'a', 1);
  const log = d.endTurn();
  assert.deepEqual(d.sides[1].lanes, [null, null, null]);
  assert.equal(d.sides[1].heart, 14);                                 // 2 Power against 1 Heart: 1 left over; against 2: nothing
  assert.equal(log.filter((e) => e.spill).length, 1);
  assert.equal(lane(d, 0, 0).heart, 3);
  assert.deepEqual(d.sides[1].discard, ['wall', 'wall']);
});
test('Fluffy takes 1 less, never below 1', () => {
  const d = table();
  put(d, 'fluff', 0); put(d, 'fluff', 1); d.endTurn();
  put(d, 'a', 0); put(d, 'a', 1); lane(d, 1, 1).power = 1; d.endTurn();
  assert.deepEqual([lane(d, 0, 0).heart, lane(d, 0, 1).heart], [4, 4]);
});
test('Sleepy skips exactly one pillow fight', () => {
  const d = table();
  put(d, 'a', 0); d.endTurn();
  put(d, 'shush', 2);
  assert.equal(lane(d, 0, 0).sleepy, true);
  d.endTurn();
  assert.ok(types(d.endTurn()).includes('rest'));
  assert.equal(d.sides[1].heart, 13);
  d.endTurn(); d.endTurn();
  assert.equal(d.sides[1].heart, 11);
});
test('scoot: once a turn, to an empty lane or trading places', () => {
  const d = table();
  assert.throws(() => d.scoot(0, 1));
  put(d, 'a', 0); put(d, 'wall', 1);
  d.scoot(0, 1);
  assert.deepEqual(d.sides[0].lanes.map((f) => f?.id), ['wall', 'a', undefined]);
  assert.throws(() => d.scoot(0, 2));
  d.endTurn(); d.endTurn();
  d.scoot(0, 2);
  assert.deepEqual(d.sides[0].lanes.map((f) => f?.id), [undefined, 'a', 'wall']);
});
test('heal never goes above full and a "friend" is another friend', () => {
  const d = table();
  put(d, 'wall', 0); lane(d, 0, 0).heart = 8;
  put(d, 'nurse', 1);
  assert.equal(lane(d, 0, 0).heart, 9);
  const alone = table();
  put(alone, 'nurse', 0);                                             // nobody to heal: still playable, nothing happens
  assert.equal(lane(alone, 0, 0).heart, 2);
});
test('several possible friends: the player must choose, and only allowed spots count', () => {
  const d = table();
  put(d, 'wall', 0); put(d, 'wall', 1); lane(d, 0, 0).heart = 1; lane(d, 0, 1).heart = 1;
  assert.throws(() => put(d, 'nurse', 2), /choose 1/);
  assert.equal(lane(d, 0, 2), null, 'a refused move changes nothing');
  assert.throws(() => put(d, 'nurse', 2, { friend: [{ side: 0, lane: 2 }] }), /choose 1/);
  put(d, 'nurse', 2, { friend: [{ side: 0, lane: 1 }] });
  assert.deepEqual([lane(d, 0, 0).heart, lane(d, 0, 1).heart], [1, 3]);
});
test('heal to every friend, and to Lara and every friend', () => {
  const d = table();
  put(d, 'wall', 0); put(d, 'wall', 1);
  const hurt = () => { lane(d, 0, 0).heart = 2; lane(d, 0, 1).heart = 3; d.sides[0].heart = 5; };
  hurt(); put(d, 'nurseAll', 2);
  assert.deepEqual([lane(d, 0, 0).heart, lane(d, 0, 1).heart, d.sides[0].heart], [4, 5, 5]);
  hurt(); put(d, 'hug');
  assert.deepEqual([lane(d, 0, 0).heart, lane(d, 0, 1).heart, d.sides[0].heart], [6, 7, 9]);
});
test('boost "this turn" fades after the pillow fight, a normal boost stays', () => {
  const d = table();
  put(d, 'zoom', 0); put(d, 'hop'); put(d, 'collar');
  assert.equal(d.powerOf({ side: 0, lane: 0 }), 7);
  d.endTurn();
  assert.equal(d.sides[1].heart, 8);
  assert.equal(d.powerOf({ side: 0, lane: 0 }), 5);
  assert.deepEqual([lane(d, 0, 0).heart, lane(d, 0, 0).max], [5, 5]);
  assert.ok(lane(d, 0, 0).words.includes('Fluffy'));
});
test('a gift needs a friend, stays on it, and goes to the discard pile with it', () => {
  const d = table();
  d.sides[0].hand[0] = 'collar';
  assert.equal(d.blocked(0), 'target');
  put(d, 'a', 0); put(d, 'collar');
  assert.deepEqual(lane(d, 0, 0).gifts, ['collar']);
  assert.deepEqual(d.sides[0].discard, []);
  lane(d, 0, 0).heart = 1; d.endTurn(); put(d, 'a', 0); d.endTurn();
  assert.deepEqual(d.sides[0].discard, ['a', 'collar']);
});
test('Infinity: the next hit does nothing at all (no spill either), then it is used up', () => {
  const d = table({ hearts: [30, 30] });
  put(d, 'a', 0); put(d, 'mask'); d.endTurn();
  put(d, 'big', 0);
  assert.ok(types(d.endTurn()).includes('block'));
  assert.deepEqual([lane(d, 0, 0).heart, d.sides[0].heart, lane(d, 0, 0).words], [3, 30, []]);
  d.endTurn(); d.endTurn();
  assert.deepEqual([lane(d, 0, 0), d.sides[0].heart], [null, 24]);    // 9 Power against 3 Hearts
});
test('a gift with a bonus part works when only its wearer is there, and says where it landed', () => {
  const d = table();
  put(d, 'a', 2);
  const log = put(d, 'mask');
  assert.deepEqual(log[0].on, { side: 0, lane: 2 });
  assert.deepEqual(lane(d, 0, 2).gifts, ['mask']);
  d.sides[0].lanes = [null, null, null]; d.sides[0].hand[0] = 'mask'; d.sides[0].stars = 9;
  assert.equal(d.blocked(0), 'target');
});
test('a move with two parts works when one part can', () => {
  const d = table();
  const before = d.sides[0].deck.length;
  put(d, 'tickle');
  assert.equal(d.sides[0].deck.length, before - 1);
  assert.equal(d.sides[0].discard.at(-1), 'tickle');
});
test('draw + boost on one card', () => {
  const d = table();
  put(d, 'zoom', 0); const n = d.sides[0].deck.length; put(d, 'show', 1);
  assert.deepEqual([d.powerOf({ side: 0, lane: 0 }), d.sides[0].deck.length], [4, n - 2]);
});
test('swap trades two enemy friends (choose when there are three)', () => {
  const d = table();
  d.endTurn(); put(d, 'a', 0); put(d, 'wall', 1); d.endTurn();
  put(d, 'prank', 2);
  assert.deepEqual([lane(d, 1, 0).id, lane(d, 1, 1).id], ['wall', 'a']);
  d.endTurn(); put(d, 'fluff', 2); d.endTurn();
  put(d, 'prank', 0, { enemy: [{ side: 1, lane: 2 }, { side: 1, lane: 0 }] });
  assert.deepEqual(d.sides[1].lanes.map((f) => f.id), ['fluff', 'a', 'wall']);
  assert.throws(() => put(d, 'prank', 1, { enemy: [{ side: 1, lane: 0 }, { side: 1, lane: 0 }] }), /choose 2/);
});
test('weaken: every enemy friend loses Power, never below 0, and without Power nobody attacks', () => {
  const d = table();
  d.endTurn(); put(d, 'a', 0); put(d, 'wall', 1); d.endTurn();
  put(d, 'boss', 2);
  assert.deepEqual([lane(d, 1, 0).power, lane(d, 1, 1).power], [1, 0]);
  put(d, 'boss', 0);
  assert.deepEqual([lane(d, 1, 0).power, lane(d, 1, 1).power], [0, 0]);
  d.endTurn(); const before = d.sides[0].heart, log = d.endTurn();
  assert.deepEqual([types(log).filter((t) => t === 'bop').length, d.sides[0].heart], [0, before]);
});
test('mimic: takes on the Power of the enemy friend that was chosen, never less than its own', () => {
  const d = table({ hearts: [30, 30] });
  d.endTurn(); put(d, 'big', 0); put(d, 'wall', 1); d.endTurn();
  put(d, 'copycat', 2, { enemy: [{ side: 1, lane: 0 }] });
  put(d, 'copycat', 1, { enemy: [{ side: 1, lane: 1 }] });
  assert.deepEqual([lane(d, 0, 2).power, lane(d, 0, 1).power, lane(d, 1, 0).power], [9, 2, 9]);
  const alone = table(); put(alone, 'copycat', 0);
  assert.equal(lane(alone, 0, 0).power, 2, 'nobody there: just himself');
});
test('ticket: the next friend costs less, also a turn later, and only that one', () => {
  const d = table({ mine: 'big' });
  put(d, 'ticket'); const s = d.sides[0];
  assert.deepEqual([d.costOf('big'), d.costOf('hop')], [3, 1], 'friends only');
  d.endTurn(); d.endTurn();
  s.hand = ['big', 'big']; s.stars = 3;
  d.play(0, { lane: 0 });
  assert.deepEqual([s.stars, d.costOf('big')], [0, 6]);
});
test('Overtime: +1 Power for every round after the third', () => {
  const d = table({ hearts: [99, 99], yours: 'wall' }), seen = [];
  put(d, 'late', 0);
  for (let i = 0; i < 6; i++) { seen.push(d.powerOf({ side: 0, lane: 0 })); d.endTurn(); d.sides[1].lanes = [null, null, null]; d.endTurn(); }
  assert.deepEqual(seen, [2, 2, 2, 3, 4, 5]);
});
test('Duo: +1 Power each, only while both are on the same side', () => {
  const d = table();
  put(d, 'left', 0);
  assert.equal(d.powerOf({ side: 0, lane: 0 }), 1);
  put(d, 'right', 2);
  assert.deepEqual([d.powerOf({ side: 0, lane: 0 }), d.powerOf({ side: 0, lane: 2 })], [2, 3]);
  d.sides[1].lanes[0] = lane(d, 0, 2); d.sides[0].lanes[2] = null;
  assert.equal(d.powerOf({ side: 0, lane: 0 }), 1);
});
test('start of your turn: not on arrival, then every turn, for the friend with the fewest Hearts', () => {
  const d = table();
  put(d, 'coach', 0); put(d, 'a', 1);
  assert.equal(lane(d, 0, 1).heart, 3);
  d.endTurn(); d.endTurn();
  assert.deepEqual([lane(d, 0, 0).heart, lane(d, 0, 1).heart, lane(d, 0, 1).max], [4, 4, 4]);
});
test('hero power: once a turn, only when it helps, cheaper with a sprite, comes back next turn', () => {
  const d = table();
  d.sides[0].stars = 5;
  assert.equal(d.powerBlocked(), 'target');
  d.sides[0].heart = 10;
  d.usePower();
  assert.deepEqual([d.sides[0].heart, d.sides[0].stars, d.powerBlocked()], [12, 4, 'used']);
  assert.throws(() => d.usePower());
  put(d, 'sprite', 0);
  assert.equal(d.powerCost(), 0);
  d.endTurn(); d.endTurn();
  assert.equal(d.powerBlocked(), null);
  const moon = table({ power: 'moon' });
  put(moon, 'a', 0); moon.sides[0].stars = 2; moon.usePower();
  assert.deepEqual([lane(moon, 0, 0).power, lane(moon, 0, 0).heart, moon.sides[0].stars], [3, 4, 0]);
});
test('an empty deck is refilled from the discard pile', () => {
  const d = table();
  Object.assign(d.sides[1], { deck: [], discard: ['a', 'wall'], hand: [] });
  assert.ok(types(d.endTurn()).includes('shuffle'));
  assert.deepEqual([d.sides[1].hand.length, d.sides[1].deck.length, d.sides[1].discard.length], [1, 1, 0]);
  Object.assign(d.sides[0], { deck: [], discard: [], hand: [] });
  d.endTurn();                                                        // nothing left at all: no draw, no crash
  assert.equal(d.sides[0].hand.length, 0);
});
// Friend's rules (data/friendRules.js), one check each
const rule = (id, more = {}) => table({ hearts: [30, 30], rules: FRIEND_RULES[id].rules, ...more });
test('Infinity: the first hit of every turn does nothing, whoever makes it', () => {
  const d = rule('gojo');
  put(d, 'a', 0); put(d, 'a', 1);
  assert.ok(types(d.endTurn()).includes('block'));
  assert.equal(d.sides[1].heart, 28);
  put(d, 'a', 2); d.endTurn();
  assert.equal(d.sides[0].heart, 30);
  d.endTurn();
  assert.equal(d.sides[1].heart, 26, 'every turn again');
});
test('Soul swap: two friends of the side whose turn begins trade lanes, one friend stays', () => {
  const d = rule('mahito');
  put(d, 'a', 0); put(d, 'wall', 1); d.endTurn(); put(d, 'a', 2);
  const log = d.endTurn();
  assert.deepEqual(d.sides[0].lanes.map((f) => f?.id), ['wall', 'a', undefined]);
  assert.ok(log.find((e) => e.type === 'swap').rule);
  assert.equal(lane(d, 1, 2).id, 'a');
});
test('Prime time: one loud lane a round, the same for both, and friends there hit 2 harder', () => {
  const d = rule('vox'), first = d.loud;
  assert.ok([0, 1, 2].includes(first));
  put(d, 'a', first); put(d, 'a', (first + 1) % 3);
  assert.deepEqual([d.powerOf({ side: 0, lane: first }), d.powerOf({ side: 0, lane: (first + 1) % 3 })], [4, 2]);
  d.endTurn();
  assert.equal(d.loud, first);
  assert.equal(d.sides[1].heart, 24);
  assert.equal(new Set(Array.from({ length: 12 }, () => { d.sides[0].heart = d.sides[1].heart = 30; d.sides[0].turn = 1; d.endTurn(); d.endTurn(); return d.loud; })).size, 3, 'another lane now and then');
});
test('First one is cheap: only the first card of a turn costs one less', () => {
  const d = rule('pierrot', { mine: 'collar' });
  const s = d.sides[0];
  s.hand = ['a', 'zoom', 'fluff']; s.stars = 1;
  assert.equal(d.costOf('a'), 0);
  d.play(0, { lane: 0 });
  assert.deepEqual([s.stars, d.costOf('zoom')], [1, 1]);
  d.play(0, { lane: 1 });
  assert.deepEqual([s.stars, d.blocked(0)], [0, 'stars']);
  d.endTurn();
  assert.equal(d.costOf('a'), 0, 'the other side too');
});
test('Too many cards: two a turn, four at most', () => {
  const d = rule('pomni');
  assert.deepEqual(d.sides.map((s) => s.hand.length), [4, 4]);
  d.sides[1].hand = ['a']; d.endTurn();
  assert.equal(d.sides[1].hand.length, 3);
});
test('Sticky fingers: he steals once, then Lara may, once', () => {
  const d = rule('jax', { yours: 'wall' }), total = () => d.sides.map((s) => s.hand.length + s.deck.length);
  d.endTurn(); d.sides[1].hand.length = 2;
  assert.equal(d.canSteal(), false, 'not on turn 1');
  d.endTurn();
  assert.equal(d.canSteal(), false, 'Lara never begins');
  d.endTurn();
  const before = total(), log = d.steal();
  assert.deepEqual([log[0].side, log[0].id, d.sides[1].hand.at(-1), d.canSteal()], [1, 'a', 'a', false]);
  assert.deepEqual(total(), [before[0] - 1, before[1] + 1]);
  d.endTurn(); d.sides[0].hand.length = 2; d.sides[1].hand = ['wall'];
  assert.ok(d.actions().some((a) => a.do === 'steal'));
  d.steal();
  assert.deepEqual([d.sides[0].hand.at(-1), d.sides[1].hand.length, d.canSteal()], ['wall', 0, false]);
});
test('Take two: the card just played goes back, once, and everything is as before', () => {
  const d = rule('smg4');
  put(d, 'a', 0);
  const now = () => JSON.stringify(d.sides.map((s) => [s.heart, s.stars, s.played, s.hand, s.discard, s.lanes, [...s.deck].sort()])), before = now();
  d.sides[0].stars = 9; d.sides[0].hand[0] = 'show';
  const table1 = now();
  d.play(0, { lane: 1, picks: {} });
  assert.notEqual(now(), table1);
  d.takeBack();
  assert.equal(now(), table1);
  assert.equal(d.canTakeBack(), false);
  put(d, 'a', 2);
  assert.equal(d.canTakeBack(), false, 'only once');
  const late = rule('smg4'); put(late, 'a', 0); late.endTurn(); late.endTurn();
  assert.equal(late.canTakeBack(), false, 'only right after playing it');
  const him = rule('smg4', { hearts: [60, 60] }), seen = [];
  while (!him.over && him.sides[1].turn < 6) { const log = him.active ? him.apply(chooseMove(him, LEVELS.tricky, him.rng)) : him.endTurn(); seen.push(...types(log)); }
  assert.equal(seen.filter((t) => t === 'back').length, 1, 'SMG4 bungles one card and takes it back');
});
test('No healing: hearts never go up, cards that only heal can not be played', () => {
  const d = rule('grinch');
  put(d, 'wall', 0); lane(d, 0, 0).heart = 2; d.sides[0].heart = 9; d.sides[0].stars = 5;
  assert.equal(d.powerBlocked(), 'target');
  d.sides[0].hand[0] = 'hug';
  assert.equal(d.blocked(0), 'target');
  put(d, 'nurseAll', 1);
  assert.deepEqual([lane(d, 0, 0).heart, d.sides[0].heart], [2, 9]);
});
test('hero at 0 Hearts: the duel ends at once', () => {
  const d = table({ hearts: [15, 2] });
  put(d, 'zoom', 0); put(d, 'zoom', 1);
  const log = d.endTurn();
  assert.deepEqual(d.over, { winner: 0, why: 'hearts' });
  assert.equal(log.at(-1).type, 'over');
  assert.throws(() => d.endTurn());
  assert.deepEqual(d.playable(), []);
});
test('bedtime: from round 6 both heroes lose 1, 2, 3… Hearts; asleep together = Lara wins', () => {
  const run = (hearts) => { const d = table({ hearts }); while (!d.over) d.endTurn(); return [d.over.winner, d.over.why, d.sides[0].turn]; };
  assert.deepEqual(run([15, 15]), [0, 'bedtime', 10]);                // 1+2+3+4+5: no duel can last longer than this
  assert.deepEqual(run([15, 16]), [1, 'bedtime', 10]);
  assert.deepEqual(run([4, 3]), [0, 'bedtime', 7]);
});
test('numbers come from the data: 4 lanes, 8 Stars, a later bedtime', () => {
  const d = table({ rules: { lanes: 4, stars: 8, bedtime: 99 }, hearts: [99, 99] });
  put(d, 'a', 3);
  for (let i = 0; i < 16; i++) d.endTurn();
  assert.equal(d.sides[0].stars, 8);
  assert.equal(d.sides[0].heart, 99);
});
test('actions() lists only moves that work, and thinking changes nothing on the real table', () => {
  const d = table();
  put(d, 'wall', 0); put(d, 'wall', 1); d.sides[0].heart = 9; lane(d, 0, 0).heart = 3; d.sides[0].stars = 5; d.sides[0].hand = ['nurse', 'hop', 'prank', 'a'];
  const list = d.actions();
  for (const a of list) d.copy().apply(a);
  assert.ok(['play', 'power', 'scoot'].every((k) => list.some((a) => a.do === k)));
  const before = JSON.stringify(d.view());
  chooseMove(d, LEVELS.tricky);
  assert.equal(JSON.stringify(d.view()), before);
});
test('a good opponent takes the win when it is there', () => {
  const d = table({ hearts: [15, 3] });
  d.sides[0].hand = ['zoom', 'a', 'wall', 'fluff']; d.sides[0].stars = 2;
  while (!d.over && d.active === 0) d.apply(chooseMove(d, { ...LEVELS.tricky, slip: 0 }));   // without the slip he makes now and then
  assert.equal(d.over?.winner, 0);
});
test('bad luck against one friend on one step: 2 Hearts fewer after two losses in a row, 3 after three, until she wins; prizes stay', () => {
  replaceState(freshState());
  const hearts = (step) => battles.steps('gojo')[step].hearts, usual = stepsOf('gojo').map((s) => s.hearts), seen = [];
  Object.assign(battles.of('gojo'), { best: 1 });
  for (let i = 0; i < 4; i++) { battles.finish('gojo', 1, false); seen.push(usual[1] - hearts(1)); }
  assert.deepEqual(seen, [0, 2, 3, 3]);
  assert.deepEqual([hearts(0), hearts(2), battles.steps('vox')[1].hearts], [usual[0], usual[2], stepsOf('vox')[1].hearts], 'only there');
  const pay = battles.finish('gojo', 1, true);
  assert.deepEqual([pay.pick.ids, hearts(1)], [FOES.gojo.prizes[1], usual[1]]);
});
test('after a lost battle one line at the most, about what really happened', () => {
  const d = table(); d.sides[0].stars = 3; d.sides[0].hand = ['a', 'wall'];
  assert.deepEqual(noteTurn(d), { lanes: 3, stars: 3, heal: false });
  const quiet = { lanes: 0, stars: 0, heal: false }, tip = (...turns) => lossTip(turns, 'hearts');
  assert.equal(tip(quiet, { ...quiet, lanes: 2 }), AFTER.lanes(2));
  assert.equal(tip({ ...quiet, lanes: 2 }, quiet), null, 'only how it was at the end');
  assert.equal(tip({ ...quiet, stars: 2 }, { ...quiet, stars: 1 }), AFTER.stars(3));
  assert.equal(tip({ ...quiet, heal: true }, { ...quiet, heal: true }), AFTER.heal(2));
  assert.equal(lossTip([quiet], 'bedtime'), AFTER.bedtime);
  assert.ok([AFTER.lanes(1), AFTER.lanes(3), AFTER.stars(3), AFTER.heal(3), AFTER.bedtime].every((t) => t.length < 100));
});
test('a deck can not hold a card that is off or unknown', () => { assert.throws(() => table({ mine: 'gone' }), /off/); assert.throws(() => table({ mine: 'nobody' }), /not exist/); });

const tally = (list) => list.reduce((o, id) => ({ ...o, [id]: (o[id] || 0) + 1 }), {});
test('Auto-fill: only owned cards, within the limits, enough early friends, the same Starter Deck back', () => {
  assert.deepEqual(autoFill({}), []);
  assert.deepEqual(autoFill(tally(STARTER)).sort(), [...STARTER].sort());
  for (let i = 1; i < 40; i++) {
    const rng = seeded(i), owned = tally(STARTER);
    for (let k = 0; k < i; k++) { const id = live[Math.floor(rng() * live.length)]; owned[id] = Math.min(RARITY[CARDS[id].rarity].limit, (owned[id] || 0) + 1); }
    const deck = autoFill(owned), n = tally(deck);
    assert.equal(deck.length, RULES.deck);
    for (const id in n) assert.ok(n[id] <= owned[id] && n[id] <= RARITY[CARDS[id].rarity].limit, `${id} x${n[id]}`);
    assert.ok(deck.filter((id) => CARDS[id].type === 'friend' && CARDS[id].cost <= 2).length >= 3, 'something to play early');
    assert.ok(deck.filter((id) => CARDS[id].type !== 'friend').length <= 3, 'mostly friends');
  }
});
test('the first hand: marked cards go back, as many are drawn, once, before turn 1, and never for the other side', () => {
  for (let i = 0; i < 300; i++) {
    const deck = randomDeck(seeded(i)), d = new Duel({ cards: CARDS, words: WORDS, powers: POWERS, rules: RULES, rng: seeded(i), sides: [0, 1].map(() => ({ name: '', hearts: 15, power: 'cuddle', cards: deck })) });
    d.deal();
    const [me, foe] = d.sides, before = [...me.hand], theirs = [...foe.hand], n = i % 4, marked = [0, 1, 2].slice(0, n), kept = before.slice(n);
    d.swap(marked);
    assert.equal(me.hand.length, RULES.start[0], 'the same number of cards');
    assert.deepEqual(me.hand.slice(0, kept.length), kept, 'the others stay');
    assert.deepEqual([...me.hand, ...me.deck].sort(), [...deck].sort(), 'no card is lost or copied');
    assert.deepEqual(foe.hand, theirs, 'the other side keeps its hand');
    const easy = (id) => CARDS[id].type === 'friend' && CARDS[id].cost <= RULES.firstStars;
    assert.ok(me.hand.some(easy) || !deck.some(easy), 'still something to play on turn 1');
    assert.throws(() => d.swap([0]), 'only once');
    d.start();
    assert.equal(me.hand.length, RULES.start[0] + 1);
    assert.throws(() => d.swap([0]), 'not after the start');
  }
  const d = table();
  assert.throws(() => d.swap([0]), 'a started duel has no first hand to swap');
});
test('a saved deck keeps only cards that are owned, live and within the limits', () => {
  assert.deepEqual(clean(['tari', 'tari', 'tari', 'gojo', 'husk', 'nobody', 'grinch'], { tari: 5, gojo: 1, grinch: 1 }), ['tari', 'tari', 'gojo', ...(live.includes('grinch') ? ['grinch'] : [])]);
});

if (!visitor) for (const [name, fn] of tests) { try { fn(); } catch (e) { console.log(`✗ ${name}`); throw e; } }
if (!visitor) console.log(`${tests.length} rule checks passed.`);

// ---- Part 2: whole duels with the real cards --------------------------------------------------------------------
function randomDeck(rng) {
  const deck = [];
  while (deck.length < RULES.deck) { const id = live[Math.floor(rng() * live.length)]; if (deck.filter((x) => x === id).length < RARITY[CARDS[id].rarity].limit) deck.push(id); }
  return deck;
}
function playOut(mine, foe, level, rng, hearts = 15) {
  const rules = { ...RULES, ...foe.rule?.rules }, d = new Duel({ cards: CARDS, words: WORDS, powers: POWERS, rules, rng, sides: [{ name: 'Lara', hearts, power: 'cuddle', cards: mine }, { ...foe }] });
  const piles = (s) => s.deck.length + s.hand.length + s.discard.length + s.lanes.filter(Boolean).reduce((n, f) => n + 1 + f.gifts.length, 0);
  if (swaps) { d.deal(); d.swap(d.sides[0].hand.flatMap((id, i) => (CARDS[id].cost > RULES.firstStars + 1 ? [i] : []))); }   // a decent player gives the dear cards back
  d.start();
  for (let steps = 0; !d.over; steps++) {
    assert.ok(steps < 200, 'a duel must end');
    d.apply(chooseMove(d, d.active ? LEVELS[foe.level] : level, rng));
    assert.equal(piles(d.sides[0]) + piles(d.sides[1]), foe.cards.length + mine.length, 'no card is lost or copied');
    for (const s of d.sides) {
      const onTable = s.lanes.filter(Boolean);
      if (!rules.steal) assert.equal(piles(s), s === d.sides[1] ? foe.cards.length : mine.length, 'no card is lost or copied');
      assert.ok(s.stars >= 0 && s.hand.length <= rules.hand && s.heart >= 0 && s.heart <= s.max);
      for (const f of onTable) assert.ok(f.heart > 0 && f.heart <= f.max);
    }
  }
  return d;
}
const N = 200;
function report(label, setup) {
  let wins = 0, bed = 0;
  const turns = [];
  for (let i = 0; i < N; i++) { const rng = seeded(i * 7919 + 1), [mine, foe] = setup(rng), d = playOut(mine, foe, LEVELS.clever, rng); wins += d.over.winner === 0; turns.push(d.sides[0].turn); bed += d.over.why === 'bedtime'; }
  turns.sort((a, b) => a - b);
  const win = Math.round((wins / N) * 100), typical = turns[N / 2];
  console.log(`${label}: a decent player wins ${win}%, ${typical} turns each is typical (longest ${turns.at(-1)}), bedtime decides ${Math.round((bed / N) * 100)}%`);
  assert.ok(typical <= 7 && turns.at(-1) <= 11, `${label}: duels drag on`);
  return win;
}
const wins = {};
if (!visitor) {
for (const [fid, foe] of Object.entries(TEST_DUEL.foes)) wins[fid] = Object.values(TEST_DUEL.decks).map((deck) => report(`${deck.name} vs ${foe.name} (${foe.level})`, () => [deck.cards, foe]));
report('Random decks, equal players', (rng) => [randomDeck(rng), { name: 'Foe', hearts: 15, power: 'cuddle', level: 'clever', cards: randomDeck(rng) }]);
for (const i of [0, 1]) assert.ok(wins.bear[i] > wins.vox[i] && wins.vox[i] > wins.mahito[i], 'the opponents must get harder: Bear, Vox, Mahito');
}

// ---- Part 3: Gojo's lesson and the visitors ----------------------------------------------------------------------
const M = 200, FAIR = 600;                                                    // battles for a number that is only looked at, and for one that is held to a goal
/** The player the goals are for (owner, 25 Dec 2026): sees the obvious and makes mistakes. The decent player thinks as well as a Clever opponent. */
const ORDINARY = { deep: 3, wide: 1, slip: 0.4 };
const share = (mine, foe, hearts, salt = 0, player = LEVELS.clever, n = M) => { let w = 0; for (let i = 0; i < n; i++) { const rng = seeded(i * 7919 + salt); w += playOut(mine(rng), foe, player, rng, hearts).over.winner === 0; } return Math.round((w / n) * 100); };
const digs = live.filter((id) => CARDS[id].wave === 1 && RARITY[CARDS[id].rarity].dig);
const collector = (n) => (rng) => { const owned = tally(STARTER); for (let k = 0; k < n; k++) { const id = digs[Math.floor(rng() * digs.length)]; owned[id] = Math.min(RARITY[CARDS[id].rarity].limit, (owned[id] || 0) + 1); } return autoFill(owned); };
const starter = () => STARTER;
/** Everything about one visitor: the ordinary player with the Starter Deck on step 1, a small collection (12 finds) on steps 1 to 3 and a good one (45) on step 4, and in the Card Cup; the decent player beside it. */
function visitorShares(id) {
  const at = stepsOf(id).map((s) => ({ name: id, ...FOES[id], ...s })), fair = (mine, foe, salt = 1, n = FAIR) => share(mine, foe, 17, salt, ORDINARY, n);
  return { first: fair(starter, at[0]), steps: at.map((foe, i) => fair(collector(i < 3 ? 12 : 45), foe)), decent: at.map((foe, i) => share(collector(i < 3 ? 12 : 45), foe, 17, 3)), rich: share(collector(45), at[1], 17, 3),
    cup: cupPlayers.includes(id) && CARD_CUP.ranks.map((_, rank) => fair(rank ? collector(rank === 1 ? 12 : 45) : starter, cupFoe(id, rank), 7, FAIR / 2)) };
}
if (visitor) { console.log(JSON.stringify(visitorShares(visitor))); process.exit(0); }
const run = promisify(execFile), ids = Object.keys(FOES), played = [];
await Promise.all([0, 1, 2, 3].map(async () => { while (ids.length) { const id = ids.shift(); played.push([id, JSON.parse((await run(process.execPath, [new URL(import.meta.url).pathname, 'visitor', id])).stdout)]); } }));
const lesson = share(() => LESSON.deck, { name: 'Gojo', ...LESSON }, 15, 0, ORDINARY);
console.log(`Gojo's lesson: an ordinary player wins ${lesson}%`);
assert.ok(lesson >= 80, 'the lesson must be hard to lose');
const mean = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
// The goals, for every friend by themselves: at most 5 points outside.
const GOALS = [[80, 92], [60, 65], [55, 60], [55, 60]], NAMES = ['Gentle', 'Clever', 'Tricky', 'Friend’s rules'], wrong = [];
for (const [id, { first, steps, decent }] of played) {
  console.log(`${id.padEnd(8)} ordinary player: Starter Deck ${first}%, steps 1 to 4: ${steps.join('% ')}%   decent player: ${decent.join('% ')}%`);
  if (first < 65) wrong.push(`${id}: only ${first}% with the Starter Deck on step 1`);
  steps.forEach((w, i) => { const [from, to] = GOALS[i]; if (w < from - 5 || (i ? w > to + 5 : w > 99)) wrong.push(`${id}, ${NAMES[i]}: ${w}%, the goal is ${from} to ${to}`); });   // Gentle may be easier for whoever has a collection: the Starter Deck sets it
}
console.log(`Everybody together: ordinary ${NAMES.map((n, i) => `${n} ${mean(played.map(([, p]) => p.steps[i]))}%`).join(', ')} · decent ${NAMES.map((_, i) => `${mean(played.map(([, p]) => p.decent[i]))}%`).join(' ')}`);
// The Card Cup: three battles in a row against three different friends, every trio as likely; the deck that fits the rank (Starter Deck, 12 finds, 45, 45).
const cup = played.filter(([, p]) => p.cup).map(([, p]) => p.cup), trios = cup.flatMap((a, i) => cup.slice(i + 1).flatMap((b, j) => cup.slice(i + j + 2).map((c) => [a, b, c])));
const whole = CARD_CUP.ranks.map((_, r) => mean(trios.map((t) => (t[0][r] * t[1][r] * t[2][r]) / 1e4)));
console.log(`The Card Cup, a whole rank, ordinary player with a fitting deck: ${CARD_CUP.ranks.map((r, i) => `${r.name} ${whole[i]}%`).join(', ')}`);
whole.forEach((w, i) => { const [from, to] = i ? [35, 40] : [45, 45]; if (w < from - 5 || w > to + 5) wrong.push(`Card Cup, ${CARD_CUP.ranks[i].name}: ${w}%, the goal is ${from} to ${to}`); });
const rich = mean(played.map(([, p]) => p.rich));
const small = mean(played.map(([, p]) => p.decent[1]));
console.log(`Step 2 with Auto-fill, decent player: ${small}% after 12 finds, ${rich}% after 45`);
assert.ok(rich > small, 'more cards must make Auto-fill better, never worse');
assert.deepEqual(wrong, [], 'not fair');
console.log('Duel test passed.');
