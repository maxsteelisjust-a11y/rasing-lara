// The sound, up to five minutes: the table (plain Node), then the real game in headless Chrome: nothing before the first tap, what plays when, never too often, quiet while she sleeps, the tunes and
// their loops, the two sliders, the app in the background, and a game without any sound. `node tools/test_sound.mjs`, run after touching data/sounds.js, core/sound.js, systems/sounds.js or a `bus.emit` it hears.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { SOUNDS, WHEN, MUSIC, ASLEEP } from '../src/data/sounds.js';
import manifest from '../assets/manifest.js';
import { openGame, finishedSave, closeGames } from './game_page.mjs';

let bad = 0;
const test = async (name, fn) => { try { await fn(); console.log(`ok  ${name}`); } catch (e) { bad++; console.log(`FAIL ${name}\n     ${(e.stack || e.message).split('\n').slice(0, 8).join('\n     ')}`); } };
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(`${dir}/${f.name}`) : f.name.endsWith('.js') ? [`${dir}/${f.name}`] : []));

// ---- the table ---------------------------------------------------------------------------------------------
await test('table: every sound has its file, no file is forgotten, nothing louder than the file', () => {
  const used = [...Object.entries(SOUNDS).flatMap(([n, s]) => s.takes || [n]), MUSIC.day, MUSIC.night];
  for (const n of used) assert.ok(manifest.sounds[n] && existsSync(manifest.sounds[n].file), `${n} has no file`);
  assert.deepEqual([...used].sort(), Object.keys(manifest.sounds).sort());
  for (const [n, s] of Object.entries(SOUNDS)) assert.ok(s.vol > 0 && s.vol <= 1 && [].concat(s.every)[0] >= 50, n);
  for (const n of ['happy', 'want', 'sleep']) assert.equal(SOUNDS[n].takes.length, 3, n);
  for (const v of [MUSIC.vol, ASLEEP.effects, ASLEEP.music]) assert.ok(v > 0 && v <= 1);
});
await test('table: every line knows its sound, every sound has a line, and the game really tells all that news', () => {
  const src = files('src').map((f) => readFileSync(f, 'utf8')).join('\n');
  for (const r of WHEN) {
    assert.ok(SOUNDS[r.play], `unknown sound ${r.play}`);
    assert.ok((r.vol ?? 1) <= 1 && (r.chance ?? 1) > 0 && (r.chance ?? 1) <= 1, JSON.stringify(r));
    if (!['click', 'screen'].includes(r.on)) assert.ok(src.includes(`bus.emit('${r.on}'`), `nobody tells '${r.on}'`);
  }
  for (const n of Object.keys(SOUNDS)) assert.ok(WHEN.some((r) => r.play === n), `${n} never plays`);
});

// ---- the game ----------------------------------------------------------------------------------------------
/** Writes down every sound that starts, with its name, loudness and whether it loops. */
const spy = () => {
  window.__heard = [];
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (at) {
    const name = [...window.__lara.sound.look().ready].find(([, b]) => b === this.buffer)?.[0];
    window.__heard.push({ name, loop: this.loop, at: performance.now() + Math.max(0, at - this.context.currentTime) * 1000 });
    return start.call(this, at);
  };
};
const heard = async (g, clear = true) => { const h = await g.ev((c) => { const x = [...window.__heard]; if (c) window.__heard.length = 0; return x; }, clear); return h.map((x) => (x.loop ? `${x.name}~` : x.name)); };
/** Some news, as the sound hears it (nobody else does). lucky = every chance comes true. */
const say = (g, on, e, lucky = false) => g.ev(async ([o, d, l]) => { const { hear } = await import('/src/systems/sounds.js'), luck = Math.random; if (l) Math.random = () => 0; try { hear(o, d); } finally { Math.random = luck; } }, [on, e, lucky]);
const look = (g) => g.ev(() => { const { ctx, buses, ready, ...l } = window.__lara.sound.look(); return l; });
/** A finished game, opened again and not touched yet: getting there takes taps (Play on the love letter), and the sound wakes on the first one. */
const open = async (more = {}) => { const g = await openGame(more); g.page.setDefaultTimeout(15000); await finishedSave(g); await g.page.reload(); await g.settled(null, 30000); await g.ev(spy); return g; };
/** A tap that does nothing (the coins in the top bar). */
const touch = (g) => g.page.locator('#coinPill').click();
const wake = async (g) => { await touch(g); await g.page.waitForFunction(() => window.__lara.sound.look().loaded.length >= 24, null, { timeout: 15000 }); await g.sleep(1200); };
/** She does nothing by herself for the test, and no friend knocks: only what is told is heard. */
const still = (g) => g.ev(() => { const r = window.__lara.scenes.room(), s = window.__lara.state; r.brain.update = () => {}; r.brain.setPlan([]); s.visits.day = s.clock.day + 1; });
/** What happens in the game by itself (a look of hers, Odin, a coin) is not heard for a while: only what is told with say(). */
const quiet = (g, on) => g.ev(async ([q, all]) => { const { bus } = await import('/src/core/bus.js'); window.__emit ||= bus.emit; bus.emit = q ? (e, d) => (all.includes(e) ? undefined : window.__emit(e, d)) : window.__emit; }, [on, [...new Set(WHEN.map((r) => r.on))]]);
const setting = (g, k, v) => g.ev(async ([a, b]) => (await import('/src/core/settings.js')).settings.set(a, b), [k, v]);

const g = await open();
await test('nothing before the first tap, and nothing is saved up for it', async () => {
  await say(g, 'coins:changed', { change: 5 }); await say(g, 'minigame:result', 3); await g.sleep(1500);
  assert.deepEqual([(await look(g)).state, await heard(g)], ['none', []]);
  await still(g); await wake(g);
  const h = await heard(g);
  assert.ok(!h.includes('coin') && !h.includes('stars'), h.join()); assert.ok(h.includes('music_day~'), `the day tune: ${h}`);
  assert.equal((await look(g)).state, 'running');
});
await test('the tunes keep their exact length and loop without a gap', async () => {
  const l = await g.ev(async () => {
    const { ctx, ready } = window.__lara.sound.look(), out = {};
    await window.__lara.sound.preload(['music_night']);
    for (const n of ['music_day', 'music_night']) { const b = ready.get(n), d = b.getChannelData(0), peak = d.reduce((m, x) => Math.max(m, Math.abs(x)), 0); let step = 0; for (let i = 1; i < d.length; i++) step = Math.max(step, Math.abs(d[i] - d[i - 1])); out[n] = { rate: ctx.sampleRate, n: b.length, peak, seam: Math.abs(d[0] - d[d.length - 1]), step }; }
    return out;
  });
  assert.deepEqual([l.music_day.n, l.music_night.n, l.music_day.rate], [882000, 756000, 44100]);
  for (const t of Object.values(l)) assert.ok(t.seam <= t.step * 1.05, `the seam is no bigger than any other step in the tune: ${JSON.stringify(t)}`);
});
await test('the whole table: every line is heard when its news comes', async () => {
  await quiet(g, true); await g.sleep(1500); await heard(g);
  const news = { 'coins:changed': { change: 5 }, 'duel:over': { won: true }, fx: null };
  for (const r of WHEN.filter((x) => !['click', 'screen'].includes(x.on) && x.play !== 'sleep')) {
    await g.ev(async () => { const S = await import('/src/systems/sounds.js'); S.forget(); });
    const is = [].concat(r.is ?? 'x')[0];
    await say(g, r.on, r.on === 'fx' ? { name: is } : news[r.on] ?? is, true);
    await g.sleep((r.after || 0) + 250);
    const h = (await heard(g)).filter((x) => !x.endsWith('~'));
    assert.ok(h.length === 1 && (SOUNDS[r.play].takes || [r.play]).includes(h[0]), `${JSON.stringify(r)}: heard ${h.join() || 'nothing'}`);
  }
  await quiet(g, false);
});
await test('never the same version twice in a row', async () => {
  const runs = await g.ev(async () => { const { takeOf } = await import('/src/systems/sounds.js'); return ['happy', 'want', 'sleep'].map((n) => Array.from({ length: 200 }, () => takeOf(n))); });
  for (const r of runs) { r.forEach((t, i) => assert.ok(!i || t !== r[i - 1])); assert.equal(new Set(r).size, 3); }
});
await test('never the same sound twice within a moment, one pay-out is one coin, little tunes take turns', async () => {
  await g.ev(async () => (await import('/src/systems/sounds.js')).forget());
  await g.ev(async () => { const { hear } = await import('/src/systems/sounds.js'); hear('minigame:result', 3); for (let i = 0; i < 6; i++) hear('coins:changed', { change: 4 }); hear('friend:heart', {}); hear('coins:changed', { change: -4 }); });
  await g.sleep(60);
  const h = await g.ev(() => window.__heard.splice(0));
  assert.deepEqual(h.map((x) => x.name), ['stars', 'coin', 'heart']);
  assert.ok(h[1].at - h[0].at > 800 && h[2].at - h[1].at > 800, 'one after the other');
});
await test('Lara: strokes and taps by the dozen give a sound now and then, never two of hers together', async () => {
  await g.ev(async () => (await import('/src/systems/sounds.js')).forget());
  await g.ev(async () => { const { hear } = await import('/src/systems/sounds.js'); for (let i = 0; i < 40; i++) { hear('lara:pose', ['tilt', 'happy', 'celebrate', 'look', 'howl'][i % 5]); hear('lara:petted'); hear('lara:praised'); await new Promise((r) => setTimeout(r, 100)); } });
  await g.sleep(1500);
  const h = await g.ev(() => window.__heard.splice(0).filter((x) => !x.loop));
  assert.ok(h.length >= 1 && h.length <= 4, `${h.length} in 5 seconds: ${h.map((x) => x.name)}`);
  h.forEach((x, i) => assert.ok(!i || x.at - h[i - 1].at >= 1000, 'one at a time'));
});
await test('Odin: softer than Lara, one at a time, never the same version twice running', async () => {
  for (const n of ['boof', 'sneeze', 'snore', 'begging', 'caught']) { assert.ok(SOUNDS[`odin_${n}`].vol < 0.6, n); assert.equal(SOUNDS[`odin_${n}`].takes.length, 2); }
  await g.ev(async () => { const { hear, forget } = await import('/src/systems/sounds.js'); forget(); window.__heard.splice(0); for (const n of ['boof', 'caught', 'begging', 'boof']) hear('odin:says', n); });
  await g.sleep(700); await g.ev(async () => { const { hear } = await import('/src/systems/sounds.js'); hear('odin:says', 'boof'); hear('odin:says', 'caught'); }); await g.sleep(100);
  const h = (await g.ev(() => window.__heard.splice(0))).map((x) => x.name).filter((n) => n.startsWith('odin'));
  assert.equal(h.length, 2); assert.match(h[0], /boof/); assert.match(h[1], /caught/);
});
await test('taps: a button taps, a screen that opens is only heard opening, a page of the book turns', async () => {
  await g.sleep(500); await heard(g);
  await g.page.locator('#dock button').last().click(); await g.sleep(500);
  const first = await heard(g); assert.equal(first.length, 1, `one sound: ${first}`);
  await g.ev(async () => { const s = await import('/src/ui/sheet.js'); s.closeSheet(); }); await g.sleep(500); await heard(g);
  await g.page.locator('#journalBtn').click(); await g.page.waitForSelector('.journal .tabs'); await g.sleep(400);
  assert.deepEqual(await heard(g), ['open']);
  await g.page.locator('.journal .tabs [data-page="skills"]').click(); await g.sleep(300);
  assert.deepEqual(await heard(g), ['open'], 'a page');
  await g.ev(async () => { const s = await import('/src/ui/sheet.js'); s.closeSheet(); }); await g.sleep(500); await heard(g);
  await g.page.locator('#settingsBtn').click(); await g.sleep(400); await heard(g);
  await g.page.locator('[data-row="bigText"]').click(); await g.sleep(300);
  assert.deepEqual(await heard(g), ['tap'], 'a switch: once');
  await g.page.locator('[data-row="bigText"]').click(); await g.sleep(200); await heard(g);
});
await test('the sliders work while they move, the effects one ends in a soft tap, the speakers switch off and on', async () => {
  const move = async (key, v, let_go = true) => { await g.ev(([k, x, l]) => { const i = document.querySelector(`input[data-key="${k}"]`); i.value = x; i.dispatchEvent(new Event('input', { bubbles: true })); if (l) i.dispatchEvent(new Event('change', { bubbles: true })); }, [key, v, let_go]); await g.sleep(250); };
  let l = await look(g); assert.ok(Math.abs(l.effects - 0.7) < 0.01 && Math.abs(l.music - 0.5) < 0.01, JSON.stringify(l));
  await move('sfx', 0.3, false); assert.ok(Math.abs((await look(g)).effects - 0.3) < 0.02, 'at once'); assert.deepEqual(await heard(g), []);
  await move('sfx', 0.9); assert.deepEqual(await heard(g), ['tap']);
  await move('music', 0.2); assert.ok(Math.abs((await look(g)).music - 0.2) < 0.02); assert.deepEqual(await heard(g), []);
  const speaker = (k) => g.page.locator(`[data-mute="${k}"]`);
  await speaker('sfxOn').click(); await g.sleep(300);
  assert.equal(await speaker('sfxOn').textContent(), '🔇'); assert.equal(await g.page.locator('[data-says="sfx"]').textContent(), 'off');
  await say(g, 'coins:changed', { change: 5 }); await g.sleep(100); assert.deepEqual(await heard(g), [], 'off is off');
  await speaker('sfxOn').click(); await g.sleep(300);
  assert.ok(Math.abs((await look(g)).effects - 0.9) < 0.02, 'as loud as before'); assert.deepEqual(await heard(g), ['tap']);
  await move('sfx', 0); assert.equal(await speaker('sfxOn').textContent(), '🔇'); assert.deepEqual(await heard(g), [], 'nothing at 0');
  await speaker('sfxOn').click(); await g.sleep(300); assert.ok(Math.abs((await look(g)).effects - 0.7) < 0.02, 'from nothing: the normal loudness');
  await speaker('musicOn').click(); await g.sleep(300); await move('music', 0.4);
  assert.equal(await speaker('musicOn').textContent(), '🔊', 'sliding switches it on again');
  const box = await speaker('sfxOn').boundingBox(); assert.ok(box.width >= 48 && box.height >= 48);
  await speaker('musicOn').click(); await g.sleep(500); await heard(g);
});
await test('they are remembered: after a restart the music stays off, the effects play', async () => {
  await g.page.reload(); await g.settled(null, 30000); await g.ev(spy); await still(g);
  const s = (await g.state()).settings; assert.deepEqual([s.sfx, s.sfxOn, s.music, s.musicOn], [0.7, true, 0.4, false]);
  await touch(g); await g.page.waitForFunction(() => window.__lara.sound.look().loaded.length >= 24); await g.sleep(1500);
  assert.ok(!(await heard(g)).some((x) => x.endsWith('~')) && !(await look(g)).loaded.includes('music_day'), 'the tune is not even fetched');
  await setting(g, 'musicOn', true); await g.sleep(1800); assert.ok((await heard(g)).includes('music_day~'));
});
await test('the music follows the light, one tune at a time, and the evening places have the night tune', async () => {
  const tune = (p, m) => g.ev(async ([place, min]) => { const { tuneNow } = await import('/src/systems/sounds.js'), S = window.__lara.state, old = [S.place, S.clock.minutes]; S.place = place; S.clock.minutes = min; const t = tuneNow(); [S.place, S.clock.minutes] = old; return t; }, [p, m]);
  assert.deepEqual([await tune('bedroom', 720), await tune('bedroom', 1190), await tune('bedroom', 1260), await tune('bedroom', 180), await tune('bedroom', 430)], ['music_day', 'music_day', 'music_night', 'music_night', 'music_day']);
  assert.equal(await tune('circus_stage', 720), 'music_night');
  let changes = 0, was = null;
  for (let m = 0; m < 1440; m += 5) { const t = await tune('park', m); if (was && t !== was) changes++; was = t; }
  assert.equal(changes, 2, 'one change at dusk, one at dawn');
  await g.ev(() => { window.__lara.state.clock.minutes = 1300; }); await g.sleep(2500);
  assert.deepEqual((await heard(g)).filter((x) => x.endsWith('~')), [], 'the old one fades first');
  await g.sleep(4500); assert.deepEqual((await heard(g)).filter((x) => x.endsWith('~')), ['music_night~']);
});
await test('while she sleeps: only her breath, now and then', async () => {
  await g.ev(async () => { (await import('/src/systems/sounds.js')).forget(); window.__lara.state.lara.activity = 'sleeping'; });
  await g.ev(async () => { const { hear } = await import('/src/systems/sounds.js'); for (let i = 0; i < 30; i++) { hear('fx', { name: 'sleep_zs' }); for (const p of ['howl', 'happy', 'tilt']) hear('lara:pose', p); hear('lara:praised'); hear('needs:low', {}); await new Promise((r) => setTimeout(r, 80)); } });
  await g.sleep(1400);
  const h = await heard(g); assert.equal(h.length, 1, h.join()); assert.match(h[0], /^sleep/);
  await g.ev(() => { window.__lara.state.lara.activity = 'awake'; });
});
await test('in the background everything stops, and comes back with the game', async () => {
  const hide = (on) => g.ev((h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, on);
  await g.ev(async () => (await import('/src/systems/sounds.js')).forget());
  await say(g, 'minigame:result', 3); await say(g, 'coins:changed', { change: 5 }); await hide(true); await g.sleep(400);
  let l = await look(g); assert.deepEqual([l.state, l.playing], ['suspended', 0]); await heard(g);
  await say(g, 'friend:heart', {}); await touch(g); await g.sleep(300);
  assert.deepEqual([await heard(g), (await look(g)).state], [[], 'suspended']);
  await hide(false); await g.sleep(500); l = await look(g); assert.equal(l.state, 'running');
});
await test('both off: the player sleeps too', async () => {
  await setting(g, 'sfxOn', false); await setting(g, 'musicOn', false); await g.sleep(600); assert.equal((await look(g)).state, 'suspended');
  await setting(g, 'sfxOn', true); await g.sleep(400); assert.equal((await look(g)).state, 'running');
});
await test('a real room change and a real bath are heard', async () => {
  await g.ev(async () => (await import('/src/systems/sounds.js')).forget()); await heard(g);
  await g.ev(() => window.__lara.scenes.go('kitchen')); await g.settled('kitchen'); assert.ok((await heard(g)).includes('paws'));
  await g.ev(() => window.__lara.startMinigame('bath')); await g.page.waitForFunction(() => window.__lara.game.scene.getScene('Minigame').mech, null, { timeout: 15000 });
  const v = await g.page.locator('#game canvas').boundingBox();
  await g.page.mouse.move(v.x + v.width * 0.4, v.y + v.height * 0.5); await g.page.mouse.down();
  for (let i = 0; i < 24; i++) { await g.page.mouse.move(v.x + v.width * (0.35 + 0.3 * ((i % 6) / 5)), v.y + v.height * (0.4 + i * 0.008)); await g.sleep(40); }
  await g.page.mouse.up();
  const h = (await g.ev(() => window.__heard.splice(0))).filter((x) => x.name === 'bubbles');
  assert.ok(h.length, 'foam'); h.forEach((x, i) => assert.ok(!i || x.at - h[i - 1].at > 1700, 'not on every bubble'));
});
await test('no mistakes on the way', () => assert.deepEqual(g.errors, []));

// ---- no sound at all ---------------------------------------------------------------------------------------
for (const [what, init, route] of [['a phone without sound', () => { delete window.AudioContext; delete window.webkitAudioContext; }], ['sound files that never come', null, true]]) {
  await test(`${what}: the game plays on`, async () => {
    const q = await openGame();
    try {
      if (init) await q.page.addInitScript(init);
      if (route) await q.page.route('**/assets/sounds/**', (r) => r.fulfill({ status: 200, contentType: 'audio/ogg', body: 'broken' }));
      await q.page.reload(); await q.settled(null, 30000); await touch(q); await q.sleep(1500);
      for (const [on, e] of [['coins:changed', { change: 5 }], ['lara:petted'], ['minigame:hit', 'perfect']]) await say(q, on, e);
      await q.ev(() => window.__lara.scenes.go('lounge')); await q.settled('lounge'); await setting(q, 'music', 0.8); await q.sleep(600);
      assert.deepEqual(q.errors, []);
    } finally { await q.context.close(); }
  });
}
await closeGames();
console.log(bad ? `${bad} FAILED` : 'Sound: all good');
process.exit(bad ? 1 : 0);
