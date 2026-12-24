// Where cards come from (docs/CARDS.md §8), plain Node, a few seconds: `node tools/test_cards.mjs`. The shop (one pack a day, 18 cards, sold out for good), choices that wait,
// and how fast a player's binder fills up. Run it after touching the shop, prizes, digs or card data.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const load = async (p) => import(pathToFileURL(path.join(root, p)).href);
const { state, freshState, replaceState } = await load('src/core/state.js');
const { cards } = await load('src/systems/cards.js');
const { packs } = await load('src/systems/packs.js');
const { prizes } = await load('src/systems/prizes.js');
const { dig } = await load('src/systems/dig.js');
const { CARDS, RARITY, STARTER } = await load('src/data/cards.js');
const { ECONOMY } = await load('src/data/economy.js');
const { MIGRATIONS } = await load('src/core/saveSteps.js');
const { liveIds } = await load('src/core/content.js');

const fresh = (coins = 0) => { replaceState(freshState()); state.daddy.coins = coins; };
const all = liveIds(CARDS), stock = packs.stock();
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('the shop sells the 12 Commons and 6 Rares, nothing else', () => {
  assert.equal(all.length, 40);
  assert.deepEqual(stock.filter((id) => CARDS[id].rarity === 'common').sort(), all.filter((id) => CARDS[id].rarity === 'common').sort());
  assert.deepEqual(stock.filter((id) => CARDS[id].rarity !== 'common').sort(), ['charlie', 'golden_collar', 'meggy', 'tickle_time', 'toge', 'zooble']);
});
test('a pack: three different cards of the shop, at least one Rare, best one last', () => {
  fresh();
  for (let i = 0; i < 3000; i++) {
    const ids = packs.roll();
    assert.ok(ids.length === 3 && new Set(ids).size === 3 && ids.every((id) => stock.includes(id)), ids.join());
    assert.equal(CARDS[ids[2]].rarity, 'rare');
  }
});
test('one pack a day, wherever it is bought, for coins', () => {
  fresh(130);
  assert.equal(packs.buy().cards.length, 3);
  assert.deepEqual([packs.left(), packs.blocked(), packs.buy(), state.daddy.coins], [0, 'today', null, 70]);
  state.clock.day++;
  assert.equal(packs.blocked(), null); packs.buy(); state.clock.day++;
  assert.deepEqual([packs.blocked(), packs.buy(), state.daddy.coins, state.cards.packs.opened], ['coins', null, 10, 2]);
});
test('cards she still needs come more often', () => {
  fresh();
  for (const id of stock) if (id !== 'kinger' && id !== 'toge') cards.add(id), cards.add(id);
  let kinger = 0, luigi = 0, toge = 0;
  for (let i = 0; i < 4000; i++) { const r = packs.roll(); kinger += r.includes('kinger'); luigi += r.includes('luigi'); toge += r.includes('toge'); }
  assert.ok(kinger > luigi * 1.4, `Kinger ${kinger}, Luigi ${luigi}`);
  assert.ok(toge > 4000 / 3, `Toge ${toge}`);
});
test('sold out for good once a deck can use no more, whatever gave the last card', () => {
  fresh(9999);
  for (const id of stock) for (let i = 0; i < RARITY[CARDS[id].rarity].limit; i++) if (id !== 'toge' || i) cards.add(id);
  assert.equal(packs.blocked(), null);
  cards.add('toge');                                                   // from a dig, say
  assert.deepEqual([packs.blocked(), packs.buy(), state.daddy.coins], ['sold', null, 9999]);
  state.cards.owned.toge = 1; state.clock.day += 5;
  assert.equal(packs.blocked(), 'sold', 'they never come back');
});
test('a choice waits until it is made, gives one card and is gone', () => {
  fresh();
  const pick = prizes.offer('promise', ['vaggie', 'alastor']);
  assert.equal(prizes.waiting().length, 1);
  assert.equal(prizes.take(pick, 'gojo'), null);
  assert.equal(prizes.take(pick, 'vaggie').isNew, true);
  assert.deepEqual([prizes.waiting().length, prizes.take(pick, 'alastor'), cards.count('vaggie'), cards.count('alastor')], [0, null, 1, 0]);
});
test('the old promise: packs opened towards the next sure Epic give one she is missing', () => {
  const old = (opened, owned) => MIGRATIONS[45]({ version: 45, daddy: { coins: 5 }, cards: { owned, packs: { day: 1, today: 0, opened } } });
  assert.deepEqual(old(7, { vaggie: 1 }).cards.picks, [{ why: 'promise', ids: ['wishing_star', 'alastor', 'caine'] }]);
  assert.equal(old(0, {}).cards.picks, undefined);
  assert.equal(old(20, {}).cards.picks, undefined);
  const rich = old(3, { vaggie: 1, wishing_star: 1, alastor: 1, caine: 1 });
  assert.deepEqual([rich.cards.picks, rich.daddy.coins], [undefined, 25]);
});
/** Play one binder for `days`: a pack every `packEvery` days from day 2, `digs` a day. */
function binder({ days = 90, digs = 3, packEvery = 1 }) {
  fresh(1e6);
  for (const id of STARTER) cards.add(id);
  const out = { kinds: null, sold: null };
  for (let day = 2; day <= days; day++) {
    state.clock.day = day;
    if (day % packEvery === 0) packs.buy();
    for (let i = 0; i < digs; i++) if (Math.random() < digs - i) dig.roll('park');
    out.kinds ||= stock.every((id) => cards.owns(id)) && day;
    out.sold ||= packs.soldOut() && day;
    if (out.sold) break;
  }
  return out;
}
test('how fast the shop empties', () => {
  const run = (o) => { const r = Array.from({ length: 300 }, () => binder(o)); return `every shop card on day ${middle(r.map((x) => x.kinds || 99))}, sold out on day ${middle(r.map((x) => x.sold || 99))}`; };
  console.log(`  keen player:  ${run({})}`);
  console.log(`  calm player:  ${run({ digs: 1, packEvery: 2 })}`);
});

let failed = 0;
for (const [name, fn] of tests) {
  try { fn(); console.log(`ok  ${name}`); } catch (e) { failed++; console.log(`FAIL ${name}\n     ${e.message}`); }
}
console.log(failed ? `${failed} failed` : `all ${tests.length} passed`);
process.exit(failed ? 1 : 0);
