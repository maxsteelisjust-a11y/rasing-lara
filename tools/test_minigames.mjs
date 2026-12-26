// Minigame test, plain Node: node tools/test_minigames.mjs. Run after touching src/minigames/, data/minigames.js, SPOTS in data/lara.js or an act.
// Rings: the closing ring is exactly the target's size at the perfect moment, the target goes round its thing, and both rings are always whole:
// inside the window and off Lara's head. Lines stay inside the window and do not cross her eyes. The timing windows, zones
// and scores are the ones the owner tuned: a change to them has to be made here too, on purpose.
import assert from 'node:assert/strict';
import { RATING, PACE, MINIGAMES, COOK_STAGE } from '../src/data/minigames.js';
import { TOUCHES } from '../src/data/bakery.js';
import { NOODLE_BAR } from '../src/data/noodleBar.js';
import { PLAY_GAMES } from '../src/data/playGames.js';
import { POSES, SPOTS } from '../src/data/lara.js';
import manifest from '../assets/manifest.js';
import { RING, ringTimes, ringAround, startSize, closingSize } from '../src/minigames/ringPlan.js';
import { catchAt } from '../src/minigames/mechanics/juggle.js';
import { ACTS } from '../src/data/acts.js';
import { StageLara } from '../src/minigames/stageLara.js';
import { FUN, SURPRISES, SNEEZE_BITS } from '../src/data/surprises.js';
import { help } from '../src/systems/help.js';
import { state } from '../src/core/state.js';
import { vary, quickly } from '../src/minigames/vary.js';
import { seeded } from '../src/core/random.js';

const size = (id) => { const [g, n] = id.split('/'); assert.ok(manifest[g][n], `${id} exists`); return manifest[g][n]; };
let checks = 0;
const ok = (cond, msg) => { checks++; assert.ok(cond, msg); };

// ---- the numbers that must not drift ---------------------------------------------------------------------------------
assert.deepEqual(RATING.timing, { perfect: 120, great: 220, good: 360 });
assert.deepEqual(RATING.share, { perfect: 0.3, great: 0.6, good: 1 });
assert.deepEqual(Object.values(RATING.tiers).map((t) => t.score), [1, 0.8, 0.6, 0.35]);
assert.deepEqual([RATING.stars, RATING.overall, RATING.tighten, RATING.tightest], [{ two: 0.6, three: 0.84 }, { perfect: 0.92, great: 0.74, good: 0.52 }, 0.07, 0.6]);
assert.deepEqual([PACE.ring, PACE.ringFirst, PACE.ringLeast, PACE.hold], [0.8, 350, 850, 0.85]);

// ---- help stops by itself (systems/help.js) --------------------------------------------------------------------------
const card = (move) => { const w = help.wants(move); if (w) help.shown(move); return w; };
assert.deepEqual([card('ring'), card('ring'), card('ring'), card('hold')], [true, true, false, true], 'a card twice per move');
assert.deepEqual([help.played('ring', false), help.played('ring', true), help.played('ring', false), help.wants('ring')], [false, false, false, false], 'one bad go changes nothing');
assert.deepEqual([help.played('ring', false), card('ring'), card('ring')], [true, true, false], 'two bad goes in a row: the card comes back once');
assert.deepEqual([1, 2, 3, 4, 5].map(() => help.first('dig')), [true, true, true, false, false], 'a how-to line three times');
help.again();
assert.deepEqual([state.help, card('ring'), help.first('dig')], [{ cards: { ring: 1 }, poor: {}, tips: { dig: 1 } }, true, true], '"Show help again"');

// ---- a stage without a screen: the real StageLara maths on a pretend scene -------------------------------------------
const area = { x: 360, y: 787, s: 640 }, win = { x: area.x - 336, y: area.y - 336, w: 672, h: 672 };
const at = (u, v) => ({ x: area.x + (u - 0.5) * area.s, y: area.y + (v - 0.5) * area.s });
function lara(spec, step) {
  if (!spec) return null;
  const L = Object.create(StageLara.prototype), on = step.on === 'lara' || step.onLara, home = at(...(step.stand || spec.at));
  Object.assign(L, { base: POSES[spec.pose], stepPose: POSES[step.pose] || null, h: spec.h * area.s * (on ? 1 : 0.42), img: { flipX: !!spec.flip },
    x: on ? home.x : area.x - area.s * 0.4, y: on ? home.y : area.y + area.s / 2 + 6,
    scene: { textures: { get: (id) => ({ getSourceImage: () => { const m = size(id); return { width: m.w, height: m.h }; } }) } } });
  return L;
}
const games = { ...MINIGAMES, ...Object.fromEntries(Object.entries(PLAY_GAMES).filter(([, p]) => p.game).map(([id, p]) => [`play ${id}`, p.game])), ...Object.fromEntries([['bakery', TOUCHES], ['noodle bar', NOODLE_BAR.touches]].flatMap(([job, list]) => list.map((t) => [`${job} ${t.id}`, { stage: COOK_STAGE, steps: [t.step] }]))) };
const inFace = (f, x, y, pad = 0) => f && ((x - f.x) / (f.rx + pad)) ** 2 + ((y - f.y) / (f.ry + pad)) ** 2 < 1;
const circle = (c, r) => Array.from({ length: 90 }, (_, i) => ({ x: c.x + Math.cos((i / 45) * Math.PI) * r, y: c.y + Math.sin((i / 45) * Math.PI) * r }));

// Cooking, bath and brushing vary a little every time (minigames/vary.js): what holds for a game holds for each of its versions.
const care = Object.entries(MINIGAMES).filter(([, d]) => d.fun), versions = care.flatMap(([id, d]) => Array.from({ length: 60 }, (_, n) => [`${id} (version ${n})`, vary(d, seeded(n * 7919 + 1))]));
for (const [id, d] of care) {
  const all = versions.filter(([v]) => v.startsWith(`${id} (`)).map(([, v]) => v), beats = (v) => v.steps.reduce((n, s) => n + (s.count || s.turns || s.paths?.length || 1), 0);
  ok(new Set(all.map((v) => JSON.stringify(v.steps))).size > 40, `${id}: hardly ever the same twice`);
  ok(Math.abs(all.reduce((n, v) => n + beats(v), 0) / all.length / beats(d) - 1) < 0.25, `${id}: about as long as before`);
  ok(all.every((v) => v.steps.length === d.steps.length && d.steps.every((s) => v.steps.some((x) => x.title === s.title))), `${id}: every step is still there`);
  ok(!d.swap || new Set(all.map((v) => v.steps.map((s) => s.title).join())).size > 1, `${id}: the steps come in another order`);
  const short = vary(quickly(d), seeded(5)).steps;
  ok(short.length === 1 && short[0]?.mechanic, `${id}: the short way is one step`);
}
assert.deepEqual(vary(MINIGAMES.train_dig, Math.random), MINIGAMES.train_dig, 'a lesson stays as it is');
for (const [id, def] of [...Object.entries(games), ...versions]) {
  if (def.stage?.back) size(def.stage.back);
  if (def.plate) size(def.plate);
  if (def.set) for (const s of def.steps) for (const k of [...(s.things || []), ...(s.drops || []), ...(s.lumps || [])]) if (typeof k === 'string') size(k);
  if (def.fun) { ok(FUN[def.fun] && SNEEZE_BITS[def.fun], `${id}: its surprises exist`); for (const k of FUN[def.fun]) ok(def.steps.some((s) => (SURPRISES[k].after || SURPRISES[k].on).includes(s.mechanic)), `${id}: ${k} fits one of its steps`); }
  def.steps.forEach((step, i) => {
    const name = `${id} step ${i + 1}`, her = lara(def.stage?.lara, step), face = her?.face(), head = her?.head();
    if (step.mechanic === 'ring') {
      const names = step.spots || (step.spot ? [step.spot] : null), places = names ? names.map((n) => her.spot(n)) : [at(...(step.at || [0.5, 0.45]))];
      places.forEach((c, k) => {
        ok(c, `${name}: spot ${names?.[k]} exists on that pose`);
        const px = step.img ? (step.imgSize ?? 0.38) * area.s : 0, R = px ? ringAround(px / 2) : (step.size ?? 0.15) * area.s, from = startSize(c, R, win, head), { ms } = ringTimes(step);
        for (let level = 1; level <= 10; level++) ok(ringTimes({ ...step, ms: (step.ms ?? 1500) + (step.grow?.ms || 0) * (level - 1) }).ms >= PACE.ringLeast, `${name}: never too quick to see`);
        ok(!px || R - RING.gold / 2 - 4 > px / 2, `${name}: the ring goes round the thing, not over it`);
        ok(!names || px || R - RING.gold / 2 - 4 >= c.r * 0.85, `${name}: the ring goes round her ${names?.[k]}`);
        ok(Math.abs(closingSize(ms, ms, from, R) - R) < 1e-6, `${name}: both rings meet exactly at the perfect moment`);
        ok(from >= R * RING.least, `${name}: the closing ring has room to close (${(from / R).toFixed(2)})`);
        for (const p of circle(c, R + RING.gold / 2 + 4)) {
          ok(p.x > win.x && p.y > win.y && p.x < win.x + win.w && p.y < win.y + win.h, `${name}: the target is inside the window`);
          ok(!inFace(head, p.x, p.y), `${name}: the target does not touch her head`);
        }
        for (let t = 0; t < ms + 420; t += 40) for (const p of circle(c, closingSize(t, ms, from, R) + RING.width / 2 + 4)) {
          ok(p.x > win.x && p.y > win.y && p.x < win.x + win.w && p.y < win.y + win.h, `${name}: the closing ring is whole`);
          ok(!inFace(head, p.x, p.y), `${name}: the closing ring stays off her head`);
        }
      });
      if (step.act === 'leap') { her.x = area.x + 0.38 * area.s; ok(startSize(places[0], ringAround((step.imgSize * area.s) / 2), win, her.head()) >= RING.least * ringAround((step.imgSize * area.s) / 2), `${name}: also from the other side`); }
    }
    if (step.mechanic === 'trace') for (const pts of step.paths) for (const [u, v] of pts) {
      const p = at(u, v);
      ok(p.x > win.x + 40 && p.y > win.y + 40 && p.x < win.x + win.w - 40 && p.y < win.y + win.h - 40, `${name}: the line is inside the window`);
      if (step.onLara) {
        const b = her.box();
        ok(p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h, `${name}: the line is on her fur`);
        ok(!inFace(face, p.x, p.y, 10), `${name}: the line does not cross her face`);
      }
    }
    if (step.mechanic === 'hold') { const [a, b] = step.zone; ok(a > 0 && a < b && b < 1, `${name}: the zone is on the gauge`); }
    for (const k of [step.img, step.imgDone, step.tool, step.onto?.img, step.onto?.done, ...(step.mix?.lumps || [])]) if (typeof k === 'string' && k.includes('/')) size(k);
    ok(!step.act || ['spin', 'hop', 'serve', 'toss', 'leap'].includes(step.act), `${name}: a known act`);
    ok(!step.raw || step.raw[0] >= step.raw[1], `${name}: food cooks, it never gets raw again`);
    if (step.onto) { const c = at(...step.at), R = ringAround((step.imgSize * area.s) / 2), d = at(...step.onto.at); ok(d.y - (step.onto.size * area.s) / 2 > c.y + R - 40 && d.y + (step.onto.size * area.s) / 2 < win.y + win.h + 1, `${name}: the dish stands under the ring, in the window`); }
  });
}
// The circus: the ring the balls fly into is in front of her nose, whole and off her head.
for (const act of Object.values(ACTS)) for (const step of act.game.steps.filter((x) => x.mechanic === 'juggle')) {
  const head = lara(act.game.stage.lara, { ...step, onLara: true }).head(), c = catchAt(head, area.s);
  for (const p of circle(c, c.r + 12)) ok(!inFace(head, p.x, p.y) && p.x > win.x && p.y > win.y && p.x < win.x + win.w && p.y < win.y + win.h, 'juggling: the ring is off her head');
}
for (const [pose, spots] of Object.entries(SPOTS)) { ok(POSES[pose], `SPOTS.${pose} is a pose`); for (const s of Object.values(spots)) ok(s.length === 3 && s.every((n) => n > 0 && n < 1), `SPOTS.${pose} are shares`); }
console.log(`Minigames OK (${checks} checks, ${Object.keys(games).length} games)`);
