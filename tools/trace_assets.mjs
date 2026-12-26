// Asset + UI trace (cleanup audit, deletes nothing): walks the game in headless Chrome at 412x880 (every room and zone by day and
// night, every dock sheet, Journal page, visitor talk, minigame, cup show, card reveal…), records every image under /assets/ the
// browser fetches, and takes a screenshot of each screen. It then compares that with assets/manifest.js and a text search of src/.
// Run from the repo root with a static server on :8123 (python3 -m http.server 8123):  node tools/trace_assets.mjs
// (global Playwright: PW_MODULE=$(npm root -g)/playwright/index.js node tools/trace_assets.mjs)
// The "finished" save it plays with (every visitor met, every card owned…) lives only in that test browser.
// Output: SHOTS dir (default /tmp/lara_shots, set SHOTS=…) gets one PNG per screen; dist/trace.json (git-ignored) has a row per manifest
//   image { key, file, loaded (fetched in the tour), named (its key is written in src/), mention (its bare name appears) }, the new images
//   per step, failed steps, console errors and 404s. Findings are written up by hand in docs/CLEANUP_REPORT.md.
// PART=screens (places, sheets, Journal), talks, games (minigames, cup shows, styles), meetings or parties walks only that part (run two or three side by side for a quick --check; the full comparison needs one whole run).
// Nothing in the repo is changed. `node tools/trace_assets.mjs --check` exits 1 if any image the game asked for returned 404.
import fs from 'node:fs';
import path from 'node:path';

const pw = await import(process.env.PW_MODULE || 'playwright');
const chromium = pw.chromium || pw.default.chromium;
const URL_ = process.env.GAME_URL || 'http://localhost:8123/index.html';
const PART = process.env.PART || 'all';
const SHOTS = process.env.SHOTS || '/tmp/lara_shots';
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync('dist', { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 880 } });
const problems = [];
const errors = [];
const notFound = [];
page.on('pageerror', (e) => errors.push(`pageerror in step '${step}': ${e.message} @ ${String(e.stack || '').split('\n').slice(1, 3).map((l) => l.trim()).join(' | ')}`));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(`${m.type()}: ${m.text()}`); });

// ---- record every asset request, by step -------------------------------------------------------------------
let step = 'boot';
const seen = new Map();            // asset path → first step that fetched it
const bySteps = {};
page.on('response', (r) => {
  const u = new URL(r.url());
  if (!u.pathname.startsWith('/assets/') || u.pathname.endsWith('manifest.js')) return;
  const p = u.pathname.slice(1);
  if (r.status() >= 400) notFound.push(p);
  if (!seen.has(p)) { seen.set(p, step); (bySteps[step] ||= []).push(p); }
});

const sleep = (ms) => page.waitForTimeout(ms);
let n = 0;
async function shot(name) {
  n += 1;
  await page.screenshot({ path: path.join(SHOTS, `${String(n).padStart(3, '0')}_${name}.png`) });
}
/** Run one step of the tour: label it, run it, wait for loads, screenshot. A failing step is reported, the tour goes on. */
async function S(name, fn, { wait = 900, pic = true } = {}) {
  step = name;
  try { await fn(); await sleep(wait); if (pic) await shot(name); }
  catch (e) { problems.push(`${name}: ${String(e.message).split('\n')[0]}`); try { await shot(`${name}_FAILED`); } catch {} }
}
const ev = (fn, arg) => page.evaluate(fn, arg);
/** Tap every tab of the open sheet; looked up again each time, because a sheet redraws its tabs after a tap. */
async function allTabs() {
  const tabs = page.locator('.sheet .tabs button, .sheet [role=tab], .sheet .tab');
  for (let i = 0; i < await tabs.count(); i++) { await tabs.nth(i).click({ timeout: 1500 }).catch(() => {}); await sleep(450); }
}
async function closeAll() {
  await ev(async () => {
    const { closeSheet } = await import('/src/ui/sheet.js');
    closeSheet();
    for (const sel of ['.dialogue', '.reveal', '.cupshow', '.card-view', '.bk-note', '.shift', '.bk-end']) document.querySelectorAll(sel).forEach((e) => e.remove());
  }).catch(() => {});
  await sleep(300);
}
async function goTo(place, minutes) {
  await closeAll();
  await ev(async ([pl, m]) => {
    const { state } = await import('/src/core/state.js');
    const { scenes } = await import('/src/core/scenes.js');
    if (m != null) state.clock.minutes = m;
    scenes.go(pl);
  }, [place, minutes]);
  await page.waitForFunction((pl) => window.__lara.scenes.room()?.place === pl, place, { timeout: 8000 }).catch(() => {});
  await sleep(1800);
}

// ---- boot with a "finished" save so every place and page can be reached ------------------------------------
await page.goto(URL_);
await page.locator('#welcome.open button').click({ timeout: 60000 });   // the love letter of a new game
await page.waitForFunction(() => window.__lara?.scenes.room(), null, { timeout: 20000 });
await sleep(1500);
await S('00_boot_bedroom_day', async () => {});

await ev(async () => {
  const { state } = await import('/src/core/state.js');
  const { friends } = await import('/src/systems/friends.js');
  const { cards } = await import('/src/systems/cards.js');
  const { VISITORS } = await import('/src/data/visitors.js');
  const { MEETINGS } = await import('/src/data/meetings.js');
  const { CARDS } = await import('/src/data/cards.js');
  state.daddy.coins = 9999;
  for (const id of Object.keys(VISITORS)) { const f = friends.of(id); f.met = true; f.points = 999; f.from = 0; }
  for (const id of Object.keys(MEETINGS)) if (!state.meetings.done.includes(id)) state.meetings.done.push(id);
  for (const id of Object.keys(CARDS)) cards.add(id);
  for (const k of Object.keys(state.skills)) state.skills[k] = { level: 3, xp: 0 };
  state.clock.day = 10;
  state.cards.starter = true;
});

if (PART === 'all' || PART === 'screens') {
// ---- 1. every place, day and night ---------------------------------------------------------------------------
const places = await ev(async () => { const { ROOMS } = await import('/src/data/rooms.js'); return Object.keys(ROOMS); });
for (const pl of places) {
  await S(`room_${pl}_day`, () => goTo(pl, 12 * 60));
  await S(`room_${pl}_night`, () => goTo(pl, 23 * 60 + 30));
}
await ev(async () => { (await import('/src/core/state.js')).state.clock.minutes = 12 * 60; });

// ---- 2. HUD, tap ring, bubbles -------------------------------------------------------------------------------
await S('hud_needs_card', async () => { await goTo('bedroom', 12 * 60); await page.click('#portrait'); });
await S('hud_needs_card_closed', async () => { await page.click('#stage', { position: { x: 200, y: 400 } }).catch(() => {}); }, { pic: false });
await S('tap_lara_ring', async () => {
  const p = await ev(() => { const r = window.__lara.scenes.room(); const h = r.lara.headPoint(); return r.screenPoint({ x: h.x, y: h.y + 40 * r.scaleAt(h.y) }); });
  await page.mouse.click(p.x, p.y);
}, { wait: 1200 });
await S('talk_box', async () => { await ev(async () => (await import('/src/ui/talk.js')).openTalk()); });
await S('journal_button_state', async () => { await closeAll(); });

// ---- 3. every dock sheet ---------------------------------------------------------------------------------------
const sheets = [
  ['care', 'ui/care.js', 'openCare'], ['toys', 'ui/toys.js', 'openToys'], ['map', 'ui/map.js', 'openMap'], ['wardrobe', 'ui/wardrobe.js', 'openWardrobe'],
  ['food_menu', 'ui/kitchen.js', 'openFoodMenu'], ['training', 'ui/training.js', 'openTraining'], ['cups', 'ui/cups.js', 'openCups'],
];
for (const [id, file, fn] of sheets) {
  await S(`sheet_${id}`, async () => { await closeAll(); await ev(async ([f, n_]) => (await import(`/src/${f}`))[n_](), [file, fn]); }, { wait: 1200 });
}
await S('sheet_circus_cups', async () => { await closeAll(); await ev(async () => (await import('/src/ui/cups.js')).openCups('circus')); }, { wait: 1200 });
await S('sheet_market', async () => { await closeAll(); await ev(async () => (await import('/src/ui/kitchen.js')).openFridge('market')); }, { wait: 1200 });
await S('sheet_pantry', async () => { await closeAll(); await ev(async () => (await import('/src/ui/kitchen.js')).openFridge('stock')); }, { wait: 1200 });

// Decorate: a tab per slot, each room (tap every tab so all style pictures load)
for (const pl of ['bedroom', 'lounge', 'kitchen', 'bathroom', 'park']) {
  await S(`decorate_${pl}`, async () => {
    await goTo(pl, 12 * 60);
    await ev(async () => (await import('/src/ui/decorate.js')).openDecorate());
    await sleep(700);
    await allTabs();
  }, { wait: 600 });
}
// The lounge's painted pieces: every tap does something
for (const id of ['sofa', 'window', 'tv', 'fire', 'photos', 'trophies', 'binder']) {
  await S(`lounge_${id}`, async () => {
    await goTo('lounge', id === 'fire' ? 20 * 60 : 12 * 60);
    await ev((i) => { const r = window.__lara.scenes.room(); r.brain.wake?.(false); r.painted.tap(i); }, id);
  }, { wait: 4200 });
}
// Wardrobe: every tab
await S('wardrobe_tabs', async () => {
  await closeAll();
  await ev(async () => (await import('/src/ui/wardrobe.js')).openWardrobe());
  await sleep(600);
  await allTabs();
});

// ---- 4. the Journal, every page --------------------------------------------------------------------------------
const pages = await ev(async () => (await import('/src/data/journal.js')).JOURNAL.map((j) => j.id));
for (const id of pages) {
  await S(`journal_${id}`, async () => { await closeAll(); await ev(async (i) => (await import('/src/ui/journal.js')).openJournal(i), id); }, { wait: 1500 });
}
await S('card_big', async () => { await ev(async () => (await import('/src/ui/cardView.js')).openCard('moon_sprite')); }, { wait: 900 });
await closeAll();

}
if (PART === 'all' || PART === 'talks') {
// ---- 5. visitors: the talk panel for each, in the zone where they live -----------------------------------------
const visitors = await ev(async () => (await import('/src/data/visitors.js')).VISITOR_IDS || Object.keys((await import('/src/data/visitors.js')).VISITORS));
for (const id of visitors) {
  await S(`talk_${id}`, async () => {
    await closeAll();
    await ev(async (v) => { window.__talkDone = false; (await import('/src/core/bus.js')).bus.emit('visitor:talk', { id: v, done: () => { window.__talkDone = true; } }); }, id);
  }, { wait: 1400 });
  await S(`talk_${id}_chat`, async () => {
    const chat = await page.$('.dialogue .choices button:has-text("Chat")');
    if (chat) { await chat.click(); await sleep(900); }
  }, { wait: 500 });
  await S(`talk_${id}_gift`, async () => {
    for (let i = 0; i < 6; i++) { await page.click('.dialogue .bubble', { timeout: 800 }).catch(() => {}); await sleep(250); }
    const gift = await page.$('.dialogue .choices button:has-text("Gift")');
    if (gift) { await gift.click(); await sleep(800); }
  }, { wait: 400 });
  await S(`talk_${id}_bye`, async () => {
    const bye = await page.$('.dialogue .choices button:has-text("Bye")');
    if (bye) await bye.click();
    await sleep(500);
    await closeAll();
  }, { wait: 400, pic: false });
}

}
if (PART === 'all' || PART === 'games') {
// ---- 6. minigames -----------------------------------------------------------------------------------------------
const mgs = await ev(async () => Object.keys((await import('/src/data/minigames.js')).MINIGAMES));
for (const id of mgs) {
  await S(`minigame_${id}`, async () => {
    await goTo('bedroom', 12 * 60);
    await ev(async (i) => { (await import('/src/minigames/engine.js')).startMinigame(i); }, id);
    await sleep(2200);
    await page.mouse.click(206, 500); await sleep(400); await page.mouse.click(206, 560);
  }, { wait: 800 });
  await ev(() => { try { window.__lara.game.scene.stop('Minigame'); } catch {} });
  await sleep(400);
}

// ---- 7. cup show (dog + circus), card reveal, dig, toasts -------------------------------------------------------
await S('cup_show_jump_puppy', async () => {
  await goTo('park', 12 * 60);
  await ev(async () => { const { openCupShow } = await import('/src/ui/cupShow.js'); openCupShow('jump', 'puppy'); });
}, { wait: 2500 });
await closeAll();
await ev(() => { try { window.__lara.game.scene.stop('Minigame'); } catch {} });
await S('cup_show_circus_ticket', async () => {
  await goTo('circus_stage', 12 * 60);
  await ev(async () => { const { openCupShow } = await import('/src/ui/cupShow.js'); openCupShow('circus', 'ticket'); });
}, { wait: 2500 });
await closeAll();
await ev(() => { try { window.__lara.game.scene.stop('Minigame'); } catch {} });

// ---- 7b. second pass: every furniture style (and its lit / open states), empty bowls, finds and a real card reveal ------------
await ev(async () => {
  const { state } = await import('/src/core/state.js');
  const { FINDS } = await import('/src/data/loot.js');
  for (const id of Object.keys(FINDS)) state.bag.finds[id] = 2;
});
const slotsByRoom = await ev(async () => {
  const { ROOMS } = await import('/src/data/rooms.js');
  const { decor } = await import('/src/systems/decor.js');
  return Object.fromEntries(Object.entries(ROOMS).map(([r, def]) => [r, Object.keys(def.slots || {}).map((sl) => [sl, decor.options(r, sl).map((o) => o.id ?? o)])]));
});
for (const [room, slots] of Object.entries(slotsByRoom)) {
  await S(`styles_${room}`, async () => {
    await goTo(room, 23 * 60);
    for (const [sl, ids] of slots) for (const id of ids) {
      await ev(async ([r, sl_, i]) => { (await import('/src/systems/decor.js')).decor.choose(r, sl_, i); }, [room, sl, id]);
      await sleep(250);
    }
  }, { wait: 800 });
}
await S('bowls_empty', async () => {
  await goTo('bedroom', 12 * 60);
  await ev(async () => { const { state } = await import('/src/core/state.js'); state.bowls.food_bowl = 1e12; state.bowls.water_bowl = 1e12; const { bus } = await import('/src/core/bus.js'); bus.emit('bowl:changed', 'food_bowl'); bus.emit('bowl:changed', 'water_bowl'); });
}, { wait: 1200 });
await ev(async () => { const { state } = await import('/src/core/state.js'); state.bowls.food_bowl = 0; state.bowls.water_bowl = 0; });
await S('card_reveal_all', async () => {
  await goTo('park', 12 * 60);
  await ev(async () => {
    const { cards } = await import('/src/systems/cards.js');
    const { bus } = await import('/src/core/bus.js');
    const ids = ['tari', 'toge', 'moon_sprite', 'meggy'];
    bus.emit('finds:show', [{ kind: 'starter', cards: ids.map((id) => ({ id })) }, { kind: 'card', id: 'moon_sprite', isNew: true }, { kind: 'card', id: 'toge', isNew: false, spare: 12 },
      { kind: 'coins', amount: 30 }, { kind: 'find', id: 'forage_berry' }, { kind: 'find', id: 'forage_rose' }]);
  });
  await sleep(1200); await shot('card_reveal_chest');
  for (let i = 0; i < 9; i++) { await page.click('.reveal', { timeout: 800 }).catch(() => {}); await sleep(1700); await shot(`card_reveal_${i}`); }
}, { wait: 600 });
await ev(() => document.querySelectorAll('.card-view,.reveal').forEach((e) => e.remove()));

}

if (PART === 'all' || PART === 'meetings') {
// ---- 8. meetings (each plays once; auto-tap the dialogue so they run to the end) --------------------------------
const mids = await ev(async () => Object.keys((await import('/src/data/meetings.js')).MEETINGS));
for (const id of mids) {
  const zone = await ev(async (i) => { const t = (await import('/src/data/meetings.js')).MEETINGS[i].trigger; return t.zone || 'lounge'; }, id);   // the shut gate is in the park, the TV in the lounge
  await S(`meeting_${id}`, async () => {
    await ev(async (i) => { const { state } = await import('/src/core/state.js'); const { MEETINGS } = await import('/src/data/meetings.js');
      state.meetings.done = state.meetings.done.filter((m) => m !== i); state.friends[MEETINGS[i].who].met = false; }, id);   // a friend she knows is never met twice
    await goTo(zone, 17.5 * 60);
    await ev((i) => { window.__lara.scenes.room().meetings.run(i); }, id);
    for (let t = 0; t < 60; t++) {
      await page.click('.dialogue .bubble', { timeout: 500 }).catch(() => {});
      await ev(() => document.querySelector('.pawmark:not(.found)')?.click());   // the mark pulses and the camera drifts, so a real click never sees it "stable"
      await page.mouse.click(206 + (t % 3) * 40, 520).catch(() => {});
      await sleep(450);
      if (t === 4) await shot(`meeting_${id}_mid`);
      if (await ev(async (i) => (await import('/src/systems/meetings.js')).meetings.isDone(i), id)) break;
    }
    await sleep(1500);
    if (!(await ev(async (i) => (await import('/src/systems/meetings.js')).meetings.isDone(i), id))) problems.push(`meeting ${id}: did not reach its end in the tour (auto-taps)`);
  }, { wait: 800 });
  // Reload between meetings: a scene left half-way (the tour jumps rooms by code, which a player cannot do while the meeting layer
  // covers the dock) would otherwise keep its paw-trail loop running into the next room.
  await ev(() => window.__lara.saveGame());
  await page.reload();
  await page.waitForFunction(() => window.__lara?.scenes.room(), null, { timeout: 20000 });
  await sleep(1200);
}
}

if (PART === 'all' || PART === 'parties') {
// The get-togethers (data/groupEvents.js), every version, with everybody.
for (const [id, place, at, versions] of await ev(async () => Object.entries((await import('/src/data/groupEvents.js')).GROUP_EVENTS).map(([id, e]) => [id, e.place, e.hours[0] + 60, 1 + e.again.length]))) for (let v = 0; v < versions; v++) {
  await S(`party_${id}_${v}`, async () => {
    await ev(async ([i, n]) => { const { state } = await import('/src/core/state.js'); state.events[i] = { day: 0, count: n, told: true }; }, [id, v]);
    await goTo(place, at);
    await ev((i) => { window.__party = false; window.__lara.scenes.room().meetings.playParty(i).then(() => { window.__party = true; }); }, id);
    for (let t = 0; t < 200 && !(await ev(() => window.__party)); t++) { await page.mouse.click(206, 640).catch(() => {}); await sleep(220); }
    const count = await ev(async (i) => (await import('/src/core/state.js')).state.events[i].count, id);
    if (count !== v + 1) problems.push(`get-together ${id} (${v}): did not reach its end in the tour`);
  });
}

}

// ---- 9. the pictures the dock icons and need rings use, one last look at the HUD in the park at night ------------
await S('park_night_dock', async () => { await goTo('park', 22 * 60); });
await S('circus_willow_bridge', async () => { await goTo('circus_willow_bridge', 20 * 60); });
await S('circus_lantern_lane', async () => { await goTo('circus_lantern_lane', 20 * 60); });
await S('circus_gate_dock', async () => { await goTo('circus_gate', 20 * 60); });
for (const [place, at] of [['gojo_academy', 12], ['gojo_academy', 22], ['lara_live', 12], ['glitch_studio', 12], ['mahito_burrow', 12], ['mahito_burrow', 20]]) await S(`${place}_${at}`, async () => { await goTo(place, at * 60); });

fs.writeFileSync(`dist/trace_raw${PART === 'all' ? '' : `_${PART}`}.json`, JSON.stringify({ seen: [...seen.keys()], steps: bySteps, problems, errors: [...new Set(errors)], notFound: [...new Set(notFound)], shots: n }));

// ---- compare with the manifest and the source text ----------------------------------------------------------------
const manifestText = fs.readFileSync('assets/manifest.js', 'utf8');
const body = manifestText.slice(manifestText.indexOf('export default') + 'export default'.length);
const manifest = JSON.parse(body.slice(body.indexOf('{'), body.lastIndexOf('}') + 1));
const all = [];
for (const [g, items] of Object.entries(manifest)) for (const [name, a] of Object.entries(items)) all.push({ key: `${g}/${name}`, group: g, name, file: a.file, w: a.w, h: a.h, frames: a.frames });
const loaded = new Set(seen.keys());

// Text of everything that can name a picture: src/, index.html, tools are not game code and are left out.
const srcFiles = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(js|css|html|mjs)$/.test(f.name)) srcFiles.push(p); } })('src');
srcFiles.push('index.html');
const text = srcFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mention = (name) => new RegExp(`(^|[^A-Za-z0-9_])${esc(name)}($|[^A-Za-z0-9_])`).test(text);
// named = the whole key 'group/name' appears (not just as the start of a longer name), or, for fx (data says fx: 'name'), the bare quoted name.
const named = (group, name) => new RegExp(`${group}/${esc(name)}(?![A-Za-z0-9_])`).test(text) || (group === 'fx' && new RegExp(`['"\`]${esc(name)}['"\`]`).test(text));

const rows = all.map((a) => ({ ...a, loaded: loaded.has(a.file), named: named(a.group, a.name), mention: mention(a.name) }));
fs.writeFileSync(`dist/trace${PART === 'all' ? '' : `_${PART}`}.json`, JSON.stringify({ at: new Date().toISOString(), counts: { manifest: rows.length, loaded: rows.filter((r) => r.loaded).length }, rows, steps: bySteps, problems, errors: [...new Set(errors)], notFound: [...new Set(notFound)], shots: n }, null, 1));
console.log(`manifest ${rows.length} images | loaded in tour ${rows.filter((r) => r.loaded).length} | never loaded ${rows.filter((r) => !r.loaded).length} (named in src: ${rows.filter((r) => !r.loaded && r.named).length}, not named: ${rows.filter((r) => !r.loaded && !r.named).length})`);
console.log(`screens ${n} | step problems ${problems.length} | console errors ${new Set(errors).size} | 404s ${new Set(notFound).size}`);
for (const p of problems) console.log('  problem:', p);
for (const e of new Set(errors)) console.log('  console:', e.slice(0, 200));
for (const f of new Set(notFound)) console.log('  404:', f);
await browser.close();
if (process.argv.includes('--check') && notFound.length) process.exit(1);
