// Plays the game day by day with real taps in headless Chrome, the way Daddy does (care, meals, friends, quests, lessons, digs, jobs, cups, shops, battles, circus, visits, get-togethers, bed) and writes down everything odd:
// errors, missing pictures, taps that do nothing, words cut off or outside the screen, a save that changes by closing the game, and whether the game grows heavier from day to day.
//   node tools/play_weeks.mjs new 14            a new game        (--save file = go on from there and write each evening's save to it; --size 412x880; --date 2027-03-01 = outside Christmas; --shots dir = a picture of every place and every evening; --only cards,cup:park = just these;
//                                              --sleep = a long sleep until tomorrow whenever What next? is empty)
//   node tools/play_weeks.mjs late 2            everything open and met
//   node tools/play_weeks.mjs old 2 save.json   an old save that upgrades
// Between two things the clock runs much faster (clock.fast, and more steps of it), so a game day takes some five minutes. The pieces: game_page.mjs (the browser), play_bot.mjs (talks, minigames, battles, shifts), screen_look.mjs (what is wrong on a screen), play_watch.mjs (what a player notices over the days).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';
import { look } from './screen_look.mjs';
import { watcher } from './play_watch.mjs';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(`--${name}`); return i < 0 ? null : args.splice(i, 2)[1]; };
const date = opt('date'), keep = opt('save'), dir = opt('shots'), only = opt('only'), size = (opt('size') || '360x820').split('x').map(Number);
const sleepy = args.includes('--sleep') && !!args.splice(args.indexOf('--sleep'), 1);
const [kind = 'new', days = '3', file] = args;
const from = file ? JSON.parse(readFileSync(file, 'utf8')) : keep && existsSync(keep) ? JSON.parse(readFileSync(keep, 'utf8')) : null;
if (from) from.lastSaved = date ? +new Date(`${date}T10:00:00`) : Date.now();

const g = await openGame({ width: size[0], height: size[1], save: from, date });
const { page } = g, sleep = g.sleep, ev = g.ev;
page.setDefaultTimeout(5000);
const bot = robot(g, { patience: 240000 });
const bad = new Map(), did = {};
const wrong = (what) => { const k = what.replace(/\s+/g, ' ').slice(0, 260); bad.set(k, (bad.get(k) || 0) + 1); if (bad.get(k) === 1) console.log(`   !! ${k}`); };
const count = (what) => { did[what] = (did[what] || 0) + 1; };

const eyes = watcher(g, wrong);
if (kind === 'late' && !from) { await finishedSave(g, { day: 13, minutes: 7 * 60 + 30 }); await page.reload(); await g.settled(null, 30000); }

/** The rules the game itself uses, to know what can be done now (read only). */
const arm = () => ev(async () => {
  const sys = (f) => import(`/src/systems/${f}.js`), names = ['friends', 'meetings', 'places', 'skills', 'whereabouts', 'cups', 'battles', 'groupEvents', 'fridge', 'visits', 'cardCup', 'puppetShows', 'noodleBar', 'jobs', 'dig', 'acts', 'potty', 'morning', 'prizes', 'decor', 'scents'];
  const S = window.S = {};
  await Promise.all(names.map(async (n) => { S[n] = (await sys(n))[n]; }));
  S.V = (await import('/src/data/visitors.js')).VISITORS; S.M = (await import('/src/data/meetings.js')).MEETINGS; S.R = (await import('/src/data/recipes.js')).RECIPES; S.G = (await import('/src/data/groupEvents.js')).GROUP_EVENTS;
  const steps = await sys('nextSteps'); S.next = steps.nextSteps; S.nothing = steps.doneForToday;
  const { bus } = await import('/src/core/bus.js'), emit = bus.emit.bind(bus), on = bus.on.bind(bus), off = bus.off.bind(bus);
  window.seen = {}; window.ears = 0; window.told = ''; window.empty = 0;
  // every frame the game draws: is there a picture at all? (A screenshot of this browser is now and then plain dark behind a sheet; the game itself never is.)
  const { game } = window.__lara, { gl } = game.renderer, px = new Uint8Array(4);
  game.events.on('postrender', () => { let seen = 0; for (const [x, y] of [[100, 1450], [600, 1300], [360, 900]]) { gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); seen += px[3]; } if (!seen) window.empty++; });
  new MutationObserver(() => { const t = document.getElementById('toast'); if (t.textContent) window.told = t.textContent; }).observe(document.getElementById('toast'), { childList: true, characterData: true, subtree: true });
  bus.emit = (e, d) => { window.seen[e] = (window.seen[e] || 0) + 1; return emit(e, d); };
  bus.on = (e, f) => { window.ears++; on(e, f); return () => bus.off(e, f); };
  bus.off = (e, f) => { window.ears--; off(e, f); };
});
await arm(); await eyes.open();
const seen = (e) => ev((n) => window.seen[n] || 0, e);
const st = () => ev(() => { const { state: s, scenes } = window.__lara, r = scenes.room(); return { day: s.clock.day, min: Math.floor(s.clock.minutes), needs: { ...s.lara.needs }, coins: s.daddy.coins, act: s.lara.activity, place: s.place, friends: Object.keys(r?.visitors?.list || {}) }; });
const clockText = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;

// ---- small things -----------------------------------------------------------------------------
/** Everything that came up by itself is played or tapped away: scenes, talks, reveals, the knock. */
async function settle(answers = []) {
  const left = await bot.settle({ answers });
  if (await page.locator('#knock .yes').count()) { await page.locator('#knock .yes').click().catch(() => {}); count('let a friend in'); await sleep(900); await bot.settle(); }
  return left;
}
async function closeSheets() { for (let i = 0; i < 4 && await page.locator('.sheet.open .x').count(); i++) { await page.locator('.sheet.open .x').last().click({ timeout: 2000 }).catch(() => {}); await sleep(380); } }
/** Tap a button of the dock by its label; false when this place has none. */
async function dock(label) {
  await settle(); await closeSheets();
  const b = page.locator('#dock button', { has: page.locator('small', { hasText: new RegExp(`^${label}$`) }) });
  if (!await b.count()) return false;
  await b.first().click(); await sleep(480);
  return true;
}
const has = async (sel) => (await page.locator(sel).count()) > 0;
const click = async (sel) => { await page.locator(sel).first().click(); await sleep(350); };
/** Wait until something is true in the page. */
const until = (fn, arg = null, timeout = 25000) => page.waitForFunction(fn, arg, { timeout, polling: 200 }).then(() => true, () => false);
/** Something was tapped that should start: true when it does; the game may also say why not (a message). */
async function starts(what, tap) {
  await ev(() => { window.told = ''; });
  await tap();
  if (await until(() => window.__lara.game.scene.isActive('Minigame') || !!document.querySelector('.dialogue, .duel, .cupshow, .cutscene, .shift, .reveal') || !!window.__lara.scenes.room()?.meetings.running, null, 9000)) return true;
  const told = await ev(() => window.told);
  if (told) count(`${what}: “${told.slice(0, 60)}”`); else wrong(`${what}: nothing happens`);
  return false;
}
/** Through a door or past a sign of this room, by tapping it. */
async function door(to) {
  await settle(); await closeSheets();
  await bot.tapAt((room, z) => { const e = room.exits.signs.find((x) => room.exits.exit(x.name)?.to === z); return e && { x: e.at.x, y: e.at.y }; }, to);
  if (!await until((z) => window.__lara.scenes.room()?.place === z && !window.__lara.scenes.moving, to, 25000)) wrong(`the door to ${to}: she never gets there (${JSON.stringify(await g.place())})`);
  await sleep(700); await settle(); await screen(`room ${to}`); await marks();
}
const DOORS = { bakery: 'town', noodle_bar: 'town', circus_stage: 'circus_gate', circus_lantern_lane: 'circus_gate', circus_willow_bridge: 'park' };   // not on the Map, or only on some days: in through a door
const go = async (place) => { const t = Date.now(), from = (await g.place()).room; await walk(place); if (from !== place) eyes.went(place, Date.now() - t); };
const walk = async (place) => { await settle(); await closeSheets(); if (DOORS[place] && (await g.place()).room !== place) { await go(DOORS[place]); await door(place); return; } if ((await g.place()).room !== place) { await bot.go(place).catch(async (e) => { if (await bot.busy() === 'free') throw e; await settle(); await bot.go(place); }); if ((await g.place()).room !== place) { await settle(); await bot.go(place); if ((await g.place()).room !== place) wrong(`the Map to ${place}: she stays in ${(await g.place()).room}`); } await sleep(700); await settle(); await screen(`room ${place}`); await marks(); } };
/** Is anything on the screen cut off, outside or covered? */
async function screen(name) {
  for (const f of await ev(look, [12, 40])) wrong(`${name}: ${f}`);
  if (dir && !shot.has(name)) { shot.add(name); await page.screenshot({ path: `${dir}/${name.replace(/\W+/g, '_')}.png` }); }
}
const shot = new Set();
/** Every "!", 💗, mask or get-together picture that bobs in this room is tapped. */
async function marks() {
  for (let i = 0; i < 5; i++) {
    const id = await ev(() => { const m = window.__lara.scenes.room().meetings; m.sync(); return Object.keys(m.marks)[0] || null; });
    if (!id) return;
    await bot.tapAt((room, k) => { const t = room.meetings.marks[k]; return t && { x: t.x, y: t.y - t.height / 2 }; }, id);
    if (!await until((k) => !!window.__lara.scenes.room()?.meetings.running || !window.__lara.scenes.room()?.meetings.marks[k], id, 14000)) { wrong(`the mark ${id} in ${(await g.place()).room} does nothing (on top there: ${await onTop((r, k) => { const t = r.meetings.marks[k]; return t && { x: t.x, y: t.y - t.height / 2 }; }, id)})`); return; }
    await sleep(500); await settle(['yes']); count(`mark ${id}`); await sleep(900); await settle();
  }
}
/** What lies under the finger at a point of the room: the piece of the page, and what Phaser finds there (for the notes on a tap that did nothing). */
const onTop = (find, arg) => ev(([f, a]) => {
  const r = window.__lara.scenes.room(), at = new Function('room', 'arg', `return (${f})(room, arg)`)(r, a), q = at && r.screenPoint(at), app = document.querySelector('#app').getBoundingClientRect();
  if (!q) return 'gone';
  const el = document.elementFromPoint(app.x + q.x, app.y + q.y), top = el?.closest('#app > *'), hits = r.input.hitTestPointer({ ...r.input.activePointer, camera: r.cameras.main, x: r.input.activePointer.x, y: r.input.activePointer.y }).map((o) => o.texture?.key);
  return `${top?.id || top?.className} ${el?.tagName}, screen ${Math.round(q.x)},${Math.round(q.y)}, input ${r.input.enabled ? 'on' : 'OFF'}, last tap hit ${hits.join('/')}, asked ${JSON.stringify(r.touch.asked || null)}, way ${r.brain.onWay?.() || null}`;
}, [find.toString(), arg]);
/** Time goes by while nothing happens (minutes of the game). */
async function pass(minutes, calm = 0) {
  const to = await ev((m) => { const L = window.__lara; L.clock.fast = true; return L.state.clock.day * 1440 + L.state.clock.minutes + m; }, minutes);
  for (let i = 0; i < 400; i++) { if (calm) await sleep(calm); if (await ev((t) => { const L = window.__lara, now = () => L.state.clock.day * 1440 + L.state.clock.minutes; for (let k = 0; k < 6 && now() < t; k++) L.needs.tick(L.clock.advance(250)); return now() >= t; }, to)) break; if (await bot.busy() !== 'free' || await has('#knock .yes')) { await ev(() => { window.__lara.clock.fast = false; }); await settle(); await ev(() => { window.__lara.clock.fast = true; }); } await sleep(150); }
  await ev(() => { window.__lara.clock.fast = false; });
}

// ---- what Daddy can do ------------------------------------------------------------------------
async function buy(needs) {   // the market, by tapping
  if (!await dock('Market')) return false;
  for (const [id, n] of Object.entries(needs)) for (let i = await ev((f) => window.S.fridge.count(f), id); i < n; i++) {
    const b = page.locator(`.sheet [data-buy="${id}"]`);
    if (!await b.count()) { wrong(`the market does not sell ${id}`); return false; }
    if (await b.isDisabled()) return false;
    await b.click(); await sleep(160);
  }
  await screen('market');
  await closeSheets();
  return true;
}
const DO = {
  async cook() {
    await go('kitchen');
    const id = await ev(() => { const s = window.__lara.state; return Object.keys(window.S.R).filter((r) => !window.S.R[r].learn || s.bag.recipes.includes(r)).sort((a, b) => (s.cooked[a] || 0) - (s.cooked[b] || 0) || Math.random() - 0.5)[0]; });
    await dock('Cook'); await screen('food menu');
    const b = page.locator(`.sheet [data-cook="${id}"]`), any = page.locator('.sheet [data-cook]:not([disabled])');
    if (!await b.count() && !await any.count()) { await closeSheets(); return false; }
    const before = (await st()).needs.hunger;
    await (await b.count() ? b : any).first().click(); await sleep(700);
    if (!await until(() => window.__lara.game.scene.isActive('Minigame'), null, 12000)) { wrong(`cooking ${id}: nothing starts`); return false; }
    await settle();
    if (!await until((h) => window.__lara.state.lara.needs.hunger > h + 3 || window.__lara.state.lara.needs.hunger > 95, before, 25000)) wrong(`cooked ${id}, but she isn't fuller`);
    count(`cooked ${id}`); await sleep(2500);
  },
  async drink() {
    await go('kitchen');
    if (!await ev(() => window.S.fridge.count('water') > 0) && !await buy({ water: 2 })) return false;
    await dock('Fridge'); await screen('fridge');
    const before = (await st()).needs.thirst;
    await click('.sheet [data-give="water"]');
    if (!await until((h) => window.__lara.state.lara.needs.thirst > h + 3, before, 20000)) wrong('gave her water, but she is as thirsty as before');
    count('drink');
  },
  async bowl() {   // the painted bowls of the bedroom, tapped
    await go('bedroom');
    for (const slot of await ev(() => window.__lara.scenes.room().bowls.slots())) {
      const before = await ev(() => ({ ...window.__lara.state.lara.needs })), used = await seen('bowl:changed') + await seen('bowl:done');
      await bot.tapAt((room, s) => { const it = room.props.items[s]; return { x: it.slot.x, y: it.slot.y - it.h * 0.4 }; }, slot); await sleep(6500);
      if (await has('.sheet.open')) { await screen('bowl'); await closeSheets(); } else if (before.hunger < 45 && before.thirst < 45 && await seen('bowl:changed') + await seen('bowl:done') === used) wrong(`the ${slot} bowl: nothing happens`);
      await settle();
    }
    count('bowls');
  },
  async bath() { await go('bathroom'); const b = await seen('care:done'); await dock('Bath'); if (!await until(() => window.__lara.game.scene.isActive('Minigame'), null, 15000)) { wrong('bath: nothing starts'); return; } await settle(); if (!await until((n) => (window.seen['care:done'] || 0) > n, b, 20000)) wrong('the bath never ends'); count('bath'); await sleep(2500); },
  async brush() { await go('bathroom'); await dock('Brush'); if (!await until(() => window.__lara.game.scene.isActive('Minigame'), null, 15000)) { wrong('brushing: nothing starts'); return; } await settle(); count('brush'); },
  async potty() {
    await go('bathroom'); await dock('Potty');
    const full = () => ev(() => window.__lara.state.lara.needs.bladder > 90);
    for (let i = 0; i < 120 && !await full(); i++) { await page.mouse.click(size[0] / 2, size[1] * 0.45); await sleep(170); }
    if (!await full()) wrong('potty: it never ends'); count('potty');
    if (!await until(() => !window.__lara.scenes.room().potty.on, null, 15000)) wrong('potty: she stays on the seat');
  },
  /** An hour and a half at home, slowly enough for a friend to knock. */
  async home() { await go(['lounge', 'kitchen', 'bedroom'][(await st()).day % 3]); await pass(90, 700); count('home'); },
  async pet() {   // tap her, the ring, Pet or Cuddle
    await settle(); await closeSheets();
    let up = false;
    for (let i = 0; i < 4 && !up; i++) {   // she may walk on just then, or he touches her tail
      await bot.tapAt((room, hi) => { const p = room.lara.headPoint(); return { x: p.x, y: p.y + hi }; }, 20 + i * 12);
      up = await until(() => !!document.querySelector('#ring button'), null, 2000);
    }
    if (!up) { wrong(`tapped her four times, no ring (${JSON.stringify(await ev(() => { const r = window.__lara.scenes.room(), b = r.brain; return { mode: r.touch.mode, zone: r.touch.zone, pose: r.lara.pose, sleeps: b.sleeping, plan: b.planOwner, potty: r.potty.on, play: r.play.mode, place: r.place }; }))}, on top there: ${await onTop((r) => { const p = r.lara.headPoint(); return { x: p.x, y: p.y + 32 }; })})`); return false; }
    await sleep(500); await screen('ring');
    await bot.tap(`#ring button:nth-child(${(did.pet || 0) % 2 + 1})`); count('pet'); await sleep(3500); await settle();
  },
  async toy() {
    await go('bedroom'); await dock('Toys'); await screen('toys');
    const all = page.locator('.sheet [data-game]'), n = await all.count(), b = await seen('toy:play');
    if (!n) { wrong('no toy to play with'); return false; }
    await all.nth((did.toy || 0) % n).click(); await sleep(900); if (await seen('toy:play') === b) wrong('toy: nothing happens'); await sleep(7000); await settle(); count('toy');
  },
  async lesson() {
    if (!await ev(() => window.S.skills.canTrain())) return false;
    await go('park'); if (!await dock('Train')) return false; await screen('training');
    const ids = await ev(() => ['manners', 'jump', 'come', 'dig'].filter((s) => !window.S.skills.atCap(s)).sort((a, b) => window.S.skills.level(a) - window.S.skills.level(b)));
    const id = ids[0]; if (!id) { await closeSheets(); return false; }
    await click(`.sheet [data-skill="${id}"]`);
    if (!await until(() => window.__lara.game.scene.isActive('Minigame'), null, 15000)) { wrong(`lesson ${id}: nothing starts`); return false; }
    await settle(); count(`lesson ${id}`);
  },
  async dig(place = 'park') {
    await go(place);
    if (!await ev(() => { const d = window.__lara.scenes.room().digs; d.sync(); return !!d.crack && window.S.skills.level('dig') >= 1; })) return false;
    const n = (await g.state()).stats.digs;
    for (let i = 0; i < 4; i++) {
      await bot.tapAt((room) => room.digs.crack && { x: room.digs.crack.x, y: room.digs.crack.y - 4 });
      if (await until(() => !!document.querySelector('.digtap'), null, 9000)) break;
      await settle(['bye']);
    }
    await settle();
    await until((k) => window.__lara.state.stats.digs > k, n, 7000); await sleep(1500); await settle();
    if ((await g.state()).stats.digs === n) wrong(`dig in ${place}: nothing comes up`); else count(`dig ${place}`);
  },
  /** Today's paw prints, followed to their end. */
  async scent() {
    const now = await ev(() => { const S = window.S.scents; return S.today() && { zone: S.today().zone, n: window.__lara.state.scents.n }; });
    if (!now) return false;
    await go(now.zone); await sleep(600); await settle();
    for (let i = 0; i < 3 && (await g.state()).scents.n === now.n; i++) await bot.follow();
    if ((await g.state()).scents.n === now.n) wrong(`the paw prints in ${now.zone}: no end`); else count(`scent ${now.zone}`);
  },
  /** Nothing left in What next?: her bed is held and she sleeps until tomorrow. */
  async longSleep() {
    const list = await ev(() => window.S.next().map((n) => n.text)); if (!await ev(() => window.S.nothing())) { count(`awake, for: ${list[0]?.slice(0, 40)}`); return false; }
    await go('bedroom'); const { day } = await st();
    const p = await ev(() => { const r = window.__lara.scenes.room(); r.lara.setPosition(300, 1180); r.brain.setPlan([{ pose: 'idle', ms: 4000 }]); return r.screenPoint({ x: 474, y: 850 }); }), app = await page.locator('#app').boundingBox();
    await sleep(400); await page.mouse.move(app.x + p.x, app.y + p.y); await page.mouse.down(); await sleep(1100); await page.mouse.up(); await sleep(400);
    if (!await has('.ask-card [data-id="night"]')) { wrong(`held her bed at ${clockText((await st()).min)}: no card (“${await ev(() => window.told)}”)`); return false; }
    await screen('long sleep'); await click('.ask-card [data-id="night"]');
    if (!await until((d) => window.__lara.state.clock.day === d + 1 && !document.getElementById('nightfall') && window.__lara.state.lara.activity !== 'sleeping', day, 30000)) { wrong(`the long sleep: ${JSON.stringify(await st())}`); return false; }
    count('long sleep'); return true;
  },
  /** Everyone who is out: a talk with chat, quest, present, game, all in one. */
  async friends() {
    const out = await ev(() => Object.keys(window.S.V).filter((id) => window.S.friends.of(id).met).map((id) => [id, window.S.whereabouts.at(id)?.zone]).filter(([, z]) => z && window.S.places.open(z)));   // at home behind a door that is still shut: another day
    for (const [id, zone] of out) {
      if (zone !== (await g.place()).room) await go(zone).catch(async (e) => { wrong(`to ${id}: ${e.message} · at ${JSON.stringify(await g.place())}, ${await bot.busy()}`); if (dir) await page.screenshot({ path: `${dir}/wrong_to_${id}.png` }); });
      const todo = await ev((i) => { const f = window.S.friends, s = window.__lara.state; return { talk: f.of(i).talkDay !== s.clock.day, quest: ['new', 'ready'].includes(f.questState(i)) && f.fits(i) }; }, id);
      if (!todo.talk && !todo.quest) continue;
      await bot.friend(id, ['quest', 'yes', 'chat', 'play', 'gift']).then((r) => { if (r) count(`talk ${id}`); }).catch((e) => wrong(e.message));
      await settle();
    }
  },
  /** Somebody new, or an old friend's scene. */
  async meet() {
    const m = await ev(() => { const S = window.S; for (const id of S.meetings.waiting()) { const t = S.M[id].trigger, place = t.zone; if (S.places.open(place) && S.meetings.ready(id, { place, prop: t.prop })) return { id, place, prop: t.prop }; } return null; });
    if (!m) return false;
    await go(m.place);
    if (await ev((id) => window.__lara.state.meetings.done.includes(id), m.id)) { count(`met: ${m.id}`); return true; }
    if (m.prop) { await bot.tapAt((room, p) => { const [a, b, c, d] = room.painted.defs[p].box; return { x: (a + c) / 2, y: (b + d) / 2 }; }, m.prop); await sleep(4000); }
    await sleep(1500); await settle(); await marks();
    if (await ev((id) => window.__lara.state.meetings.done.includes(id), m.id)) count(`met: ${m.id}`); else wrong(`the meeting ${m.id} did not play in ${m.place}`);
  },
  /** A quest that needs something done: lost things, a visit somewhere, a present. */
  async quests() {
    const list = await ev(() => Object.keys(window.S.V).filter((id) => window.S.friends.questState(id) === 'active').map((id) => ({ id, need: window.S.friends.quest(id).need, title: window.S.friends.quest(id).title })));
    for (const q of list) {
      if (q.need.find) {
        const zone = await ev(async (item) => { const { ROOMS } = await import('/src/data/rooms.js'); return Object.keys(ROOMS).find((z) => ROOMS[z].finds?.[item] && window.S.places.open(z)); }, q.need.find);
        if (!zone) continue;
        await go(zone);
        for (let i = 0; i < 12; i++) { const more = await bot.tapAt((room, id) => { const k = Object.keys(room.questItems.items).find((x) => x.startsWith(`${id}:`)), o = k && room.questItems.items[k]; return o && { x: o.x, y: o.y }; }, q.id); if (!more) break; await sleep(3800); await settle(); }
        count(`looked for ${q.need.find}`);
      } else if (q.need.visit && await ev((z) => window.S.places.open(z), q.need.visit)) { await go(q.need.visit); await sleep(1500); await settle(); count(`quest visit ${q.need.visit}`); }
      else if (q.need.give && !await ev((f) => window.S.fridge.count(f), q.need.give)) { await go('kitchen'); await buy({ [q.need.give]: 1 }); }
    }
  },
  async shift(place) {
    if (!await ev((p) => window.S.places.open(p), place)) return false;
    await go('town'); await settle(['yes']);
    if (!await ev((p) => { const j = window.S.noodleBar; return p !== 'noodle_bar' || (j.hiring() && window.S.jobs); }, place)) return false;
    await go(place); await settle(['yes']);
    if (!await dock('Shift')) return false;
    if (!await until(() => !!document.querySelector('.shift'), null, 6000)) { count(`no shift at ${place}: ${await ev(() => document.getElementById('toast').textContent)}`); return false; }
    await settle(); count(`shift ${place}`);
  },
  async cup(where, label = 'Cups') {
    if (!await ev((p) => window.S.places.open(p === 'circus_stage' ? 'circus_gate' : p), where)) return false;
    await go(where); if (!await dock(label)) return false; await sleep(200);
    const tabs = page.locator('.sheet .cuptabs button'); await screen(`cups ${where}`);
    for (let i = 0; i < await tabs.count(); i++) {
      await tabs.nth(i).click(); await sleep(200);
      const c = page.locator('.sheet .cuprow:not(.locked):not(.won)');
      if (await c.count()) { if (!await starts(`a cup in ${where}`, () => c.first().click())) return false; await settle(); count(`cup ${where}`); return true; }
    }
    await closeSheets(); return false;
  },
  async battle() {
    await settle(); await closeSheets();
    await ev(async () => (await import('/src/ui/journal.js')).openJournal('cards')); await sleep(500);
    await click('.sheet [data-tab="battle"]'); await screen('battle tab');
    const all = page.locator('.sheet .go[data-battle]:not([disabled])'), n = await all.count();
    if (!n) { await closeSheets(); return false; }
    if (!await starts('a battle', () => all.nth((did.battle || 0) % n).click())) return false;
    await settle(); await closeSheets(); count('battle');
  },
  async cards() {   // the binder, choices that wait, the deck
    await settle(); await closeSheets();
    await ev(async () => (await import('/src/ui/journal.js')).openJournal('cards')); await sleep(500); await screen('binder');
    if (await has('.sheet [data-pick]')) { await click('.sheet [data-pick]'); await settle(); count('chose a card'); }
    await closeSheets();
    await ev(async () => (await import('/src/ui/journal.js')).openJournal('cards')); await sleep(400);
    await click('.sheet [data-tab="decks"]'); await screen('decks'); if (await has('.sheet [data-auto]')) await click('.sheet [data-auto]'); await closeSheets(); count('cards');
  },
  async journal() {
    for (const p of ['profile', 'diary', 'skills', 'friends', 'collection']) { await settle(); await ev(async (id) => (await import('/src/ui/journal.js')).openJournal(id), p); await sleep(350); await screen(`journal ${p}`); await closeSheets(); } await click('#settingsBtn'); await screen('settings'); await closeSheets(); count('journal');
  },
  async shop() {
    if (!await ev(() => window.S.places.open('town'))) return false;
    await go('town'); if (!await dock('Shops')) return false;
    for (const key of await page.locator('.sheet .shopdoor:not(.shut)').evaluateAll((l) => l.map((b) => b.dataset.shop))) {
      if (!await has('.sheet .shopdoor')) await dock('Shops');
      await click(`.sheet .shopdoor[data-shop="${key}"]`); await sleep(450); await screen(`shop ${key}`);
      const b = page.locator('.sheet [data-buy]:not([data-poor]), .sheet [data-pack]:not([disabled]):not([data-poor])');
      if (await b.count()) { const had = (await st()).coins; await b.first().click(); await sleep(300); if (await b.count() && (await st()).coins === had) await b.first().click().catch(() => {}); await sleep(500); if ((await st()).coins < had) count(`bought at ${key}`); await settle(); }
      await closeSheets();
    }
  },
  async dress() {
    await go('lounge'); await dock('Dress up'); await screen('dress up');
    const tabs = page.locator('.sheet .tabs button');
    for (let i = 0; i < await tabs.count(); i++) { await tabs.nth(i).click(); await sleep(150); const it = page.locator('.sheet .item:not(.locked):not(.none)'), n = await it.count(); if (n) { await it.nth((did.dress || 0) % n).click(); await sleep(250); } }
    await closeSheets(); count('dress');
  },
  async decorate() {
    await go('bedroom'); await dock('Decorate'); await screen('decorate');
    const tabs = page.locator('.sheet .tabs button');
    for (let i = 0; i < await tabs.count(); i++) { await tabs.nth(i).click(); await sleep(150); const it = page.locator('.sheet .item:not(.locked):not(.none)'), n = await it.count(); if (n) { await it.nth((did.decorate || 0) % n).click(); await sleep(300); } }
    await closeSheets(); count('decorate');
  },
  async acts() {
    if (!await ev(() => window.S.places.open('circus_gate'))) return false;
    await go('circus_stage'); if (!await dock('Acts')) return false; await screen('acts');
    const b = page.locator('.sheet .lv [data-act]:not(.shut)'), n = await b.count();
    if (n && await starts('a circus act', () => b.nth((did.act || 0) % n).click())) { await settle(); count('act'); }
    await closeSheets();
    if (await dock('Acts') && await has('.sheet [data-puppets]:not(.shut)')) { if (await starts('the puppet story', () => click('.sheet [data-puppets]:not(.shut)'))) { await settle(); count('puppet story'); } }
    await closeSheets();
  },
  async cardCup() {
    if (!await ev(() => window.S.cardCup.waiting?.())) return false;
    await go('circus_stage'); await ev(async () => (await import('/src/ui/cardCup.js')).openCardCup()); await sleep(1200); await settle(); count('Card Cup'); await closeSheets();
  },
  async party() {
    const e = await ev(() => { for (const id of Object.keys(window.S.G)) if (window.S.groupEvents.ready(id)) { const x = window.S.G[id], m = window.__lara.state.clock.minutes; if (m >= x.hours[0] && m < x.hours[1] - 30) return { id, place: x.place }; } return null; });
    if (!e) return false;
    const n = await ev((id) => window.S.groupEvents.of(id).count, e.id);
    await go(e.place);
    for (let i = 0; i < 6 && await ev((id) => window.S.groupEvents.of(id).count, e.id) === n; i++) { await marks(); await sleep(1500); }
    if (await ev((id) => window.S.groupEvents.of(id).count, e.id) === n) wrong(`${e.id} does not start in ${e.place}`); else count(`party ${e.id}`);
  },
  async visitThing() {   // the friend at home: their one thing to tap
    const at = await ev(() => { const v = window.__lara.scenes.room()?.visit; return v?.on ? 1 : 0; });
    if (!at) return false;
    for (let i = 0; i < 2; i++) { await bot.tapAt((room) => { const t = room.visit.thing; if (t) return { x: t.x, y: t.y - t.up - t.o.displayHeight / 2 }; const k = room.visit.on?.version.thing.painted, b = k && room.painted.defs[k]?.box; return b && { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 }; }); await sleep(4500); await settle(); }
    count('visit at home'); await screen('visit');
  },
  /** Every place that is open, once, by the ways out of the rooms. */
  async walk() {
    for (const z of await ev(async () => { const { ROOMS } = await import('/src/data/rooms.js'); return Object.keys(ROOMS).filter((r) => window.S.places.open(r)); })) { await go(z).then(() => count(`been to ${z}`)).catch((e) => { if (!/not on the Map/.test(e.message)) wrong(e.message); }); await sleep(500); await settle(); }
  },
  async bed() {
    await go('bedroom'); const day = (await st()).day;
    await dock('Care'); await screen('care'); await click('.sheet [data-care="bed"]');
    if (!await until(() => window.__lara.state.lara.activity === 'sleeping', null, 20000)) { wrong(`to bed: she does not fall asleep (${JSON.stringify(await st())})`); await settle(); }
    if (!await until(() => !!document.getElementById('tillMorning'), null, 15000)) { wrong(`no "Sleep until morning" at ${clockText((await st()).min)}`); await pass(600); return; }
    await sleep(500); await click('#tillMorning'); await sleep(4500);
    const now = await st(); if (now.day === day && now.min > 600) wrong('"Sleep until morning", but it is still the evening');
    if (!await until(() => window.__lara.state.lara.activity !== 'sleeping', null, 15000)) wrong('it is morning, but she sleeps on');
    count('slept');
  },
  /** The game is closed and opened again: nothing may be lost. */
  async reopen() {
    await settle(); await ev(() => window.__lara.saveGame());
    const pickOut = (s) => ({ coins: s.daddy.coins, bag: s.bag, friends: s.friends, cards: s.cards.owned, place: s.place, home: s.home, skills: s.skills, cups: s.cups, bakery: s.bakery.shifts, day: s.clock.day, wear: s.lara.wear });
    const a = JSON.stringify(pickOut(await g.state()));
    await eyes.collect(); await page.reload(); await g.settled(null, 30000); await arm(); await eyes.open(); await sleep(900);
    const b = JSON.stringify(pickOut(await g.state()));
    if (a !== b) { let i = 0; while (a[i] === b[i]) i++; wrong(`closing and opening changes the save: …${a.slice(Math.max(0, i - 60), i + 60)} → ${b.slice(Math.max(0, i - 10), i + 60)}`); }
    await settle(); count('closed and opened');
  },
};
async function act(name, ...a) {
  if (g.errors.length) for (const e of g.errors.splice(0)) wrong(`error: ${e}`);
  const t = Date.now();
  try { return await DO[name](...a); }
  catch (e) {
    wrong(`${name}: ${e.message.split('\n').slice(0, 2).join(' ')} · ${JSON.stringify(await g.place().catch(() => '?'))} busy ${await bot.busy().catch(() => '?')}`);
    if (dir) await page.screenshot({ path: `${dir}/wrong_${name}_${Date.now() % 100000}.png` }).catch(() => {});
    await closeSheets().catch(() => {}); await settle().catch(() => {});
    return false;
  } finally { if (process.env.TIMES) console.log(`   ${name} ${a.join(' ')} ${((Date.now() - t) / 1000).toFixed(1)}s ${clockText((await st()).min)}`); if (g.errors.length) for (const e of g.errors.splice(0)) wrong(`error in ${name}: ${e}`); }
}
/** What she needs before anything else. */
async function care() {
  const { needs } = await st();
  if (needs.bladder < 50) await act('potty');
  if (needs.hunger < 60) await act('cook');
  if (needs.thirst < 60) await act(needs.thirst < 40 ? 'bowl' : 'drink');
  if (needs.hygiene < 60) await act('bath'); else if (needs.hygiene < 80) await act('brush');
  if (needs.fun < 55) await act('toy');
  if (needs.affection < 70) await act('pet');
}
/** How heavy the game is, always measured in the bedroom. (nodes and listeners also hold what the robot itself clicked, so they say little.) */
const cdp = await g.context.newCDPSession(page);
await cdp.send('Performance.enable');
async function weight() {
  const empty = await ev(() => window.empty); if (empty) wrong(`${empty} empty frames were drawn`);
  await go('bedroom'); await cdp.send('HeapProfiler.collectGarbage');
  const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
  const r = await ev(() => { const L = window.__lara, room = L.scenes.room(), keys = Object.keys(L.game.textures.list); return { things: room.children.length, tweens: room.tweens.getTweens().length, pictures: keys.length, ears: window.ears, scenes: L.game.scene.getScenes(true).length, save: Math.round(localStorage.getItem('raisingLara.save').length / 102.4) / 10 }; });
  return { heapMB: Math.round(m.JSHeapUsedSize / 1e5) / 10, nodes: m.Nodes, listeners: m.JSEventListeners, ...r };
}

const t0 = Date.now(), heavy = [];
await settle();
for (let i = 0; i < +days; i++) {
  const d0 = Date.now(), start = await st(), before = { ...did };
  if (start.min >= 20 * 60 || start.min < 6 * 60) { await act('bed'); }
  const plan = [
    ['care'], ['meet'], ['cards'], ['friends'], ['quests'], ['lesson'], 90,
    ['care'], ['meet'], ['dig'], ['scent'], ['shift', 'bakery'], ['shop'], 60,
    ['visitThing'], ['friends'], ['cup', 'park'], ['lesson'], ['reopen'], ['home'],
    ['care'], ['visitThing'], ['party'], ['cup', 'circus_stage'], ['cardCup'], ['dig'], 90,
    ['acts'], ['meet'], ['friends'], ['quests'], ['party'], ['battle'], ['shift', 'bakery'], 60,
    ['care'], ['pet'], [['dress', 'decorate', 'journal', 'walk'][start.day % 4]], ['party'], ['shift', 'noodle_bar'], ['toy'],
  ];
  let slept = false;
  for (const p of only ? only.split(',').map((x) => (+x ? +x : x.split(':'))) : plan) {
    if ((await st()).min >= 21 * 60 + 30) break;
    if (typeof p === 'number') { if ((await st()).min < 19 * 60 + 30) await pass(p); } else if (p[0] === 'care') await care(); else await act(...p);
    if (sleepy && ['home', 'friends', 'quests', 'shop', 'pet'].includes(p[0]) && (slept = await act('longSleep'))) break;
  }
  if (!slept) { if ((await st()).min < 20 * 60 + 35) await pass(20 * 60 + 40 - (await st()).min); await care(); }
  const w = await weight(); heavy.push(w);
  if (dir) await page.screenshot({ path: `${dir}/evening_${start.day}.png` });
  if (!slept) await act('bed');
  await ev(() => window.__lara.saveGame());
  if (keep) writeFileSync(keep, await ev(() => localStorage.getItem('raisingLara.save')));
  const s = await g.state(), next = await ev(() => window.S.next().map((n) => n.text));
  console.log(`day ${start.day} (${Math.round((Date.now() - d0) / 1000)}s) coins ${s.daddy.coins} · ${Object.keys(did).filter((k) => did[k] !== before[k]).map((k) => `${k}${did[k] - (before[k] || 0) > 1 ? ` ×${did[k] - (before[k] || 0)}` : ''}`).join(', ')}`);
  console.log(`      next: ${next.join(' | ')}\n      ${JSON.stringify(w)}\n      ${await eyes.day()}`);
}
if (heavy.length > 3) { const a = heavy[1], b = heavy.at(-1); for (const k of ['heapMB', 'things', 'tweens', 'ears']) if (b[k] > a[k] * 1.6 + 20) wrong(`grows heavier: ${k} ${a[k]} → ${b[k]}`); }
console.log(`\nslowest to get to: ${eyes.end()}`);
await closeGames();
console.log(`\n${kind}, ${days} days, ${Math.round((Date.now() - t0) / 60000)} minutes: ${bad.size ? `${bad.size} odd things` : 'nothing odd'}`);
for (const [k, n] of bad) console.log(`  ${n}× ${k}`);
process.exit(bad.size ? 1 : 0);
