// Shared helper for the browser tests: opens the game in headless Chrome at phone size with a chosen save, and plays it with real taps.
// It starts its own little web server. Playwright: PW_MODULE=path when it is not installed next to the repo.
// SLOW_CPU=4 plays on a computer (or phone) four times as slow: a test must pass there too.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.ogg': 'audio/ogg', '.json': 'application/json', '.webmanifest': 'application/json' };
const found = ['playwright', '/opt/node-tools/node_modules/playwright/index.js'];
async function playwright() {
  for (const m of [process.env.PW_MODULE, ...found].filter(Boolean)) try { const pw = await import(m); return pw.chromium || pw.default.chromium; } catch { /* try the next one */ }
  throw new Error('Playwright not found: set PW_MODULE');
}

let server = null, started = null;
/** One small static server for the repo on a free port, and one browser: all games of a test share them. */
export const startGames = () => (started ||= start());
async function start() {
  const chromium = await playwright();
  server = createServer(async (req, res) => {
    const file = resolve(ROOT, '.' + decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    try { const data = await readFile(file); res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'max-age=600' }).end(data); }
    catch { res.writeHead(404).end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { port: server.address().port, browser: await chromium.launch() };
}

/** In the page: a picture that is asked for but not here (never loaded, or let go too early: core/pictures.js) is a mistake. */
function watchPictures() {
  const timer = setInterval(() => {
    const T = window.__lara?.game?.textures;
    if (!T) return;
    clearInterval(timer);
    const get = T.get;
    T.get = function look(key) { const t = get.call(this, key); if (typeof key === 'string' && key.includes('/') && t.key === '__MISSING') console.error(`picture not here: ${key} ${(new Error().stack || '').split('\n').slice(2, 6).map((l) => l.trim().split(' ')[1]).join(' < ')}`); return t; };
  }, 20);
}

/** Open the game (the love letter of a new game is read at once: Play is tapped; note: true leaves it there). save = the whole save, or a function that changes a finished one; slow = ms every picture takes to load; date = '2027-03-01' plays on that day (the seasons go by the phone's date). */
export async function openGame({ save = null, width = 360, height = 820, slow = 0, scale = 1, date = null, note = false } = {}) {
  const { port, browser } = await startGames();
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, hasTouch: true });
  const page = await context.newPage();
  const g = { page, context, errors: [], slow };
  if (process.env.SLOW_CPU) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: +process.env.SLOW_CPU });
  page.setDefaultNavigationTimeout(120000);   // several games at once on a busy computer start slowly
  page.on('pageerror', (e) => g.errors.push(`page: ${e.message}${String(e.stack || '').split('\n').slice(1).filter((l) => !l.includes('phaser.min')).slice(0, 4).map((l) => ` < ${l.trim().replace(/^at |http\S*?(?=src\/)/g, '')}`).join('') || ` (in Phaser: ${String(e.stack || '').split('\n').slice(1, 6).map((l) => l.trim().split(' ')[1]).join(' < ')})`}`));
  page.on('console', (m) => { if (m.type() === 'error' || /Missing asset/.test(m.text())) g.errors.push(`console: ${m.text()}`); });
  await page.route('**/assets/**/*.webp', async (route) => { if (g.slow) await new Promise((r) => setTimeout(r, g.slow)); route.continue().catch(() => {}); });
  await page.addInitScript(watchPictures);
  if (date) await page.addInitScript((by) => { const Real = Date; window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + by); } static now() { return Real.now() + by; } }; }, new Date(`${date}T10:00:00`) - Date.now());
  if (save) await page.addInitScript((s) => { if (!localStorage.getItem('raisingLara.save')) localStorage.setItem('raisingLara.save', s); }, JSON.stringify(save));
  await page.goto(`http://127.0.0.1:${port}/index.html`);
  g.sleep = (ms) => page.waitForTimeout(ms);
  g.ev = (fn, arg) => page.evaluate(fn, arg);
  /** Wait until a room is up and nothing is moving. */
  g.settled = (place = null, timeout = 15000) => page.waitForFunction((pl) => {
    const L = window.__lara, r = L?.scenes.room();
    return r && r.brain && !L.scenes.moving && (!pl || r.place === pl);
  }, place, { timeout: Math.max(timeout, 90000) });   // a slow computer needs its time; a broken game fails all the same
  g.place = () => g.ev(() => ({ saved: window.__lara.state.place, room: window.__lara.scenes.room()?.place || null }));
  g.state = () => g.ev(() => JSON.parse(JSON.stringify(window.__lara.state)));
  /** Tap a point of the room (room units). */
  g.tapRoom = async (x, y) => { const p = await g.ev(([a, b]) => window.__lara.scenes.room().screenPoint({ x: a, y: b }), [x, y]); const app = await page.locator('#app').boundingBox(); await page.mouse.click(app.x + p.x, app.y + p.y, { delay: 40 }); };
  /** Tap the first button (or element) that shows this text. */
  g.tapText = async (text, sel = 'button') => { const b = page.locator(sel, { hasText: text }).first(); await b.click({ timeout: 4000 }); };
  /** The love letter of a new game (ui/welcomeNote.js): waits for it and taps Play. */
  g.play = async () => { const b = page.locator('#welcome.open button'); await b.waitFor({ timeout: 60000 }); await b.click(); };
  await page.waitForFunction(() => document.querySelector('#welcome.open') || window.__lara?.scenes.room(), null, { timeout: 90000 });
  if (note) return g;
  if (await g.ev(() => !!document.querySelector('#welcome.open:not(.bye)'))) await g.play();
  await g.settled(null, 30000);
  return g;
}

export async function closeGames() { const s = started && await started; started = null; await s?.browser.close(); server?.close(); }

/** Change a game that is running: everything met, earned and open. Runs in the page; `extra` = plain fields to merge in. */
export async function finishedSave(g, { day = 10, minutes = 12 * 60 } = {}) {
  await g.ev(async ([d, m]) => {
    const { state } = await import('/src/core/state.js');
    const { friends } = await import('/src/systems/friends.js');
    const { cards } = await import('/src/systems/cards.js');
    const { VISITORS } = await import('/src/data/visitors.js');
    const { MEETINGS } = await import('/src/data/meetings.js');
    const { CARDS } = await import('/src/data/cards.js');
    const { ROOMS } = await import('/src/data/rooms.js');
    state.daddy.coins = 9999;
    for (const id of Object.keys(VISITORS)) { const f = friends.of(id); f.met = true; f.points = 999; f.from = 0; f.quest = VISITORS[id].quests?.length || 0; }
    for (const id of Object.keys(MEETINGS)) if (!state.meetings.done.includes(id)) state.meetings.done.push(id);
    state.meetings.again = [];
    for (const id of Object.keys(CARDS)) cards.add(id);
    for (const k of Object.keys(state.skills)) state.skills[k] = { level: 6, xp: 0 };
    for (const id of Object.keys(ROOMS)) if (!state.unlocked.rooms.includes(id)) state.unlocked.rooms.push(id);
    state.told = Object.keys((await import('/src/data/openings.js')).OPENINGS);     // no news about what has long been open
    state.bakery.stars = 5;
    state.clock.day = d; state.clock.minutes = m;
    state.cards.starter = true;
    for (const k of Object.keys(state.lara.needs)) state.lara.needs[k] = 90;
    window.__lara.saveGame();
  }, [day, minutes]);
}
