// The Android app itself, on a running emulator (or a phone on a cable): installs it, plays by real taps and keys, and looks at what the phone did. Runs on GitHub (.github/workflows/android-app.yml).
//   node tools/test_app.mjs <app.apk> <RaisingLara.html> <folder for pictures> [the app that is out now.apk]
// Looked at: offline, full screen, upright, sound in the background, the back button, "Save the file", "Load a copy" with a copy made by the HTML version, the text way, and the save after closing and after an update.
// With the app that is out now it is installed first and updated: that only works with the same key and a higher number, just as on the owner's phone.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [apk, html, shots, before] = process.argv.slice(2);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), APP = 'com.raisinglara.app', PORT = 9333;
const { chromium } = createRequire(resolve(root, 'app/package.json'))('playwright-core');
mkdirSync(shots, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 1 << 28 });
const sh = (cmd) => adb('shell', cmd).trim();
const shot = (name) => writeFileSync(resolve(shots, `${name}.png`), execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1 << 28 }));
const until = async (what, fn, ms = 60000) => {
  const end = Date.now() + ms;
  for (let last; ; await sleep(400)) { try { last = await fn(); if (last) return last; } catch (e) { last = e.message; } if (Date.now() > end) throw new Error(`waited for: ${what} (last: ${JSON.stringify(last)})`); }
};
const errors = [];
const step = async (name, fn) => { try { await fn(); console.log(`ok  ${name}`); } catch (e) { shot(`failed-${name.split(' ').slice(0, 4).join('-').replace(/[^\w-]/g, '')}`); console.log(`FAIL ${name}`); throw e; } };

// The page inside the app, over the line for developers (open on emulators only, never on a phone that is in use).
let line = null;
async function connect() {
  line?.close(); line = null;
  await until('the app\'s page', async () => {
    const pid = sh(`pidof ${APP}`);
    adb('forward', `tcp:${PORT}`, `localabstract:webview_devtools_remote_${pid}`);
    const page = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((p) => p.type === 'page' && p.url.startsWith('https://localhost'));
    const ws = new WebSocket(page.webSocketDebuggerUrl), asked = new Map(); let n = 0;
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
    ws.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.id) { asked.get(d.id)?.(d); asked.delete(d.id); }
      if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
      if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || /Missing asset|Save failed/.test(d.params.args[0]?.value))) errors.push(d.params.args.map((a) => a.value ?? a.description).join(' '));
    };
    const send = (method, params = {}) => new Promise((ok, no) => { asked.set(++n, (d) => (d.error ? no(new Error(d.error.message)) : ok(d.result))); ws.send(JSON.stringify({ id: n, method, params })); setTimeout(() => no(new Error(`${method}: no answer`)), 20000); });
    line = { send, close: () => ws.close() };
    await send('Runtime.enable');
    return true;
  });
}
const ev = async (js) => { const r = await line.send('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
/** A real finger on this thing of the page. */
const tap = async (sel) => {
  await until(sel, () => ev(`!!document.querySelector('${sel}')`), 20000);
  await ev(`document.querySelector('${sel}').scrollIntoView({ block: 'center' })`);
  await sleep(500);
  const [x, y] = await ev(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return [(r.x + r.width / 2) * devicePixelRatio, (r.y + r.height / 2) * devicePixelRatio]; })()`);
  sh(`input tap ${Math.round(x)} ${Math.round(y)}`);
  await sleep(700);
};
const back = async () => { sh('input keyevent 4'); await sleep(1200); };
const inFront = () => new RegExp(`(ResumedActivity|mFocusedApp).*${APP}`).test(sh('dumpsys activity activities | grep -E "ResumedActivity|mFocusedApp"'));
const start = () => sh(`am start -W -n ${APP}/.MainActivity`);
const ready = () => until('her room', () => ev('!!(window.__lara?.scenes.room()?.brain && !__lara.scenes.moving)'), 120000);
/** Every little card of the day away, so nothing lies over the buttons. */
const clear = () => ev(`document.querySelectorAll('.ask-card, #dayCard, .sheet.open [data-back]').forEach((e) => (e.matches('[data-back], #dayCard') ? e.click() : e.querySelector('[data-back]')?.click()))`);
const settings = async (act) => { await clear(); await sleep(500); await tap('#settingsBtn'); await until('Settings', () => ev(`!!document.querySelector('.sheet.open [data-act="copy"]')`)); await tap(`[data-act="${act}"]`); };
const coins = () => ev('__lara.state.daddy.coins');
const words = () => ev(`document.querySelector('.ask-card .done')?.textContent`);
/** Something on the phone's own screens (the file list). */
const phoneTap = async (text) => {
  const at = await until(`"${text}" on the phone's screen`, () => {
    sh('uiautomator dump /sdcard/ui.xml'); const xml = sh('cat /sdcard/ui.xml');
    const node = xml.match(/<node [^>]*>/g).find((n) => new RegExp(`(text|content-desc)="[^"]*${text}`).test(n)), b = node?.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
    return b && [(+b[1] + +b[3]) / 2, (+b[2] + +b[4]) / 2].map(Math.round);
  }, 40000);
  sh(`input tap ${at[0]} ${at[1]}`); await sleep(1500);
};
const number = () => +sh(`dumpsys package ${APP} | grep -m1 versionCode`).match(/versionCode=(\d+)/)[1];

/** A copy just as the owner makes it: the HTML version in a browser, "Save the file". */
async function htmlCopy() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ viewport: { width: 412, height: 880 }, hasTouch: true, offline: true })).newPage();
  page.setDefaultTimeout(60000);
  await page.goto(pathToFileURL(resolve(html)).href);
  await page.locator('#welcome.open button').click();
  await page.waitForFunction(() => window.__lara?.scenes.room()?.brain && !window.__lara.scenes.moving);
  await page.evaluate(() => { window.__lara.state.daddy.coins = 7777; });
  await page.locator('#settingsBtn').click(); await page.locator('[data-act="copy"]').click();
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('.ask-card [data-id="file"]').click()]);
  const to = resolve(shots, 'FromTheHtml.txt');
  await file.saveAs(to); await browser.close();
  return to;
}

const HERE = 'FromTheHtml.txt';
const copyFile = await htmlCopy();
console.log('A copy from the HTML version is made.');
sh('settings put global window_animation_scale 0; settings put global transition_animation_scale 0; settings put global animator_duration_scale 0; settings put secure immersive_mode_confirmations confirmed; rm -f /sdcard/Download/RaisingLara* /sdcard/Download/FromTheHtml*');
sh('cmd connectivity airplane-mode enable');
adb('push', copyFile, `/sdcard/Download/${HERE}`);
sh('content call --method scan_volume --uri content://media --arg external_primary');
try { adb('uninstall', APP); } catch { /* it wasn't there */ }

try {
  await step('it installs, starts without any network and the love letter opens', async () => {
    adb('install', before || apk);
    assert.ok(!/android.permission.INTERNET/.test(sh(`dumpsys package ${APP}`)), 'the app must not ask for the internet');
    start(); await connect();
    await until('the love letter', () => ev(`!!document.querySelector('#welcome.open button')`), 120000);
    assert.equal(await ev('__lara.sound.look().state'), 'none', 'no sound before the first tap');
    await sleep(1500); shot('1-letter');
    await tap('#welcome.open button'); await ready(); await sleep(2500); shot('2-home');
    assert.equal(await ev('Capacitor.getPlatform()'), 'android');
  });

  await step('it fills the whole screen and stays upright', async () => {
    const [w, h] = sh('wm size').match(/(\d+)x(\d+)$/).slice(1).map(Number);
    const seen = await ev('[innerWidth * devicePixelRatio, innerHeight * devicePixelRatio]');
    assert.ok(Math.abs(seen[0] - w) < 4 && Math.abs(seen[1] - h) < 4, `the page is ${seen}, the screen ${w}x${h}`);
    assert.equal(await ev('!!document.fullscreenElement'), false);
    sh('settings put system accelerometer_rotation 0; settings put system user_rotation 1'); await sleep(2500);
    assert.ok(await ev('innerHeight > innerWidth'), 'turned with the phone');
    sh('settings put system user_rotation 0'); await sleep(1500);
  });

  await step('sound plays, stops in the background and with the screen off, and comes back', async () => {
    const sound = (s) => until(`sound ${s}`, async () => await ev('__lara.sound.look().state') === s, 30000);
    await sound('running');
    sh('input keyevent 3'); const left = Date.now();
    await until('the game in the background', () => ev('document.hidden'), 20000); await sound('suspended');
    console.log(`    silent ${Date.now() - left} ms after the Home key (a slow emulator)`); shot('3-phone-home');
    start(); await sleep(1500); await sound('running');
    sh('input keyevent 223'); await sound('suspended');
    sh('input keyevent 224; wm dismiss-keyguard'); await sleep(2000); start(); await sleep(1500); await sound('running');
  });

  await step('back closes what is open, asks once, then leaves; the game goes on where it was', async () => {
    await clear(); await tap('#settingsBtn'); await until('Settings', () => ev(`!!document.querySelector('.sheet.open')`));
    assert.equal(await ev(`!!document.querySelector('[data-row="full"], [data-row="fullscreen"]')`), false, 'no full screen buttons in the app');
    await sleep(700); shot('4-settings');
    await back(); assert.ok(inFront(), 'still in the game'); await until('Settings closed', () => ev(`!document.querySelector('.sheet.open')`), 8000);
    await clear(); await sleep(600);
    await back(); assert.ok(inFront(), 'the first press only asks');
    await until('the question', () => ev(`/once more to leave/.test(document.getElementById('toast').textContent)`), 5000);
    await back(); await until('it left', () => !inFront(), 8000);
    await ev('window.stillHere = 1');
    start(); await until('the same game', async () => inFront() && await ev('window.stillHere === 1 && !document.hidden'), 15000);
  });

  const inDownloads = () => sh('ls /sdcard/Download').split('\n').filter((f) => f.startsWith('RaisingLara-day'));
  await step('"Save the file" puts a whole copy into Downloads, twice makes two', async () => {
    await ev('__lara.state.daddy.coins = 1234');
    await settings('copy'); await tap('.ask-card [data-id="file"]');
    await until('it says so', async () => /Look in your Downloads for: RaisingLara-day/.test(await words()), 10000); shot('5-saved');
    const [name] = inDownloads();
    assert.ok((await words()).endsWith(name), `${await words()} / ${name}`);
    assert.equal(JSON.parse(sh(`cat "/sdcard/Download/${name}"`)).save.daddy.coins, 1234);
    await tap('.ask-card [data-id="file"]'); await until('a second file', () => inDownloads().length === 2, 10000);
    assert.ok(inDownloads().some((n) => /\(1\)/.test(n)), `${inDownloads()}`);
    await until('its own name for the second one', async () => /\(1\)/.test(await words()), 10000);
  });

  await step('"Copy as text", and pasting it back, works too', async () => {
    await tap('.ask-card [data-id="text"]'); await until('copied', async () => /^Copied/.test(await words()), 10000);
    await tap('.ask-card [data-id="no"]'); await ev('__lara.state.daddy.coins = 5'); await tap('[data-act="load"]');
    await tap('.ask-card textarea'); await sleep(1500); sh('input keyevent 279'); await sleep(1500); shot('6-pasted');
    await until('the keyboard, with every button above it', () => ev(`innerHeight * devicePixelRatio < ${+sh('wm size').match(/x(\d+)$/)[1]} * 0.8 && document.querySelector('.ask-card [data-id="file"]').getBoundingClientRect().bottom < innerHeight`), 10000);
    assert.equal(JSON.parse(await ev(`document.querySelector('.ask-card textarea').value`)).save.daddy.coins, 1234);
    await tap('.ask-card [data-id="text"]'); await until('the question', () => ev(`/1234 coins/.test(document.querySelector('.ask-card')?.textContent)`), 10000);
    await tap('.ask-card [data-id="yes"]'); await sleep(3000); await connect(); await ready();
    assert.ok(await coins() >= 1234 && await coins() < 1400, `${await coins()} coins`);
  });

  await step('"Load a copy": back out of the file list changes nothing, then the copy from the HTML version loads', async () => {
    await settings('load'); await tap('.ask-card [data-id="file"]'); await until('the file list', () => !inFront(), 15000);
    await sleep(2000); await back(); await until('the game again', inFront, 15000); await sleep(1500);
    await until('the card, still there', () => ev(`!!document.querySelector('.ask-card [data-id="file"]')`), 10000);
    await tap('.ask-card [data-id="file"]'); await sleep(3000); shot('7-file-list');
    await phoneTap(HERE.replace('.txt', ''));
    await until('the question', () => ev(`/7777 coins/.test(document.querySelector('.ask-card')?.textContent)`), 20000); shot('8-load-this');
    await tap('.ask-card [data-id="yes"]'); await sleep(3000); await connect(); await ready();
    assert.ok(await coins() >= 7777 && await coins() < 7900, `${await coins()} coins`);
  });

  await step(`the save is there after closing the app and after an update${before ? ' of the app that is out now' : ''}`, async () => {
    await ev(`(__lara.state.daddy.coins = 4321, __lara.state.lara.name = 'Lara test', __lara.saveGame())`); await sleep(1500);
    sh('input keyevent 3'); await sleep(8000); sh(`am force-stop ${APP}`);
    start(); await connect(); await ready();
    assert.deepEqual(await ev('[__lara.state.lara.name, __lara.state.daddy.coins >= 4321]'), ['Lara test', true]);
    const old = number();
    adb('install', '-r', apk);   // refused when the key is another one or the number is lower
    if (before) assert.ok(number() > old, `the number must rise: ${old} → ${number()}`);
    start(); await connect(); await ready();
    assert.deepEqual(await ev('[__lara.state.lara.name, __lara.state.daddy.coins >= 4321]'), ['Lara test', true]);
    console.log(`    number ${old} → ${number()}`);
  });

  await step('with a camera hole in the screen the room fills everything and the buttons stand just below it', async () => {
    sh('cmd overlay enable com.android.internal.display.cutout.emulation.tall'); await sleep(4000); await connect(); await ready(); await sleep(1500); shot('9-camera-hole');
    const hole = +(sh('dumpsys display | grep -m1 -oE "DisplayCutout\\{insets=Rect\\([0-9]+, [0-9]+"').match(/, (\d+)$/)?.[1] || 0);
    assert.ok(hole > 0, 'the emulator shows no hole');
    const dpr = await ev('devicePixelRatio'), top = await ev(`document.getElementById('settingsBtn').getBoundingClientRect().top`) * dpr, page = await ev('innerHeight') * dpr;
    assert.ok(Math.abs(page - +sh('wm size').match(/x(\d+)$/)[1]) < 4, `the room must go up to the edge: the page is ${page} high`);
    assert.ok(top >= hole - 2 && top < hole + 24 * dpr, `the buttons start at ${top}, the hole ends at ${hole}`);
    sh('cmd overlay disable com.android.internal.display.cutout.emulation.tall'); await sleep(2000);
  });

  sh('input keyevent 3'); await sleep(1500); sh('input swipe 300 1300 300 300 200'); await sleep(2500); shot('10-icon');
  assert.deepEqual(errors, [], 'errors in the game');
  console.log(`All right. Android ${sh('getprop ro.build.version.release')}, web view ${sh('dumpsys webviewupdate | grep -m1 "Current WebView package"').match(/[\d.]{5,}/)}`);
} finally {
  if (errors.length) console.log('Errors in the game:', errors);
  writeFileSync(resolve(shots, 'logcat.txt'), sh('logcat -d -t 3000'));
  line?.close();
}
