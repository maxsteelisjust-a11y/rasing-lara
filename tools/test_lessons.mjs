// The five lessons without a screen: `node tools/test_lessons.mjs`. Many games of every level are drawn (src/minigames/lessons/plans.js) and checked: something new at 2, 4, 6 and 8, about 20 to 30 seconds, always
// playable, never the same twice; how she jumps; and how many stars somebody gets who plays as people do (not on the point, sometimes wrong). Run it after touching data/lessons.js or src/minigames/lessons/.
import assert from 'node:assert/strict';
import { LESSONS, EXTRAS, atLevel } from '../src/data/lessons.js';
import { RATING, MINIGAMES } from '../src/data/minigames.js';
import { SKILLS } from '../src/data/skills.js';
import { seeded } from '../src/core/random.js';
import { Hop } from '../src/minigames/lessons/hop.js';
import { coursePlan, saysPlan, dashPlan, searchPlan, trailPlan, searchScore, nose, steps } from '../src/minigames/lessons/plans.js';
import { rate, windows, scoreOf, starsFor } from '../src/minigames/rating.js';
import manifest from '../assets/manifest.js';

const LEVELS = Array.from({ length: 12 }, (_, i) => i + 1), GAMES = 150;     // the last cup plays at level 12
const { course: C, says: Y, dash: D, search: S, trail: T } = LESSONS;
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const each = (fn) => { for (const level of LEVELS) for (let k = 0; k < GAMES; k++) fn(level, seeded(level * 1000 + k), k); };
const table = {}, note = (name, level, secs) => { ((table[name] ||= {})[level] ||= []).push(secs); };
const has = (key) => { const [g, n] = key.split('/'); assert.ok(manifest[g]?.[n], `${key} exists`); };

// ---- what is written down ------------------------------------------------------------------------------------------
for (const d of Object.values(SKILLS)) { const g = MINIGAMES[d.game]; assert.ok(g.tall && g.flow && g.steps.length === 1, `${d.game} is one game in the tall window`); }
[...Y.tempt, ...D.bads.filter((k) => k.includes('/')), ...T.toys].forEach(has);
assert.ok(EXTRAS.chance > 0.25 && EXTRAS.chance < 0.45, 'something small in about one lesson out of three');
assert.deepEqual([1, 2, 3].map(() => seeded(5)()), [seeded(5)(), seeded(5)(), seeded(5)()], 'the same luck again');

// ---- how she jumps ---------------------------------------------------------------------------------------------------
function jump(ms, slice = 16) { const h = new Hop(); let t = 0, high = 0; h.press(); do { if (h.held && t >= ms) h.release(); h.step(slice); t += slice; high = Math.max(high, h.up); } while (h.air); return { t, high }; }
const hop = jump(60), big = jump(420);
assert.ok(hop.high > C.kinds.hurdle.need * 1.6 && hop.high < 170 && hop.t < 720, `a hop: ${JSON.stringify(hop)}`);
assert.ok(big.high > hop.high * 1.4 && big.t > hop.t + 180, `a big jump: ${JSON.stringify(big)}`);
assert.ok(Math.abs(jump(420, 90).high - big.high) < 45, 'about the same jump on a slow phone');
{ const h = new Hop(); h.press(); h.release(); while (h.speed > -700) h.step(4); h.press(); let landed = 0; for (let i = 0; i < 60; i++) h.step(4, { onLand: () => { landed++; } }); assert.ok(landed === 1 && h.air, 'a tap a little before she lands counts'); }

// ---- Jump ------------------------------------------------------------------------------------------------------------
each((level, luck) => {
  const p = coursePlan(level, luck), kinds = p.things.map((t) => t.kind);
  assert.equal(kinds[0], 'hurdle');
  for (const [id, k] of Object.entries(C.kinds)) assert.equal(kinds.includes(id) || (id === 'pair' && p.things.some((t, i) => i && t.kind === 'hurdle' && (t.at - p.things[i - 1].at) / p.speed < 1)), level >= k.from, `Jump ${level}: ${id}`);
  for (let i = 1; i < p.things.length; i++) assert.ok((p.things[i].at - p.things[i - 1].at) / p.speed >= C.kinds.pair.apart - 1e-9, 'room to land');
  note('Jump', level, p.end / p.speed + 1.9);
});
// ---- Sit ----------------------------------------------------------------------------------------------------------------
each((level, luck) => {
  const turns = saysPlan(level, luck), all = turns.flatMap((t) => t.orders), longest = Math.max(...turns.map((t) => t.orders.length));
  assert.ok(new Set(all).size === 3, `Sit ${level}: all three words`);
  assert.equal(longest, level >= 8 ? 4 : level >= 4 ? 3 : level >= 2 ? 2 : 1);
  for (const t of turns) { if (t.orders.length > 2) assert.ok(t.orders.slice(1, -1).includes('wait'), 'a temptation in the middle'); if (t.wrong) assert.ok(t.orders.length === 1 && t.wrong !== t.orders[0]); }
  assert.equal(turns.some((t) => t.wrong), level >= Y.goose.from, `Sit ${level}: the goose`);
  const show = Math.max(Y.showLeast, atLevel(Y.show, level)), pass = Math.max(Y.passLeast, atLevel(Y.pass, level));
  note('Sit', level, turns.reduce((n, t) => n + (t.orders.length > 1 ? show * t.orders.length : 0) + t.orders.reduce((m, o) => m + 900 + (o === 'wait' ? pass + 350 : 0), 0) + (t.orders.length - 1) * 260 + Y.act + Y.pause, 900) / 1000);
});
{ const time = LEVELS.map((l) => Math.max(Y.timeLeast, atLevel(Y.time, l))); assert.ok(time[0] >= 4000 && time.every((t, i) => t >= 2500 && (!i || t <= time[i - 1])), `about 4 seconds an order at first, never under 2.5: ${time}`); assert.ok(time.at(-1) > Y.quick.great, 'slower than great is still good'); }
// ---- Come ----------------------------------------------------------------------------------------------------------------
each((level, luck) => {
  const p = dashPlan(level, luck), kinds = new Set(p.things.map((t) => t.kind)), good = p.things.filter((t) => t.kind === 'treat' || t.kind === 'heart');
  for (const [id, kind] of [['toy', 'toy'], ['goose', 'goose'], ['balls', 'ball']]) assert.equal(kinds.has(kind), level >= D[id].from, `Come ${level}: ${id}`);
  assert.equal(p.things.some((t) => t.bend), level >= D.bend.from, `Come ${level}: the bending row`);
  for (let i = 1; i < good.length; i++) { const far = Math.abs(good[i].lane - good[i - 1].lane), secs = (good[i].at - good[i - 1].at) / p.speed; assert.ok(far <= 1 && secs * 1000 > far * D.lane + 100, 'every treat can be reached'); }
  for (const b of p.things.filter((t) => t.kind === 'bad')) { const row = p.things.filter((t) => t.at === b.at); assert.ok(row.filter((t) => t.kind === 'bad').length < 3 && row.every((t) => t === b || t.lane !== b.lane), 'a way through'); }
  note('Come', level, p.end / p.speed + 2 + (kinds.has('toy') ? 0.8 : 0));
});
// ---- Dig ------------------------------------------------------------------------------------------------------------------
/** Somebody who reads the signs, most of the time: digs beside a hot hole, keeps away from cold ones. */
function dig(level, luck, wits) {
  const p = searchPlan(level, luck), under = [...p.under], open = new Map(), signs = () => [...open.keys()].map((i) => [i, nose(i, under, p.cols)]);
  let left = p.digs, used = 0, found = 0;
  while (left > 0 && found < S.bones) {
    const s = signs(), can = under.map((_, i) => i).filter((i) => !open.has(i)), worth = (i) => s.reduce((n, [q, h]) => { const d = steps(q, i, p.cols); return n + (h === 'hot' ? (d === 1 ? 2 : 0) : h === 'warm' ? (d === 1 ? -4 : d === 2 ? 1.5 : 0) : d < 3 ? -4 : 1); }, luck() * 1.5);
    const i = luck() < wits ? can.map((k) => [k, worth(k)]).sort((a, b) => b[1] - a[1])[0][0] : can[Math.floor(luck() * can.length)], what = under[i];
    open.set(i, true); under[i] = null; left--; used++;
    if (what === 'bone') found++; else if (what === 'stone') left -= S.stone.costs; else if (what === 'chest') left += S.chest.gives;
  }
  return { found, used, score: searchScore(found, used, p.par) };
}
each((level, luck) => {
  const p = searchPlan(level, luck), n = (w) => p.under.filter((u) => u === w).length;
  assert.deepEqual([p.under.length, n('bone'), n('stone'), n('chest'), p.mole], [level >= S.big.from ? 16 : 12, S.bones, +(level >= S.stone.from), +(level >= S.chest.from), level >= S.mole.from], `Dig ${level}`);
  note('Dig', level, dig(level, luck, 0.8).used * 2.8 + 2.5);      // he looks and thinks before every hole
});
// ---- Track ---------------------------------------------------------------------------------------------------------------
const crosses = (a, b, c, d) => { const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
for (const size of [[680, 806], [680, 724]]) each((level, luck, k) => {
  if (k % 3) return;
  const rounds = trailPlan(level, luck, size);
  assert.equal(rounds.length, T.rounds);
  let met = false;
  for (const r of rounds) {
    const way = r.pieces.flat();
    assert.equal(r.pieces.length, level >= T.two.from ? 2 : 1, `Track ${level}: pieces`);
    assert.ok(way.length >= 4 && way.every(([x, y]) => x > 40 && y > 40 && x < size[0] - 40 && y < size[1] - 40), `Track ${level}: on the lawn`);
    for (let i = 0; i < way.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(way[i][0] - way[j][0], way[i][1] - way[j][1]) > 85, 'prints lie apart');
    assert.equal(!!r.duck, level >= T.duck.from, `Track ${level}: duck feet`);
    if (r.duck) for (const d of r.duck) assert.ok(way.every((p) => Math.hypot(p[0] - d[0], p[1] - d[1]) > 60), 'duck feet beside the way');
    assert.equal(r.covered.length > 0, level >= T.cover.from, `Track ${level}: leaves`);
    for (let i = 3; i < way.length; i++) for (let j = 1; j < i - 1; j++) met ||= crosses(way[i - 1], way[i], way[j - 1], way[j]);
  }
  if (level < T.cross.from) assert.ok(!met, 'no knots for beginners');
  else (table.crossed ||= []).push(met ? 1 : 0);
  if (size[1] === 806) note('Track', level, rounds.reduce((n, r) => n + r.pieces.flat().length * (Math.max(T.showLeast, atLevel(T.show, level)) + 620 + 200) + 700 * r.pieces.length + 1900, 1300) / 1000);
});
assert.ok(mean(table.crossed) > 0.9, `the way crosses itself: ${mean(table.crossed)}`);

// ---- how long, how hard ----------------------------------------------------------------------------------------------------
const bell = (luck) => (luck() + luck() + luck() + luck() - 2) * 1.73;
/** Stars of a player whose taps are `ms` off as a rule and who gets one thing in 1/slip wrong. */
const PLAY = {
  Jump: (level, luck, ms, slip) => { const w = windows('timing', level); return mean(coursePlan(level, luck).things.map((t) => (t.kind === 'tunnel' ? (luck() < slip ? 0.35 : 1) : luck() < slip ? 0.35 : scoreOf(rate(bell(luck) * ms, w)) === 0.35 ? 0.6 : scoreOf(rate(bell(luck) * ms, w))))); },
  Sit: (level, luck, ms, slip) => { const q = Math.max(Y.least, 1 - Y.faster * (level - 1)); return mean(saysPlan(level, luck).flatMap((t) => t.orders.map((_, i) => { if (luck() < slip * (1 + i * 0.4 + (t.wrong ? 1 : 0))) return 0.35; const took = (560 + Math.abs(bell(luck)) * ms * 2.4 + i * 90) / q; return took <= Y.quick.perfect ? 1 : took <= Y.quick.great ? 0.8 : 0.6; }))); },
  Come: (level, luck, ms, slip) => { let run = 0; const p = dashPlan(level, luck), gap = Math.max(D.least, atLevel(D.gap, level)), miss = slip * (1.5 / gap) * 1.25; return mean(p.things.filter((t) => !t.bend || t.bend === D.bend.n).flatMap((t) => { if (luck() < (t.kind === 'bad' ? miss / 2 : miss)) { run = 0; return [0.35]; } if (t.kind === 'treat' || t.kind === 'heart') return [t.kind === 'heart' || ++run > 1 ? 1 : 0.8]; return t.kind === 'toy' ? [0.9] : []; })); },
  Dig: (level, luck, ms, slip) => dig(level, luck, 1 - slip * 3).score,
  Track: (level, luck, ms, slip) => mean(trailPlan(level, luck, [680, 806]).flatMap((r) => r.pieces.flat().map((_, i) => { if (luck() < slip * (0.6 + i * 0.12)) return 0.35; const off = Math.hypot(bell(luck), bell(luck)) * (26 + i * 2.5 + level) * (ms / 110); return off <= T.near.perfect ? 1 : off <= T.near.great ? 0.8 : off <= T.near.good ? 0.6 : 0.35; }))),
};
console.log('seconds a lesson (levels 1 to 12)');
for (const name of ['Sit', 'Come', 'Jump', 'Dig', 'Track']) {
  const secs = LEVELS.map((l) => mean(table[name][l]));
  console.log(`  ${name.padEnd(6)}${secs.map((s) => s.toFixed(0).padStart(4)).join('')}`);
  assert.ok(Math.min(...secs) > 14 && Math.max(...secs) < 35, `${name} takes 14 to 35 seconds`);
}
console.log('share of games with 2 stars or more / 3 stars, for somebody who plays all right (110 ms off, 1 in 12 wrong)');
for (const [name, play] of Object.entries(PLAY)) {
  const got = LEVELS.map((level) => { const s = Array.from({ length: 300 }, (_, k) => starsFor(play(level, seeded(level * 7919 + k), 110, 1 / 12))); return [s.filter((x) => x > 1).length / 3, s.filter((x) => x > 2).length / 3]; });
  console.log(`  ${name.padEnd(6)}${got.map(([a, b]) => `${a.toFixed(0)}/${b.toFixed(0)}`.padStart(8)).join('')}`);
  assert.ok(got.slice(0, 3).every(([a, b]) => a > 88 && b > 35), `${name}: kind to beginners`);
  assert.ok(got.every(([a]) => a > 70), `${name}: a rosette is within reach at every level`);
  assert.ok(got.slice(7).every(([, b]) => b < 90), `${name}: something left to win high up`);
}
console.log('Lessons OK');
