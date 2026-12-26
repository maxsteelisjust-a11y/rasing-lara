// The four lessons Come, Jump, Dig and Track, the bath and brushing explain themselves (docs/PLAYTEST_3.md part 2), by a real finger, about four minutes: `node tools/test_first_time.mjs [width] [height]` (one part: `… 360 820 lessons|care`).
// The first time something comes in a lesson it waits for him with a hand and a line, once in a save; in bath and brushing the line always stands there, the hand goes when he has done it right, and a slip says why.
// Run after touching lessons/once.js, mechanics dash, course, search, trail, scrub … fluff, care/move.js or their words (data/lessons.js, data/careGames.js). "Daddy says" has its own: test_says.mjs, the kitchen too: test_cooking.mjs.
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { BATH, BRUSH } from '../src/data/careGames.js';
import { MINIGAMES } from '../src/data/minigames.js';

const [width = 360, height = 820] = process.argv.slice(2, 4).map(Number), only = process.argv[4], bad = [];
let checks = 0;
const ok = (yes, what) => { checks++; if (!yes) { bad.push(what); console.log(`BAD  ${what}`); } };
const g = await openGame({ width, height }), mouse = g.page.mouse;
await finishedSave(g, { day: 12, minutes: 700 });
const until = (fn, arg = null, ms = 20000) => g.page.waitForFunction(fn, arg, { timeout: ms, polling: 'raf' }).then(() => true, () => false);
/** Start a game (or only one step of it) as window.m. forget = he has never seen anything of it. */
async function begin(id, { level = 1, seed = 5, step = null, forget = true, cards = 0 } = {}) {
  await g.ev(() => window.__lara.game.scene.stop('Minigame')); await g.sleep(250);
  await g.ev(async ([gid, l, sd, n, f, c]) => {
    const { startMinigame } = await import('/src/minigames/engine.js'), { MINIGAMES: all } = await import('/src/data/minigames.js'), { state } = await import('/src/core/state.js');
    if (f) for (const k of Object.keys(state.help.tips)) if (k.startsWith('new_')) delete state.help.tips[k];
    state.help.poor = {}; state.help.cards = Object.fromEntries(all[gid].steps.map((s) => [s.mechanic, c]));
    window.__lara.game.loop.smoothStep = false;
    startMinigame(n === null ? gid : { ...all[gid], fun: null, steps: [all[gid].steps[n]] }, { level: l, seed: sd, known: n === null });
  }, [id, level, seed, step, forget, cards]);
  await until(() => { const sc = window.__lara.game.scene.getScene('Minigame'); window.m = sc?.mech; return !!window.m; });
}
const page = (p) => g.ev(([x, y]) => { const sc = window.__lara.game.scene.getScene('Minigame'), r = window.__lara.game.canvas.getBoundingClientRect(), k = r.width / sc.scale.width; return [r.x + x * k, r.y + y * k]; }, p);
const press = async (p) => { await mouse.move(...await page(p)); await mouse.down(); };
const tap = async (p, ms = 40) => { await press(p); await g.sleep(ms); await mouse.up(); await g.sleep(50); };
const pad = (id) => g.ev((k) => { const p = window.m.pads.of(k); return [p.x, p.y]; }, id);
const learnt = () => g.ev(() => Object.keys(window.__lara.state.help.tips).filter((k) => k.startsWith('new_')));
const once = (id, ms) => until((k) => window.m.once?.id === k, id, ms);
const stands = async (what) => { const d = await g.ev(() => window.m.d); await g.sleep(900); ok(await g.ev((x) => window.m.d === x && !!window.m.once.hand && window.m.once.text.text.length > 5, d), `${what}: all stands still till he has done it, with a line and a hand`); };

if (!only || only === 'lessons') {
  // Come: the first treat beside her and the first thing in her way
  await begin('train_come', { level: 5, seed: 7 });
  for (const id of ['catch', 'dodge']) {
    ok(await once(id), `come: ${id} is shown`); await stands(`come ${id}`);
    for (let i = 0; i < 4 && await g.ev((k) => window.m.once.id === k, id); i++) { await tap(await pad(await g.ev(() => (window.m.taught.endsWith('-1') ? 'left' : 'right')))); await g.sleep(60); }
    ok((await learnt()).includes(`new_${id}`), `come: ${id} is learnt`);
  }
  ok(await once('toy', 30000), 'come: the toy is shown');
  await g.sleep(3000); ok(await g.ev(() => !!window.m.toy), 'come: the first toy waits for him');
  for (let i = 0; i < 4; i++) await tap(await pad('left')); ok((await learnt()).includes('new_toy'), 'come: four taps call her back');
  await begin('train_come', { level: 5, seed: 7, forget: false }); await g.sleep(4000); ok(await g.ev(() => !window.m.once.id && window.m.d > 1200), 'come: the second time nothing waits');
  // Jump: a hop, a big jump that needs a finger that stays
  await begin('train_jump', { level: 1, seed: 5 });
  ok(await once('hop'), 'jump: the first hop is shown'); await stands('jump hop');
  await tap(await pad('hop')); ok(await until(() => window.__lara.state.help.tips.new_hop), 'jump: a tap there takes the hurdle'); ok(await g.ev(() => window.m.clean === 1), 'jump: cleanly');
  /** On to the next one that is shown, over the hurdles with a tap; false when the course is over. */
  const next = async (id) => {
    for (;;) {
      const now = await g.ev((k) => { const m = window.m, t = m.things?.find((x) => !x.done); return { on: !!m.pads, here: m.once.id === k, due: t?.kind === 'hurdle' && !m.hop.air && (t.at - m.d) / m.plan.speed < 0.42 }; }, id);
      if (now.here || !now.on) return now.here;
      if (now.due) await tap(await pad('hop')); else await g.sleep(30);
    }
  };
  ok(await next('leap'), 'jump: the first big jump is shown'); await stands('jump leap');
  await tap(await pad('hop')); await g.sleep(900); ok(!(await learnt()).includes('new_leap'), 'jump: a short tap is not it');
  if (await next('leap')) { await press(await pad('hop')); await g.sleep(500); await mouse.up(); ok(await until(() => window.__lara.state.help.tips.new_leap), 'jump: the next one waits again, and a finger that stays takes it'); }
  // Dig: three taps, and what her nose means
  await begin('train_dig'); ok(await once('dig'), 'dig: how to dig is shown'); await g.sleep(4000); ok(await g.ev(() => window.m.once.id === 'dig' && !!window.m.once.hand), 'dig: and stays');
  const hole = async (i) => { const p = await g.ev((k) => { const w = window.m.world.box, q = window.m.patches[k]; return [w.x + q.x, w.y + q.y]; }, i); for (let n = 0; n < 3; n++) await tap(p); await until((k) => window.m.patches[k].open && !window.m.busy, i, 6000); };
  await hole(4); ok((await learnt()).includes('new_dig') && await once('nose', 3000), 'dig: one hole, then what her nose means');
  await hole(0); ok(await g.ev(() => window.m.once.id === 'nose'), 'dig: it stays for the next hole'); await hole(11); ok((await learnt()).includes('new_nose') && await g.ev(() => !window.m.once.id), 'dig: then it goes');
  // Track: the hand taps the first prints
  await begin('train_track'); ok(await until(() => window.m.state === 'tap'), 'track: his turn'); ok(await g.ev(() => window.m.once.id === 'print' && !!window.m.once.hand), 'track: a hand on the first print');
  const print = () => g.ev(() => { const w = window.m.world.box, p = window.m.prints[window.m.n]; return [w.x + p.x, w.y + p.y]; });
  await tap(await print()); ok(await g.ev(() => window.m.once.id === 'print'), 'track: and on the second'); await tap(await print()); ok((await learnt()).includes('new_print') && await g.ev(() => !window.m.once.id), 'track: then he knows');
}

if (!only || only === 'care') {
  const look = () => g.ev(() => { const sc = window.__lara.game.scene.getScene('Minigame'), s = sc.set?.sign, half = s ? s.text.displayWidth / 2 + 24 : 0; return { says: s?.box.visible ? s.text.text : '', kind: s?.look, hand: !!sc.guide, inside: s && s.box.x - half >= 0 && s.box.x + half <= sc.window.rect.w && s.box.y > 40, over: s && sc.mech && s.box.y + 36 < sc.mech.pet.body.y - sc.mech.pet.h * 0.98 }; });
  for (const id of ['bath', 'brush']) for (const [i, s] of MINIGAMES[id].steps.entries()) for (const cards of [0, 9]) {
    await begin(id, { step: i, cards, forget: cards === 0 }); await g.sleep(350);
    const now = await look(), name = `${id} ${s.mechanic}${cards ? ' (known)' : ''}`;
    ok(now.says === s.tip, `${name}: the line stands there (${now.says})`); ok(now.inside && now.over, `${name}: inside the window and over her head`);
    if (s.mechanic !== 'shake') ok(now.hand === !cards, `${name}: ${cards ? 'no hand at first' : 'the hand shows it'}`);
  }
  /** A finger along points of the screen, one every `ms`: from inside the page, because every real mouse move waits for a picture and this computer draws slowly. */
  const rub = (list, ms) => g.ev(async ([l, wait]) => {
    const sc = window.__lara.game.scene.getScene('Minigame'), c = window.__lara.game.canvas, r = c.getBoundingClientRect(), k = r.width / sc.scale.width;
    const send = (type, [x, y]) => c.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, buttons: type === 'mouseup' ? 0 : 1, clientX: r.x + x * k, clientY: r.y + y * k }));
    send('mousedown', l[0]);
    for (const q of l) { send('mousemove', q); if (wait < 8) for (const t = performance.now(); performance.now() < t + wait;); else await new Promise((go) => setTimeout(go, wait)); }      // a very quick finger does not wait for pictures
    send('mouseup', l.at(-1));
  }, [list, ms]);
  /** Everything the line says from now on, picture by picture: window.told. */
  const listen = () => g.ev(() => { const m = window.m, told = window.told = []; const next = () => { if (window.told !== told) return; const s = m.set.sign, l = s.box.visible ? s.text.text : ''; if (told.at(-1)?.l !== l) told.push({ l, n: m.n, holds: !!m.holds }); requestAnimationFrame(next); }; next(); });
  const said = (l, n = null, ms = 12000) => until(([a, b]) => window.told.some((x) => x.l.startsWith(a) && (b === null || x.n === b)), [l, n], ms);
  // scrub: a tap beside her does not send the hand away, rubbing does
  await begin('bath', { step: 0 }); await g.sleep(300); await tap([60, 420]); ok((await look()).hand, 'scrub: a tap beside her and the hand is still there');
  const [p0, p1] = await g.ev(() => { const p = window.m.pet; return [p.out(p.local(0.25, 0.5)), p.out(p.local(0.8, 0.62))].map((q) => [q.x, q.y]); });
  await rub(Array.from({ length: 30 }, (_, i) => { const k = Math.abs(((i / 6) % 2) - 1); return [p0[0] + (p1[0] - p0[0]) * k, p0[1] + ((p1[1] - p0[1]) * i) / 30]; }), 16);
  ok(!(await look()).hand, 'scrub: rubbed well, the hand goes');
  ok(await until(() => !!window.__lara.game.scene.getScene('Minigame').guide, null, 12000), 'scrub: nothing for four seconds and it is back');
  // shake: the very first time she holds still till he swipes
  await begin('bath', { step: 2 }); ok(await until((w) => window.m.holds && window.m.set.sign.text.text === w && window.__lara.game.scene.getScene('Minigame').guide, BATH.says.shake.now), 'shake: "Swipe up!" and a hand, and she holds still');
  const s0 = await g.ev(() => window.m.s); await g.sleep(500); ok(await g.ev((x) => window.m.s === x, s0), 'shake: the first time she waits for him');
  await listen(); await rub(Array.from({ length: 9 }, (_, i) => [360, 1000 - i * 26]), 10);
  ok(await until(() => window.__lara.state.help.tips.new_shake), 'shake: done right');
  ok(await said(BATH.says.shake.late), 'shake: the second time too late, and it says so');
  ok(await g.ev((w) => { const x = window.told.find((q) => q.l === w && q.n === 1); return !!x && !x.holds; }, BATH.says.shake.now), 'shake: the second time the moment is told, but she does not wait');
  // brushing: tugging at a tangle, then as it should be
  await begin('brush', { step: 0 }); await g.sleep(400); await listen();
  const [tx, ty] = await g.ev(() => { const x = window.m.tangles.at(-1), p = window.m.pet.out(x); return [p.x, p.y]; });
  await rub(Array.from({ length: 50 }, (_, i) => (i < 30 ? [tx - 150, ty - 200 + (i % 2) * 80] : [tx + (i % 2 ? -34 : 34), ty])), 3);      // quick already when the brush comes to it
  ok(await said(BRUSH.says.groom.tug), 'groom: tugging says why it is wrong');
  await rub(Array.from({ length: 24 }, (_, i) => [tx + (Math.abs((i % 6) - 3) - 1.5) * 16, ty]), 60);
  ok(await said(BRUSH.says.groom.tangle), 'groom: on a tangle the line speaks of the tangle');
}
ok(!g.errors.length, `no mistakes: ${g.errors.slice(0, 3)}`);
await closeGames();
console.log(bad.length ? `${bad.length} of ${checks} wrong` : `Lessons, bath and brushing explain themselves (${checks} checks, ${width}x${height})`);
process.exit(bad.length ? 1 : 0);
