// What comes in a lesson, drawn anew every time (data/lessons.js has the numbers): plain functions of the level and a row of luck (seeded, core/random.js), so a test can play the same game again and count.
import { LESSONS, atLevel } from '../../data/lessons.js';

export const oneOf = (list, luck) => list[Math.floor(luck() * list.length)];
export function mixed(list, luck) { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(luck() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; }
function heavy(entries, luck) { let r = luck() * entries.reduce((n, [, w]) => n + w, 0); for (const [k, w] of entries) if ((r -= w) < 0) return k; return entries[0][0]; }

/** Jump: { speed, things: [{ kind, at }], end }, at = px from the start. Everything new at this level comes at least once, the first thing is a plain hurdle, never three alike in a row. */
export function coursePlan(level, luck) {
  const C = LESSONS.course, speed = Math.min(C.most, atLevel(C.speed, level)), gap = Math.max(C.least, atLevel(C.gap, level)) * speed, n = Math.round(atLevel(C.things, level));
  const open = Object.entries(C.kinds).filter(([, k]) => level >= k.from), must = open.map(([id]) => id), kinds = [...must];
  while (kinds.length < n) kinds.push(heavy(open.map(([id, k]) => [id, k.weight]), luck));
  let order = mixed(kinds, luck);
  for (let i = 0; i < 40 && order.some((k, j) => j > 1 && k === order[j - 1] && k === order[j - 2]); i++) order = mixed(kinds, luck);
  order.unshift(...order.splice(order.indexOf('hurdle'), 1));
  const things = [];
  let at = C.first * speed;
  for (const kind of order) {
    if (kind === 'pair') { things.push({ kind: 'hurdle', at }); at += C.kinds.pair.apart * speed; things.push({ kind: 'hurdle', at }); }
    else things.push({ kind, at });
    at += gap * (0.92 + luck() * 0.22) + (kind === 'tunnel' ? C.kinds.tunnel.half : 0);
  }
  return { speed, things, end: at + speed * 0.3 };
}

export const ORDERS = ['sit', 'paw', 'wait'];

/** Daddy says: a list of rounds { orders: ['sit', …], wrong: what the goose says or null }. Never the same single order three times running; rows of three and more have a Wait in the middle. */
export function saysPlan(level, luck) {
  const Y = LESSONS.says, n = Math.round(atLevel(Y.orders, level)), long = Object.entries(Y.rows).filter(([from]) => level >= from).map(([, k]) => k), sizes = [];
  // the longest kind of row comes at least once, more rows as long as there is room, and at least three single orders
  if (long.length) for (let left = Math.min(n - 3, n * Math.min(Y.row[2], Y.row[0] + Y.row[1] * (level - 2))), k = long.at(-1); k <= left || !sizes.length; k = oneOf(long, luck)) { sizes.push(k); left -= k; }
  const rounds = [1, ...mixed([...sizes, ...Array(Math.max(2, n - 1 - sizes.reduce((a, b) => a + b, 0))).fill(1)], luck)], turns = [];
  rounds.forEach((size, i) => {
    if (size > 1) { turns.push({ orders: row(size, luck), wrong: null }); return; }
    const before = turns.slice(-2).map((t) => t.orders.at(-1)), wait = i > 0 && luck() < Y.waits && !before.includes('wait');
    let o = wait ? 'wait' : oneOf(['sit', 'paw'], luck);
    if (before.length === 2 && before.every((b) => b === o)) o = o === 'sit' ? 'paw' : 'sit';
    turns.push({ orders: [o], wrong: null });
  });
  const single = turns.map((_, i) => i).filter((i) => i && turns[i].orders.length === 1);
  // all three words come up in every game: a missing one takes the place of one there is enough of
  const said = (o) => turns.flatMap((t) => t.orders).filter((x) => x === o).length;
  for (const o of ORDERS) if (!said(o)) { const spare = single.filter((i) => said(turns[i].orders[0]) > 1); if (spare.length) turns[oneOf(spare, luck)].orders = [o]; }
  if (level >= Y.goose.from) for (const i of mixed([0, ...single], luck).filter((k) => turns[k].orders[0] !== 'wait').slice(0, Y.goose.turns)) turns[i].wrong = oneOf(ORDERS.filter((o) => o !== turns[i].orders[0]), luck);
  return turns;
}
function row(n, luck) {
  const out = Array.from({ length: n }, () => oneOf(['sit', 'paw'], luck));
  if (n > 2) out[1 + Math.floor(luck() * (n - 2))] = 'wait';
  if (out.every((o) => o === out[0])) out[n - 1] = out[0] === 'sit' ? 'paw' : 'sit';
  return out;
}

/** Run to Daddy: { speed, things: [{ kind, at, lane, img }], end }. at = px along the way; every row of things can be passed, and what is worth having never lies behind something in the way. */
export function dashPlan(level, luck) {
  const D = LESSONS.dash, speed = Math.min(D.most, atLevel(D.speed, level)), gap = Math.max(D.least, atLevel(D.gap, level)) * speed, n = Math.round(atLevel(D.rows, level));
  const share = ([a, b, most]) => Math.min(most, a + b * (level - 1)), things = [];
  // what is new at this level takes a row of its own, spread over the middle of the way
  const news = mixed(['toy', 'goose', 'balls', 'bend'].filter((k) => level >= D[k].from), luck), part = (n - 3) / Math.max(1, news.length), own = {};
  news.forEach((k, i) => { own[2 + Math.floor(i * part + luck() * Math.max(1, part - 1))] = k; });
  let at = D.first * speed, last = 1;
  for (let i = 0; i < n; i++) {
    const kind = own[i];
    if (kind === 'bend') {
      let lane = last, way = lane === 2 || (lane === 1 && luck() < 0.5) ? -1 : 1;
      for (let k = 0; k < D.bend.n; k++) { things.push({ kind: 'treat', at, lane, bend: k + 1 }); if (k % 2) { if (lane + way < 0 || lane + way > 2) way = -way; lane += way; } at += D.bend.apart * speed; }
      last = things.at(-1).lane; at += gap * 0.7;
      continue;
    }
    if (kind === 'toy') { things.push({ kind, at, lane: luck() < 0.5 ? -0.55 : 2.55 }); at += gap * 1.25; continue; }
    if (kind === 'goose') { things.push({ kind, at, way: luck() < 0.5 ? 1 : -1 }); at += gap; continue; }
    if (kind === 'balls') { const way = luck() < 0.5 ? 1 : -1; things.push({ kind: 'ball', at, way }, { kind: 'ball', at: at + gap * 0.55, way: -way }); at += gap * 1.55; continue; }
    // a good thing one lane further at most, so it can always be reached; something in the way in one or two of the others
    const near = [last - 1, last, last + 1].filter((l) => l >= 0 && l <= 2), good = oneOf(near, luck), bads = i && luck() < share(D.bad) ? mixed([0, 1, 2].filter((l) => l !== good), luck).slice(0, luck() < share(D.two) ? 2 : 1) : [];
    things.push({ kind: bads.length && luck() < D.hearts * 1.6 ? 'heart' : 'treat', at, lane: good });
    for (const lane of bads) things.push({ kind: 'bad', at, lane, img: oneOf(D.bads, luck) });
    last = good; at += gap;
  }
  return { speed, things, end: at + speed * 0.4 };
}

/** Where is it?: { cols, rows, under: what lies under each patch ('bone', 'stone', 'chest' or null), digs, mole }. Two bones never lie side by side, so every find opens a new search. */
export function searchPlan(level, luck) {
  const S = LESSONS.search, big = level >= S.big.from, [cols, rows] = big ? S.big.grid : S.grid, n = cols * rows, under = Array(n).fill(null);
  let free = mixed(Array.from({ length: n }, (_, i) => i), luck);
  const put = (what, i) => { under[i] = what; free = free.filter((k) => k !== i); };
  for (let i = 0; i < S.bones; i++) put('bone', free.find((k) => under.every((u, j) => u !== 'bone' || steps(j, k, cols) > 1)) ?? free[0]);
  if (level >= S.stone.from) put('stone', free[0]);
  if (level >= S.chest.from) put('chest', free[0]);
  return { cols, rows, under, digs: big ? S.bigDigs : S.digs, par: big ? S.bigPar : S.par, mole: level >= S.mole.from };
}
/** Steps from one patch to another, not across corners. */
export const steps = (a, b, cols) => Math.abs((a % cols) - (b % cols)) + Math.abs(Math.floor(a / cols) - Math.floor(b / cols));
/** How near the next bone is from patch i: 'hot', 'warm' or 'cold' (null = none left). under = what still lies there. */
export function nose(i, under, cols) {
  const all = under.flatMap((u, k) => (u === 'bone' ? [steps(i, k, cols)] : [])), d = Math.min(...all), N = LESSONS.search.near;
  return all.length ? (d <= N.hot ? 'hot' : d <= N.warm ? 'warm' : 'cold') : null;
}
/** The score: found = bones, used = digs. */
export function searchScore(found, used, par) { const S = LESSONS.search; return found >= S.bones ? 1 - S.step * Math.max(0, used - par) : S.some[found]; }

/** Who was here?: the rounds, each { who: 'friend' | 'goose' | 'toy', pieces: [[[x, y], …]], duck: [[x, y], …] or null, covered: the prints under leaves (numbers along the whole way) }.
 *  Points are shares of the lawn (w x h px); prints lie about `apart` px from each other and stay on it. */
export function trailPlan(level, luck, [w, h]) {
  const T = LESSONS.trail, two = level >= T.two.from, n = Math.min(T.most, Math.round(atLevel(T.prints, level))) + (two ? T.two.more : 0), rounds = [];
  for (let r = 0; r < T.rounds; r++) {
    const cross = level >= T.cross.from && r === T.rounds - 1, way = walk(n, luck, [w, h], cross), duck = level >= T.duck.from ? walk(Math.max(4, n - 2), luck, [w, h], false, way) : null;
    const covered = level >= T.cover.from ? mixed(Array.from({ length: n - 2 }, (_, i) => i + 1), luck).slice(0, 1 + (level >= 9 ? 1 : 0)) : [], half = Math.ceil(n / 2);
    rounds.push({ pieces: two ? [way.slice(0, half), way.slice(half)] : [way], duck, covered });
  }
  // who left them: never the same kind twice, no goose where duck feet are the wrong ones
  const kinds = mixed(level >= T.duck.from ? ['friend', 'toy'] : ['friend', 'toy', 'goose'], luck);
  rounds.forEach((x, i) => { x.who = kinds[i % kinds.length]; });
  return rounds;
}
/** A winding way of n points over the lawn; cross = it crosses itself; beside = keep off the points of another way. */
function walk(n, luck, [w, h], cross, beside = []) {
  const [least, most] = LESSONS.trail.apart, M = 60, meets = (a, b, c, d) => { const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
  let best = null;
  for (let go = 0; go < 400; go++) {
    const pts = [[M + luck() * (w - M * 2), M + luck() * (h - M * 2)]];
    if (beside.some((o) => Math.hypot(o[0] - pts[0][0], o[1] - pts[0][1]) < 84)) continue;
    let turn = luck() * Math.PI * 2, bad = false, met = 0;
    const knot = cross ? 2 + Math.floor(luck() * Math.max(1, n - 4)) : -9, side = luck() < 0.5 ? 1 : -1;      // a knot: a long step, two short ones and a long one, always round the same side
    for (let i = 1; i < n && !bad; i++) {
      let p = null;
      for (let k = 0; k < 14 && !p; k++) {
        const a = turn + (i >= knot && i < knot + 3 ? side * (1.47 + luck() * 0.2) : (luck() - 0.5) * 1.7), len = !cross || i < knot - 1 || i > knot + 2 ? least + luck() * (most - least) : i === knot || i === knot + 1 ? least * 0.92 : most * 1.06, q = [pts[i - 1][0] + Math.cos(a) * len, pts[i - 1][1] + Math.sin(a) * len];
        if (q[0] < M || q[1] < M || q[0] > w - M || q[1] > h - M || pts.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) < least * 0.82) || beside.some((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) < 84)) continue;
        const cuts = pts.slice(1, -1).filter((o, j) => meets(pts[j], o, pts[i - 1], q)).length;
        if (cuts && !cross) continue;
        met += cuts; p = q; turn = a;
      }
      if (p) pts.push(p); else bad = true;
    }
    if (!bad && (!cross || met)) return pts;
    if (!bad && !best) best = pts;
    if (!best && bad && beside.length && pts.length >= 3 && go > 200) best = pts;
  }
  return best || walk(n - 1, luck, [w, h], false, beside);
}
