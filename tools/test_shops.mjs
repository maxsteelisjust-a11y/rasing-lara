// Town shop rule test (docs/TOWN_PLAN.md §6): plain Node, a second or two. `node tools/test_shops.mjs`, run after touching systems/bowShop.js, curio.js,
// data/shops.js or anything sold. The shelf never repeats before everything was shown, never offers what she owns, keeps the held thing, and shows nothing
// of a visitor's before they qualify.
import assert from 'node:assert/strict';
import { state, freshState, replaceState } from '../src/core/state.js';
import { bowShop } from '../src/systems/bowShop.js';
import { curio } from '../src/systems/curio.js';
import { dig } from '../src/systems/dig.js';
import { guests } from '../src/systems/guests.js';
import { FRIENDSHIP } from '../src/data/visitors.js';
import { FURNITURE } from '../src/data/furniture.js';
import { ROOMS } from '../src/data/rooms.js';
import { CRAFTS } from '../src/data/shops.js';

let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const reset = () => { replaceState(freshState()); state.bakery.shifts = 1; };
const nextDay = () => { state.clock.day++; return bowShop.shelf(random); };

// 1. A new game: the shop pieces are not hers, no room starts with one, the shops are shut.
replaceState(freshState());
const pool = bowShop.pool(), everything = [...pool.goods, ...pool.home];
assert.equal(pool.home.length, 16, '10 old shop pieces, 2 new ones and 4 that a new game used to own');
assert.ok(everything.every((id) => !bowShop.owns(id)), 'nothing sold in town is owned in a new game');
for (const room of Object.values(ROOMS)) for (const slot of Object.values(room.slots || {})) assert.ok(!FURNITURE[slot.default]?.unlock.shop, `default ${slot.default} must not be sold`);
assert.equal(bowShop.open(), false);
assert.equal(curio.open(), false);
assert.equal(curio.bench(), null, 'no bench before Mahito qualifies');
assert.deepEqual(bowShop.rack(), [], 'no visitor rack in a new game');
assert.deepEqual(curio.crafts(), []);

// 2. Four a day (3 + 1), and nothing repeats until everything has been shown.
reset();
for (const [part, list, n] of [['goods', pool.goods, 3], ['home', pool.home, 1]]) {
  reset();
  const shown = [];
  for (let day = 0; shown.length < list.length; day++) {
    const shelf = nextDay();
    assert.equal(shelf.length, 4, `four on day ${state.clock.day}`);
    const today = shelf.filter((id) => list.includes(id));
    assert.equal(today.length, n, `${n} ${part}`);
    shown.push(...today.slice(0, list.length - shown.length));
  }
  assert.equal(new Set(shown).size, list.length, `${part}: every one shown before any comes back`);
}

// 3. The same shelf all day, the held thing stays, a bought thing is gone for good.
reset();
let shelf = nextDay();
assert.deepEqual(bowShop.shelf(random), shelf, 'same shelf all day');
const kept = shelf[1];
bowShop.hold(kept);
for (let i = 0; i < 20; i++) assert.ok(nextDay().includes(kept), 'held thing is still there');
assert.equal(bowShop.buy(kept), false, 'not enough coins');
state.daddy.coins = 100000;
assert.equal(bowShop.buy(kept), true);
assert.ok(bowShop.owns(kept) && bowShop.holding() === null);
assert.equal(bowShop.buy(kept), false, 'never twice');
for (let i = 0; i < 60; i++) for (const id of nextDay()) assert.notEqual(id, kept, 'owned things never appear');
for (let i = 0; i < 200; i++) for (const id of nextDay()) bowShop.buy(id);
assert.deepEqual(nextDay(), [], 'bought the lot');
assert.ok(everything.every((id) => bowShop.owns(id)));

// 4. The Curio Shop: stays open once open, buys finds, the seeds of old saves too.
reset();
state.shop.curio = true;
state.bag.finds = { forage_berry: 1, seed_sprout: 2 };
const coins = state.daddy.coins;
assert.deepEqual(curio.forSale().map((f) => f.id).sort(), ['forage_berry', 'seed_sprout']);
assert.equal(curio.sell('forage_berry'), true);
assert.equal(state.daddy.coins, coins + 3);
assert.equal(curio.sell('forage_berry'), false);
assert.equal(curio.sell('seed_sprout') && curio.sell('seed_sprout'), true);
assert.equal(curio.forSale().length, 0);
// and nobody digs up a seed any more: a card comes in 40 of 100 digs, a little more with the guard against bad luck
const rolls = Array.from({ length: 20000 }, () => dig.roll('park')), share = (kind) => rolls.filter((r) => r.kind === kind).length / rolls.length;
assert.ok(!rolls.some((r) => String(r.id).startsWith('seed_')) && share('card') > 0.4 && share('card') < 0.47, `cards ${share('card')}`);
assert.equal(curio.open(), true, 'still open with nothing left');

// 5. Visitors: the bench and the rack appear once they qualify, work only while they are in town.
reset();
state.clock.day = 10;
state.daddy.coins = 2000;
state.bakery.stars = 3;
const meet = (id, hearts) => { state.friends[id] = { points: hearts * FRIENDSHIP.perHeart, met: true, from: 0 }; };
meet('mahito', 2);
meet('vox', 3);
state.clock.minutes = 7 * 60;
assert.ok(guests.earned('mahito') && !guests.may('mahito'));
assert.deepEqual(curio.bench(), { open: false });
assert.equal(curio.why('charm_locket'), 'away');
assert.equal(bowShop.rack()[0].open, false);
assert.equal(bowShop.buyRack('premium_bow'), false);
state.clock.minutes = 10 * 60;
state.bag.finds = { forage_feather: 4, forage_rose: 1, forage_moonstone: 1 };
assert.equal(curio.why('charm_rose'), 'finds');
assert.equal(curio.reshape('charm_locket'), true);
assert.deepEqual(state.bag.finds, { forage_feather: 3 }, 'used up one of each');
assert.equal(state.daddy.coins, 2000 - 15);
assert.equal(curio.why('charm_locket'), 'owned');
assert.equal(curio.reshape('charm_feather'), true);
assert.deepEqual(state.bag.finds, {});
assert.equal(Object.keys(CRAFTS).length, curio.crafts().length);
state.clock.minutes = 19 * 60;
assert.equal(bowShop.buyRack('premium_bow'), true);
assert.equal(state.daddy.coins, 2000 - 30 - 777);
assert.deepEqual(bowShop.rack(), [], 'bought: off the rack');

console.log('Shop test passed.');
