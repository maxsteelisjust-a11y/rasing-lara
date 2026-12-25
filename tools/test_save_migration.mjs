// Save migration test: loads old saves (v11 before skills and cards … v23 before the town; circus cup records are kept and cleaned too) in headless Chrome and checks it upgrades cleanly.
// Run: node tools/test_save_migration.mjs (it starts its own server and Chrome, see game_page.mjs)
// Checks: the game boots with no console errors, the save becomes the current version, old progress is kept, every skill
// starts at level 0, and broken skill numbers in a save are repaired.
import assert from 'node:assert/strict';
import { SAVE_VERSION as NOW } from '../src/core/state.js';
import { startGames, closeGames } from './game_page.mjs';

const v11 = {
  version: 11, lastSaved: Date.now(),
  lara: { name: 'Lara', age: 'puppy', needs: { hunger: 55, thirst: 60, energy: 70, hygiene: 80, bladder: 50, fun: 40, affection: 65 },
    activity: 'awake', x: 300, y: 600, facing: 1, wear: { fur: null, neck: 'collar12', charm: null, head: null }, toyLove: { ball: 6 } },
  daddy: { coins: 321, level: 1, xp: 0, giftDay: 3 },
  cooked: { pancakes: 3 }, clock: { minutes: 600, day: 3 }, place: 'kitchen',
};

const PACKS = { day: 0, today: 0, opened: 0, gone: [] };
const UNUSED = { day: 0, today: 0 };
const AUTO = [0, 1, 2].map(() => ({ auto: true, cards: [] }));

const animals = { meadow_bunny: 2, fluttery_butterfly: 1, little_hedgehog: 2, pond_duckling: 1, garden_mouse: 2, cheeky_fox: 2, wise_owl: 1, starlight_stag: 1, happy_hop: 2, gojo: 1 };
const friend = (scenes) => ({ points: 40, met: true, scenes, given: {} });
const mine = { auto: false, cards: ['tari', 'gojo'] }, gojo = { best: 2, wins: 4, losses: 1, winDay: 3, loseDay: 2 };
const dream = { id: 'toy', key: 'ball', day: 3 };
const met = { points: 27, met: true, from: 2, quest: 0, questOn: false, scenes: [2], given: {} };
const JOB = { shifts: 0, points: 0, stars: 0, day: 0, today: 0, special: { day: 0, id: null, berry: false }, last: [], served: {}, sign: { day: 0, sniffed: false, noted: false } };
const job = { shifts: 9, points: 17, stars: 2, day: 3, today: 2, special: { day: 3, id: 'mochi', berry: true }, last: ['yuji'], served: { pierrot: 3 }, sign: { day: 2, sniffed: true, noted: true } };
const SHELF = { day: 0, shelf: [], hold: null, seen: [], curio: false };
const bag = { accessories: ['collar12'], furniture: ['bed_cloud'], toys: ['ball', 'plush_vox', 'plush_pierrot'], finds: {} };
const played = { juggle: { day: 4, today: 2, friendDay: 4, best: [3, 1, 0] } };
const NOODLE = { shifts: 0, day: 0, today: 0, special: { day: 0, id: null, berry: false }, last: [], sign: { noted: false, told: true } };   // told: a save with four stars hears the news on loading
const pro = { ...job, stars: 4, points: 71, shifts: 40, today: 1 }, owns = { accessories: ['collar12', 'ribbon', 'bakers_cap'], furniture: ['bed_cloud'], toys: ['ball', 'plush_vox'], finds: { forage_rose: 2 }, recipes: ['ramen'] }, ownsNow = { ...owns, furniture: ['bed_cloud', 'carpet_cream'] };
const evening = { shifts: 6, day: 2, today: 1, special: { day: 3, id: 'ramen', berry: false }, last: ['yuji', 'panda'], sign: { noted: true, told: true } };
const toys = ['ball', 'plush_gojo', 'plush_duo', 'plush_smg4'];
const full = { ...met, points: 100, quest: 4, scenes: [2, 4, 6] };
const lounge = { sofa: 'sofa_lilac', tv: 'tv_rose', card_binder: 'binder_moon', plush_shelf: 'plush_shelf_lilac', tree: 'tree_christmas', friend_left: 'star_lantern', friend_right: 'prank_crate' };
const full37 = { ...v11, version: 37, place: 'lounge', lara: { ...v11.lara, x: 262, y: 860 }, daddy: { ...v11.daddy, giftDay: 999 }, friends: { gojo: full }, presents: { got: ['star_lantern', 'blindfold_ribbon'], tell: [] },
  bag: { ...owns, furniture: ['sofa_lilac', 'tv_rose', 'binder_moon', 'plush_shelf_rose', 'plush_shelf_lilac', 'carpet_rose', 'carpet_cream', 'star_lantern', 'prank_crate', 'tree_christmas'] },
  home: { bedroom: { carpet: 'carpet_cream' }, lounge }, cards: { owned: { tari: 2 }, starter: true }, cups: { jump: { puppy: { best: 3, runs: 2, prize: true } } } };
const plain = { bedroom: { bed: 'bed_cloud' } };

// Every test below boots its own saves on a page of its own, so four of them can run side by side.
const tests = [];
const test = (run) => tests.push(run);

test(async (boot, page) => {
  const s = await boot(v11);
  assert.equal(s.version, NOW, 'save upgraded to the current version');
  assert.equal(s.settings.duelMat, 'quilt', 'duels start on the pillow quilt');
  assert.deepEqual(s.cups, {}, 'no cups tried yet');
  assert.equal(s.daddy.coins, 321, 'coins kept');
  assert.equal(s.cooked.pancakes, 3, 'cooking stars kept');
  assert.equal(s.place, 'kitchen', 'place kept');
  assert.ok(!s.bag.furniture.some((id) => /^train_|^burrow_/.test(id)), 'the loose training kit is one ring in the park now');
  assert.deepEqual(s.cards, { owned: {}, seen: [], pity: 0, starter: false, decks: AUTO, deck: 0, hero: 'cuddle', packs: PACKS, picks: [], shiny: [], pages: [] }, 'no cards yet, starter chest waiting, three auto decks, no packs opened');
  assert.deepEqual(s.bag.finds, {}, 'empty finds bag');
  assert.equal(s.lara.favToy, null, 'no favourite toy picked yet');
  assert.deepEqual(s.friends, {}, 'no friends met yet');
  assert.equal(s.stats.digs, 0, 'dig counter starts at 0');
  assert.deepEqual(s.meetings, { done: [], again: [] }, 'no meetings yet');
  assert.deepEqual(s.lara.toyLove, { ball: 6 }, 'toy love kept');
  assert.deepEqual(s.shop, SHELF, 'shops start empty');
  assert.ok(!s.bag.toys.some((id) => id.startsWith('toy_')), 'no town toy given away');
  assert.deepEqual(s.noodle, { ...NOODLE, sign: { noted: false, told: false } }, 'no news before the fourth star');
  for (const id of ['manners', 'come', 'jump', 'dig', 'track']) assert.deepEqual(s.skills[id], { level: 0, xp: 0 }, `${id} starts new`);
  for (const id of ['den_cream', 'bed_cloud', 'mat_sage']) assert.ok(s.bag.furniture.includes(id), `${id} kept`);
  for (const id of ['bed_bread_loaf', 'food_bowl_noodle']) assert.ok(!s.bag.furniture.includes(id), `${id} is not given away`);
});

test(async (boot, page) => {
  // A v15 save where Gojo was already met (he used to just be in the park): he stays met, his meeting counts as done.
  const v15 = await boot({ ...v11, version: 15, friends: { gojo: { points: 23, met: true, quest: 1, questOn: false, questDigs: 0, talkDay: 1, giftDay: 0, playDay: 0, scenes: [2], given: {} } } });
  assert.equal(v15.version, NOW, 'v15 upgraded');
  assert.deepEqual(v15.meetings.done, ['gojo'], 'Gojo meeting counted as done');
  assert.equal(v15.friends.gojo.points, 23, 'Gojo friendship kept');
  assert.equal(v15.friends.gojo.from, 0, 'Gojo visits at once');
});

test(async (boot, page) => {
  // A v12 save (skills, no cards) gets the card fields and the new Dig skill.
  const v12 = await boot({ ...v11, version: 12, skills: { jump: { level: 2, xp: 4 } } });
  assert.equal(v12.version, NOW, 'v12 upgraded');
  assert.deepEqual(v12.skills.jump, { level: 2, xp: 4 }, 'skill progress kept');
  assert.deepEqual(v12.skills.dig, { level: 0, xp: 0 }, 'Dig skill added');
  assert.equal(v12.cards.starter, false, 'card fields added');
  const bad = await boot({ ...v11, version: 17, lara: { ...v11.lara, favToy: 'nope' }, skills: { jump: { level: 99, xp: -4 }, come: { level: 'x', xp: 5 }, ghost: { level: 2, xp: 1 } },
    cards: { owned: { meadow_bunny: 2, nope: 1, gojo: 0 }, seen: ['nope', 'meadow_bunny'], pity: 'x', starter: true }, bag: { finds: { seed_sprout: 2, junk: 3 } },
    friends: { gojo: { points: -5, met: true, quest: 'x', scenes: 'no', given: [] }, nobody: { points: 3 } },
    meetings: { done: ['vox', 'nope', 'vox'] },
    cups: { jump: { puppy: { best: 9, runs: -2, prize: 'yes' }, nope: { best: 1 } }, ghost: { puppy: { best: 2 } },
      circus: { ticket: { best: 2, runs: 1, prize: false }, gala: { best: 7, runs: 'x', prize: true }, puppy: { best: 3 } } } });
  assert.deepEqual(bad.cups, { jump: { puppy: { best: 3, runs: 0, prize: false } }, circus: { ticket: { best: 2, runs: 1, prize: false }, gala: { best: 3, runs: 0, prize: true } } }, 'cup records cleaned (the circus ladder keeps its own three cups)');
  assert.deepEqual(bad.skills.jump, { level: 6, xp: 0 }, 'level capped at the tier its Puppy Cup win opened, xp repaired');
  assert.deepEqual(bad.skills.come, { level: 0, xp: 5 }, 'bad level reset');
  assert.ok(!bad.skills.ghost && bad.skills.manners, 'unknown skill dropped, missing skill added');
  assert.deepEqual(bad.cards.owned, { tari: 2 }, 'unknown and empty cards dropped');
  assert.deepEqual(bad.cards.seen, ['tari'], 'unknown seen card dropped');
  assert.equal(bad.cards.pity, 0, 'bad pity reset');
  assert.deepEqual(bad.bag.finds, {}, 'unknown finds dropped');
  assert.equal(bad.lara.favToy, null, 'unknown favourite toy dropped');
  assert.ok(!bad.friends.nobody, 'unknown visitor dropped');
  assert.equal(bad.friends.gojo.points, 0, 'bad friendship points reset');
  assert.equal(bad.friends.gojo.quest, 0, 'bad quest step reset');
  assert.ok(bad.friends.gojo.met, 'met kept');
  assert.deepEqual(bad.meetings, { done: ['vox'], again: [] }, 'unknown and repeated meetings cleaned');
});

test(async (boot, page) => {
  // A v16 save at Jump 3 (the old cap) keeps its level; cups start empty so the cap stays 3 until the Puppy Cup.
  const v16 = await boot({ ...v11, version: 16, skills: { jump: { level: 3, xp: 0 } } });
  assert.equal(v16.version, NOW, 'v16 upgraded');
  assert.deepEqual(v16.cups, {}, 'v16 gets empty cups');
  assert.deepEqual(v16.skills.jump, { level: 3, xp: 0 }, 'v16 skill kept');
});

test(async (boot, page) => {
  // A v17 save with animal cards: each becomes its character with the same count; a claimed visitor gift is not given again.
  const v17 = await boot({ ...v11, version: 17, cards: { owned: animals, seen: ['cheeky_fox', 'gojo'], pity: 3, starter: true },
    friends: { gojo: { points: 60, met: true, scenes: [2, 4, 6], given: {} } }, meetings: { done: ['gojo'] } });
  assert.equal(v17.version, NOW, 'v17 upgraded');
  assert.deepEqual(v17.cards.owned, { tari: 2, niffty: 1, gangle: 2, luigi: 1, megumi: 2, meggy: 2, toge: 1, alastor: 1, happy_hop: 2, gojo: 1, panda: 1 }, 'animals became characters, counts kept, Gojo’s new gift handed out');
  assert.deepEqual(v17.cards.seen, ['meggy', 'gojo'], 'looked-at cards follow');
  assert.equal(v17.cards.pity, 3, 'dig luck kept');
  assert.deepEqual(v17.friends.gojo.scenes, [2, 4, 6], 'claimed gifts stay claimed');
});

test(async (boot, page) => {
  // A v18 save (swap already done): every claimed visitor gift also hands out the new card, once; nothing else changes.
  const v18 = await boot({ ...v11, version: 18, cards: { owned: { meggy: 2, toge: 1, alastor: 1, tari: 2 }, seen: ['meggy'], pity: 1, starter: true },
    friends: { gojo: friend([2, 4]), mahito: friend([2]), vox: friend([2]), smg4: friend([2]), pierrot: friend([2]) } });
  assert.equal(v18.version, NOW, 'v18 upgraded');
  assert.deepEqual(v18.cards.owned, { meggy: 2, toge: 1, alastor: 1, tari: 2, panda: 1, husk: 1, caine: 1 }, 'missing gift cards added, owned ones untouched (no 6-heart gift yet, so nothing for it)');
  assert.deepEqual(v18.cards.seen, ['meggy'], 'new gifts show as new');
  const none = await boot({ ...v11, version: 18, cards: { owned: {}, seen: [], pity: 0, starter: false }, friends: { vox: friend([]) } });
  assert.deepEqual(none.cards.owned, {}, 'nothing claimed, nothing given');
});

test(async (boot, page) => {
  // A v19 save gets the pillow quilt and keeps its settings; a picked mat stays picked, an unknown one is repaired.
  const v19 = await boot({ ...v11, version: 19, settings: { speed: 5, zoom: 0.8 } });
  assert.equal(v19.version, NOW, 'v19 upgraded');
  assert.deepEqual([v19.settings.duelMat, v19.settings.speed, v19.settings.zoom], ['quilt', 5, 0.8], 'quilt added, settings kept');
  const picked = await boot({ ...v11, version: 20, settings: { duelMat: 'hotel' } });
  assert.equal(picked.settings.duelMat, 'hotel', 'picked mat kept');
  const odd = await boot({ ...v11, version: 20, settings: { duelMat: 'nope' } });
  assert.equal(odd.settings.duelMat, 'quilt', 'unknown mat repaired');
});

test(async (boot, page) => {
  // A v20 save (test duels only) gets decks and an empty battle record; a v21 one keeps its own, and broken parts are repaired.
  const v20 = await boot({ ...v11, version: 20, settings: { duelMat: 'hotel' }, cards: { owned: { tari: 2 }, seen: [], pity: 2, starter: true } });
  assert.equal(v20.version, NOW, 'v20 upgraded');
  assert.deepEqual([v20.duels, v20.cards.decks, v20.cards.owned, v20.settings.duelMat], [{ lesson: false, foes: {}, cards: UNUSED }, AUTO, { tari: 2 }, 'hotel'], 'lesson waiting, auto decks, cards and mat kept');
  const v21 = await boot({ ...v11, version: 21, cards: { owned: { tari: 2, gojo: 1 }, seen: [], pity: 0, starter: true, decks: [AUTO[0], mine, AUTO[0]], deck: 1, hero: 'moon' }, duels: { lesson: true, foes: { gojo } } });
  assert.deepEqual([v21.cards.decks[1], v21.cards.deck, v21.cards.hero, v21.duels], [mine, 1, 'moon', { lesson: true, foes: { gojo: { ...gojo, again: [], lost: {} } }, cards: UNUSED }], 'decks and wins kept');
  const torn = await boot({ ...v11, version: 21, cards: { owned: {}, seen: [], pity: 0, starter: true, decks: [{ auto: false, cards: ['nope', 'tari'] }, 'x'], deck: 7, hero: 'nope' }, duels: { lesson: 'yes', foes: { gojo: { best: 9, wins: 'x', losses: -1 }, nobody: { wins: 3 } } } });
  assert.deepEqual([torn.cards.decks, torn.cards.deck, torn.cards.hero], [[{ auto: false, cards: ['tari'] }, AUTO[0], AUTO[0]], 0, 'cuddle'], 'decks repaired');
  assert.deepEqual(torn.duels, { lesson: false, foes: { gojo: { best: 4, wins: 0, losses: 0, winDay: 0, loseDay: 0, again: [], lost: {} } }, cards: UNUSED }, 'battle record repaired');
});

test(async (boot, page) => {
  // v21: Friend Packs are new; a broken pack counter is repaired, a good one (and spare copies above the deck limit) kept
  const v22 = await boot({ ...v11, version: 21, cards: { owned: { tari: 2 }, seen: [], pity: 0, starter: true, decks: AUTO, deck: 0, hero: 'cuddle' } });
  assert.deepEqual([v22.version, v22.cards.packs, v22.cards.owned], [NOW, PACKS, { tari: 2 }], 'v21 upgraded, no packs opened yet');
  const opened = await boot({ ...v11, version: 22, cards: { owned: { tari: 5 }, seen: [], pity: 0, starter: true, decks: AUTO, deck: 0, hero: 'cuddle', packs: { day: 3, today: 2, opened: 12, done: false } } });
  assert.deepEqual([opened.cards.packs, opened.cards.owned], [{ day: 3, today: 2, opened: 12, gone: [] }, { tari: 5 }], 'packs and spares kept');
  // v46: packs hold no Epics any more; the ones she was counting towards the next sure Epic give a choice of the Epics she misses.
  assert.deepEqual(opened.cards.picks, [{ why: 'promise', ids: ['vaggie', 'wishing_star', 'alastor', 'caine'] }], 'the old Epic promise is kept');
  const worn = await boot({ ...v11, version: 22, cards: { owned: {}, seen: [], pity: 0, starter: true, decks: AUTO, deck: 0, hero: 'cuddle', packs: { day: 'x', today: -4 } } });
  assert.deepEqual(worn.cards.packs, PACKS, 'pack counter repaired');
});

test(async (boot, page) => {
  // v23: lamp bedtime + dreams are new; a saved one is kept, broken parts are repaired.
  const v23 = await boot({ ...v11, version: 22 });
  assert.deepEqual([v23.version, v23.lara.lightsOut, v23.memories], [NOW, false, []], 'v22 upgraded, lights on, nothing remembered');
  const kept = await boot({ ...v11, lastSaved: Date.now(), version: 23, lara: { ...v11.lara, activity: 'sleeping', lightsOut: true }, memories: [dream] });
  assert.deepEqual([kept.lara.lightsOut, kept.memories], [true, [dream]], 'bedtime and memories kept');
  const junk = await boot({ ...v11, version: 23, lara: { ...v11.lara, lightsOut: 'yes' }, memories: [null, { id: 'nope', day: 1 }, { id: 'bath', key: null }, dream] });
  assert.deepEqual([junk.lara.lightsOut, junk.memories], [false, [dream]], 'broken bedtime and memories repaired');
});

test(async (boot, page) => {
  // v24: the town. A save that met Pierrot in the park keeps his hearts, gifts, the circus and its Map pin, and sees the town scene
  // once more; one that had not met him gets the town scene as the first meeting.
  for (const done of [['gojo', 'pierrot'], ['gojo']]) {
    const t = await boot({ ...v11, version: 23, friends: { pierrot: met }, meetings: { done }, cards: { owned: { caine: 1 }, seen: [], pity: 0, starter: true } });
    assert.equal(t.version, NOW, 'v23 upgraded');
    assert.deepEqual(t.meetings, { done: ['gojo', 'pierrot'], again: ['pierrot'] }, 'his meeting stays done and is owed once more');
    assert.deepEqual([t.friends.pierrot.points, t.friends.pierrot.scenes, t.friends.pierrot.questFound, t.cards.owned], [27, [2], [], { caine: 1 }], 'hearts, gifts and card kept');
    assert.ok(await page.evaluate(async () => (await import('./src/systems/places.js')).places.open('circus_gate')), 'circus still open');
    assert.ok(await page.evaluate(async () => (await import('./src/systems/meetings.js')).meetings.homes().some((h) => h.id === 'moonlit_circus')), 'circus pin still on the Map');
  }
  const unmet = await boot({ ...v11, version: 23, friends: {}, meetings: { done: [] } });
  assert.deepEqual(unmet.meetings, { done: [], again: [] }, 'not met: nothing owed');
});

test(async (boot, page) => {
  // v25: the bakery. An old save keeps its coins and starts with an empty work sheet; a working one is kept, broken parts are repaired.
  const v24 = await boot({ ...v11, version: 24, daddy: { ...v11.daddy, coins: 321, giftDay: 999 }, friends: { pierrot: met }, meetings: { done: ['pierrot'], again: [] } });
  assert.deepEqual([v24.version, v24.bakery, v24.daddy.coins, v24.friends.pierrot.points, v24.meetings], [NOW, JOB, 321, 27, { done: ['pierrot'], again: [] }], 'v24 upgraded, nothing lost');
  assert.deepEqual((await boot({ ...v11, version: 25, bakery: job })).bakery, job, 'the job is kept');
  const mess = await boot({ ...v11, version: 25, bakery: { ...job, shifts: 'x', stars: 40, special: { day: 3, id: 'gravel' }, last: ['nobody'], served: { nobody: 1 } } });
  assert.deepEqual(mess.bakery, { ...job, shifts: 0, stars: 5, special: { day: 0, id: null, berry: false }, last: [], served: {} }, 'broken job repaired');
});

test(async (boot, page) => {
  // v26: the town's shops. An old save keeps everything it owned and is given none of the new goods; finds in the bag open the Curio Shop;
  // two bakery stars bring the cap.
  const v25 = await boot({ ...v11, version: 25, bag: { accessories: ['collar12', 'ribbon'], furniture: ['bed_cloud'], toys: ['ball'], finds: { forage_rose: 1 } }, bakery: job });
  assert.deepEqual([v25.version, v25.bag.accessories, v25.bag.furniture, v25.bag.toys], [NOW, ['collar12', 'ribbon', 'bakers_cap'], ['bed_cloud', 'carpet_cream'], ['ball']], 'nothing lost, the cap for her two stars');
  assert.equal(v25.shop.curio, true, 'a find in the bag: the Curio Shop is open');
});

test(async (boot, page) => {
  // v28: Town T4. A v27 save keeps everything, its plushes too; it has learned no recipe yet, and quests go on where they were.
  const v27 = await boot({ ...v11, version: 27, bag, friends: { pierrot: { ...met, quest: 1 } }, meetings: { done: ['pierrot'], again: [] } });
  assert.deepEqual([v27.version, v27.bag.toys, v27.bag.recipes, v27.friends.pierrot.quest, v27.friends.pierrot.count], [NOW, bag.toys, [], 1, 0], 'v27 upgraded, nothing lost');
  const taught = await boot({ ...v11, version: 28, bag: { ...bag, recipes: ['pizza', 'nonsense'] } });
  assert.deepEqual(taught.bag.recipes, ['pizza'], 'a learned recipe is kept');
  // v29: the Circus Acts. An old save starts with an empty record; one in use is kept, broken parts are repaired.
  assert.deepEqual([v27.acts, v27.daddy.coins], [{}, v11.daddy.coins], 'no acts played yet, coins kept');
  assert.deepEqual((await boot({ ...v11, version: 29, acts: played })).acts, played, 'act stars kept');
  const ripped = await boot({ ...v11, version: 29, acts: { ...played, hats: { day: 'x', best: [9, -1] }, ghost: { day: 1 } } });
  assert.deepEqual(ripped.acts, { ...played, hats: { day: 0, today: 0, friendDay: 0, best: [3, 0, 0] } }, 'broken acts repaired');
});

test(async (boot, page) => {
  // v30: the Noodle Bar. A v29 save with four stars keeps its whole job (stars, points, the day's shifts), coins, bag and friends; the evening job starts empty and is
  // open at once. One in use is kept, broken parts are repaired. A save closed inside the bar wakes up in the street when it is shut.
  const v29 = await boot({ ...v11, version: 29, daddy: { ...v11.daddy, giftDay: 999 }, bag: owns, bakery: pro, acts: played, friends: { gojo: { ...met, points: 33 } }, meetings: { done: ['pierrot', 'gojo'], again: [] } });
  assert.deepEqual([v29.version, v29.bakery, v29.noodle, v29.bag, v29.daddy.coins, v29.acts, v29.friends.gojo.points], [NOW, pro, NOODLE, ownsNow, 321, played, 33], 'v29 upgraded, nothing lost');
  const late = await boot({ ...v11, version: 30, bakery: pro, noodle: evening, place: 'noodle_bar', clock: { minutes: 19 * 60, day: 3 } });
  assert.deepEqual([late.noodle, late.place], [evening, 'noodle_bar'], 'the evening job is kept');
  const spilt = await boot({ ...v11, version: 30, bakery: pro, noodle: { shifts: 'x', special: { day: 3, id: 'bun' }, last: ['nobody'], sign: { noted: 'yes', told: true } }, place: 'noodle_bar', clock: { minutes: 600, day: 3 } });
  assert.deepEqual([spilt.noodle, spilt.place], [NOODLE, 'town'], 'broken evening job repaired, and she is out in the street by day');
});

test(async (boot, page) => {
  // v31: Pierrot's puppet stories. A v30 save starts with none seen (one whose quest is done can watch the first at once); a count in use is kept, a broken one repaired.
  const v30 = await boot({ ...v11, version: 30, friends: { pierrot: { ...met, points: 61, quest: 4 } }, meetings: { done: ['pierrot'], again: [] } });
  assert.deepEqual([v30.version, v30.puppets, v30.friends.pierrot.quest, v30.friends.pierrot.points, v30.daddy.coins], [NOW, { day: 0, count: 0 }, 4, 61, v11.daddy.coins], 'v30 upgraded, nothing lost');
  assert.deepEqual((await boot({ ...v11, version: 31, puppets: { day: 3, count: 7 } })).puppets, { day: 3, count: 7 }, 'stories seen are kept');
  assert.deepEqual((await boot({ ...v11, version: 31, puppets: { day: 'x', count: -2 } })).puppets, { day: 0, count: 0 }, 'a broken count is repaired');
});

test(async (boot, page) => {
  // v32: the circus tent now waits for day 4, one shift is kept for the Noodle Bar, new games lose the three plush prizes. A save keeps all it had.
  const day3 = await boot({ ...v11, version: 31, bag: { toys }, friends: { pierrot: { ...met, points: 22 } }, meetings: { done: ['pierrot'], again: [] } });
  assert.deepEqual([day3.version, day3.bag.toys, day3.unlocked.rooms], [NOW, toys, ['bedroom', 'circus_gate']], 'plushes and the circus kept');
  assert.ok(await page.evaluate(async () => (await import('./src/systems/places.js')).places.open('circus_gate')), 'the tent stays up on day 3');
  const early = await boot({ ...v11, version: 31, friends: { pierrot: { ...met, points: 8 } } });
  assert.deepEqual(early.unlocked.rooms, ['bedroom'], 'no tent given to a save that had none');
});

test(async (boot, page) => {
  // v33: Willow Bridge and Lantern Lane. A circus that was open (also one closed inside the gate) stays open all the way there.
  const inside = await boot({ ...v11, version: 32, unlocked: { rooms: ['bedroom', 'circus_gate'] }, place: 'circus_gate' });
  assert.deepEqual([inside.version, inside.place, inside.skillHint], [NOW, 'circus_gate', false], 'still at the gate, the hint not yet told');
  assert.ok(await page.evaluate(async () => { const { places } = await import('./src/systems/places.js'); return ['circus_willow_bridge', 'circus_lantern_lane', 'circus_gate'].every((id) => places.open(id)); }), 'the whole way is open');
});

test(async (boot, page) => {
  // v34: the 8 and 10 heart scenes. A save with full hearts keeps everything (hearts, coins, how far the quests are) and has seen none of them yet; broken entries go.
  const v33 = await boot({ ...v11, version: 33, daddy: { ...v11.daddy, giftDay: 999 }, friends: { gojo: full, vox: { ...full, quest: 3 } } });
  assert.deepEqual([v33.version, v33.stories, v33.daddy.coins, v33.friends.gojo.points, v33.friends.gojo.quest, v33.friends.vox.quest], [NOW, { day: 0, seen: [] }, 321, 100, 4, 3], 'v33 upgraded, nothing lost');
  const mended = await boot({ ...v11, version: 34, stories: { day: 'x', seen: ['gojo_quiet', 'nobody', 'gojo_quiet'] } });
  assert.deepEqual(mended.stories, { day: 0, seen: ['gojo_quiet'] }, 'broken scene entries repaired');
  // v35: the Blooper reel, and a friend's place that opens by itself from a quest that was already done.
  const reel = await boot({ ...v11, version: 34, friends: { smg4: { ...full, quest: 5 } }, reel: { day: null, got: ['yawn', 'nothing'] } });
  assert.deepEqual([reel.version, reel.reel, reel.unlocked.rooms], [NOW, { day: 0, got: ['yawn'] }, ['bedroom', 'glitch_studio']], 'v34 upgraded, the Edit Bay invites her');
  // v36: the friends' presents. Hearts reached long ago: the pieces and costumes are there at once with ONE diary note, nothing else changed; no hearts, no present.
  const gifted = await boot({ ...v11, version: 35, daddy: { ...v11.daddy, giftDay: 999 }, bag: owns, home: { bedroom: { bed: 'bed_cloud' } }, friends: { gojo: full, jax: { ...met, points: 45 }, pomni: { ...met, points: 39 } }, notes: [] });
  assert.deepEqual([gifted.version, gifted.presents.got, gifted.presents.tell], [NOW, ['star_lantern', 'blindfold_ribbon', 'prank_crate'], ['star_lantern', 'blindfold_ribbon', 'prank_crate']], 'v35 upgraded, presents for the hearts she has');
  assert.deepEqual([gifted.bag.furniture, gifted.bag.accessories, gifted.home, gifted.daddy.coins, gifted.friends.gojo.points], [['bed_cloud', 'carpet_cream', 'star_lantern', 'prank_crate'], [...owns.accessories, 'blindfold_ribbon'], { bedroom: { bed: 'bed_cloud' } }, 321, 100], 'nothing lost, nothing moved');
  assert.equal(gifted.notes.filter((n) => n.icon === '💝').length, 1, 'one message for all of them');
  const kept36 = await boot({ ...v11, version: 36, events: { movie: { day: 'x', count: 2, told: true }, circus: { day: 1 } } });
  const settled = await boot({ ...v11, version: 36, friends: { gojo: full }, bag: { furniture: ['star_lantern'], accessories: ['blindfold_ribbon'] }, presents: { got: ['star_lantern', 'blindfold_ribbon', 'nothing'], tell: 'x' }, notes: [] });
  assert.deepEqual([gifted.events, kept36.events], [{}, { movie: { day: 0, count: 2, told: true } }], 'get-togethers start empty, one in use is repaired and kept');
  assert.deepEqual([settled.presents, settled.notes.filter((n) => n.icon === '💝').length], [{ got: ['star_lantern', 'blindfold_ribbon'], tell: [] }, 0], 'given once; broken entries repaired');
});

test(async (boot, page) => {
  // v37: Christmas. Nothing she had is lost; the Job has not begun and none of its things are owned; a plush without a picture becomes the chewed sock; a job in the sack is kept.
  const v36 = await boot({ ...v11, version: 36, daddy: { ...v11.daddy, giftDay: 999 }, lara: { ...v11.lara, favToy: 'plush_grinch', toyLove: { ball: 6, plush_grinch: 4 } }, bag: { ...owns, toys: ['ball', 'plush_grinch'] }, friends: { gojo: full }, presents: { got: ['star_lantern', 'blindfold_ribbon'], tell: [] } });
  assert.deepEqual([v36.version, v36.job, v36.bag, v36.daddy.coins, v36.friends.gojo.points], [NOW, { on: false, got: [], day: 0, today: 0, turned: false, done: false }, { ...v36.bag, ...ownsNow, toys: ['ball', 'chewed_sock'] }, 321, 100], 'v36 upgraded, nothing lost');
  assert.deepEqual([v36.lara.favToy, v36.lara.toyLove], ['chewed_sock', { ball: 6, chewed_sock: 4 }]);
  const robbing = await boot({ ...v11, version: 37, job: { on: true, got: ['gojo', 'nobody'], day: 3, today: 1 } });
  assert.deepEqual(robbing.job, { on: true, got: ['gojo'], day: 3, today: 1, turned: false, done: false }, 'the sack is kept');
});

test(async (boot, page) => {
  // v38: the lounge repaint. Sofa, TV and binder are painted in now: they leave the bag and the picks; everything else she owns, and where it stands, stays. New: the rug, the cosy spots.
  const v37 = await boot(full37);
  assert.deepEqual([v37.version, v37.bag.furniture, v37.cosy], [NOW, full37.bag.furniture.slice(5), {}], 'v37 upgraded, only the painted pieces and the doll stands left the bag');
  assert.deepEqual(v37.home, { bedroom: { carpet: 'carpet_cream' }, lounge: { tree: 'tree_christmas', friend_left: 'star_lantern', friend_right: 'prank_crate' } }, 'every other piece stands where it stood');
  assert.deepEqual([v37.daddy.coins, v37.friends.gojo.points, v37.cards.owned, v37.cups.jump.puppy.best], [531, 100, { tari: 2 }, 3], 'the stand’s 150 coins are back');
  const scene = await page.evaluate(() => { const r = window.__lara.scenes.room(); return { rug: r.props.items.carpet?.id, cups: r.painted.things.length - r.painted.photos.length, photos: r.painted.photos.length / 2, y: r.lara.y }; });
  assert.deepEqual([scene.rug, scene.cups, scene.photos], ['carpet_rose', 1, 1], 'the room is dressed from the old save');
  assert.ok(scene.y >= 955, 'Lara stood where the hearth is now: she is on the floor');
  const habits = await boot({ ...v11, version: 38, cosy: { tv: { n: 3, day: 2 }, throne: { n: 1, day: 1 } } });
  assert.deepEqual(habits.cosy, { tv: { n: 3, day: 2 } }, 'habits are kept');
});

test(async (boot, page) => {
  // v39: the kitchen repaint. Fridge, stove, table and stools are painted in: they leave the bag and the picks, the Bow Shop stool's coins come back; her mat and the friend's present stay.
  const v38 = await boot({ ...v11, version: 38, daddy: { ...v11.daddy, giftDay: 999 }, friends: { gojo: full }, presents: { got: ['star_lantern', 'blindfold_ribbon'], tell: [] },
    bag: { ...owns, furniture: ['fridge_rose', 'stove_cream', 'kitchen_table', 'stool_sage', 'stool_rose', 'mat_sage', 'star_lantern'] },
    home: { kitchen: { fridge: 'fridge_rose', stool: 'stool_rose', mat: 'mat_sage', friend_right: 'star_lantern' } } });
  assert.deepEqual([v38.version, v38.bag.furniture, v38.daddy.coins, v38.home], [NOW, ['mat_sage', 'star_lantern', 'carpet_cream'], 361, { kitchen: { mat: 'mat_sage', friend_right: 'star_lantern' } }], 'v38 upgraded, only the painted pieces left');
});

test(async (boot, page) => {
  // v40: the bathroom repaint. The tub and the toilet leave the bag and the picks; the friend's present in the corner stays; she does not start inside the furniture.
  const v39 = await boot({ ...v11, version: 39, place: 'bedroom', daddy: { ...v11.daddy, giftDay: 999 }, friends: { gojo: full }, presents: { got: ['star_lantern', 'blindfold_ribbon'], tell: [] },
    bag: { ...owns, furniture: ['tub_rose', 'bed_cloud', 'toilet_rose', 'star_lantern'] }, home: { bedroom: { bed: 'bed_cloud' }, bathroom: { tub: 'tub_rose', toilet: 'toilet_rose', friend_left: 'star_lantern' } } });
  assert.deepEqual([v39.version, v39.bag.furniture, v39.home], [NOW, ['bed_cloud', 'star_lantern', 'carpet_cream'], { bedroom: { bed: 'bed_cloud' }, bathroom: { friend_left: 'star_lantern' } }], 'v39 upgraded, only the tub and toilet left');
  const bed = await page.evaluate(() => { const r = window.__lara.scenes.room(); return [r.place, r.props.items.bed?.id, r.props.blocks(r.lara)]; });
  assert.deepEqual(bed, ['bedroom', 'bed_cloud', false], 'her own bed is there and she does not stand in it');
});

test(async (boot, page) => {
  // v41: the cream bow rug lies in the bathroom and is everyone's: bought = 60 coins back (once), not owned = hers now, from before the Bow Shop (v26) = hers already, nothing paid.
  const rug = async (version, furniture) => { const got = await boot({ ...v11, version, daddy: { ...v11.daddy, giftDay: 999 }, bag: { ...owns, furniture } }); return [got.daddy.coins, got.bag.furniture.filter((id) => id === 'carpet_cream').length]; };
  assert.deepEqual([await rug(40, ['bed_cloud', 'carpet_cream']), await rug(40, ['bed_cloud']), await rug(25, ['carpet_cream']), await rug(41, ['carpet_cream'])], [[381, 1], [321, 1], [321, 1], [321, 1]]);
});

test(async (boot, page) => {
  // v43: friends come to the house: nobody has knocked yet, nothing noticed; a visit that was going on when the game closed goes on, or is over when its hour has passed.
  const v42 = await boot({ ...v11, version: 42, daddy: { ...v11.daddy, giftDay: 999 }, friends: { gojo: full } });
  assert.deepEqual([v42.version, v42.visits, v42.notices, v42.friends.gojo.points], [NOW, { day: 0, who: {}, now: null }, { trick: 0, cup: 0, said: {}, last: {} }, full.points], 'v42 upgraded, the house is quiet');
  const ranOut = await boot({ ...v11, version: 43, daddy: { ...v11.daddy, giftDay: 999 }, friends: { gojo: full }, visits: { day: 1, who: { gojo: { asked: 1, seen: 1, n: 1 } }, now: { who: 'gojo', v: 0, until: 1, met: true, way: false } } });
  assert.deepEqual([ranOut.visits.now, ranOut.visits.who.gojo.n], [null, 1], 'a visit that ran out while the game was closed is over');
});

test(async (boot, page) => {
  // v44: no wall art in the bedroom. Bought pieces give their coins back once, everything else she owns and where it stands stays.
  const art = async (version, furniture) => { const got = await boot({ ...v11, version, daddy: { ...v11.daddy, giftDay: 999 }, bag: { ...owns, furniture }, home: { bedroom: { wall_art: furniture.at(-1), bed: 'bed_cloud' } } }); return [got.version, got.daddy.coins, got.bag.furniture, got.home]; };
  assert.deepEqual(await art(43, ['bed_cloud', 'carpet_cream', 'bedroom_art_moon', 'bedroom_art_paw', 'bedroom_art_roses', 'bakery_wall_art']), [NOW, 551, ['bed_cloud', 'carpet_cream'], plain], 'both bought pieces are paid back');
  assert.deepEqual(await art(43, ['bed_cloud', 'carpet_cream', 'bedroom_art_moon']), [NOW, 321, ['bed_cloud', 'carpet_cream'], plain], 'the starter piece cost nothing');
});

test(async (boot, page) => {
  // v45: help cards and how-to lines stop after a few times: off for whoever has played plenty (a trick she never did keeps its help), on for a save that just began; broken numbers go.
  const helped = await boot({ ...v11, version: 44, daddy: { ...v11.daddy, giftDay: 999 }, bakery: { shifts: 5 }, acts: { juggle: { day: 1, today: 1, best: [2] } } });
  assert.deepEqual([helped.version, helped.help.cards, helped.help.tips.map, helped.help.tips.duel], [NOW, { ring: 2, stir: 2, rub: 2, hold: 2, trace: 2, juggle: 2 }, 3, undefined], 'v44 upgraded, help is off');
  const young = await boot({ ...v11, version: 44, skills: {}, daddy: { ...v11.daddy, giftDay: 999 } });
  assert.deepEqual([young.help.cards, young.help.tips.map > 0], [{}, false], 'a save that just began keeps its help');
  const broken = await boot({ ...v11, version: NOW, daddy: { ...v11.daddy, giftDay: 999 }, help: { cards: { ring: 'x', hold: 1 }, tips: 7 } });
  assert.deepEqual(broken.help, { cards: { hold: 1 }, poor: {}, tips: {} }, 'broken help numbers go');
});

test(async (boot) => {
  // v47: every battle step beaten before gives its choice of three cards, once; the old choices stay; broken numbers and choices go.
  const v46 = await boot({ ...v11, version: 46, cards: { owned: { tari: 3 }, picks: [{ why: 'promise', ids: ['caine'] }] }, duels: { lesson: true, foes: { gojo: { ...met, best: 2, wins: 5 } } } });
  assert.deepEqual([v46.version, v46.cards.picks.map((p) => [p.why, p.who, p.step, p.ids.length]), v46.duels.cards, v46.duels.foes.gojo.best, v46.cards.owned], [NOW, [['promise', undefined, undefined, 1], ['step', 'gojo', 0, 3], ['step', 'gojo', 1, 3]], { day: 0, today: 0 }, 2, { tari: 3 }]);
  const broken = await boot({ ...v11, version: NOW, cards: { owned: {}, picks: ['x', { why: 'step', who: 'nobody', step: 0, ids: ['tari'] }, { why: 'step', who: 'gojo', step: 1, ids: ['toge', 'nope'] }] }, cardCup: { day: 'x', run: { rank: 9, foes: ['gojo'], n: 0 }, won: [2, 'x'] }, duels: { lesson: true, foes: {}, cards: { day: 'x' } } });
  assert.deepEqual(v46.careDays, { day: 0, did: [], good: 0 }, 'v48: good care days start now');
  assert.deepEqual([v46.cardCup, v46.cards.shiny], [{ day: 0, run: null, won: [0, 0, 0, 0], last: [], told: v46.cardCup.told }, ['tari']], 'v49: nobody has played the Card Cup; v50: three copies make one shiny');
  assert.deepEqual([v46.told.includes('*'), v46.told.every((id) => typeof id === 'string')], [false, true], 'v51: what was open already is no news');
  assert.deepEqual([broken.cardCup.day, broken.cardCup.run, broken.cardCup.won], [0, null, [2, 0, 0, 0]], 'a broken try is dropped, the wins stay');
  assert.deepEqual([broken.cards.picks, broken.duels.cards], [[{ why: 'step', who: 'gojo', step: 1, ids: ['toge'] }], { day: 0, today: 0 }]);
});

test(async (boot) => {
  // v52: eight new cards. An emptied shop opens for the new ones alone; a page that was full pays once; a beaten step whose prize has a new card can be won once more, unless its choice is waiting already.
  const two = (ids) => Object.fromEntries(ids.map((id) => [id, 2])), shop = ['tari', 'niffty', 'gangle', 'yuji', 'luigi', 'megumi', 'ragatha', 'kinger', 'happy_hop', 'cosy_bow', 'warm_cuddle', 'jingle_bell', 'meggy', 'toge', 'charlie', 'zooble', 'tickle_time', 'golden_collar'];
  const full = { tari: 2, luigi: 2, meggy: 2, smg4_blue_cap: 1, smg4: 1 }, foes = { gojo: { ...met, best: 4 }, pierrot: { ...met, best: 2 }, jax: { ...met, best: 4 } };
  const v51 = await boot({ ...v11, version: 51, daddy: { ...v11.daddy, coins: 100 }, cards: { owned: { ...two(shop), ...full }, starter: true, picks: [], pages: [], packs: { day: 9, today: 1, opened: 20, done: true } }, duels: { lesson: true, foes, cards: { day: 0, today: 0 } } });
  assert.deepEqual([v51.version, v51.cards.packs.gone, v51.cards.packs.opened, v51.cards.owned], [NOW, shop, 20, { ...two(shop), ...full }], 'v51: sold out stays so for the old cards, nothing lost');
  assert.deepEqual([v51.cards.pages, v51.daddy.coins], [['smg4'], 125], 'a page that was full pays once');
  assert.deepEqual(Object.entries(v51.duels.foes).map(([who, f]) => [who, f.again]), [['gojo', [0, 2]], ['pierrot', [1]], ['jax', []]], 'the steps with a new card in their prize');
  const v46 = await boot({ ...v11, version: 46, duels: { lesson: true, foes: { pierrot: { ...met, best: 3 } } } });
  assert.deepEqual([v46.cards.picks.filter((p) => p.ids.includes('ticket_master') || p.ids.includes('jester')).length, v46.duels.foes.pierrot.again], [2, []], 'an older save gets those choices once, not twice');
});

test(async (boot) => {
  // v53: the tent asks for Pierrot's flyers now. One that stands already stays up, with everything in it; one that did not waits for them. The circus's own story starts from its beginning; broken numbers go.
  const tent = async (points, quest, day, rooms = ['bedroom']) => { const got = await boot({ ...v11, version: 52, clock: { ...v11.clock, day }, daddy: { ...v11.daddy, giftDay: 999 }, unlocked: { rooms }, friends: { pierrot: { ...met, points, quest } }, meetings: { done: ['pierrot'], again: [] } }); return [got.version, got.unlocked.rooms.includes('circus_gate'), got.circus.story.n, got.friends.pierrot.points]; };
  assert.deepEqual([await tent(25, 0, 9), await tent(25, 0, 3), await tent(15, 0, 9), await tent(12, 0, 9, ['bedroom', 'circus_gate'])], [[NOW, true, 0, 25], [NOW, false, 0, 25], [NOW, false, 0, 15], [NOW, true, 0, 12]]);
  const broken = await boot({ ...v11, version: NOW, daddy: { ...v11.daddy, giftDay: 999 }, circus: { story: { n: 2, part: 9, day: 'x' }, ticket: { n: 44, day: 3, full: -1, room: 999 }, log: { cup: { day: 3 }, last: { fact: 'cup', day: 3 }, nothing: 1 }, told: 'x', heard: { 'jester:idle': [1, 'x'] }, moment: { day: 2, seen: ['tickets', 'nope', 'tickets'] } } });
  assert.deepEqual([broken.circus.story, broken.circus.ticket.n, broken.circus.ticket.full, broken.circus.log, broken.circus.told, broken.circus.heard, broken.circus.moment], [{ n: 2, part: 2, day: 0, choice: null }, 10, 0, { cup: { day: 3 }, last: { fact: 'cup', day: 3 } }, {}, { 'jester:idle': [1] }, { day: 2, seen: ['tickets'] }]);
});

test(async (boot) => {
  // v54: the park's ring and Mahito's front door. The seven free pieces and the park's picks go, everything else in the bag stays; the Ticket Master forgets that he counted them; an old friend of his is asked in at once (his cushion is an older present).
  const kit = ['burrow_prank', 'train_mat', 'train_hurdle', 'train_poles', 'train_tunnel', 'train_cones', 'train_signpost'], mine = ['den_rose', 'bed_cloud'];
  const old = await boot({ ...v11, version: 53, daddy: { ...v11.daddy, giftDay: 999 }, bag: { ...v11.bag, furniture: [...kit, ...mine] }, home: { bedroom: { bed: 'bed_cloud' }, park: { training: 'train_poles' } }, friends: { mahito: { ...met, points: 45 } }, circus: { ticket: { n: 2, day: 3, full: 0, room: 9 } } });
  assert.deepEqual([old.version, old.bag.furniture, old.home.park, old.home.bedroom.bed, old.circus.ticket.room, old.circus.ticket.n, old.burrow], [NOW, [...mine, 'patchwork_cushion'], undefined, 'bed_cloud', 2, 2, { n: 0, day: 0 }]);
  assert.ok(old.unlocked.rooms.includes('mahito_burrow'), '4 hearts already: the invitation comes with the first start');
  const young = await boot({ ...v11, version: 53, friends: { mahito: { ...met, points: 20 } }, burrow: { n: 'x', day: null } });
  assert.deepEqual([young.unlocked.rooms.includes('mahito_burrow'), young.burrow], [false, { n: 0, day: 0 }]);
});

test(async (boot) => {
  // v55: the friends and each other. A new, empty page; what is broken in one goes, what was seen and heard stays.
  const old = await boot({ ...v11, version: 54, daddy: { ...v11.daddy, giftDay: 999, coins: 77 }, friends: { gojo: { ...met, points: 70 } } });
  assert.deepEqual([old.version, old.cross, old.friends.gojo.points, old.daddy.coins], [NOW, { day: 0, seen: [], heard: {} }, 70, 77]);
  const broken = await boot({ ...v11, version: NOW, daddy: { ...v11.daddy, giftDay: 999 }, cross: { day: 'x', seen: ['one_bow', 'one_bow', 'nobody'], heard: { 'gojo+mahito': [1, 'x', 3], 'a+b': 5 } } });
  assert.deepEqual(broken.cross, { day: 0, seen: ['one_bow'], heard: { 'gojo+mahito': [1, 3] } });
});

tests.push(async (boot) => {
  // v61: no more seeds. Six coins each and a line in the diary; the other finds stay.
  const old = await boot({ ...v11, version: 60, daddy: { ...v11.daddy, giftDay: 999, coins: 50 }, bag: { ...v11.bag, finds: { seed_sprout: 2, seed_lavender: 1, forage_rose: 3 } } });
  assert.deepEqual([old.bag.finds, old.daddy.coins], [{ forage_rose: 3 }, 68]);
  assert.ok(old.notes[0].text.includes('18 🪙'), 'told once');
  const none = await boot({ ...v11, version: 60, daddy: { ...v11.daddy, giftDay: 999, coins: 50 }, bag: { ...v11.bag, finds: { forage_rose: 1 } }, notes: [] });
  assert.deepEqual([none.bag.finds, none.daddy.coins, none.notes.length], [{ forage_rose: 1 }, 50, 0]);
});

tests.push(async (boot) => {
  // v62: a row of losses against one friend on one step. None yet; a broken one is mended.
  const beaten = { best: 2, wins: 3, losses: 5, winDay: 1, loseDay: 2, again: [] };
  const old = await boot({ ...v11, version: 61, duels: { lesson: true, foes: { gojo: beaten } } });
  assert.deepEqual(old.duels.foes.gojo, { ...beaten, lost: {} });
  const now = await boot({ ...v11, version: NOW, duels: { lesson: true, foes: { gojo: { ...beaten, lost: { 1: 2, 2: 'x', 9: 3 } }, vox: { ...beaten, lost: 'x' } } } });
  assert.deepEqual([now.duels.foes.gojo.lost, now.duels.foes.vox.lost], [{ 1: 2 }, {}]);
});

tests.push(async (boot) => {
  // v63: the little guide. Whoever has played for a day or more is past the first ten minutes; a game that has only just begun gets them; a broken one is mended.
  const old = await boot({ ...v11, version: 62, settings: { bigText: true } });
  assert.deepEqual([old.guide.first, old.guide.fed, old.settings.guide, old.settings.bigText], [false, true, true, true]);
  const fresh = await boot({ ...v11, version: 62, clock: { minutes: 500, day: 1 }, cooked: {}, daddy: { ...v11.daddy, giftDay: 1 } });
  assert.deepEqual([fresh.guide.first, fresh.guide.fed], [true, false]);
  const broken = await boot({ ...v11, version: NOW, guide: { first: 'x', lead: { walk: [2, 3], sit: 'x', dig: [1, 99], pet: [0] } } });
  assert.deepEqual([broken.guide.first, broken.guide.fed, broken.guide.lead.walk, broken.guide.lead.sit, broken.guide.lead.dig, broken.guide.lead.pet], [false, false, [2, 3], undefined, undefined, undefined]);
});

tests.push(async (boot) => {
  // v64: a moment at each find. Whoever has dug once already has only the second one to come, whoever has dug twice too, and then hands in; Gojo's two finds stay ready.
  const at = (digs) => ({ met: true, points: 80, quest: 2, questOn: true, questDigs: 10 - digs });
  const old = await boot({ ...v11, version: 63, stats: { ...v11.stats, digs: 10 }, friends: { smg4: at(0), pomni: at(1), grinch: at(2), jax: { ...at(1), questOn: false }, vox: null } });
  assert.deepEqual(['smg4', 'pomni', 'grinch', 'jax'].map((w) => old.friends[w].questBeat), [0, 1, 1, 0]);
  const broken = await boot({ ...v11, version: NOW, friends: { smg4: { ...at(1), questBeat: 'x' }, pomni: { ...at(1), questBeat: -3 } } });
  for (const w of ['smg4', 'pomni']) assert.ok(broken.friends[w].questBeat === 0, `${w}: ${broken.friends[w].questBeat}`);
});

const { port, browser } = await startGames(), URL = `http://127.0.0.1:${port}`;
const errors = [];
async function worker() {
  const own = await browser.browserType().launch();          // one Chrome draws one page at a time, so each worker has its own
  const page = await own.newPage({ viewport: { width: 412, height: 880 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const boot = async (save) => {
    // Write the save from a page of the same site that doesn't run the game (the game saves itself when it closes).
    await page.goto(`${URL}/tools/lara_marks.json`);
    await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('raisingLara.save', JSON.stringify(s)); }, save);
    await page.goto(`${URL}/index.html`);
    await page.waitForFunction(() => window.__lara?.scenes.room(), null, { timeout: 30000 });
    return page.evaluate(() => JSON.parse(JSON.stringify(window.__lara.state)));
  };
  while (tests.length) await tests.shift()(boot, page).catch((e) => errors.push(e.stack.split('\n    at async')[0]));
  await own.close();
}
try {
  await Promise.all([1, 2, 3, 4].map(worker));
  for (const e of errors) console.log(`✗ ${e}`);
  console.log(errors.length ? `${errors.length} problems` : 'Save migration test passed');
  process.exitCode = errors.length ? 1 : 0;
} finally {
  await closeGames();
}
