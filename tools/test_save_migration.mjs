// Save migration test: loads an old (v11, before skills and cards) save in headless Chrome and checks it upgrades cleanly.
// Run from the repo root with a static server on :8123 (python3 -m http.server 8123): node tools/test_save_migration.mjs
// (global Playwright: PW_MODULE=$(npm root -g)/playwright/index.js node tools/test_save_migration.mjs)
// Checks: the game boots with no console errors, the save becomes the current version, old progress is kept, every skill
// starts at level 0, and broken skill numbers in a save are repaired.
import assert from 'node:assert/strict';

// PW_MODULE = path to a global Playwright when it is not installed next to the repo.
const pw = await import(process.env.PW_MODULE || 'playwright');
const chromium = pw.chromium || pw.default.chromium;

const URL = process.env.GAME_URL || 'http://localhost:8123/index.html';
const v11 = {
  version: 11, lastSaved: Date.now(),
  lara: { name: 'Lara', age: 'puppy', needs: { hunger: 55, thirst: 60, energy: 70, hygiene: 80, bladder: 50, fun: 40, affection: 65 },
    activity: 'awake', x: 300, y: 600, facing: 1, wear: { fur: null, neck: 'collar12', charm: null, head: null }, toyLove: { ball: 6 } },
  daddy: { coins: 321, level: 1, xp: 0, giftDay: 3 },
  cooked: { pancakes: 3 }, clock: { minutes: 600, day: 3 }, place: 'kitchen',
};

const browser = await chromium.launch();
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 412, height: 880 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const boot = async (save) => {
    // Write the save from a page of the same site that doesn't run the game (the game saves itself when it closes).
    await page.goto(new globalThis.URL('README.md', URL).href);
    await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('raisingLara.save', JSON.stringify(s)); }, save);
    await page.goto(URL);
    await page.waitForFunction(() => window.__lara?.scenes.room(), null, { timeout: 15000 });
    return page.evaluate(() => JSON.parse(JSON.stringify(window.__lara.state)));
  };

  const s = await boot(v11);
  assert.equal(s.version, 15, 'save upgraded to v15');
  assert.equal(s.daddy.coins, 321, 'coins kept');
  assert.equal(s.cooked.pancakes, 3, 'cooking stars kept');
  assert.equal(s.place, 'kitchen', 'place kept');
  for (const id of ['manners', 'come', 'jump', 'dig', 'track']) assert.deepEqual(s.skills[id], { level: 0, xp: 0 }, `${id} starts new`);
  assert.ok(s.bag.furniture.includes('train_mat'), 'training kit owned');
  assert.deepEqual(s.cards, { owned: {}, seen: [], pity: 0, starter: false }, 'no cards yet, starter chest waiting');
  assert.deepEqual(s.bag.finds, {}, 'empty finds bag');
  assert.equal(s.lara.favToy, null, 'no favourite toy picked yet');
  assert.deepEqual(s.friends, {}, 'no friends met yet');
  assert.equal(s.stats.digs, 0, 'dig counter starts at 0');
  assert.deepEqual(s.lara.toyLove, { ball: 6 }, 'toy love kept');

  // A v12 save (skills, no cards) gets the card fields and the new Dig skill.
  const v12 = await boot({ ...v11, version: 12, skills: { jump: { level: 2, xp: 4 } } });
  assert.equal(v12.version, 15, 'v12 upgraded');
  assert.deepEqual(v12.skills.jump, { level: 2, xp: 4 }, 'skill progress kept');
  assert.deepEqual(v12.skills.dig, { level: 0, xp: 0 }, 'Dig skill added');
  assert.equal(v12.cards.starter, false, 'card fields added');

  const bad = await boot({ ...v11, version: 15, lara: { ...v11.lara, favToy: 'nope' }, skills: { jump: { level: 99, xp: -4 }, come: { level: 'x', xp: 5 }, ghost: { level: 2, xp: 1 } },
    cards: { owned: { meadow_bunny: 2, nope: 1, gojo: 0 }, seen: ['nope', 'meadow_bunny'], pity: 'x', starter: true }, bag: { finds: { seed_sprout: 2, junk: 3 } },
    friends: { gojo: { points: -5, met: true, quest: 'x', scenes: 'no', given: [] }, nobody: { points: 3 } } });
  assert.deepEqual(bad.skills.jump, { level: 3, xp: 0 }, 'level capped, xp repaired');
  assert.deepEqual(bad.skills.come, { level: 0, xp: 5 }, 'bad level reset');
  assert.ok(!bad.skills.ghost && bad.skills.manners, 'unknown skill dropped, missing skill added');
  assert.deepEqual(bad.cards.owned, { meadow_bunny: 2 }, 'unknown and empty cards dropped');
  assert.deepEqual(bad.cards.seen, ['meadow_bunny'], 'unknown seen card dropped');
  assert.equal(bad.cards.pity, 0, 'bad pity reset');
  assert.deepEqual(bad.bag.finds, { seed_sprout: 2 }, 'unknown finds dropped');
  assert.equal(bad.lara.favToy, null, 'unknown favourite toy dropped');
  assert.ok(!bad.friends.nobody, 'unknown visitor dropped');
  assert.equal(bad.friends.gojo.points, 0, 'bad friendship points reset');
  assert.equal(bad.friends.gojo.quest, 0, 'bad quest step reset');
  assert.ok(bad.friends.gojo.met, 'met kept');

  assert.deepEqual(errors, [], 'no console errors');
  console.log('Save migration test passed');
} finally {
  await browser.close();
}
