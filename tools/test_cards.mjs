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
const { bus } = await load('src/core/bus.js');
const { careDays } = await load('src/systems/careDays.js');
const { CARE_DAYS } = await load('src/data/careDays.js');
const { battles } = await load('src/systems/battles.js');
const { battleCards } = await load('src/systems/battleCards.js');
const { FOES, STEPS } = await load('src/data/duelFoes.js');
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
test('a pack: three different cards of the shop, about every second one with a Rare, best one last', () => {
  fresh();
  let rares = 0;
  for (let i = 0; i < 3000; i++) {
    const ids = packs.roll(), rare = ids.map((id) => CARDS[id].rarity === 'rare');
    assert.ok(ids.length === 3 && new Set(ids).size === 3 && ids.every((id) => stock.includes(id)), ids.join());
    rares += rare.includes(true);
    assert.ok(!rare.includes(true) || rare[2]);
  }
  assert.ok(rares > 1350 && rares < 1750, `${rares} of 3000 packs hold a Rare`);
});
test('one pack a day, wherever it is bought, for coins', () => {
  fresh(130);
  assert.equal(packs.buy().cards.length, 3);
  assert.deepEqual([packs.left(), packs.blocked(), packs.buy(), state.daddy.coins], [0, 'today', null, 70]);
  state.clock.day++;
  assert.equal(packs.blocked(), null); packs.buy(); state.clock.day++;
  assert.deepEqual([packs.blocked(), packs.buy(), state.daddy.coins, state.cards.packs.opened], ['coins', null, 10, 2]);
});
test('cards she does not have yet come more often', () => {
  fresh();
  for (const id of stock) if (id !== 'kinger') cards.add(id);
  let kinger = 0, luigi = 0;
  for (let i = 0; i < 4000; i++) { const r = packs.roll(); kinger += r.includes('kinger'); luigi += r.includes('luigi'); }
  assert.ok(kinger > luigi * 1.4, `Kinger ${kinger}, Luigi ${luigi}`);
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
test('beating a step for the first time: one of three cards to choose, once; the rarity goes with the step', () => {
  for (const id of Object.keys(FOES)) {
    fresh();
    STEPS.forEach((_, step) => {
      const pay = battles.finish(id, step, true);
      assert.deepEqual([pay.pick.who, pay.pick.step, pay.pick.ids], [id, step, FOES[id].prizes[step]]);
      assert.equal(battles.finish(id, step, true).pick, null, 'only once');
    });
    assert.deepEqual(prizes.waiting().map((p) => new Set(p.ids.map((c) => CARDS[c].rarity)).size), [1, 1, 1].map((n, i) => (i < 2 ? n : new Set(FOES[id].prizes[2].map((c) => CARDS[c].rarity)).size)));
  }
  fresh();
  assert.equal(battles.finish('gojo', 0, false).pick, null, 'not for losing');
});
test('rematches: the first win of the day against a friend may give a Common or Rare of theirs, two a day in all, coins as always', () => {
  fresh();
  const got = [], ids = Object.keys(FOES);
  for (const id of ids) battles.finish(id, 0, true);
  for (let day = 2; day < 2002; day++) {
    state.clock.day = day;
    let today = 0;
    for (const id of ids) for (const again of [false, true]) {
      const pay = battles.finish(id, 0, true);
      assert.ok(pay.coins > 0);
      if (!pay.find) continue;
      assert.ok(!again, 'only the first win of the day'); assert.ok(battleCards.pool(id).includes(pay.find.id));
      today++; got.push(CARDS[pay.find.id].rarity);
    }
    assert.ok(today <= ECONOMY.duels.rematch.perDay);
  }
  const rare = got.filter((r) => r === 'rare').length / got.length;
  assert.ok(rare > 0.26 && rare < 0.34 && !got.some((r) => r === 'epic' || r === 'legendary'), `Rare ${rare}`);
});
test('an old save chooses once for every step it had beaten', () => {
  const old = MIGRATIONS[46]({ version: 46, cards: { picks: [{ why: 'promise', ids: ['caine'] }] }, duels: { lesson: true, foes: { gojo: { best: 2 }, vox: { best: 0 }, smg4: { best: 3 } } } });
  assert.deepEqual(old.cards.picks.map((p) => [p.why, p.who, p.step]), [['promise', undefined, undefined], ['step', 'gojo', 0], ['step', 'gojo', 1], ['step', 'smg4', 0], ['step', 'smg4', 1], ['step', 'smg4', 2]]);
  assert.deepEqual(old.cards.picks[2].ids, FOES.gojo.prizes[1]);
  assert.equal(MIGRATIONS[46]({ version: 46 }).cards, undefined);
});
test('seven good care days give their card; a missed day only pauses the count', () => {
  fresh();
  const all = CARE_DAYS.jobs.map((j) => j.id);
  const spend = (ids) => { state.clock.day++; for (const id of ids) { careDays.did(id); careDays.did(id); } };
  spend(all); spend(all); spend(all.slice(1)); spend([]); state.clock.day += 9; spend(all);
  assert.deepEqual([careDays.good(), prizes.waiting().length], [3, 0]);
  for (let i = 0; i < 4; i++) spend(all);
  assert.deepEqual([careDays.good(), careDays.over(), prizes.waiting().map((p) => [p.why, p.ids])], [7, true, [['care', ['daddys_hug']]]]);
  spend(all);
  prizes.take(prizes.waiting()[0], 'daddys_hug');
  assert.deepEqual([careDays.good(), cards.count('daddys_hug'), prizes.waiting().length], [7, 1, 0]);
});
test('every care job is noticed when it really happens', () => {
  fresh(); careDays.init();
  for (const [event, e, id] of [['lara:eat', { drink: 'water' }, 'drink'], ['bowl:done', 'food_bowl', 'food'], ['care:done', { id: 'brush' }, 'clean'], ['train:done', { id: 'manners' }, 'play'], ['lara:petted', undefined, 'pet']]) {
    assert.ok(!careDays.today().includes(id)); bus.emit(event, e); assert.ok(careDays.today().includes(id), id);
  }
  assert.equal(careDays.good(), 1);
});
const OPENS = { gojo: 4, pierrot: 6, vox: 7, pomni: 8, jax: 9, mahito: 10, smg4: 11 };        // about when each friend can be battled
/** Play one binder: a pack every `packEvery` days from day 3 on, `digs` a day, `battles` a day against different friends, won 95, 65 and 40 times in 100 on steps 1 to 3 (the later ones only
 *  once her deck is up to it). A choice goes to a card a deck can use. Returns the day she has every shop card, and the day the shop is empty. */
function binder({ days = 150, digs = 3, packEvery = 1, fights = 3 }) {
  fresh(1e6);
  for (const id of STARTER) cards.add(id);
  const out = {}, often = (n) => Math.floor(n) + (Math.random() < n % 1);
  for (let day = 2; day <= days && !out.sold; day++) {
    state.clock.day = day;
    if (day > 2 && day % packEvery === 0) packs.buy();
    for (let i = often(digs); i > 0; i--) dig.roll('park');
    for (const id of Object.keys(OPENS).filter((f) => OPENS[f] <= day).sort(() => Math.random() - 0.5).slice(0, often(fights))) {
      const step = Math.min(battles.of(id).best, day >= 22 ? 2 : day >= 12 ? 1 : 0);
      battles.finish(id, step, Math.random() < [0.95, 0.65, 0.4][step]);
    }
    for (const p of [...prizes.waiting()]) { const use = p.ids.filter((id) => cards.wants(id)); prizes.take(p, use[Math.floor(Math.random() * use.length)] || p.ids[0]); }
    if (stock.every((id) => cards.owns(id))) out.kinds ||= day;
    if (packs.soldOut()) out.sold = day;
  }
  return out;
}
test('how fast the shop empties: two to three weeks for a keen player', () => {
  const run = (o) => { const r = Array.from({ length: 300 }, () => binder(o)); return [middle(r.map((x) => x.kinds || 999)), middle(r.map((x) => x.sold || 999))]; };
  const keen = run({}), calm = run({ digs: 1, packEvery: 2, fights: 1 });
  for (const [who, [kinds, sold]] of Object.entries({ keen, calm })) console.log(`  ${who} player: every shop card on day ${kinds}, sold out on day ${sold}`);
  assert.ok(keen[1] >= 14 && keen[1] <= 25, `sold out on day ${keen[1]}`);
});

let failed = 0;
for (const [name, fn] of tests) {
  try { fn(); console.log(`ok  ${name}`); } catch (e) { failed++; console.log(`FAIL ${name}\n     ${e.message}`); }
}
console.log(failed ? `${failed} failed` : `all ${tests.length} passed`);
process.exit(failed ? 1 : 0);
