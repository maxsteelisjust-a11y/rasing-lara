// Opens the generated file with the network disabled, checks the game and a save reload, captures phone screenshots.
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const file = resolve(process.argv[2] || 'dist/RaisingLara.html');
const screenshot = resolve(process.argv[3] || 'dist/phone-preview.png');
const url = pathToFileURL(file).href;
mkdirSync(dirname(screenshot), { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || '/usr/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const context = await browser.newContext({
    viewport: { width: 412, height: 880 }, isMobile: true, hasTouch: true,
    deviceScaleFactor: 1, offline: true,
  });
  const errors = [], external = [];
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(err.message); console.error('Page:', err.message); });
  page.on('console', (msg) => {
    if (msg.type() === 'error' || /Missing asset|Save failed/.test(msg.text())) {
      errors.push(msg.text());
      console.error('Console:', msg.text());
    }
  });
  // All game assets must come from this one file, not even a neighboring file.
  page.on('request', (req) => {
    if (/^(https?|file):/.test(req.url()) && req.url() !== url) external.push(req.url());
  });
  const ready = async () => {
    await page.waitForFunction(() => {
      const game = window.__lara?.game;
      const room = game?.scene.getScene('Room');
      return game?.scene.isActive('Room') && room?.lara &&
        document.querySelector('#game canvas') &&
        document.querySelector('#face')?.naturalWidth > 0;
    }, null, { timeout: 60000 });
    await page.waitForFunction(() => !window.__lara.game.scene.getScene('Room').cameras.main.fadeEffect.isRunning);
  };
  await page.goto(url, { timeout: 60000 });
  try {
    const play = page.locator('#welcome.open button');
    await play.waitFor({ timeout: 60000 });
    assert.equal(await page.evaluate(() => window.__lara?.sound?.look().state ?? 'none'), 'none', 'No sound before the first tap');   // Play on the love letter is the first tap
    await play.click(); await ready();
  } catch (error) {
    await page.screenshot({ path: screenshot });
    throw error;
  }
  assert.equal(await page.locator('#hud').isVisible(), true);
  assert.equal(await page.locator('#dock').isVisible(), true);
  await page.screenshot({ path: screenshot });

  // The sounds are inside the file too: after the first tap every one of them unpacks and the tune plays.
  await page.touchscreen.tap(206, 14);
  await page.waitForFunction(() => { const s = window.__lara.sound.look(); return s.state === 'running' && s.loaded.length >= 25; }, null, { timeout: 30000 });
  assert.deepEqual(await page.evaluate(() => { const s = window.__lara.sound.look(), b = s.ready.get('music_day') || s.ready.get('music_night'); return [s.effects > 0, s.music > 0, b.duration > 17]; }), [true, true, true]);

  // Use only the temporary test browser's save. Verify reopening this same file retains it.
  assert.equal(await page.evaluate(() => {
    window.__lara.state.lara.name = 'Lara test';
    return window.__lara.saveGame();
  }), true, 'Local save should work in the offline HTML');
  await page.reload();
  await ready();
  assert.equal(await page.evaluate(() => window.__lara.state.lara.name), 'Lara test');
  assert.deepEqual(external, [], 'External asset requests:');
  assert.deepEqual(errors, [], 'Game errors:');
  console.log('Offline phone build: room, HUD, portrait, sounds, save and reload passed.');
} finally {
  await browser.close();
}
