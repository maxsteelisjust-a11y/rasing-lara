// Friends who come to the house (data/visits.js, systems/visits.js) and what they notice (data/notices.js): who knocks and when, how often, being in one place only, the hour and the ways it can end, nothing
// blocked (fridge, bed, potty, bath, bowls, exits), what it gives, old saves. Plain Node: node tools/test_visits.mjs
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {} };
const { state, freshState, replaceState } = await import('../src/core/state.js');
const { bus } = await import('../src/core/bus.js');
const { sanitize } = await import('../src/core/saveClean.js');
const { VISITS, WAYS_IN } = await import('../src/data/visits.js');
const { NOTICES } = await import('../src/data/notices.js');
const { VISITORS } = await import('../src/data/visitors.js');
const { ROOMS, HOUSE } = await import('../src/data/rooms.js');
const { FURNITURE } = await import('../src/data/furniture.js');
const { ECONOMY } = await import('../src/data/economy.js');
const { BEDTIME } = await import('../src/data/sky.js');
const { SAFE } = await import('../src/data/roomFit.js');
const { visits } = await import('../src/systems/visits.js');
const { atHome, homeStand, visitNow } = await import('../src/systems/atHome.js');
const { friends } = await import('../src/systems/friends.js');
const { guests } = await import('../src/systems/guests.js');
const { whereabouts } = await import('../src/systems/whereabouts.js');
const { notices } = await import('../src/systems/notices.js');
const { presents } = await import('../src/systems/presents.js');
const { placeItems, visitorBox, laraH, viewOf, camY, bars, pieceBox } = await import('../src/core/layout.js');
const manifest = (await import('../assets/manifest.js')).default;
const V = ECONOMY.visits, ids = Object.keys(VISITS), mid = (id) => (VISITS[id].hours[0] + VISITS[id].hours[1]) / 2;

/** A house where everybody in `who` is a friend with some hearts. */
function start(who = ids, hearts = V.hearts, day = 10) {
  replaceState(freshState());
  for (const id of [...who, ...(who.includes('grinch') ? ['max'] : [])]) Object.assign(friends.of(id), { met: true, points: hearts * 10 });
  state.clock.day = day; state.clock.minutes = 17.5 * 60; state.place = 'lounge';
}
const at = (m) => { state.clock.minutes = m; };
const over = []; bus.on('visit:over', (e) => over.push(e));
visits.init(); notices.init();

// 1. Who may knock: met, two hearts, their hours.
for (const id of ids) {
  start([id]); at(mid(id));
  assert.deepEqual(visits.next(), [id]);
  assert.ok(visits.canKnock(), `${id} may knock`);
  friends.of(id).points = V.hearts * 10 - 1; assert.ok(!visits.canKnock(), `${id}: one heart is not enough`); friends.of(id).points = V.hearts * 10;
  friends.of(id).met = false; assert.ok(!visits.canKnock(), `${id}: not met`); friends.of(id).met = true;
  friends.of(id).from = 11; assert.ok(!visits.canKnock(), `${id}: only visits from tomorrow`); friends.of(id).from = 0;
  const [a, b] = VISITS[id].hours;
  at(a - 1); assert.ok(!visits.canKnock()); at(a); assert.ok(visits.canKnock()); at(b); assert.ok(!visits.canKnock());
  assert.ok(b + V.stay <= BEDTIME.from && a >= BEDTIME.to, `${id} leaves before bedtime`);
}
assert.ok(ids.every((id) => VISITORS[id]) && Object.keys(VISITORS).every((id) => VISITS[id] || Object.values(VISITS).some((v) => v.versions.every((x) => x.cast.some((c) => c.who === id)))), 'every friend comes');

// 2. When: never in the first three days, only at home, awake, free, not at bedtime, not while the Christmas presents wait to go home.
start();
for (const day of [1, 2, 3]) { state.clock.day = day; assert.ok(!visits.canKnock(), `day ${day}`); }
state.clock.day = 4; assert.ok(visits.canKnock(), 'day 4');
for (const place of Object.keys(ROOMS)) { state.place = place; assert.equal(visits.canKnock(), HOUSE.includes(place), place); }
state.place = 'bedroom';
for (const what of ['moving', 'minigame', 'potty', 'scene', 'lara', 'dialogue', 'sheet']) assert.ok(!visits.canKnock([what]), `not during: ${what}`);
state.lara.activity = 'sleeping'; assert.ok(!visits.canKnock()); state.lara.activity = 'awake';
state.job.on = true; assert.ok(visits.canKnock() && !visits.next().includes('grinch'), 'the Christmas job goes on: the others still come, the Grinch is busy');
state.job.turned = true; assert.ok(!visits.canKnock(), 'the lounge scene comes first');
state.job.done = true; at(17.5 * 60); assert.ok(visits.canKnock() && visits.able('grinch'), 'after the job everybody comes again'); at(12 * 60); Object.assign(state.job, { on: false, turned: false, done: false });
friends.of('vox').questOn = true; const lounge = VISITORS.vox.quests.findIndex((q) => q.need.visit === 'lounge'); friends.of('vox').quest = lounge;
assert.ok(lounge >= 0 && !visits.able('vox'), 'his own scene in the lounge comes first');

// 3. How often: one knock a game day, answered or not; about one an hour of free time; none while somebody is here.
start();
assert.equal(visits.roll(0), null, 'no time went by'); assert.equal(visits.roll(5, ['minigame'], () => 0), null);
assert.equal(visits.roll(5, [], () => 0.999), null, 'not every time');
assert.ok(visits.roll(5, [], () => 0)); assert.ok(!visits.canKnock(), 'only one a day'); assert.equal(state.visits.now, null, 'nobody comes in by themselves');
state.clock.day++; assert.ok(visits.canKnock(), 'the next day again');
let minutes = 0; for (let i = 0; i < 400; i++) { start(); while (!visits.roll(0.5)) minutes += 0.5; } minutes /= 400;
assert.ok(minutes > V.every * 0.7 && minutes < V.every * 1.3, `a knock after about ${V.every} free minutes (${minutes.toFixed(1)})`);

// 4. Whoever she has not seen for longest comes first, and saying no costs nothing.
start(); at(17.5 * 60);
const evening = visits.next(); assert.ok(evening.length > 2);
for (const id of evening) friends.of(id).talkDay = 9;
friends.of(evening[1]).talkDay = 3; assert.deepEqual(visits.next(), [evening[1]]);
const before = JSON.stringify([state.friends, state.lara.needs, state.daddy]);
assert.equal(visits.roll(60, [], () => 0), evening[1]);
assert.equal(JSON.stringify([state.friends, state.lara.needs, state.daddy]), before, 'an unanswered knock changes nothing');
state.clock.day++; assert.ok(!visits.next().includes(evening[1]), 'somebody else tomorrow');
const came = new Set(); start(); for (let d = 5; d < 60; d++) { state.clock.day = d; at([11, 13, 15, 17.5, 19][d % 5] * 60); const id = visits.roll(1e4, [], Math.random); if (id) came.add(id); }
assert.deepEqual([...came].sort(), [...ids].sort(), 'everybody gets a turn');

// 5. The visit: they are at the house and nowhere else, for about an hour; friendship and fun once, no coins; two versions in turn.
for (const id of ids) {
  start(ids, 6); state.bakery.stars = 5;
  const def = VISITS[id], cast = def.versions[0].cast.map((c) => c.who), coins = state.daddy.coins, seen = [];
  assert.equal(def.versions.length, 2, `${id}: two versions`);
  for (let n = 0; n < 4; n++) {
    state.clock.day = 20 + n; at(mid(id)); state.place = def.room; state.lara.needs.fun = 40;
    visits.letIn(id);
    seen.push(visitNow().version.id);
    for (const who of cast) {
      assert.ok(atHome(who) && friends.here(who, def.room), `${who} is in the ${def.room}`);
      assert.equal(whereabouts.look(who), VISITORS[who].sprites[homeStand(who).sprite]);
      for (let m = 0; m < 1440; m += 30) { at(m); assert.ok(!guests.may(who), `${who} is not in town`); for (const place of Object.keys(ROOMS)) assert.equal(!!whereabouts.stand(who, place), place === def.room, `${who} in ${place}`); }
    }
    at(mid(id));
    const points = friends.of(id).points; visits.meet();
    assert.equal(friends.of(id).points, Math.min(100, points + V.points)); assert.equal(state.lara.needs.fun, 40 + V.fun);
    visits.meet(); assert.equal(state.lara.needs.fun, 40 + V.fun, 'once'); assert.equal(state.daddy.coins, coins, 'no coins');
    at(mid(id) + V.stay - 1); assert.ok(!visits.over()); at(mid(id) + V.stay); assert.ok(visits.over());
    assert.ok(!visits.canKnock(), 'nobody else knocks meanwhile');
    over.length = 0; visits.end();
    assert.deepEqual(over, [{ id, why: 'time', note: visitsNote(id, n) }]); assert.ok(!atHome(id) && !visitNow());
  }
  assert.deepEqual(seen, [def.versions[0].id, def.versions[1].id, def.versions[0].id, def.versions[1].id]);
  assert.ok(cast.every((who) => !whereabouts.at(who).visit), 'back to their own day');
}
function visitsNote(id, n) { const { note } = VISITS[id].versions[n % 2]; assert.ok(note && !note.includes('\n')); return note; }

// 6. Leaving: another room of the house is fine, leaving the house ends it nicely; so does closing the game for longer.
start(); visits.letIn('gojo');
for (const room of HOUSE) { state.place = room; bus.emit('place:changed', room); assert.ok(visitNow(), room); }
over.length = 0; state.place = 'park'; bus.emit('place:changed', 'park'); assert.equal(over[0].why, 'left'); assert.ok(!visitNow());
start(); visits.letIn('vox'); at(17.5 * 60 + V.stay + 5); over.length = 0; visits.init(); assert.equal(over[0].why, 'away'); assert.ok(!visitNow());

// 7. The potty: whoever is in that room gets out of the way at once, for good; elsewhere nobody has to.
for (const id of ids) VISITS[id].versions.forEach((v, n) => {
  assert.equal(!!v.way, VISITS[id].room === 'bathroom', `${v.id}: only the bathroom needs a way`);
  start(); at(mid(id)); visits.of(id).n = n; visits.letIn(id);
  assert.equal(visits.makeWay(), !!v.way); assert.equal(visits.makeWay(), false);
  if (v.way) assert.deepEqual(whereabouts.stand(id, 'bathroom').spot, v.way.at);
});

// 8. Nothing is blocked. Painted pieces, furniture and exits stay mostly free to tap; the thing to tap is free, on screen, and is never the fridge, the bed, the potty or the bath.
const upright = (b, x, y) => { if (!b.lean) return [x, y]; const a = (-b.lean * Math.PI) / 180, [cx, cy] = b.feet; return [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]; };   // into the picture of someone who leans over
const share = (a, list) => { let n = 0, hit = 0; for (let i = 0.5; i < 24; i++) for (let j = 0.5; j < 24; j++) { n++; const x = a.x0 + ((a.x1 - a.x0) * i) / 24, y = a.y0 + ((a.y1 - a.y0) * j) / 24; if (list.some((b) => { const [px, py] = upright(b, x, y); return px > b.x0 && px < b.x1 && py > b.y0 && py < b.y1; })) hit++; } return hit / n; };
const pic = (k) => { const [g, ...r] = k.split('/'); return manifest[g][r.join('/')]; };
replaceState(freshState());
const bad = [];
for (const [id, def] of Object.entries(VISITS)) for (const v of def.versions) {
  const room = ROOMS[def.room], items = placeItems(manifest, def.room).filter((i) => i.tap && i.kind !== 'visitor'), f = room.floor;
  for (const [sid, slot] of Object.entries(room.slots)) if (slot.type === 'friend') for (const p of Object.values(FURNITURE)) if (p.slot === 'friend') items.push({ kind: 'corner', id: `${sid} ${p.name}`, box: pieceBox(manifest, room, slot, p) });
  const thing = (at, img, up = 0) => { const m = pic(img), h = v.thing.size * laraH(room, at[1]), w = (h * m.w) / m.h; return { x0: at[0] - w / 2, x1: at[0] + w / 2, y0: at[1] - up - h, y1: at[1] - up }; };
  const steps = v.thing.img ? v.thing.taps.flat().map((s) => s.thing).filter(Boolean) : [], things = v.thing.img ? [v.thing.at, ...steps.map((s) => s.to).filter(Boolean)].flatMap((p) => [v.thing.img, ...steps.map((s) => s.img).filter(Boolean)].map((img) => thing(p, img, v.thing.hover))) : [];
  assert.ok(!['fridge', 'toilet', 'tub', 'sink', 'stove'].includes(v.thing.painted) && (v.thing.img || room.painted[v.thing.painted]), `${v.id}: its thing`);
  const spots = [v.cast.map((c) => ({ ...c, name: 'there' })), ...(v.tour || []).map((t) => [{ who: v.cast[0].who, ...t, name: `tour ${t.at}` }]), ...(v.way ? [[{ who: v.cast[0].who, ...v.way, name: 'aside' }]] : [])];
  for (const cast of spots) {
    const people = cast.map((c) => ({ ...visitorBox(manifest, room, c.who, c.at, c.sprite), lean: c.lean, feet: c.at })), all = [...people, ...things.slice(0, 1)], name = `${v.id} (${cast[0].name})`;
    for (const it of items) {
      const lid = it.id === 'toilet' && v.way && cast[0].name === 'there', most = /corner|flat/.test(it.kind) ? 0.5 : ['prop', 'exit', 'door'].includes(it.kind) ? 0.25 : 0.4, got = share(it.box, all);
      if (!lid && got > most) bad.push(`${name} covers ${Math.round(got * 100)}% of ${it.kind} ${it.id}`);
    }
    for (const [x, y] of cast.filter((c) => !c.up).map((c) => c.at)) if (x < f.left || x > f.right || y < f.top || y > f.bottom) bad.push(`${name}: not on the floor (${x}, ${y})`);
    for (const t of things) if (share(t, people) > 0.3) bad.push(`${name}: stands in front of the thing (${Math.round(share(t, people) * 100)}%)`);
    for (const [w, h] of SAFE.phones) {
      const view = viewOf(room, w, h), half = Math.min(view.halfW, 360), cy = camY(view, Math.min(f.bottom, Math.max(f.top, cast[0].at[1] + 10))), px = (y) => ((y - cy) * view.zoom + view.H / 2) * (h / view.H);
      for (const b of all) if (b.x0 < 360 - half || b.x1 > 360 + half || px(b.y0) < bars(view).top || px(b.y1) > bars(view).bottom) bad.push(`${name}: off the screen or under a bar on ${w}x${h} (x ${Math.round(b.x0)}..${Math.round(b.x1)})`);
    }
  }
  for (const t of things) for (const it of items) if (it.kind === 'prop' && share(t, [it.box]) > 0.15) bad.push(`${v.id}: its thing lies in ${it.id}`);
  const [x, y] = WAYS_IN[def.room]; assert.ok(x >= f.left && y >= f.top && y <= f.bottom, `way in ${def.room}`);
}
assert.deepEqual(bad, []);

// 9. They notice things: only what is there, two lines a thing, never the same one twice in a row.
start(ids, 6); state.place = 'park'; state.lara.needs.hygiene = 90; state.clock.day = 30;
for (const who of Object.keys(NOTICES)) assert.deepEqual(notices.sees(who), [], who);
state.lara.needs.hygiene = 20; for (const who of Object.keys(NOTICES)) assert.deepEqual(notices.sees(who), ['dirty'], who);
for (const who of Object.keys(NOTICES)) { let last = null; for (let i = 0; i < 12; i++) { const l = notices.line(who, () => 0.1); assert.ok(l && l !== last, `${who}: ${l}`); last = l; } }
assert.equal(notices.line('gojo', () => 0.99), null, 'only now and then');
state.lara.needs.hygiene = 90; bus.emit('skill:up', { id: 'jump', level: 2 }); assert.deepEqual(notices.sees('jax'), ['trick']); state.clock.day += 3; assert.deepEqual(notices.sees('jax'), [], 'old news');
bus.emit('cup:won', {}); assert.deepEqual(notices.sees('jax'), ['cup']); state.clock.day += 9; assert.deepEqual(notices.sees('jax'), []);
state.cups = { jump: { [Object.keys((await import('../src/data/cups.js')).CUPS)[0]]: { best: 3, runs: 1, prize: true } } }; state.place = 'lounge'; assert.deepEqual(notices.sees('jax'), ['cup'], 'her cups stand on the shelf'); state.place = 'park';
for (const p of presents.list) {
  start(ids, 6, 30); state.place = 'park'; state.lara.needs.hygiene = 90; state.bag[p.bag].push(p.id);
  if (p.bag === 'furniture') state.home.lounge = { friend_left: p.id }; else state.lara.wear.head = p.id;
  assert.deepEqual(notices.sees(p.who), [p.bag === 'furniture' ? 'placed' : 'worn'], p.id);
  assert.ok(Object.keys(NOTICES).every((who) => who === p.who || !notices.sees(who).length), 'only whoever gave it');
}

// 10. Saves: a broken visit is mended, a stranger's goes, and one never lasts longer than an hour from now.
start(); state.visits = { day: 'x', who: { gojo: { asked: 3 }, nobody: {} }, now: { who: 'jax', v: 1, until: 1e9 } }; state.notices = { trick: null, cup: 4, said: [], last: null };
sanitize();
assert.deepEqual([state.visits.day, state.visits.who], [0, { gojo: { asked: 3, seen: 0, n: 0 } }]);
assert.deepEqual(state.visits.now, { who: 'jax', v: 1, until: 10 * 1440 + 17.5 * 60 + V.stay, met: false, way: false });
assert.deepEqual(state.notices, { trick: 0, cup: 4, said: {}, last: {} });
state.visits.now = { who: 'nobody', v: 0, until: 5 }; sanitize(); assert.equal(state.visits.now, null);

console.log('Visits test passed.');
