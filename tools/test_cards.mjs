// Where cards come from (docs/CARDS.md §8), plain Node, a few seconds: `node tools/test_cards.mjs`. The shop (one pack a day, 20 cards, sold out for good), choices that wait,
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
const { cardCup } = await load('src/systems/cardCup.js');
const { cardPages } = await load('src/systems/cardPages.js');
const { waysTo, lostCards } = await load('src/systems/cardWays.js');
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

test('the shop sells the 14 Commons and 6 Rares, nothing else', () => {
  assert.equal(all.length, 48);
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
const OLD_SHOP = stock.filter((id) => !['gojo_day_off', 'stolen_sack'].includes(id)), NEW = ['gojo_day_off', 'stolen_sack', 'ticket_master', 'golden_ticket', 'cindy_lou', 'jester', 'nanami', 'smg3'];
const two = (ids) => Object.fromEntries(ids.map((id) => [id, 2]));
/** A save from before the second set of cards, brought up to date as the game does it. */
const oldSave = (more) => { const d = MIGRATIONS[61](MIGRATIONS[51]({ version: 51, ...more })); fresh(); Object.assign(state.cards, { ...freshState().cards, ...d.cards }); Object.assign(state.duels.foes, d.duels?.foes || {}); state.daddy.coins = d.daddy?.coins || 0; return d; };
test('a shop that was sold out opens again for its new cards alone, smaller and cheaper, and closes for good again', () => {
  oldSave({ daddy: { coins: 500 }, cards: { owned: two(OLD_SHOP), packs: { day: 3, today: 1, opened: 30, done: true } } });
  assert.deepEqual([packs.again(), packs.blocked(), packs.size(), packs.price(), packs.stock().sort()], [true, null, 2, 40, ['gojo_day_off', 'stolen_sack']]);
  assert.deepEqual(packs.buy().cards.map((c) => c.id).sort(), ['gojo_day_off', 'stolen_sack']);
  assert.deepEqual([state.daddy.coins, packs.blocked(), state.cards.packs.opened], [460, 'today', 31]);
  state.clock.day = 9; packs.buy(); state.clock.day++;
  assert.deepEqual([packs.blocked(), packs.again(), state.cards.packs.gone.length], ['sold', false, 20]);
  const notYet = oldSave({ cards: { owned: { tari: 2 }, packs: { day: 1, today: 0, opened: 2, done: false } } });
  assert.deepEqual([notYet.cards.packs.gone, packs.stock().length, packs.size(), packs.price(), packs.again()], [[], 20, 3, ECONOMY.packs.price, false], 'who was still buying goes on as before');
});
test('a page of the binder that was full keeps its prize and asks nothing back; one that had not paid yet pays', () => {
  const full = ['grinch', 'max', 'tari', 'luigi', 'meggy', 'smg4_blue_cap', 'smg4'];
  const d = oldSave({ daddy: { coins: 10 }, cards: { owned: Object.fromEntries(full.map((id) => [id, 1])), pages: ['grinch'] } });
  assert.deepEqual([d.cards.pages.sort(), d.daddy.coins], [['grinch', 'smg4'], 35]);
  const page = (id) => cardPages.list().find((p) => p.id === id);
  assert.deepEqual([page('grinch').full, page('grinch').paid, cardPages.take('grinch'), cardPages.waiting()], [false, true, 0, false]);
  for (const id of ['stolen_sack', 'cindy_lou']) cards.add(id);
  assert.deepEqual([page('grinch').full, cardPages.take('grinch'), cardPages.waiting()], [true, 0, false], 'and pays only once');
});
test('a step beaten in an old save is won once more for a prize with a new card in it', () => {
  oldSave({ cards: { owned: {} }, duels: { foes: { gojo: { best: 4, wins: 9 }, pierrot: { best: 2 }, jax: { best: 3 } } } });
  assert.deepEqual([battles.of('gojo').again, battles.of('pierrot').again, battles.of('jax').again], [[0, 2], [1], []]);
  state.friends.gojo = { points: 500, met: true, quest: 0, scenes: [] };
  assert.ok(waysTo('nanami').some((w) => w.kind === 'battle' && w.short.includes('Gojo')));
  const pay = battles.finish('gojo', 2, true);
  assert.deepEqual([pay.pick.ids, pay.step, battles.of('gojo').again, battles.finish('gojo', 2, true).pick], [FOES.gojo.prizes[2], false, [0], null]);
  for (const [who, f] of Object.entries(FOES)) f.prizes.forEach((ids, step) => { oldSave({ duels: { foes: { [who]: { best: 4 } } } }); assert.equal(battles.picks(who, step), ids.some((id) => NEW.includes(id)), `${who} ${step}`); });
});
test('every new card can be got in an old save that had won everything, also when Daddy chooses another card each time', () => {
  oldSave({ cards: { owned: two(OLD_SHOP), packs: { done: true } }, duels: { foes: Object.fromEntries(Object.keys(FOES).map((id) => [id, { best: 4 }])) } });
  state.cardCup.won = [1, 1, 1, 1];
  for (const id of Object.keys(FOES)) state.friends[id] = { points: 500, met: true, quest: 9, scenes: [2, 4, 6] };
  for (const id of NEW) assert.ok(waysTo(id).length, id);
  assert.ok(!cards.pool('epic').includes('nanami'), 'an Epic to win is not in the dig spots');
  for (const [who, f] of Object.entries(FOES)) f.prizes.forEach((ids, step) => battles.finish(who, step, true));
  assert.ok(!cards.pool('epic').includes('nanami'), 'not while a choice is waiting');
  for (const p of [...prizes.waiting()]) prizes.take(p, p.ids.find((id) => !NEW.includes(id)));
  for (const id of NEW) assert.ok(waysTo(id).length, `${id} after choosing other cards`);
  assert.ok(['jester', 'nanami', 'smg3'].every((id) => cards.pool('epic').includes(id)), 'missed: dig spots have them now');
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
    assert.ok(prizes.waiting().every((p, i) => p.ids.every((c) => (i < 2 ? CARDS[c].rarity === ['common', 'rare'][i] : CARDS[c].rarity === 'epic' || CARDS[c].type === 'gift'))), id);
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
      battles.finish(id, step, Math.random() < [0.95, 0.63, 0.58][step]);
    }
    for (const p of [...prizes.waiting()]) { const use = p.ids.filter((id) => cards.wants(id)); prizes.take(p, use[Math.floor(Math.random() * use.length)] || p.ids[0]); }
    if (stock.every((id) => cards.owns(id))) out.kinds ||= day;
    if (packs.soldOut()) out.sold = day;
  }
  return out;
}
test('the third copy makes a card shiny; copies after that are spares; a second Legendary is never kept', () => {
  fresh();
  assert.deepEqual([1, 2, 3, 4].map(() => { const a = cards.add('tari'); return [a.isNew, a.shiny, a.spare]; }), [[true, false, 0], [false, false, 0], [false, true, 0], [false, false, RARITY.common.spare]]);
  assert.deepEqual([cards.spares('tari'), cards.trade(['tari']), cards.count('tari'), cards.isShiny('tari')], [1, RARITY.common.spare, 3, true]);
  for (let i = 0; i < 3; i++) cards.add('caine');
  assert.ok(cards.isShiny('caine') && !cards.spares('caine'));
  cards.add('gojo'); assert.deepEqual([cards.add('gojo').shiny, cards.count('gojo'), cards.isShiny('gojo')], [false, 1, false]);
});
test('an old save: whoever has three copies has a shiny card, and keeps every copy', () => {
  const old = MIGRATIONS[49]({ version: 49, cards: { owned: { tari: 5, gojo: 1, husk: 3, caine: 2 }, shiny: ['gojo'] } });
  assert.deepEqual([old.version, old.cards.shiny, old.cards.owned.tari], [50, ['gojo', 'tari', 'husk'], 5]);
});
test('a full page of the binder pays once; the pages hold all cards', () => {
  fresh();
  assert.equal(cardPages.list().reduce((n, p) => n + p.cards.length, 0), 48);
  assert.deepEqual([cardPages.take('grinch'), cardPages.waiting()], [0, false]);
  for (const id of ['grinch', 'max', 'stolen_sack', 'cindy_lou']) cards.add(id);
  assert.deepEqual([cardPages.waiting(), cardPages.take('grinch'), cardPages.take('grinch'), state.daddy.coins, cardPages.waiting()], [true, 20, 0, 20, false]);
});
test('every card says how to get it, and what is over is not promised any more', () => {
  fresh();
  assert.deepEqual(lostCards(), []);
  assert.deepEqual(waysTo('gojo').map((w) => w.kind), ['unmet']);
  state.friends.gojo = { points: 40, met: true, quest: 0 };
  assert.deepEqual([waysTo('gojo')[0].kind, waysTo('moon_sprite')[0].kind, waysTo('daddys_hug')[0].kind, waysTo('goose_attack')[0].kind], ['hearts', 'cup', 'care', 'unmet']);
  assert.deepEqual(waysTo('wishing_star').map((w) => w.kind), ['battle', 'cardCup', 'dig']);
  Object.assign(battles.of('gojo'), { best: 4 }); state.cardCup.won = [1, 1, 1, 0];
  assert.deepEqual(waysTo('wishing_star').map((w) => w.kind), ['dig']);
  assert.deepEqual(waysTo('yuji').map((w) => w.kind), ['shop', 'rematch', 'dig']);
  state.cards.packs.gone = [...stock];
  assert.ok(waysTo('meggy').length && !waysTo('meggy').some((w) => w.kind === 'shop'));
  for (const id of all) cards.add(id);
  for (const id of all) if (CARDS[id].rarity !== 'legendary') assert.ok(waysTo(id).some((w) => w.again), `${id}: another copy must stay possible`);
});
// ---- The Card Cup ----
const cupReady = (day = 4, friends = ['gojo', 'mahito', 'vox']) => {
  fresh(); state.clock.day = day; state.duels.lesson = true;
  state.unlocked.rooms.push('circus_gate', 'circus_stage');
  for (const id of friends) state.friends[id] = { points: 500, met: true, quest: 0 };
};
const tryAll = (rank) => { cardCup.start(rank); return [1, 2, 3].map(() => cardCup.finish(true)).at(-1); };
test('the Card Cup is open on the last two days of every five', () => {
  assert.deepEqual(Array.from({ length: 21 }, (_, i) => i + 1).filter((d) => cardCup.isOpen(d)), [4, 5, 9, 10, 14, 15, 19, 20]);
  fresh(); state.clock.day = 5; assert.equal(cardCup.nextDay(), 9);
});
test('the Card Cup needs the lesson, the circus and three friends to battle; Pierrot judges, the Grinch stays home', () => {
  cupReady(); assert.ok(cardCup.ready() && cardCup.waiting());
  cupReady(4, ['gojo', 'mahito', 'pierrot', 'grinch']); assert.deepEqual([cardCup.ready(), cardCup.players()], [false, ['gojo', 'mahito']]);
  cupReady(); state.duels.lesson = false; assert.equal(cardCup.ready(), false);
  cupReady(); state.unlocked.rooms = ['bedroom']; assert.equal(cardCup.ready(), false);
  cupReady(6); assert.deepEqual([cardCup.waiting(), cardCup.start(0)], [false, null]);
});
test('a try: three different friends, saved between battles, also when the Cup has closed; one try a day; losing pays a little', () => {
  cupReady(5);
  const run = cardCup.start(0);
  assert.equal(new Set(run.foes).size, 3);
  assert.deepEqual([cardCup.start(0), cardCup.finish(true).over, cardCup.run().n, state.daddy.coins], [null, false, 1, 0]);
  replaceState(JSON.parse(JSON.stringify(state)));
  state.clock.day = 7;
  assert.ok(cardCup.waiting() && cardCup.foe().id === run.foes[1]);
  const lost = cardCup.finish(false);
  assert.deepEqual([lost.over, lost.coins, state.daddy.coins, cardCup.run(), cardCup.waiting()], [true, 10, 10, null, false]);
  state.clock.day = 9; assert.ok(cardCup.start(0)); cardCup.finish(false);
  assert.equal(cardCup.waiting(), false, 'one try a day');
  state.clock.day = 10; assert.ok(cardCup.waiting(), 'and one more the next day');
});
test('the ranks open one after another, play their own step, and pay their first prize once', () => {
  cupReady(4, ['gojo', 'mahito', 'vox', 'pomni', 'jax', 'smg4']);
  assert.deepEqual([cardCup.start(1), cardCup.ranks().map((r) => r.open)], [null, [true, false, false, false]]);
  const paper = tryAll(0);
  assert.ok(paper.champion && paper.first && paper.find.cards.length === 3 && !paper.pick);
  state.clock.day = 5; cardCup.start(1);
  assert.deepEqual([cardCup.foe().level, cardCup.foe().rule], ['clever', null]);
  let r; for (let i = 0; i < 3; i++) r = cardCup.finish(true);
  assert.ok(r.pick.ids.length === 15 && r.pick.ids.every((id) => CARDS[id].rarity === 'rare'), 'any Rare');
  state.clock.day = 9; r = tryAll(2); assert.deepEqual(r.pick.ids.map((id) => CARDS[id].rarity), Array(7).fill('epic'));
  state.clock.day = 10; cardCup.start(3); assert.ok(cardCup.foe().rule); for (let i = 0; i < 3; i++) r = cardCup.finish(true);
  assert.deepEqual([r.pick.why, prizes.ready().includes(r.pick)], ['shiny', false], 'waits for a Legendary');
  cards.add('gojo');
  assert.deepEqual([prizes.idsOf(r.pick), prizes.take(r.pick, 'gojo').shiny, cards.isShiny('gojo'), cards.count('gojo'), prizes.idsOf({ why: 'shiny' })], [['gojo'], true, true, 1, []]);
  state.clock.day = 14; const had = state.cards.picks.length; r = tryAll(1);
  assert.deepEqual([r.champion, r.first, state.cards.picks.length, r.find.kind], [true, false, had, 'pack']);
  for (const id of stock) while (cards.wants(id)) cards.add(id);
  state.clock.day = 15; const coins = state.daddy.coins; r = tryAll(0);
  assert.deepEqual([r.find, r.coins, state.daddy.coins], [null, ECONOMY.cardCup.again, coins + ECONOMY.cardCup.again]);
});
test('Daddy hears once when it opens, and only when she may take part', () => {
  cupReady(4); assert.deepEqual([cardCup.news(), cardCup.news()], [true, false]);
  state.clock.day = 5; assert.equal(cardCup.news(), false);
  state.clock.day = 9; assert.equal(cardCup.news(), true);
  cupReady(4, ['gojo']); assert.equal(cardCup.news(), false);
});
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
