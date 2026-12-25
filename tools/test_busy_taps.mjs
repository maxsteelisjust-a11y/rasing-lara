// Daddy taps all over the room while Lara is in the middle of something (walking to the potty, drinking, fetching Gojo's orb, being brushed, on her way to a friend, going to bed), in headless Chrome:
// it must still come to its end, give what it gives, and leave her free. About a minute: `node tools/test_busy_taps.mjs` (or with names: potty orb cup).
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';

const only = process.argv.slice(2);
const g = await openGame({ date: '2027-03-01' }), { page, ev, sleep } = g, bot = robot(g);
page.setDefaultTimeout(6000);
await finishedSave(g, { day: 10, minutes: 11 * 60 });
await ev(() => { window.__lara.state.visits.day = 99; });   // nobody knocks meanwhile
const until = (fn, arg, ms = 25000) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
const dock = (label) => page.locator('#dock button', { hasText: label }).first().click();
const need = (k, v) => ev(([a, b]) => { window.__lara.state.lara.needs[a] = b; }, [k, v]);
const minigame = () => until(() => window.__lara.game.scene.isActive('Minigame'));

const tapGojo = () => bot.tapAt((room) => { const { img } = room.visitors.list.gojo; return { x: img.x, y: img.y - img.displayHeight * 0.7 }; });
const toBed = async () => { await dock('Care'); await sleep(400); await page.locator('.sheet [data-care="bed"]').click(); };
const toGojo = async () => { await bot.go(await ev(async () => (await import('/src/systems/whereabouts.js')).whereabouts.at('gojo').zone)); await bot.settle(); };

/** at = the way there and what it needs, start = the tap that begins it (Daddy taps about from then on; after = once that tap has landed, only = while this is on screen), during = what else it takes, end = done. */
const JOBS = {
  potty: { async at() { await bot.go('bathroom'); await need('bladder', 30); }, start: () => dock('Potty'), after: true, spots: [[180, 560], [185, 350], [250, 640], [140, 340]],   // the floor and the tub; the door would really take her out
    end: () => window.__lara.state.lara.needs.bladder > 95 && !window.__lara.scenes.room().potty.on },
  drink: { async at() { await bot.go('kitchen'); await need('thirst', 30); await dock('Fridge'); await sleep(400); }, start: () => page.locator('.sheet .item', { hasText: /water|milk/i }).locator('button', { hasText: 'Give' }).first().click(), end: () => window.__lara.state.lara.needs.thirst > 32 },
  brush: { async at() { await bot.go('bathroom'); await need('hygiene', 60); }, async start() { await dock('Brush'); await minigame(); await bot.settle({ until: () => ev(() => !window.__lara.game.scene.isActive('Minigame')) }); }, end: () => window.__lara.state.lara.needs.hygiene > 65 },
  orb: { async at() { await toGojo(); await ev(() => { const f = window.__lara.state.friends.gojo; f.points = 72; f.playDay = 0; }); }, async start() { await tapGojo(); await until(() => !!document.querySelector('.dialogue')); await bot.settle({ answers: ['play', 'bye'] }); }, only: '.cutscene', end: () => window.__lara.state.friends.gojo.points > 72 && !window.__lara.scenes.room().visitors.list.gojo.busy },
  // tap a friend, change your mind on the way, then tap them after all
  friend: { async at() { await toGojo(); await tapGojo(); await sleep(250); }, start: () => page.mouse.click(300, 640), taps: 6, spots: [[60, 610], [300, 640], [180, 610], [170, 350], [250, 590], [180, 635]],   // grass, clear of the way home at the bottom: the ring opens the lessons, the burrow is a door
    during: tapGojo, end: () => !!document.querySelector('.dialogue') },
  // the last tap wins: off she goes instead, and to bed when he asks again
  bed: { async at() { await bot.go('bedroom'); await ev(() => { window.__lara.state.clock.minutes = 21 * 60; }); await need('energy', 20); }, start: toBed, taps: 6, during: async () => { if (await ev(() => window.__lara.state.lara.activity !== 'sleeping')) await toBed(); }, end: () => window.__lara.state.lara.activity === 'sleeping' },
};
let failed = 0;
for (const [name, job] of Object.entries(JOBS)) {
  if (only.length && !only.includes(name)) continue;
  const out = [];
  try {
    await job.at();
    let done = false;
    let t0 = Date.now();
    const started = job.start().then(() => { done = true; t0 = Date.now(); }), spots = job.spots || [[60, 610], [300, 640], [180, 560], [120, 380], [250, 420], [180, 680]];
    if (job.after) await started;
    for (let i = 0; Date.now() - t0 < (done ? 30000 : 90000) && !(done && ((job.taps && i >= job.taps) || await ev(job.end))); i++) {   // only while the room itself is on screen
      if (await ev((sel) => (!sel || !!document.querySelector(sel)) && !document.querySelector('.sheet, .dialogue, .reveal') && !document.body.classList.contains('minigame') && !window.__lara.scenes.moving, job.only)) await page.mouse.click(...spots[i % spots.length]);
      await sleep(220);
    }
    await started; await job.during?.();
    if (await ev(() => document.body.classList.contains('minigame') && window.__lara.scenes.room().potty.on)) out.push('a bath in the middle of the potty');
    if (!await until(job.end)) out.push(`it never comes to its end (${JSON.stringify(await ev(() => { const r = window.__lara.scenes.room(); return { place: r.place, plan: r.brain.planOwner, trip: r.potty.on, seat: r.potty.up, needs: window.__lara.state.lara.needs }; }))})`);
    if (g.errors.length) out.push(...g.errors.splice(0));
    if (name !== 'bed') { await ev(async () => (await import('/src/ui/sheet.js')).closeSheet()); await bot.settle(); const to = (await g.place()).room === 'lounge' ? 'bedroom' : 'lounge'; await bot.go(to); }
  } catch (e) { out.push(e.message.split('\n')[0]); }
  failed += out.length;
  console.log(`${out.length ? 'FAIL' : 'ok  '} tapping about during: ${name}${out.length ? `: ${out.join(' · ')}` : ''}`);
}
// A dog show whose button is tapped without a pause: three rounds, each once, and the prize that belongs to them.
if (!only.length || only.includes('cup')) {
  const show = await ev(async () => {
    const { cups } = await import('/src/systems/cups.js'), { openCupShow } = await import('/src/ui/cupShow.js'), s = window.__lara.state, real = cups.playRound, played = [];
    s.cups.jump = {}; s.skills.jump = { level: 6, xp: 0 };
    cups.playRound = (skill, cup, i, onEnd) => { played.push(i); setTimeout(() => onEnd(3), 80); return true; };
    openCupShow('jump', 'puppy');
    for (let k = 0; k < 400 && !document.querySelector('.cs-result'); k++) { document.querySelector('.cs-go')?.click(); await new Promise((r) => setTimeout(r, 15)); }
    cups.playRound = real;
    return { played: played.join(), ...s.cups.jump.puppy };
  });
  const fine = show.played === '0,1,2' && show.best === 3 && show.prize;
  if (!fine) failed++;
  console.log(`${fine ? 'ok  ' : 'FAIL'} tapping without a pause: the dog show${fine ? '' : `: ${JSON.stringify(show)}`}`);
}
await closeGames();
console.log(failed ? `${failed} wrong` : 'Whatever Daddy taps, she finishes what she is doing');
process.exit(failed ? 1 : 0);
