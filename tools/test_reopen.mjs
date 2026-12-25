// Closes the game in the middle of something (cooking, a bath, a battle, a shift, a cup, a talk, a scene, a pack, a dig, the potty, asleep, between two rooms) and opens it again, in headless Chrome:
// the game must come back in a working room, without errors, and nothing that was paid or owned may be gone. About a minute and a half: `node tools/test_reopen.mjs` (or with names: cook battle).
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';

const only = process.argv.slice(2);
const g = await openGame({ date: '2027-03-01' }), { page, ev, sleep } = g, bot = robot(g);
page.setDefaultTimeout(20000);
await finishedSave(g, { day: 10, minutes: 11 * 60 });
await ev(async () => { const s = window.__lara.state; s.visits.day = 10; s.lara.needs.bladder = 30; s.lara.needs.hunger = 40; s.lara.needs.hygiene = 40; s.lara.needs.energy = 70; window.__lara.saveGame(); });
const START = await ev(() => localStorage.getItem('raisingLara.save'));

const until = (fn, arg, ms = 20000) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
const onShift = () => ev(() => !!document.querySelector('.shift'));   // the note with the first order starts it by itself
/** Tap a button of the dock. Something may pop up first (the first order, news of the day): that is tapped away, as a player would. */
const dock = async (label) => { for (let i = 0; ; i++) try { await page.locator('#dock button', { hasText: label }).first().click({ timeout: 2500 }); return; } catch (e) {
  const now = await bot.busy();
  if (!['free', 'moving', 'note', 'talk', 'reveal'].includes(now) || await ev(() => !!document.querySelector('.sheet.open'))) return;   // the tap did arrive
  if (i > 5) throw e;
  if (now !== 'free') await bot.settle({ answers: ['bye'], quiet: 300, until: onShift });
} };
const journal = (tab) => ev(async (t) => (await import('/src/ui/journal.js')).openJournal(t), tab);
const minigame = () => until(() => window.__lara.game.scene.isActive('Minigame'));
const there = (sel) => until((s) => !!document.querySelector(s), sel);

/** Each: start it by taps, true when it is under way. change = the save it needs; again = it may begin again by itself after opening (Gojo comes over): then it is played to its end. */
const MIDDLE = {
  cook: { async start() { await bot.go('kitchen'); await dock('Cook'); await sleep(400); await page.locator('.sheet [data-cook]:not([disabled])').first().click(); return minigame(); } },
  bath: { async start() { await bot.go('bathroom'); await dock('Bath'); return minigame(); } },
  potty: { async start() { await bot.go('bathroom'); await dock('Potty'); return until(() => window.__lara.scenes.room().potty.up); } },
  battle: { async start() { await journal('cards'); await sleep(400); await page.locator('.sheet [data-tab="battle"]').click(); await sleep(300); await page.locator('.sheet .go[data-battle]:not([disabled])').first().click(); return there('.duel'); } },
  shift: { async start() { await bot.go('town'); await ev(async () => (await import('/src/core/scenes.js')).scenes.goThen('bakery', () => {})); await g.settled('bakery'); await bot.settle({ until: onShift }); if (!await onShift()) await dock('Shift'); return there('.shift'); } },
  cup: { async start() { await bot.go('park'); await bot.settle(); await dock('Cups'); await sleep(400); await page.locator('.sheet .cuprow:not(.locked)').first().click(); return there('.cupshow'); } },
  talk: { async start() { await bot.go('park'); await bot.settle(); const id = await ev(() => Object.keys(window.__lara.scenes.room().visitors.list)[0]); for (let i = 0; i < 8; i++) { await bot.tapAt((room, who) => { const { img } = room.visitors.list[who]; return { x: img.x, y: img.y - img.displayHeight * 0.7 }; }, id); if (await until(() => !!document.querySelector('.dialogue') || !!Object.values(window.__lara.scenes.room().visitors.list).some((v) => v.busy), null, 1500)) return there('.dialogue'); } return false; } },   // they walk about: the tap may just miss
  scene: { again: true, change: (s) => { s.meetings.done = s.meetings.done.filter((m) => m !== 'gojo'); s.friends.gojo.met = false; }, async start() { await bot.go('park'); const mark = await ev(() => { const m = window.__lara.scenes.room().meetings; m.sync?.(); return Object.keys(m.marks)[0] || null; }); if (mark) await bot.tapAt((room, k) => { const t = room.meetings.marks[k]; return { x: t.x, y: t.y - t.height / 2 }; }, mark); return until(() => window.__lara.scenes.room()?.meetings.running); } },
  pack: { change: (s) => { s.cards.owned = {}; s.cards.spares = {}; }, async start() { await journal('cards'); await sleep(400); await page.locator('.sheet .go, .sheet button', { hasText: 'Open one' }).first().click(); return there('.reveal'); } },
  dig: { async start() { await bot.go('park'); await bot.settle(); for (let i = 0; i < 4; i++) { await bot.tapAt((room) => { room.digs.sync(); return room.digs.crack && { x: room.digs.crack.x, y: room.digs.crack.y - 4 }; }); if (await until(() => !!document.querySelector('.digtap'), null, 14000)) return true; await bot.settle({ answers: ['bye'] }); } return false; } },
  beat: { again: true, change: (s) => { s.stats.digs = (s.stats.digs || 0) + 1; Object.assign(s.friends.smg4, { quest: 2, questOn: true, questDigs: s.stats.digs - 1, questBeat: 0 }); }, async start() { await bot.go('park'); await bot.settle(); return ev(() => { const m = window.__lara.scenes.room().meetings; m.calmFrom = 0; window.__lara.state.friends.smg4.questBeat = 0; if (!m.running) m.playBeat([450, 1240]); return !!m.running; }); } },   // in the middle of SMG4's little moment (systems/questBeats.js)
  asleep: { change: (s) => { s.clock.minutes = 21 * 60; s.lara.needs.energy = 20; }, async start() { await bot.go('bedroom'); await dock('Care'); await sleep(400); await page.locator('.sheet [data-care="bed"]').click(); return until(() => window.__lara.state.lara.activity === 'sleeping', null, 20000); } },
  moving: { async start() { g.slow = 700; await dock('Map'); if (!await there('.sheet.open [data-go="lounge"]')) return false; await sleep(500); await page.locator('.sheet [data-go="lounge"]').click(); return until(() => window.__lara.scenes.moving); } },
};

/** What Daddy owns, as numbers that may only grow; coins may also be lower by a price that brought something. */
const owns = () => ev(() => { const s = window.__lara.state, n = (o) => Object.values(o || {}).reduce((a, x) => a + (typeof x === 'number' ? x : 0), 0); return { cards: n(s.cards.owned) || Object.keys(s.cards.owned).length, hearts: Object.values(s.friends).reduce((a, f) => a + f.points, 0), skills: Object.values(s.skills).reduce((a, k) => a + k.level * 1000 + k.xp, 0), coins: s.daddy.coins, day: s.clock.day }; });
let failed = 0;
for (const [name, job] of Object.entries(MIDDLE)) {
  if (only.length && !only.includes(name)) continue;
  const out = [];
  try {
    const s = JSON.parse(START); job.change?.(s); s.lastSaved = await ev(() => Date.now());
    // the game writes its save when it closes: the save of the next try goes in after that
    await page.evaluate((x) => { window.name = x; }, JSON.stringify(s)); await page.addInitScript(() => { if (window.name.startsWith('{')) { localStorage.setItem('raisingLara.save', window.name); window.name = ''; } });
    await page.reload(); await g.settled(null, 30000); await sleep(600);
    const before = await owns();
    if (!await job.start()) out.push('it did not start');
    await sleep(1200);
    const during = await owns();
    g.slow = 0;
    await page.reload(); await g.settled(null, 30000); await sleep(1200);
    const after = await owns();
    for (const k of ['cards', 'hearts', 'skills', 'day']) if (after[k] < Math.min(before[k], during[k])) out.push(`${k} ${before[k]} → ${after[k]}`);
    if (before.coins - after.coins > 0) out.push(`note: ${before.coins - after.coins} coins spent, cards ${after.cards - before.cards >= 0 ? '+' : ''}${after.cards - before.cards}`);
    const now = await ev(() => ({ body: document.body.className, open: [...document.querySelectorAll('.duel, .shift, .cupshow, .cutscene, .digtap')].length, act: window.__lara.state.lara.activity }));
    if (/minigame/.test(now.body) || (now.open && !(job.again && await ev(() => !!document.querySelector('.cutscene'))))) out.push(`something is still open: ${JSON.stringify(now)}`);
    if (name === 'asleep') { if (now.act !== 'sleeping') out.push(`she is ${now.act}`); }
    else { await bot.settle(); if (job.again && await ev(() => !window.__lara.state.friends.gojo.met) && await ev(() => !!document.querySelector('.cutscene'))) out.push('the scene does not end'); const from = (await g.place()).room, to = from === 'bedroom' ? 'lounge' : 'bedroom'; await bot.go(to); if ((await g.place()).room !== to) out.push(`she can't get to the ${to}`); }
    if (g.errors.length) out.push(...g.errors.splice(0));
  } catch (e) { out.push(e.message.split('\n').filter((l) => !/waiting|retrying|scroll|attempting|visible/.test(l)).slice(0, 6).join(' | ')); }
  const real = out.filter((x) => !x.startsWith('note')); failed += real.length;
  console.log(`${real.length ? 'FAIL' : 'ok  '} closed during ${name}${out.length ? `: ${out.join(' · ')}` : ''}`);
}
// Right after opening, the game's time is true time, however few pictures a second there are (src/main.js `fps`): no slow motion on a slow phone.
if (!only.length || only.includes('time')) {
  g.slow = 0; await page.reload(); await g.settled(null, 30000);
  const r = await ev(() => new Promise((done) => {
    const { loop } = window.__lara.game, t0 = performance.now(), n0 = loop.frame; let sum = 0, late = 0;
    const add = (_t, dt) => { sum += dt; if (loop.rawDelta > 330) late += loop.rawDelta; const real = performance.now() - t0; if (real > 4000) { window.__lara.game.events.off('step', add); done({ share: sum / (real - late), fps: Math.round((loop.frame - n0) / 4) }); } };
    window.__lara.game.events.on('step', add);
  }));
  const bad = r.share < 0.75; if (bad) failed++;
  console.log(`${bad ? 'FAIL' : 'ok  '} right after opening, time runs at ${Math.round(r.share * 100)}% of true time (${r.fps} pictures a second)`);
}
await closeGames();
console.log(failed ? `${failed} wrong` : 'Closed in the middle of everything, and it always came back');
process.exit(failed ? 1 : 0);
