// The guidance (data/nextSteps.js, systems/nextSteps.js, systems/wayTo.js) on paper: whole games of a keen and a calm player, asked again and again what the hints say and where they lead. Every hint leads
// somewhere, or says when; what is waiting comes first; none stays first for more than two days; every locked place knows what opens it. The screen part: tools/test_guide_play.mjs. `node tools/test_guide.mjs [games]`
import assert from 'node:assert/strict';
import { playGame } from './play_days.mjs';
const load = (p) => import(`../src/${p}`);
const { state, freshState, replaceState } = await load('core/state.js'), { nextSteps, guide } = await load('systems/nextSteps.js'), { wayTo, keyOf, ready, GO } = await load('systems/wayTo.js');
const { ROOMS } = await load('data/rooms.js'), { places } = await load('systems/places.js'), { NEXT } = await load('data/nextSteps.js'), { friends } = await load('systems/friends.js'), { bus } = await load('core/bus.js');
const games = +(process.argv[2] || 6);
let asked = 0, waits = 0, slowest = 0;
const first = {}, seen = new Set();
const look = (who) => {
  const t = performance.now(), list = nextSteps();
  slowest = Math.max(slowest, performance.now() - t);
  asked++;
  assert.ok(list.length <= NEXT.show && list.length > 0, `${who}: ${list.length} hints on day ${state.clock.day}`);
  for (const h of list) {
    seen.add(h.id);
    assert.ok(h.short && h.short.length <= 48 && !/[{}]|undefined|null/.test(h.short + h.text), `${who}: ${h.id}: ${h.short} / ${h.text}`);
    if (h.waits) continue;
    assert.ok(h.way, `${who}: ${h.id} leads nowhere on day ${state.clock.day} at ${Math.round(state.clock.minutes)}`);
    assert.ok(h.way.open || ROOMS[h.way.to], `${h.id}: ${JSON.stringify(h.way)}`);
    if (h.way.shut !== undefined) assert.ok(h.way.shut, h.id);
    if (h.way.from) { waits++; assert.ok(h.when, h.id); assert.ok(h.way.from < 3 * 1440, `${h.id}: ${h.way.from}`); }
  }
  // something waiting that can be had now is never told after a thing of the story
  const main = list.findIndex((h) => h.main);   // the day's main thing (systems/chapter.js) goes first whatever it is, or second while it waits for hours
  assert.ok(main < 2, `${who}: the main thing stands at ${main}`);
  if (main >= 0) return;
  const order = list.filter((h) => h.id !== 'evening').slice(0, 2).map((h) => (h.now && ready(h.way) ? 0 : ready(h.way) || h.way?.open ? 1 : 2));
  if (order.length > 1 && order[0] > order[1] && !Object.values(state.guide.lead).some(([n]) => n >= NEXT.stale)) assert.fail(`${who}: ${list.map((h) => h.id)} ${order}`);
  const top = `${list[0].today ? 'today:' : ''}${list[0].id}`, day = state.clock.day, was = first[who] ||= { id: null, days: new Set() };
  guide.leads(list[0]);
  if (was.id !== top) first[who] = { id: top, days: new Set([day]) }; else { was.days.add(day); assert.ok(was.days.size <= NEXT.stale || list.length < 2 || nextSteps().length < 2 || lonely(), `${who}: "${top}" first for ${was.days.size} days (${list.map((h) => h.id)})`); }
};
const lonely = () => Object.values(state.guide.lead).filter(([n]) => n >= NEXT.stale).length > 1 || nextSteps().slice(0, 2).some((h) => h.waits);
const asking = (who) => { let last = ''; return bus.on('place:changed', () => { const at = `${state.clock.day}:${Math.floor(state.clock.minutes / 45)}:${state.place}`; if (at !== last) { last = at; look(who); } }); };
for (const kind of ['keen', 'calm']) for (let i = 0; i < games; i++) { const off = asking(`${kind} ${i}`); try { playGame(kind, 24); } finally { off(); } }
console.log(`${asked} looks in ${games * 2} games, ${seen.size} different hints, ${waits} that say when, slowest ${slowest.toFixed(1)} ms`);

// every shut place says what opens it, and that key leads somewhere
replaceState(freshState());
for (const day of [1, 2, 3, 9]) for (const id of Object.keys(ROOMS)) {
  state.clock.day = day;
  if (places.open(id)) continue;
  const key = keyOf(id);
  if (!key) { assert.ok(ROOMS[id].opens.day || ROOMS[id].opens.hours || ROOMS[id].opens.place, id); continue; }
  assert.ok(GO.includes(Object.keys(key)[0]) && wayTo(key), `${id}: ${JSON.stringify(key)}`);
}
// the first ten minutes: one thing after another, whatever else there is
replaceState(freshState());
const order = [];
for (const done of [() => { state.stats.pets = 1; }, () => { state.guide.fed = true; }, () => { state.skills.manners.level = 1; }, () => { state.skills.dig.level = 1; }, () => { state.stats.digs = 1; }]) { const h = guide.first(); order.push(h.id); assert.equal(nextSteps()[0].id, h.id); assert.ok(ready(h.way)); done(); }
assert.deepEqual([order, guide.first(), state.guide.first], [NEXT.first, null, false]);
assert.ok(!nextSteps().some((h) => NEXT.first.includes(h.id)));
// too sleepy for lessons, cups and shifts: the day's main thing asks for no strength and stays first, then the nap, and none of those before what she can still do
replaceState(freshState()); state.clock.day = 4; state.guide.first = false; state.lara.needs.energy = 20; state.skills.manners.level = 3; state.stats.digs = 2;
assert.deepEqual([nextSteps()[0].main, nextSteps()[1].id, nextSteps()[1].way.at], [true, 'sleepy', 'bed']);
assert.ok(!nextSteps().slice(0, 2).some((h) => h.trains || h.go?.cup || h.go?.shift), JSON.stringify(nextSteps().map((h) => h.id)));
// a quest leads to what it asks for, then back to whoever asked
replaceState(freshState()); state.clock.day = 6; state.guide.first = false;
Object.assign(friends.of('gojo'), { met: true, points: 5, questOn: true });
assert.equal(wayTo({ quest: 'gojo' }).pick, '[data-skill="jump"]'); state.skills.jump.level = 1;
assert.equal(wayTo({ quest: 'gojo' }).at, 'friend:gojo');
console.log('Guide OK');
process.exit(0);
