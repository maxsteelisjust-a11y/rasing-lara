// The love letter at the start of a new game (docs/WELCOME_NOTE.md): when it comes and when it never does, its words, nothing on top of it, under it or beside it. Usage: node tools/test_welcome.mjs [width]
import assert from 'node:assert/strict';
import { openGame, closeGames } from './game_page.mjs';

const width = +(process.argv[2] || 360), height = width === 360 ? 820 : 880;
let failed = 0;
const test = async (name, fn) => { try { await fn(); console.log(`ok   ${name}`); } catch (e) { failed++; console.log(`FAIL ${name}\n     ${String(e.message).split('\n').slice(0, 6).join('\n     ')}`); } };
const there = (g) => g.ev(() => !!document.querySelector('#welcome'));
const letter = (g) => g.page.locator('#welcome.open button').waitFor({ timeout: 60000 });
const room = (g) => g.ev(() => window.__lara.scenes.room()?.place || null);

const g = await openGame({ width, height, note: true });
await test('a new game: the letter comes first, with its words, and nothing else happens under it', async () => {
  await letter(g); await g.sleep(4000);
  assert.deepEqual(await g.ev(() => [...document.querySelectorAll('#welcome h1, #welcome p, #welcome button')].map((e) => e.innerText.replace(/\s+/g, ' ').trim())),
    ['Merry Christmas', 'Daddy loves you so much. This game is for the most beautiful puppy girl. I hope you enjoy', 'Play']);
  assert.equal(await room(g), null, 'no room opens yet');
  const s = await g.state(); assert.ok(s.clock.minutes === 480 && !s.welcomed, `no time goes by: ${s.clock.minutes}`);
  assert.equal(await g.ev(() => document.querySelectorAll('#toast.show, .ask-card, .sheet.open, .bigmoment, .daycard').length), 0, 'no message, no card');
});
const layout = () => g.ev(() => {
  const at = (e) => e.getBoundingClientRect(), app = at(document.querySelector('#app')), text = [...document.querySelectorAll('#welcome h1 span, #welcome p, #welcome button')].map(at);
  const range = document.createRange(); range.selectNodeContents(document.querySelector('#welcome p'));
  const lines = [...range.getClientRects()], words = [...text.filter((_, i) => i !== 2), ...lines];
  const over = [...document.querySelectorAll('#welcome .face, #welcome .thing, #welcome .her, #welcome .bow, #welcome .seal')].filter((e) => { const a = at(e); return words.some((b) => a.left < b.right - 3 && a.right > b.left + 3 && a.top < b.bottom - 3 && a.bottom > b.top + 3); }).map((e) => e.className + e.src);
  const out = [...document.querySelectorAll('#welcome .face')].filter((e) => { const a = at(e); return a.left < app.left - 2 || a.right > app.right + 2 || a.top < app.top - 2; }).length;
  const b = at(document.querySelector('#welcome button')), hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
  const empty = [...document.querySelectorAll('#welcome img')].filter((i) => !i.naturalWidth).length;
  return { over, out, empty, hit: hit?.tagName, size: parseFloat(getComputedStyle(document.querySelector('#welcome p')).fontSize), lines: new Set(lines.map((l) => Math.round(l.top))).size, faces: document.querySelectorAll('#welcome .face').length };
});
await test('nothing covers the words or the button; the words are big enough; everybody is there', async () => {
  for (const cls of ['', 'bigtext', 'lesseffects']) {
    await g.ev((c) => { document.body.classList.remove('bigtext', 'lesseffects'); if (c) document.body.classList.add(c); }, cls); await g.sleep(300);
    const l = await layout();
    assert.deepEqual([l.over, l.out, l.empty, l.hit, l.faces], [[], 0, 0, 'BUTTON', 11], cls || 'normal'); assert.ok(l.size >= 18 && l.lines >= 3 && l.lines <= 5, `${cls}: ${l.size} px, ${l.lines} lines`);
  }
  await g.ev(() => document.body.classList.remove('bigtext', 'lesseffects'));
});
await test('the back button does nothing, and closed before Play it is there again', async () => {
  await g.page.mouse.click(8, height - 8);   // browsers hand the back button to a page only after a tap
  for (let i = 0; i < 3; i++) { await g.page.goBack().catch(() => {}); await g.sleep(300); }
  assert.ok(await there(g)); assert.equal(await room(g), null);
  await g.ev(() => window.__lara.saveGame()); await g.page.reload(); await letter(g);
  assert.equal(await room(g), null);
});
await test('Play: it folds away, the game begins, and it never comes again', async () => {
  await g.play(); assert.equal((await g.state()).welcomed, true, 'saved at once');
  await g.settled('bedroom'); await g.sleep(600); assert.equal(await there(g), false);
  await g.page.waitForFunction(() => /This is Lara/.test(document.querySelector('#toast')?.textContent), null, { timeout: 15000 });   // the first ten minutes begin as before
  await g.page.reload(); await g.settled(); assert.equal(await there(g), false);
});
const save = await g.state();
await test('no mistakes', async () => assert.deepEqual(g.errors, []));
await g.context.close();
await test('a game that was begun before the letter (save version 66) never sees it', async () => {
  const old = { ...save, version: 66 }; delete old.welcomed;
  const h = await openGame({ width, height, save: old, note: true }); await h.settled();
  assert.equal(await there(h), false); assert.equal((await h.state()).welcomed, true); assert.deepEqual(h.errors, []);
  await h.context.close();
});
await test('a loaded copy never sees it either', async () => {
  const h = await openGame({ width, height, save: { ...save, welcomed: true }, note: true }); await h.settled();
  await Promise.all([h.page.waitForEvent('load'), h.ev(async (s) => { const { swapGame } = await import('/src/core/save.js'); swapGame({ ...s, welcomed: false }); }, save).catch(() => {})]);
  await h.settled(); assert.equal(await there(h), false);
  await h.context.close();
});
await closeGames();
console.log(failed ? `\n${failed} failed` : '\nAll good');
process.exit(failed ? 1 : 0);
