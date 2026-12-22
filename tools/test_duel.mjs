// Card duel rules test: plain Node, no browser, about a second. `node tools/test_duel.mjs`
// Part 1 checks every rule of docs/CARDS.md §4 + §7 with made-up cards (so the engine is proven to know no real card by name).
// Part 2 plays the real test decks, and random decks from every live card, against the stand-in and checks nothing breaks.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const load = async (p) => import(pathToFileURL(path.join(root, p)).href);
const { Duel, HERO } = await load('src/systems/duel.js');
const { standInStep } = await load('src/systems/duelStandIn.js');
const { RULES, WORDS, POWERS, TEST_DUEL } = await load('src/data/duels.js');
const { CARDS, RARITY } = await load('src/data/cards.js');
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
  gone: { ...friend(1, 1, 1), off: true },
};
const seeded = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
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
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('setup: 3 and 4 cards, Lara first, one card and one Star on turn 1', () => {
  const d = table();
  assert.equal(d.active, 0);
  assert.deepEqual(d.sides.map((s) => s.hand.length), [4, 4]);      // 3 + the turn's draw; the other side waits with 4
  assert.deepEqual([d.sides[0].stars, d.sides[0].deck.length], [1, 6]);
});
test('Stars grow by one a turn, stop at 5 and do not carry over', () => {
  const d = table({ hearts: [99, 99] }), seen = [];
  for (let i = 0; i < 7; i++) { seen.push(d.sides[0].stars); d.endTurn(); d.endTurn(); }
  assert.deepEqual(seen, [1, 2, 3, 4, 5, 5, 5]);
});
test('hand limit: extra draws wait in the deck', () => {
  const d = table();
  for (let i = 0; i < 6; i++) d.endTurn();
  assert.deepEqual(d.sides.map((s) => s.hand.length), [5, 5]);
  assert.equal(d.sides[0].deck.length, 5);
});
test('a card needs enough Stars, and a friend an empty lane', () => {
  const d = table({ mine: 'big' });
  assert.equal(d.blocked(0), 'stars');
  assert.throws(() => d.play(0, { lane: 0 }));
  put(d, 'a', 0);
  d.sides[0].hand[0] = 'a';
  assert.throws(() => d.play(0, { lane: 0 }), /not free/);
  put(d, 'a', 1); put(d, 'a', 2);
  d.sides[0].hand[0] = 'a';
  assert.equal(d.blocked(0), 'lanes');
});
test('paying takes the Stars', () => { const d = table(); d.play(0, { lane: 1 }); assert.equal(d.sides[0].stars, 0); });
test('a new friend settles in for one turn, Zoomies does not', () => {
  const d = table();
  put(d, 'a', 0); put(d, 'zoom', 1);
  d.endTurn();
  assert.equal(d.sides[1].heart, 13);                                 // only the 2 of Zoomies
  d.endTurn(); d.endTurn();
  assert.equal(d.sides[1].heart, 9);                                  // now both push the empty lanes' hero
});
test('a friend pushes the one across, nobody pushes back, no spill over to the hero', () => {
  const d = table();
  put(d, 'a', 0); d.endTurn();
  put(d, 'fluff', 0); lane(d, 1, 0).words = []; lane(d, 1, 0).heart = 1; d.endTurn();
  d.endTurn();
  assert.equal(lane(d, 1, 0), null);
  assert.equal(d.sides[1].heart, 15);
  assert.equal(lane(d, 0, 0).heart, 3);
  assert.equal(d.sides[1].discard.at(-1), 'fluff');
});
test('Fluffy takes 1 less, never below 1', () => {
  const d = table();
  put(d, 'zoom', 0); put(d, 'a', 1); lane(d, 0, 1).power = 1; d.endTurn();
  put(d, 'fluff', 0); put(d, 'fluff', 1); d.endTurn();
  d.endTurn();
  assert.deepEqual([lane(d, 1, 0).heart, lane(d, 1, 1).heart], [4, 4]);
});
test('Sleepy skips exactly one playtime', () => {
  const d = table();
  put(d, 'a', 0); d.endTurn();
  put(d, 'shush', 2);
  assert.equal(lane(d, 0, 0).sleepy, true);
  d.endTurn();
  assert.ok(types(d.endTurn()).includes('rest'));
  assert.equal(d.sides[1].heart, 15);
  d.endTurn(); d.endTurn();
  assert.equal(d.sides[1].heart, 13);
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
test('boost "this turn" fades after playtime, a normal boost stays', () => {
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
  lane(d, 0, 0).heart = 1; d.endTurn(); put(d, 'zoom', 0); d.endTurn();
  assert.deepEqual(d.sides[0].discard, ['a', 'collar']);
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
test('hero at 0 Hearts: the duel ends at once', () => {
  const d = table({ hearts: [15, 2] });
  put(d, 'zoom', 0); put(d, 'zoom', 1);
  const log = d.endTurn();
  assert.deepEqual(d.over, { winner: 0, why: 'hearts' });
  assert.equal(log.at(-1).type, 'over');
  assert.throws(() => d.endTurn());
  assert.deepEqual(d.playable(), []);
});
test('after 10 turns each the most Hearts win, a tie is Lara’s', () => {
  const run = (hearts) => { const d = table({ hearts }); let n = 0; while (!d.over) { d.endTurn(); n++; } assert.equal(n, 20); return d.over; };
  assert.deepEqual(run([15, 15]), { winner: 0, why: 'turns' });
  assert.deepEqual(run([15, 16]), { winner: 1, why: 'turns' });
});
test('numbers come from the data: 4 lanes, 8 Stars', () => {
  const d = table({ rules: { lanes: 4, stars: 8 }, hearts: [99, 99] });
  put(d, 'a', 3);
  for (let i = 0; i < 16; i++) d.endTurn();
  assert.equal(d.sides[0].stars, 8);
});
test('a deck can not hold a card that is off or unknown', () => { assert.throws(() => table({ mine: 'gone' }), /off/); assert.throws(() => table({ mine: 'nobody' }), /not exist/); });

for (const [name, fn] of tests) { try { fn(); } catch (e) { console.log(`✗ ${name}`); throw e; } }
console.log(`${tests.length} rule checks passed.`);

// ---- Part 2: whole duels with the real cards --------------------------------------------------------------------
const live = liveIds(CARDS);
function randomDeck(rng) {
  const deck = [];
  while (deck.length < RULES.deck) { const id = live[Math.floor(rng() * live.length)]; if (deck.filter((x) => x === id).length < RARITY[CARDS[id].rarity].limit) deck.push(id); }
  return deck;
}
function playOut(mine, yours, rng) {
  const d = new Duel({ cards: CARDS, words: WORDS, powers: POWERS, rules: RULES, rng, sides: [{ name: 'Lara', hearts: 15, power: 'cuddle', cards: mine }, { name: 'Foe', hearts: TEST_DUEL.foe.hearts, power: 'cuddle', cards: yours }] });
  d.start();
  for (let steps = 0; !d.over; steps++) {
    assert.ok(steps < 400, 'a duel must end');
    if (d.active === 0 && !d.powerBlocked() && !d.asks(POWERS.cuddle.effects).length) d.usePower();
    standInStep(d, rng);
    for (const s of d.sides) {
      const onTable = s.lanes.filter(Boolean);
      assert.equal(s.deck.length + s.hand.length + s.discard.length + onTable.length + onTable.reduce((n, f) => n + f.gifts.length, 0), RULES.deck, 'no card is lost or copied');
      assert.ok(s.stars >= 0 && s.hand.length <= RULES.hand && s.heart >= 0 && s.heart <= s.max);
      for (const f of onTable) assert.ok(f.heart > 0 && f.heart <= f.max);
    }
  }
  return d;
}
const report = (label, decks, n = 400) => {
  let wins = 0, turns = 0, late = 0;
  for (let i = 0; i < n; i++) { const rng = seeded(i + 1); const d = playOut(...decks(rng), rng); wins += d.over.winner === 0; turns += d.sides[0].turn; late += d.over.why === 'turns'; }
  console.log(`${label}: ${n} duels finished, Lara wins ${Math.round((wins / n) * 100)}%, ${(turns / n).toFixed(1)} turns each on average, ${Math.round((late / n) * 100)}% reach the turn limit`);
};
for (const deck of Object.values(TEST_DUEL.decks)) report(deck.name, () => [deck.cards, TEST_DUEL.foe.cards]);
report('Random decks', (rng) => [randomDeck(rng), randomDeck(rng)]);
console.log('Duel test passed.');
