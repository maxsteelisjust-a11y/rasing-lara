// Somebody who knows nothing and only follows the little guide 🧭: a new game (or a save) by taps, always the first hint, its Go, whatever glows, the nap when it is offered. Tells what each hint led to, how long
// it took and where it led nowhere: `node tools/play_guided.mjs [game days = 3] [save.json] [--w 412] [--minutes 40]`, in the background; about ten minutes a game day. SHOTS=folder keeps a picture of every hint.
// Run it after changing hints, what opens when, or the first days. The rules it leans on: tools/test_guide_play.mjs.
import { readFileSync } from 'node:fs';
import { openGame, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';

const args = process.argv.slice(2), opt = (name, or) => { const i = args.indexOf(name); return i < 0 ? or : args.splice(i, 2)[1]; };
const width = +opt('--w', 360), most = +opt('--minutes', 40) * 60000, [days = 3, file] = args;
const save = file ? JSON.parse(readFileSync(file, 'utf8')) : null;
if (save) save.lastSaved = Date.now();
const g = await openGame({ width, height: width === 360 ? 820 : 880, save, date: '2027-03-01' }), bot = robot(g, { patience: 200000 }), { page, sleep } = g;
const t0 = Date.now(), real = () => `${Math.floor((Date.now() - t0) / 60000)}:${String(Math.floor((Date.now() - t0) / 1000) % 60).padStart(2, '0')}`;
const ANSWERS = ['yes', 'quest', 'play', 'gift', 'chat'];

/** What a player sees now. */
const see = () => g.ev(() => {
  const mid = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return b.width ? [b.x + b.width / 2, b.y + b.height / 2] : null; }, s = window.__lara.state;
  return { day: s.clock.day, min: Math.floor(s.clock.minutes), coins: s.daddy.coins, place: s.place, asleep: s.lara.activity !== 'awake', hearts: Object.values(s.friends).reduce((n, f) => n + f.points, 0), quests: Object.values(s.friends).reduce((n, f) => n + f.quest, 0),
    xp: Object.values(s.skills).reduce((n, k) => n + k.level * 1000 + k.xp, 0), met: Object.values(s.friends).filter((f) => f.met).length, shifts: s.bakery.shifts, energy: Math.round(s.lara.needs.energy),
    line: document.querySelector('#guide.open .line p')?.innerText.replace(/\n/g, ' ') || '', card: !!document.querySelector('.ask-card'), sheet: document.querySelector('.sheet.open h2')?.innerText || '', toast: document.querySelector('#toast.show')?.innerText || '',
    glow: mid(document.querySelector('#guidePaw.on i')), pick: mid([...document.querySelectorAll('.guide-on')].at(-1)) };
});
const clock = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const wait = async (ok, ms) => { for (const t = Date.now(); Date.now() - t < ms;) { const s = await see().catch(() => null); if (s && ok(s)) return s; await sleep(150); } return see(); };
const closeAll = () => g.ev(async () => { (await import('/src/ui/sheet.js')).closeSheet(); document.querySelector('.ask-card [data-id="no"]')?.click(); });

/** A tap may need a moment until its game or talk is there. */
const begun = async () => { for (let i = 0; i < 40 && await bot.busy().catch(() => 'moving') === 'free'; i++) await sleep(150); };

/** The page a Go has opened: the button that is lit, or the one anybody would press. */
async function page1(what, depth = 0) {
  let s = await wait((x) => x.pick || !x.sheet, 2500);
  for (let was = null; s.pick && `${s.pick}` !== `${was}`;) { was = s.pick; await sleep(250); s = await see(); }   // the page is still sliding up
  if (s.pick) { await page.mouse.click(...s.pick); await sleep(300); return depth < 3 && (await see()).pick ? page1(what, depth + 1) : 'the lit button'; }
  if (!s.sheet) return what;
  for (const sel of ['.sheet.open .bk-go:not(:disabled)', '.sheet.open .cup:not(.locked) button', '.sheet.open [data-cup]:not(.locked)', '.sheet.open [data-battle]', '.sheet.open button.go:not(:disabled):not(.way)']) if (await bot.tap(sel)) return `${what}, ${sel.split(' ').pop()}`;
  await closeAll();
  return `${what}, nothing to press`;
}

/** The small card with the nap and the night: anything but no. */
async function sleepCard() { if (!await bot.tap('.ask-card [data-id="nap"]') && !await bot.tap('.ask-card [data-id="night"]')) return false; await sleep(1500); await wait((x) => !x.asleep, 60000); await sleep(1500); return true; }

/** The first hint, followed to its end. Returns a few words on how it went. */
async function follow() {
  let s = await see();
  if (!s.line) { await bot.tap('#guide .fab'); s = await wait((x) => x.line, 3000); }
  const { line } = s;
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/guided_${String(n).padStart(3, '0')}.png` });
  if (!line) return { line: '(no 🧭)', how: s.asleep ? 'she sleeps' : 'it did not open' };
  if (!s.glow) await bot.tap('#guide .line .way');
  s = await wait((x) => x.card || x.sheet || x.glow || /[a-z]/.test(x.toast) && !x.line, 15000);
  if (s.card) {
    if (!await sleepCard()) { await closeAll(); return { line, how: 'not yet, and no nap' }; }
    if (await bot.tap('#toast.show .way')) await wait((x) => x.glow || x.sheet, 15000);
    s = await see();
    if (!s.glow) return { line, how: 'slept until then' };
  }
  if (s.sheet) return { line, how: await page1('a page') };
  if (!s.glow) return { line, how: s.toast ? `a message: ${s.toast.slice(0, 90)}` : 'NOTHING GLOWS' };
  if (await g.ev(() => !!window.__lara.scenes.room()?.scent?.on) && /paw prints/i.test(line)) { const taps = await bot.follow(); return { line, how: `${taps} prints` }; }
  await page.mouse.click(...s.glow);
  s = await wait((x) => x.sheet || x.pick || x.card, 9000);
  if (s.card) return { line, how: await sleepCard() ? 'the thing, and she slept' : 'the thing, a card' };
  return { line, how: s.sheet || s.pick ? await page1('the thing, a page') : 'the thing' };
}

const again = {}, log = [];
let n = 0, was = await see(), first = was;
await bot.settle();
for (; Date.now() - t0 < most;) {
  n++;
  const before = await see().catch(() => was);
  if (before.day > first.day + +days - 1) break;
  if (before.asleep) { await sleep(3000); if (await bot.tap('#morning button, .morning button')) await sleep(2500); continue; }
  let r;
  try { r = await follow(); await begun(); await bot.settle({ answers: [...ANSWERS] }); await closeAll(); await bot.settle(); } catch (e) { r = { line: r?.line || '?', how: `!! ${e.message.slice(0, 220)}` }; await closeAll().catch(() => {}); }
  const now = await see(), gain = ['hearts', 'quests', 'xp', 'met', 'shifts', 'coins'].filter((k) => now[k] !== before[k]).map((k) => `${k} ${now[k] - before[k] > 0 ? '+' : ''}${now[k] - before[k]}`);
  again[r.line] = gain.length || now.place !== before.place ? 0 : (again[r.line] || 0) + 1;
  console.log(`${real()}  day ${before.day} ${clock(before.min)} ${before.place}: “${r.line}” → ${r.how}${now.place !== before.place ? ` → ${now.place}` : ''} · ${gain.join(', ') || 'nothing new'}${now.day !== before.day ? ` · now day ${now.day}` : ''} · energy ${now.energy}${again[r.line] >= 3 ? '   <<< leads nowhere' : ''}`);
  log.push(r);
  if (again[r.line] >= 6) { console.log('the guide goes round in circles'); break; }
}
const end = await see();
console.log(`\n${n} hints in ${real()} · day ${end.day} · ${end.met} friends met · ${end.quests} quests · ${end.shifts} shifts · ${end.coins} coins · errors: ${g.errors.slice(0, 5).join(' | ') || 'none'}`);
await closeGames();
process.exit(g.errors.length ? 1 : 0);
