// Where everybody is (data/timetables.js, systems/whereabouts.js) and where they stand and walk (systems/strollPlan.js): plain Node, about 20 seconds: `node tools/test_whereabouts.mjs`.
// Run after touching timetables, visitors, zones (park, town), layout or strolls. 30 game days with nothing, something and everything open, on ordinary days and at Christmas: everybody she
// knows is there every day and by daylight, nobody is in two places, never more than MOST in one, their own places are lived in, and nobody stands on or walks through anything.
import assert from 'node:assert/strict';
const { state, freshState, replaceState } = await import('../src/core/state.js');
const manifest = (await import('../assets/manifest.js')).default;
const { VISITORS, FRIENDSHIP } = await import('../src/data/visitors.js');
const { TIMETABLES, SEASON_TIMES, PLANS, MOST, TOWN_HOURS, AWAY } = await import('../src/data/timetables.js');
const { STROLL, WORDS, CHATS } = await import('../src/data/strolls.js');
const { ROOMS } = await import('../src/data/rooms.js');
const { ZONES } = await import('../src/data/zones.js');
const { BAKERY } = await import('../src/data/bakery.js');
const { GUESTS } = await import('../src/data/guests.js');
const { GROUP_EVENTS } = await import('../src/data/groupEvents.js');
const { MEETINGS } = await import('../src/data/meetings.js');
const { VISITORS: FIT } = await import('../src/data/roomFit.js');
const { whereabouts } = await import('../src/systems/whereabouts.js');
const { friends } = await import('../src/systems/friends.js');
const { guests } = await import('../src/systems/guests.js');
const { places } = await import('../src/systems/places.js');
const { seasons } = await import('../src/systems/seasons.js');
const { StrollPlan } = await import('../src/systems/strollPlan.js');
const { standing, decorateOptions, placeItems } = await import('../src/core/layout.js');

const ids = Object.keys(VISITORS), STEP = 30, LIGHT = [420, 1140];
const SUMMER = new Date(2026, 5, 1), XMAS = new Date(2026, 11, 24);
const meet = (id, hearts, quest = 0) => { state.friends[id] = { points: hearts * FRIENDSHIP.perHeart, met: true, from: 0, quest }; };
/** A save where everybody has so many hearts, the bakery so many stars, and every quest is done or none. */
function world(hearts, stars, done) {
  replaceState(freshState());
  for (const id of ids) meet(id, hearts, done ? (VISITORS[id].quests || []).length : 0);
  state.bakery.stars = stars;
  for (const s of Object.keys(state.skills)) state.skills[s] = { level: done ? 5 : 1, xp: 0 };
  state.meetings.done = Object.keys(MEETINGS); state.clock.day = 30;
  if (!places.open(VISITORS.pomni.zone)) { delete state.friends.pomni; delete state.friends.jax; } else state.unlocked.rooms.push(VISITORS.pomni.zone);   // she meets them there
}
const known = () => ids.filter((id) => whereabouts.about(id));
const WORLDS = { 'just met': [0, 0, false], 'two hearts': [2, 1, false], 'the bakery runs': [3, 3, false], 'all but their places': [6, 5, false], 'everything': [10, 5, true] };

// ---- the tables ----
for (const id of ids) {
  assert.ok(TIMETABLES[id], `${id} has a timetable`);
  for (const [name, blocks] of [...PLANS.map((p) => [p, TIMETABLES[id][p]]), ...Object.values(SEASON_TIMES).filter((t) => t[id]).map((t) => ['season', t[id]])]) {
    assert.equal(blocks[0][0], 0, `${id} ${name} starts at midnight`);
    blocks.forEach(([h, where], i) => { assert.ok(!i || h > blocks[i - 1][0], `${id} ${name}: the hours go up`); assert.ok(['own', 'park', 'town', 'noodle', 'away'].includes(where), `${id} ${name}: ${where}`); });
    assert.ok(!blocks.some((b) => ['town', 'noodle'].includes(b[1])) || GUESTS[id], `${id} never comes to town`);
    assert.ok(!blocks.some((b) => b[1] === 'away') || AWAY[id], `${id}: words for being away`);
  }
}

// ---- everybody who may want to be served: long enough in town while the bakery is open, and at the hour their own words name ----
const [opens, shuts] = BAKERY.hours.map((m) => m / 60);
const SAID = { gojo_secret: [19, 21], mahito_shapes: [10, 12], mahito_cake: [10, 12], vox_friend: [21, 24], smg4_pasta: [9, 11], jax_shift: [12, 16] };   // "between seven and nine tonight", "before noon", "after nine tonight"…
for (const id of ids) for (const q of VISITORS[id].quests || []) if (q.need.serve !== undefined || q.need.craft !== undefined) for (const plan of PLANS) {
  const t = TIMETABLES[id][plan], stays = t.map(([h, where], i) => [where, Math.max(h, opens), Math.min(t[i + 1]?.[0] ?? 24, shuts)]).filter(([where]) => where === 'town');
  assert.ok(stays.some(([, a, b]) => b - a >= TOWN_HOURS), `${id}, plan ${plan}: less than ${TOWN_HOURS} hours in town while the bakery is open`);
  if (SAID[q.id]) assert.ok(stays.some(([, a, b]) => a <= SAID[q.id][0] && b >= SAID[q.id][1]), `${q.id}, plan ${plan}: not there when they said`);
}

// ---- 30 days ----
const seen = {};   // place → the sets of friends that were there together
const together = new Set();
for (const [season, day] of [['summer', SUMMER], ['christmas', XMAS]]) for (const [name, w] of Object.entries(WORLDS)) {
  seasons.today = () => day;
  world(...w);
  const homes = {};
  for (let d = 1; d <= 30; d++) {
    const found = Object.fromEntries(ids.map((id) => [id, 0])), light = { ...found };
    for (let m = 0; m < 1440; m += STEP) {
      state.clock.day = d; state.clock.minutes = m;
      const where = {};
      for (const id of known()) {
        const at = whereabouts.at(id), spots = Object.keys(ROOMS).filter((p) => friends.here(id, p));
        assert.ok(at, `${id} is somewhere`);
        assert.ok(spots.length <= 1, `${name}, day ${d} ${m / 60}:00: ${id} is in ${spots}`);
        assert.equal(at.zone, spots[0] ?? null);
        if (!at.zone) { assert.ok(['home', 'away'].includes(at.why)); continue; }
        assert.ok(at.zone === 'park' || places.open(at.zone) || (at.zone === 'town' && guests.earned(id)) || at.zone === 'circus_gate', `${id} is in ${at.zone}, which is shut`);
        if (GUESTS[id]) assert.equal(guests.may(id), at.zone === 'town' && !at.noodle);
        (where[at.zone] ||= []).push(id);
        found[id] += STEP; if (m >= LIGHT[0] && m < LIGHT[1]) light[id] += STEP;
        if (at.zone === VISITORS[id].den?.zone) homes[id] = (homes[id] || 0) + (m >= LIGHT[0] && m < LIGHT[1] ? STEP : 0);
      }
      for (const [place, who] of Object.entries(where)) {
        assert.ok(who.length <= MOST, `${season}, ${name}, day ${d} ${m / 60}:00: ${who} are all in ${place}`);
        if (ZONES[place].stroll) (seen[place] ||= new Set()).add(who.sort().join());
        for (const a of who) for (const b of who) if (a !== b) together.add(`${a}+${b}`);
      }
    }
    for (const id of known()) assert.ok(found[id] >= 120, `${season}, ${name}, day ${d}: ${id} can only be found for ${found[id]} minutes`);
    if (name === 'everything' && d <= 3) for (const id of ids) assert.ok(light[id] >= 180, `${season}, day ${d}: ${id} by daylight only ${light[id]} minutes`);
  }
  // their own places: a good part of every day, by daylight too
  for (const id of ids) if (VISITORS[id].den && places.open(VISITORS[id].den.zone) && VISITORS[id].den.zone !== 'park') assert.ok(homes[id] / 30 >= 180, `${season}, ${name}: ${id} is at home only ${homes[id] / 30} minutes of a day’s light`);
}
for (const c of CHATS) for (const [who] of c) for (const [other] of c) if (who !== other) assert.ok(together.has(`${who}+${other}`), `${who} and ${other} have a chat but never meet`);
for (const id of ids) assert.ok(WORDS[id]?.length >= 4, `${id} has words for a walk`);

// ---- at Lara's house, and walking along to their game ----
seasons.today = () => SUMMER; world(10, 5, true); state.clock.day = 1; state.clock.minutes = 9 * 60 + 30;
assert.ok(whereabouts.in('gojo', 'park')); assert.ok(whereabouts.in('vox', 'lara_live'));
state.place = 'park'; whereabouts.takeAlong('gojo', 'gojo_academy');
assert.ok(whereabouts.in('gojo', 'gojo_academy') && !whereabouts.in('gojo', 'park'), 'he comes along');
state.place = 'gojo_academy'; state.clock.minutes += 90; assert.ok(whereabouts.in('gojo', 'gojo_academy'), 'and stays while she is there');
const { bus } = await import('../src/core/bus.js');
state.place = 'park'; bus.emit('place:changed', 'park'); assert.ok(whereabouts.in('gojo', 'park'), 'then he goes back to his day');

// ---- the note on a door ----
state.clock.minutes = 9 * 60 + 30;
const n = whereabouts.note('gojo_academy'); assert.match(n.who, /Gojo is in the park/); assert.equal(n.back, 'Back at 13:00');
assert.equal(whereabouts.note('lara_live'), null, 'Vox is in: no note');
state.clock.minutes = 15 * 60 + 30; assert.match(whereabouts.note('circus_gate').who, /Pomni and Jax are in town/);
state.clock.minutes = 23 * 60; assert.match(whereabouts.note('circus_stage').who, /Pierrot is asleep backstage/); assert.equal(whereabouts.note('circus_stage').back, 'Back at 9:00');

// ---- nobody on or in anything: every group that can be there, every Decorate pick, with the crack, the lost things and the marks that may come up ----
let shown = 0, walks = 0, tight = 0, seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const waiting = {};   // place → a crack and every "!" that can wait there, all at once
const extrasOf = (place) => {
  const items = placeItems(manifest, place), cracks = items.filter((i) => i.kind === 'dig').map((i) => [i.box]), finds = {};
  for (const i of items.filter((x) => x.kind === 'find')) (finds[i.id.split(' ')[0].split(':')[0]] ||= []).push(i.box);
  const marks = Object.values(GROUP_EVENTS).filter((e) => e.place === place).map((e) => [{ x0: e.mark[0] - 46, x1: e.mark[0] + 46, y0: e.mark[1] - 150, y1: e.mark[1] + 20 }]);
  waiting[place] = [...(cracks[0] || []), ...[...Object.values(MEETINGS).filter((m) => m.trigger.zone === place && !m.trigger.prop).map((m) => m.at), ...Object.values(GROUP_EVENTS).filter((e) => e.place === place).map((e) => e.mark)]
    .map(([x, y]) => ({ x0: x - 46, x1: x + 46, y0: y - 150, y1: y + 20, soft: true }))];
  return [[], ...cracks, ...Object.values(finds), ...marks, [...(cracks[0] || []), ...(Object.values(finds)[0] || []), ...(marks[0] || [])]];
};
for (const [place, groups] of Object.entries(seen)) {
  const picks = [{}, ...decorateOptions(place).map((o) => ({ [o.slotId]: o.pieceId }))], extras = extrasOf(place);
  for (const size of [FIT.size.base, FIT.size.max]) for (const pick of size === FIT.size.max ? picks : [{}]) {
    const plan = new StrollPlan(standing(manifest, place, pick, size));
    for (const who of [...groups].map((g) => g.split(','))) assert.equal(Object.keys(plan.arrange(who, {}, waiting[place], random)).length, who.length, `${place}, size ${size}: somebody of ${who} stays out while "!" marks wait`);
    for (const who of [...groups].map((g) => g.split(','))) for (const more of extras) {
      let at = plan.arrange(who, {}, more, random);
      assert.equal(Object.keys(at).length, who.length, `${place}, size ${size}, ${JSON.stringify(pick)}: no room for ${who} together (only ${Object.keys(at)})`);
      if (size <= FIT.size.base) assert.equal(plan.close, 0, `${place}: ${who} stand in front of each other at the normal size`);
      if (plan.close) tight++;
      shown++;
      for (let i = 0; i < 4; i++) {   // some walks: after each, everybody still stands clear
        const id = who[Math.floor(random() * who.length)], others = Object.entries(at).filter(([o]) => o !== id).map(([o, spot]) => ({ id: o, spot })), to = plan.next(id, at[id], others, more, random);
        if (!to) continue;
        walks++;
        at = { ...at, [id]: to };
        for (const [a, spot] of Object.entries(at)) assert.ok(plan.fine(a, spot, Object.entries(at).filter(([o]) => o !== a).map(([o, s]) => ({ id: o, spot: s })), more));
      }
    }
  }
}
assert.ok(walks > shown, 'they really walk about');
console.log(`Whereabouts: 30 days in ${Object.keys(WORLDS).length * 2} worlds, ${shown} groups in the park and in town (${walks} walks), all fine (${tight} close together at the biggest Visitor size).`);
