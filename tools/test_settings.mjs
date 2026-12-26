// The Settings page in headless Chrome, about a minute and a half, on its own: `node tools/test_settings.mjs`. Every setting works at once and survives a restart, no screen breaks at its lowest or highest value,
// "Back to normal settings" leaves the game alone, copies as a file and as text (whole, broken, newer), the safety copy, and starting over asks twice. Run it after touching settings or saving.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';

let bad = 0;
const games = [];
const test = async (name, fn) => { try { await fn(); console.log(`ok  ${name}`); } catch (e) { bad++; console.log(`FAIL ${name}\n     ${e.message.split('\n').slice(0, 8).join('\n     ')}`); } };
const start = async (size = {}, day = 23) => { const g = await openGame(size); games.push(g); g.page.setDefaultTimeout(60000); await finishedSave(g, { day }); return g; };
const page = async (g) => { await g.ev(async () => { const s = await import('/src/ui/sheet.js'); s.closeSheet(); (await import('/src/ui/settings.js')).openSettings(); }); await g.page.waitForSelector('.sheet.open [data-group="screen"]'); await g.sleep(350); };
const tap = (g, sel) => g.page.locator(sel).first().click();
const setting = async (g, key) => (await g.state()).settings[key];
const slide = (g, key, to) => g.ev(([k, t]) => { const i = document.querySelector(`input[data-key="${k}"]`); i.value = i[t]; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [key, to]);
const again = async (g) => { await g.page.reload(); await g.settled(null, 30000); };
/** Nothing wider than the screen: every button and text of these boxes stands inside it. */
const inside = async (g, what) => {
  const out = await g.ev(() => { const w = innerWidth; return [...document.querySelectorAll('.sheet.open button, .sheet.open p, .sheet.open small, .sheet.open input, .ask-card button, .ask-card p, #dock button, #hud .pill')]
    .filter((e) => e.offsetParent && !e.closest('.tabs, .chips, [hidden]')).map((e) => [e.textContent.slice(0, 30) || e.dataset.key, e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.left < -1 || r.right > w + 1)).map(([t]) => t); });
  assert.deepEqual(out, [], `${what}: outside the screen`);
};

const switches = async (size) => {
  const g = await start(size), who = `${size.width} wide`;
  await test(`${who}: every switch and choice works at once and survives a restart`, async () => {
    await page(g);
    for (const key of ['bigText', 'lessEffects', 'fullscreen']) { const was = await setting(g, key); await tap(g, `[data-row="${key}"]`); assert.equal(await setting(g, key), !was, key); }
    await tap(g, '.seg [data-v="5"]');
    const now = await g.ev(() => ({ cls: document.body.className, limit: window.__lara.game.loop.hasFpsLimit, flies: window.__lara.scenes.room().backdrop.motes?.frequency }));
    assert.ok(/bigtext/.test(now.cls) && /lesseffects/.test(now.cls) && now.limit, JSON.stringify(now)); assert.equal(now.flies ?? -1, -1, 'no sparkles in the air');
    await g.page.waitForFunction((n) => window.__lara.game.loop.frame > n + 5, await g.ev(() => window.__lara.game.loop.frame), { timeout: 30000 });
    await inside(g, 'bigger text');
    await again(g);
    const s = (await g.state()).settings;
    assert.deepEqual([s.bigText, s.lessEffects, s.fullscreen, s.speed], [true, true, false, 5]);
    assert.ok(await g.ev(() => document.body.classList.contains('bigtext') && window.__lara.game.loop.hasFpsLimit));
  });
  await test(`${who}: sliders at their lowest and highest: Lara and her friends stay whole, the room fills the screen`, async () => {
    await page(g);
    await tap(g, 'details summary');
    for (const end of ['min', 'max']) {
      for (const key of ['zoom', 'laraSize', 'visitorSize']) await slide(g, key, end);
      await inside(g, end);
      await g.ev(async () => (await import('/src/ui/sheet.js')).closeSheet()); await g.sleep(700);
      const seen = await g.ev(() => { const r = window.__lara.scenes.room(), v = r.cameras.main.worldView, b = r.lara.rig?.getBounds?.() || r.lara.getBounds?.(); return { v: [v.x, v.right], b: b && [b.x, b.right, b.height] }; });
      assert.ok(seen.v[0] >= -1 && seen.v[1] <= 721, `${end}: the camera looks past the room (${seen.v})`);
      if (end === 'min') await page(g);
    }
    await again(g);
    const s = (await g.state()).settings; assert.deepEqual([s.zoom, s.laraSize, s.visitorSize], [1, 1.1, 1.35]);
  });
  await test(`${who}: back to normal settings asks, and touches nothing but the settings`, async () => {
    const before = await g.state();
    await page(g); await tap(g, '[data-act="normal"]'); await inside(g, 'the question'); await tap(g, '.ask-card [data-id="no"]');
    assert.equal(await setting(g, 'bigText'), true, 'No changes nothing');
    await tap(g, '[data-act="normal"]'); await tap(g, '.ask-card [data-id="yes"]'); await g.sleep(200);
    const s = await g.state(); assert.deepEqual(s.settings, { ...s.settings, fullscreen: true, zoom: 0.85, bigText: false, lessEffects: false, speed: 10, laraSize: null, visitorSize: null });
    assert.equal(s.settings.duelMat, before.settings.duelMat);
    for (const k of ['daddy', 'friends', 'cards', 'bag', 'skills', 'cups', 'help']) assert.deepEqual(s[k], before[k], k);
    assert.ok(!await g.ev(() => /bigtext|lesseffects/.test(document.body.className) || window.__lara.game.loop.hasFpsLimit));
  });
  return g;
};

const since = (s, coins) => s.daddy.coins >= coins && s.daddy.coins <= coins + 60;   // the morning coins of a day that hadn't paid yet
const copies = async () => {
  const g = await start({}, 23); let file;
  await test('save a copy: a file with the day in its name, and the same as text', async () => {
    await g.ev(() => { window.__lara.state.daddy.coins = 321; });
    await page(g); await tap(g, '[data-act="copy"]');
    const [d] = await Promise.all([g.page.waitForEvent('download'), tap(g, '.ask-card [data-id="file"]')]);
    file = await d.path(); assert.match(d.suggestedFilename(), /^RaisingLara-day23-\d{4}-\d\d-\d\d\.txt$/);
    await tap(g, '.ask-card [data-id="text"]'); const text = await g.page.locator('.ask-card textarea').inputValue();
    assert.equal(JSON.parse(text).save.daddy.coins, 321); await inside(g, 'save a copy'); await tap(g, '.ask-card [data-id="no"]');
  });
  await test('load a copy: nonsense, half a copy and a newer one change nothing', async () => {
    const good = JSON.stringify({ 'raising-lara-copy': 1, save: await g.state() });
    await tap(g, '[data-act="load"]');
    for (const [text, says] of [['', 'nothing here'], ['hello', 'isn’t a copy'], [good.slice(0, 900), 'isn’t a copy'], ['{"a":1}', 'isn’t a copy'], [good.replace(/"version":\d+/, '"version":999'), 'newer version'], ['{"lara":{},"clock":{},"version":3}', null]]) {
      if (says === null) continue;
      await g.page.locator('.ask-card textarea').fill(text); await tap(g, '.ask-card [data-id="text"]');
      assert.match(await g.page.locator('.ask-card .done').textContent(), new RegExp(says), text.slice(0, 20));
    }
    await tap(g, '.ask-card [data-id="no"]'); assert.equal((await g.state()).daddy.coins, 321);
  });
  await test('load a copy: asks first, loads the file, and the game of before can be put back', async () => {
    await g.ev(() => { window.__lara.state.daddy.coins = 77; window.__lara.state.clock.day = 24; });
    const pick = async (yes) => { await tap(g, '[data-act="load"]'); const [c] = await Promise.all([g.page.waitForEvent('filechooser'), tap(g, '.ask-card [data-id="file"]')]); await c.setFiles(file); await g.page.waitForSelector('.ask-card [data-id="yes"]'); assert.match(await g.page.locator('.ask-card p').first().textContent(), /day 23, 321 coins.*day 24, 77 coins/s); await tap(g, `.ask-card [data-id="${yes}"]`); };
    await pick('no'); assert.equal((await g.state()).daddy.coins, 77, 'Keep playing');
    await Promise.all([g.page.waitForEvent('load'), pick('yes')]); await g.settled(null, 30000);
    let s = await g.state(); assert.ok(s.clock.day === 23 && since(s, 321), `day ${s.clock.day}, ${s.daddy.coins} coins`);
    await page(g); assert.match(await g.page.locator('[data-live="safety"]').textContent(), /day 24, 77 coins/);
    await tap(g, '[data-act="putBack"]'); await Promise.all([g.page.waitForEvent('load'), tap(g, '.ask-card [data-id="yes"]')]); await g.settled(null, 30000);
    s = await g.state(); assert.ok(s.clock.day === 24 && since(s, 77), `day ${s.clock.day}, ${s.daddy.coins} coins`);
  });
  await test('start over asks twice, and even then the old game is kept', async () => {
    await page(g); await tap(g, '[data-act="reset"]'); await tap(g, '.ask-card [data-id="yes"]'); await tap(g, '.ask-card [data-id="no"]');
    assert.equal((await g.state()).clock.day, 24, 'stopped at the second question');
    await tap(g, '[data-act="reset"]'); await tap(g, '.ask-card [data-id="yes"]'); await Promise.all([g.page.waitForEvent('load'), tap(g, '.ask-card [data-id="yes"]')]); await g.play(); await g.settled(null, 30000);
    assert.equal((await g.state()).clock.day, 1);
    await page(g); assert.match(await g.page.locator('[data-live="safety"]').textContent(), /day 24/);
  });
  await test('a full phone: no safety copy, so nothing is loaded and the game goes on', async () => {
    const r = await g.ev(async () => { const real = Storage.prototype.setItem; Storage.prototype.setItem = function set(k, v) { if (/safety/.test(k)) throw new Error('full'); return real.call(this, k, v); }; const { swapGame } = await import('/src/core/save.js'); const done = swapGame(null); Storage.prototype.setItem = real; return [done, !!localStorage.getItem('raisingLara.save')]; });
    assert.deepEqual(r, [false, true]);
  });
  await test('broken settings in a save are repaired', async () => {
    const r = await g.ev(async () => { const { state } = await import('/src/core/state.js'), { settings } = await import('/src/core/settings.js'); Object.assign(state.settings, { zoom: 9, speed: 600, laraSize: -4, visitorSize: 'x', bigText: 'yes', lessEffects: null, fullscreen: 1 }); settings.clean(); return { ...state.settings }; });
    assert.deepEqual([r.zoom, r.speed, r.laraSize, r.visitorSize, r.bigText, r.lessEffects, r.fullscreen], [1, 10, 0.6, null, false, false, true]);
  });
};
await Promise.all([switches({ width: 360, height: 820 }), switches({ width: 412, height: 880 }), copies()]);
for (const g of games) if (g.errors.length) { bad++; console.log('FAIL errors on the page:', g.errors.slice(0, 5)); }
await closeGames();
console.log(bad ? `${bad} failed` : 'Settings test passed');
process.exit(bad ? 1 : 0);
