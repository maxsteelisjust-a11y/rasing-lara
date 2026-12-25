// The talks in the browser: `node tools/test_talks_play.mjs [w]`, about a minute. A talk with Gojo by taps (Lara answers with her own face, Chat goes on all day); every talk and the longest lines of everybody measured in the
// panel: inside the screen, nothing cut off, also with "Bigger text". The small bubbles are held by letters in tools/check_content.mjs (BUSY). Run after touching dialogue, talks or long lines. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';
import { TALKS } from '../src/data/talks.js';

const width = +(process.argv[2] || 360), height = width === 360 ? 820 : 880, seen = {};
const g = await openGame({ width, height, date: '2027-05-01' }), bot = robot(g);
const shot = (name) => (process.env.SHOTS ? g.page.screenshot({ path: `${process.env.SHOTS}/talks_${width}_${name}.png` }) : null);
await finishedSave(g, { day: 21, minutes: 10 * 60 });

// 1. A talk by taps: hello, Chat (her first talk), Lara's answers, Chat again.
await g.ev(async () => { const { state } = window.__lara; for (const f of Object.values(state.friends)) f.scenes = [2, 4, 6, 8, 10]; state.cross.day = 21; const { presents } = await import('/src/systems/presents.js'); presents.catchUp(); state.presents.tell = []; const { scenes } = await import('/src/core/scenes.js'); scenes.go('park'); });
await g.settled('park'); await bot.settle();
const panel = () => g.ev(() => { const d = document.querySelector('.dialogue:not(.out)'); return d && { name: d.querySelector('.head b').textContent, text: d.querySelector('.bubble p').textContent, lara: !!d.querySelector('.panel.lara'), img: d.querySelector('.portrait').src, choices: [...d.querySelectorAll('.choices button')].map((b) => ({ id: b.dataset.id, off: b.classList.contains('off') })) }; });
const next = async () => { await g.page.locator('.dialogue:not(.out) .bubble').click(); await g.sleep(220); };
await g.ev(async () => { (await import('/src/core/bus.js')).bus.emit('visitor:talk', { id: 'gojo', done() {} }); });
await g.page.waitForSelector('.dialogue:not(.out) .bubble'); await g.sleep(300);
for (let i = 0; i < 6 && !(await panel()).choices.length; i++) await next();
const talk = Object.values(TALKS).find((t) => t.who === 'gojo');
await g.page.locator('.dialogue:not(.out) .choices [data-id="chat"]').click(); await g.sleep(400);
for (const [i, s] of talk.steps.entries()) {
  const p = await panel(), text = (s.lara ?? s.does ?? s).replace(/^\[\w+\]\s*/, '');
  assert.equal(p.text, text, `step ${i + 1}`); assert.equal(p.lara, !!s.lara); assert.equal(p.name, s.lara ? 'Lara' : 'Gojo'); assert.equal(/\/lara\//.test(p.img), !!s.lara, p.img);
  if (s.lara) await shot('lara');
  await next();
}
for (let k = 0; k < 3; k++) {
  for (let i = 0; i < 6 && !(await panel()).choices.length; i++) await next();
  const p = await panel(); assert.equal(p.name, 'Gojo'); assert.equal(p.lara, false); assert.equal(p.choices.find((c) => c.id === 'chat').off, false, 'Chat stays open all day');
  await g.page.locator('.dialogue:not(.out) .choices [data-id="chat"]').click(); await g.sleep(300);
}
for (let i = 0; i < 6 && !(await panel()).choices.length; i++) await next();
await g.page.locator('.dialogue:not(.out) .choices [data-id="bye"]').click(); await g.sleep(300); while (await panel()) await next();

// 2. Every talk and the longest lines of everybody in the panel; in small bubbles the longest of their kind.
for (const big of [false, true]) {
  const found = await g.ev(async (bigText) => {
    const [{ settings }, D, { TALKS: T }, { VISITORS: V }, { RESIDENTS }] = await Promise.all(['/src/core/settings.js', '/src/ui/dialogue.js', '/src/data/talks.js', '/src/data/visitors.js', '/src/data/residents.js'].map((p) => import(p)));
    settings.set('bigText', bigText);
    const app = document.getElementById('app').getBoundingClientRect(), hud = document.getElementById('hud').getBoundingClientRect(), wrong = []; let most = 0, tallest = '';
    const strings = (v, o = []) => { if (typeof v === 'string') o.push(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) strings(x, o); return o; };
    const look = (who, l) => {
      const d = document.querySelector('.dialogue:not(.out)'), p = d.querySelector('.bubble p'), card = d.querySelector('.panel').getBoundingClientRect();
      p.textContent = l; const b = d.querySelector('.bubble').getBoundingClientRect(), r = p.getBoundingClientRect();
      if (card.top < hud.bottom || card.bottom > app.bottom || card.left < app.left || card.right > app.right || r.right > b.right || p.scrollWidth > p.clientWidth + 1) wrong.push(`${who}: "${l}" ${Math.round(card.top)}–${Math.round(card.bottom)}`);
      if (card.height > most) { most = card.height; tallest = l; }
    };
    for (const [id, v] of Object.entries({ ...V, ...RESIDENTS })) {
      D.openPanel({ name: v.name, portrait: v.portrait, head: v.head, hearts: 5 });
      for (const t of Object.values(T).filter((x) => x.who === id)) for (const s of t.steps) look(id, s.lara ?? s.does ?? s);
      const all = strings([v.lines, v.hearts, v.quests?.map((q) => [q.ask, q.done])]).sort((a, b) => b.length - a.length).slice(0, 12); for (const l of all) look(id, l);
      D.closePanel(); await new Promise((r) => setTimeout(r, 220));
    }
    return { wrong, most: Math.round(most), tallest };
  }, big);
  assert.deepEqual(found.wrong, []); seen[big ? 'bigger' : 'normal'] = `${found.most}px`;
}
console.log(`${width}: a talk by taps, Chat goes on; the tallest panel`, seen);
assert.deepEqual(g.errors, []);
await closeGames(); process.exit(0);
