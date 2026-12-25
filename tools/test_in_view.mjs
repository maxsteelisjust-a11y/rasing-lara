// Lara is always to be seen (VIEW in data/roomFit.js): `node tools/test_in_view.mjs`, about a minute. Run it after touching scenes, seats, strolls, visitors or clearView.js.
// 1. On paper: every scene of every friend, both get-togethers with every company, the circus story, the Present Job: nobody stands in front of her at any size of the friends.
// 2. In the park and in town, on paper: wherever she stands, whoever hides her finds a place to step aside to, and no stroll crosses in front of her.
// 3. In the browser, at 360 and 412 wide: a friend put right in front of her is see-through at once and then steps aside; the picnic with Vox in the front seat; a fixed friend; a tap behind one.
import assert from 'node:assert/strict';
import manifest from '../assets/manifest.js';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { ROOMS } from '../src/data/rooms.js';
import { VISITORS } from '../src/data/visitors.js';
import { MEETINGS, QUEST_SCENES, ACTORS } from '../src/data/meetings.js';
import { BEATS, SPOT } from '../src/data/questTwists.js';
import { allSteps } from '../src/core/sceneSteps.js';
import { BIG_SCENES } from '../src/data/bigScenes.js';
import { CROSS_SCENES } from '../src/data/crossScenes.js';
import { PUPPET_SHOWS } from '../src/data/puppetShows.js';
import { STORY } from '../src/data/circusStory.js';
import { personOf } from '../src/data/residents.js';
import { GROUP_EVENTS } from '../src/data/groupEvents.js';
import { VISITORS as FIT, VIEW } from '../src/data/roomFit.js';
import { state } from '../src/core/state.js';
import { laraH, standing } from '../src/core/layout.js';
import { seenBox, herBox, hides } from '../src/core/cover.js';
import { blocked } from '../src/core/walk.js';
import { groupEvents } from '../src/systems/groupEvents.js';
import { presentJob } from '../src/systems/presentJob.js';
import { StrollPlan } from '../src/systems/strollPlan.js';

const dims = (key) => { const [g, ...r] = key.split('/'); return manifest[g]?.[r.join('/')]; };
let seen = 0;
const bad = new Set();

// ---- 1. scenes ----
/** Play the steps on paper; start = where she is when it begins. */
function scene(name, place, list, start) {
  const steps = allSteps(list);
  const room = ROOMS[place], act = {};
  let L = start || [room.home.x, room.home.y];
  const look = (i) => {
    if (room.blocks) for (const p of [L, ...Object.values(act).map((a) => a.at)]) if (p[1] >= room.floor.top && blocked(room.blocks, { x: p[0], y: p[1] })) bad.add(`${name} (${place}), step ${i}: somebody stands in a big piece at ${p}`);
    const her = herBox({ x: L[0], y: L[1] }, laraH(room, L[1]));
    for (const [id, a] of Object.entries(act)) for (const size of [FIT.size.min, FIT.size.base, FIT.size.max]) {
      seen++;
      if (a.at[1] <= L[1]) continue;
      const v = personOf(a.kind) || ACTORS[a.kind], own = personOf(a.kind), first = dims(own ? v.sprites.idle : Object.values(v.sprites)[0]), m = dims(v.sprites[a.sprite] || v.sprites.idle) || first;
      const k = ((a.size ?? v.size) * (own ? (v.fixedSize ? 1 : Math.min(size, v.most ?? size)) * FIT.scale : 1) * laraH(room, a.at[1])) / first.h, share = hides(seenBox(m, a.at[0], a.at[1], m.w * k, m.h * k, a.flip), her);
      if (share > VIEW.see[0]) bad.add(`${name} (${place}), step ${i}: ${id} at ${a.at} hides ${Math.round(share * 100)}% of Lara at ${L}`);
    }
  };
  steps.forEach((s, i) => {
    if (s.actor) act[s.as || s.actor] = { kind: s.actor, sprite: s.sprite, at: s.at === 'beside' ? [L[0] + 200, L[1]] : s.at, size: s.size, flip: s.flip };
    else if (s.sprite && act[s.sprite.actor]) act[s.sprite.actor].sprite = s.sprite.name;
    else if (s.move && act[s.move]) act[s.move].at = s.to;
    else if (s.leave || s.bag) delete act[s.leave || s.bag];
    else if (s.walk) L = s.walk;
    else if (s.hop) L = s.hop.at(-1);
    else if (s.clear) for (const id of Object.keys(act)) delete act[id];
    else if (s.stride) { act[s.stride].at = [act[s.stride].at[0] + s.dx, act[s.stride].at[1]]; L = [L[0] + s.dx, L[1]]; }
    else if (s.bait) L = [s.bait.at(-1)[0] - 40, s.bait.at(-1)[1] + 8];
    else if (s.tiptoe) { for (const [n, p] of s.tiptoe.entries()) { L = p; if (n >= s.grab) delete act[s.thing]; look(`${i}, stop ${n + 1}`); } }
    else if (s.dash) { L = s.path.at(-1); if (s.stops.length) act[s.lead].at = s.stops.at(-1); }
    else if (s.mounds) for (const [n, [x, y]] of s.mounds.entries()) for (const side of [-46, 46]) { L = [x + side, y + 10]; look(`${i}, mound ${n + 1}`); }
    else if (s.pull) { L = s.to; act[s.pull].at = [L[0] - 100, L[1] - 6]; }
    else if (s.trail) L = [s.trail.at(-1)[0], s.trail.at(-1)[1] + 6];
    else if (s.chase && act[s.chase]) { const p = s.path.at(-1); act[s.chase].at = p; L = [p[0] + (p[0] > 360 ? -150 : 150), p[1] + 20]; }
    look(i);
  });
}
const under = ([x, y], place) => [x, Math.min(ROOMS[place].floor.bottom, Math.max(ROOMS[place].floor.top, y + 70))];   // she trots to a mark (meetingScene.js walkTo)
for (const [id, m] of Object.entries(MEETINGS)) { const place = m.trigger.zone || (m.trigger.prop ? 'lounge' : 'park'); scene(`meeting ${id}`, place, m.steps, m.trigger.zone && m.at && !m.auto ? under(m.at, place) : null); }
for (const [id, m] of Object.entries(QUEST_SCENES)) { const need = VISITORS[m.who].quests.find((q) => q.found === id)?.need || {}; for (const place of m.places || [m.place || need.visit || Object.keys(ROOMS).find((z) => ROOMS[z].finds?.[need.find]) || VISITORS[m.who].zone]) scene(`quest ${id}`, place, m.steps); }   // as friends.scenePlaces
for (const [id, b] of Object.entries(BEATS)) for (const n of [1, 2]) for (const p of [...ROOMS.park.digs, SPOT]) scene(`moment ${id} ${n} at ${p}`, 'park', b[n](p), [p[0] - 34, p[1] + 4]);
for (const [id, m] of Object.entries(BIG_SCENES)) { const place = m.place || VISITORS[m.who].zone; scene(`big scene ${id}`, place, m.steps, m.mark && under(m.mark, place)); }
for (const [id, s] of Object.entries(CROSS_SCENES)) scene(`${id}`, s.place, s.steps);
for (const s of PUPPET_SHOWS.shows) scene(`puppets ${s.title}`, PUPPET_SHOWS.place, s.steps, under(PUPPET_SHOWS.mark.at, PUPPET_SHOWS.place));
for (const { id, parts } of STORY) for (const [i, p] of parts.entries()) for (const way of p.steps.find((s) => s.pick)?.pick || [null]) scene(`circus story ${id} ${i + 1}`, p.place, p.steps.flatMap((s) => (s.pick ? way.steps : [s])), p.auto ? null : under(p.at, p.place));
const GANG = Object.keys(VISITORS).filter((id) => !VISITORS[id].loner);
for (const [id, e] of Object.entries(GROUP_EVENTS)) for (let n = 0; n <= e.again.length; n++) {
  state.events[id] = { day: 0, count: n, told: true };
  for (let bits = 0; bits < 2 ** GANG.length; bits++) { const cast = GANG.filter((_, i) => bits & (2 ** i)); if (cast.length > 2) scene(`${id} with ${cast}`, e.place, groupEvents.steps(id, cast), under(e.mark, e.place)); }
}
for (const id of GANG) { const place = VISITORS[id].den.zone; scene(`present job ${id}`, place, presentJob.steps(id, place, VISITORS[id].den.spot || [430, 1000])); }
for (const place of ['park', 'town']) { const plan = new StrollPlan(standing(manifest, place)); for (const id of GANG) plan.spots(id).forEach(({ spot }, i) => { if (i % 5 === 0) scene(`present job ${id} at ${spot}`, place, presentJob.steps(id, place, spot)); }); }   // or wherever they walk about
assert.deepEqual([...bad].slice(0, 12), [], 'somebody hides Lara in a scene');

// ---- 2. strolls ----
let asides = 0, stuck = 0, seed = 7;
const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
for (const place of ['park', 'town']) for (const size of [FIT.size.base, FIT.size.max]) {
  const room = ROOMS[place], f = room.floor, plan = new StrollPlan(standing(manifest, place, {}, size)), ids = Object.keys(VISITORS);
  for (let i = 0; i < 250; i++) {
    const p = { x: f.left + random() * (f.right - f.left), y: f.top + random() * (f.bottom - f.top) }, her = herBox(p, laraH(room, p.y)), who = ids[Math.floor(random() * ids.length)], other = ids.filter((x) => x !== who)[Math.floor(random() * (ids.length - 1))];
    const at = plan.arrange([who, other], {}, [], random);
    if (!at[who] || !at[other]) continue;
    const others = [{ id: other, spot: at[other] }];
    if (plan.shades(who, at[who], her)) {
      asides++;
      const to = plan.aside(who, at[who], others, [], her);
      if (!to) { stuck++; if (process.env.WHY) console.log(place, size, who, other, at, p, plan.spots(who).length); } else assert.ok(!plan.shades(who, to, her), `${place}: ${who} steps aside and still hides her`);
    } else {
      const to = plan.next(who, at[who], others, [], random, her);
      if (to) for (let k = 0; k <= 1; k += 0.05) { const [x, y] = [0, 1].map((j) => at[who][j] + (to[j] - at[who][j]) * k); assert.ok(y <= p.y || hides(plan.st.boxOf(who, [x, y]), her) < VIEW.most + 0.1, `${place}: ${who} strolls across in front of her`); }
    }
  }
}
assert.ok(asides > 40 && stuck <= asides * 0.05, `${stuck} of ${asides} found no room to step aside`);
console.log(`On paper: ${seen} looks at the scenes, nobody hides her; ${asides} times a friend stood in front of her, ${asides - stuck} of them found a place aside.`);

// ---- 3. in the browser ----
async function real(width, height) {
  const g = await openGame({ width, height, date: '2027-05-01' }), { ev } = g, shot = (name) => (process.env.SHOTS ? g.page.screenshot({ path: `${process.env.SHOTS}/${name}_${width}.png` }) : null);
  const until = (what, fn, arg, ms = 30000) => g.page.waitForFunction(fn, arg, { timeout: ms, polling: 50 }).catch(() => assert.fail(`${width}: never ${what}`));
  await finishedSave(g, { day: 23, minutes: 11 * 60 });
  await ev(() => { const s = window.__lara.state; s.visits.day = 23; s.place = 'park'; window.__lara.saveGame(); });
  await g.page.reload(); await g.settled('park', 30000);
  await until('two friends in the park', () => Object.keys(window.__lara.scenes.room().visitors.list).length >= 2);
  // how much of her is hidden behind somebody who is not see-through, looked at after every drawing
  await ev(() => {
    const { game, scenes } = window.__lara, W = window.W = { worst: 0, who: '', on: true, since: new Map() };
    game.events.on('postrender', () => {
      const r = scenes.room(); if (!W.on || !r?.clearView || !r.lara?.active) return;
      for (const img of r.clearView.people()) {
        const share = r.clearView.hiding(img), solid = share > 0.17 && img.alpha > 0.4;
        if (!solid) { W.since.delete(img); continue; }
        W.since.set(img, (W.since.get(img) || 0) + 1);
        if (W.since.get(img) > 4 && share > W.worst) { W.worst = share; W.who = `${img.texture.key} at ${Math.round(img.x)},${Math.round(img.y)}, Lara at ${Math.round(r.lara.x)},${Math.round(r.lara.y)}`; }
      }
    });
  });
  const clear = async (what) => { const w = await ev(() => { const { worst, who } = window.W; window.W.worst = 0; return { worst, who }; }); assert.equal(w.worst, 0, `${width}, ${what}: ${w.who}`); };
  const put = (id, dy) => ev(([who, d]) => { const r = window.__lara.scenes.room(), it = r.visitors.list[who]; r.brain.setPlan([{ pose: 'idle', ms: 1e6 }]); r.lara.setPosition(360, 1130); r.visitors.halt(who); it.busy = false; r.visitors.place(who, [370, 1130 + d]); }, [id, dy]);
  const ids = await ev(() => Object.keys(window.__lara.scenes.room().visitors.list));
  for (const [i, dy] of [60, 120, 200].entries()) {
    const id = ids[i % ids.length];
    await put(id, dy); await until(`${id} is see-through`, (who) => { const r = window.__lara.scenes.room(); return r.clearView.glass.get(r.visitors.list[who].img)?.k > 0.8; }, id); await shot(`glass${i}`);
    await until(`${id} steps aside`, (who) => { const r = window.__lara.scenes.room(), it = r.visitors.list[who]; return !it || (!it.way && !r.clearView.glass.has(it.img) && r.clearView.hiding(it.img) < 0.13 && it.img.alpha > 0.99); }, id); await shot(`aside${i}`);
  }
  await clear('a friend in front of her');
  // the picnic without Gojo: Vox has the seat in the middle of the front row
  await ev(() => { const s = window.__lara.state; s.friends.gojo.met = false; const r = window.__lara.scenes.room(); r.visitors.sync(); r.brain.setPlan([]); r.lara.setPosition(440, 910); r.meetings.playParty('picnic'); });
  await until('Vox sits at the picnic', () => window.__lara.scenes.room().meetings.actors.vox?.alpha > 0.9);
  await until('somebody talks', () => document.querySelector('.dialogue:not(.out)')); await g.sleep(700); await shot('picnic'); await clear('the picnic');
  assert.equal(await ev(() => { const r = window.__lara.scenes.room(); return Math.max(...r.clearView.people().map((p) => r.clearView.hiding(p))) < 0.13; }), true, `${width}: at the picnic she sits free`);
  await ev(() => window.__lara.state.friends.gojo.met = true);
  // Gojo at his academy stands still: Daddy's tap behind him brings her beside him, and walking past behind him he is see-through
  await ev(async () => { window.__lara.state.clock.minutes = 7 * 60; (await import('/src/core/scenes.js')).scenes.go('gojo_academy'); }); await g.settled('gojo_academy', 30000);
  await ev(() => { const r = window.__lara.scenes.room(); if (!r.visitors.list.gojo) { r.visitors.arrive('gojo'); r.visitors.sync = () => {}; } });
  await until('Gojo at his academy', () => window.__lara.scenes.room().visitors.list.gojo?.img.alpha > 0.9);
  const at = await ev(() => { const r = window.__lara.scenes.room(), { img } = r.visitors.list.gojo, p = { x: img.x, y: img.y - 40 }, q = r.openPoint(p); return { hid: !!r.visitors.hider(p), free: !r.visitors.hider(q), far: Math.abs(q.x - p.x) }; });
  assert.deepEqual([at.hid, at.free], [true, true], `${width}: a tap behind Gojo`); assert.ok(at.far < 260, `${width}: she goes ${at.far} aside`);
  assert.deepEqual(g.errors, []);
}
await Promise.all([real(360, 820), real(412, 880)]);
await closeGames();
console.log('In the game: in front of her a friend is see-through, then steps aside; at the picnic and beside a friend she is free. Lara is always to be seen.');
