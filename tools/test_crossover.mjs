// The friends and each other on paper: which chat comes when, when a little scene may play, and that nothing hangs on any of it. Plain Node: `node tools/test_crossover.mjs`. Run after touching data/strolls.js CHATS,
// data/crossScenes.js, systems/crossover.js, whereabouts.js or timetables.js. The scenes by taps: tools/test_crossover_play.mjs.
import assert from 'node:assert/strict';
import manifest from '../assets/manifest.js';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { state } = await import('../src/core/state.js');
const { bus } = await import('../src/core/bus.js');
const { crossover } = await import('../src/systems/crossover.js');
const { bigScenes } = await import('../src/systems/bigScenes.js');
const { friends } = await import('../src/systems/friends.js');
const { whereabouts } = await import('../src/systems/whereabouts.js');
const { seasons } = await import('../src/systems/seasons.js');
const { places } = await import('../src/systems/places.js');
const { CROSS, CROSS_SCENES } = await import('../src/data/crossScenes.js');
const { CHATS } = await import('../src/data/strolls.js');
const { VISITORS } = await import('../src/data/visitors.js');
const { ACTORS } = await import('../src/data/meetings.js');
const { personOf } = await import('../src/data/residents.js');
const { ROOMS } = await import('../src/data/rooms.js');

seasons.today = () => new Date(2027, 4, 1);
const IDS = Object.keys(CROSS_SCENES), ALL = Object.keys(VISITORS), blank = structuredClone(state);
/** Everybody is a friend with these points, every quest done, the whole world open. */
function world(points = 45, { quests = true, day = 12 } = {}) {
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, structuredClone(blank));
  for (const id of ALL) Object.assign(friends.of(id), { met: true, from: 0, points, quest: quests ? VISITORS[id].quests.length : 0, questOn: false });
  Object.assign(state.clock, { day, minutes: 720 });
  state.circus.story.n = 4; state.stories.seen = [];
  state.unlocked.rooms = [...new Set([...state.unlocked.rooms, ...Object.keys(ROOMS)])];
}
const at = (day, minutes) => Object.assign(state.clock, { day, minutes });
/** The first moment from this day on at which a scene can begin somewhere: { id, day, minutes }. */
function next(day, days = 6, only = IDS) {
  for (let d = day; d < day + days; d++) for (let m = 0; m < 1440; m += 15) { at(d, m); for (const place of ['park', 'circus_stage']) { const id = crossover.due(place); if (id && only.includes(id)) return { id, day: d, minutes: m, place }; } }
  return null;
}

// ---- 1. the chats (that their people really meet: tools/test_whereabouts.mjs) ----
world();
assert.equal(new Set(CHATS.map((c) => JSON.stringify(c))).size, CHATS.length, 'no chat twice');
const firm = ['gojo', 'mahito'], own = CHATS.filter((c) => c.every(([w]) => firm.includes(w)));
assert.ok(own.length >= 6);
for (let round = 0; round < 3; round++) {
  const heard = own.map(() => crossover.chat(firm));
  assert.equal(new Set(heard).size, own.length, 'every chat of the two once before one comes again');
}
let last = null;
for (let i = 0; i < 400; i++) { const c = crossover.chat(firm); assert.notEqual(c, last, 'never the same twice running'); last = c; }
assert.equal(crossover.chat(['gojo']), null); assert.equal(crossover.chat([]), null);
for (let i = 0; i < 200; i++) assert.ok(crossover.chat(['jax', 'pomni', 'mahito']).every(([w]) => ['jax', 'pomni', 'mahito'].includes(w)), 'only those who are there');

// ---- 2. the scenes on paper: people, pictures, places ----
for (const [id, s] of Object.entries(CROSS_SCENES)) {
  const there = new Set(), cast = crossover.cast(id);
  assert.ok(s.title && s.note?.length === 2, `${id}: a diary page`); assert.ok(ROOMS[s.place], `${id}: a place`);
  for (const step of s.steps) {
    const who = step.actor || step.sprite?.actor || step.move || step.leave || step.tumble || step.bonk || step.mime;
    if (step.actor) { there.add(who); assert.ok(personOf(who) ? cast.includes(who) || step.if === 'residents' : ACTORS[who], `${id}: ${who} is in the cast`); } else if (who) assert.ok(there.has(who), `${id}: ${who} is there`);
    const pic = step.actor ? step.sprite : step.sprite?.name;
    if (pic) assert.ok((personOf(who) || ACTORS[who]).sprites[pic], `${id}: ${who} has the picture "${pic}"`);
    if (step.leave) there.delete(who);
    if (step.say) assert.ok(cast.includes(step.say) || step.if === 'residents', `${id}: ${step.say} has the word`);
    for (const key of [step.held, step.fx && `fx/${step.fx}`].filter(Boolean)) { const [g, n] = key.split('/'); assert.ok(manifest[g][n], `${id}: ${key}`); }
  }
  assert.ok(s.steps.some((x) => x.bark || x.trail), `${id}: something for Lara to do`);
  for (const who of s.over) assert.ok(s.steps.some((x) => x.leave === who) || !s.steps.some((x) => x.actor === who), `${id}: ${who} goes home again`);
}

// ---- 3. when they play: one a day, in the end all of them, each once ----
world(85); state.stories.seen = ['gojo_quiet', 'mahito_perfect', 'vox_duet', 'pierrot_day', 'smg4_final', 'pomni_exit', 'jax_nice', 'grinch_hat'].filter(Boolean);
for (const who of ALL) for (let id = bigScenes.next(who); id; id = bigScenes.next(who)) state.stories.seen.push(id);
let day = 12; const order = [];
while (order.length < IDS.length) {
  const n = next(day); assert.ok(n, `from day ${day} on nothing plays, still to come: ${IDS.filter((x) => !crossover.seen(x))}`);
  at(n.day, n.minutes); assert.ok(crossover.free(n.id));
  crossover.finish(n.id); order.push(n.id);
  for (let m = 0; m < 1440; m += 15) { at(n.day, m); for (const p of ['park', 'circus_stage']) assert.equal(crossover.due(p), null, 'one a day'); }
  day = n.day + 1;
}
assert.deepEqual([...order].sort(), [...IDS].sort()); assert.equal(next(day), null, 'each once');
assert.ok(order.indexOf('eyes_on_you') < order.indexOf('eyes_shut'));
// how many minutes a day each of them can begin (over the three day plans)
for (const id of IDS) {
  state.cross = { day: 0, seen: IDS.filter((x) => x !== id), heard: {} };
  let open = 0; for (let d = 30; d < 33; d++) for (let m = 0; m < 1440; m += 15) { at(d, m); if (crossover.due(CROSS_SCENES[id].place) === id) open += 15; }
  if (process.env.WHY) console.log(id, open / 3, 'minutes a day');
  assert.ok(open >= 180, `${id}: only ${open} minutes in three days`);
}

// ---- 4. what it waits for ----
const all = (days = 6) => { const got = new Set(); for (let d = state.clock.day, i = 0; i < days; i++) for (let m = 0; m < 1440; m += 15) { at(d + i, m); for (const p of ['park', 'circus_stage']) { const id = crossover.due(p); if (id) got.add(id); } } return got; };
world(39); assert.equal(all().size, 0, 'four hearts first');
world(45, { day: 1 }); assert.equal(all(6).size, 0, 'not before day 7'); world(45, { day: CROSS.day }); assert.ok(all().size > 0);
world(45, { quests: false }); assert.equal(all().size, 0, 'a "!" comes first');
world(45); friends.of('vox').met = false; { const got = all(); assert.ok(!got.has('two_directors') && !got.has('one_bow') && got.size > 0, 'nobody she has not met'); }
world(45); state.cross.seen = ['eyes_on_you']; assert.ok(!all().has('eyes_shut'), 'the second part waits for his 8-heart scene');
world(45); friends.of('gojo').quest = VISITORS.gojo.quests.length - 1; friends.of('gojo').questOn = true; friends.of('gojo').count = 0; assert.ok(!all().has('eyes_on_you'), 'after “Nobody touches me”');
world(85); assert.equal([...all()].length, 0, 'a 💗 comes first');

// ---- 5. extra fun only: nothing else in the save moves, and the whole of it can be missed ----
world(45);
for (const id of IDS) {
  const before = structuredClone(state), said = [];
  const offs = ['coins:changed', 'friend:heart', 'quest:done', 'card:found'].map((e) => bus.on(e, () => said.push(e)));
  crossover.finish(id); crossover.chat(ALL); crossover.steps(id); offs.forEach((off) => off());
  const after = structuredClone(state); delete before.cross; delete after.cross; assert.equal(after.stories.day, state.clock.day, 'today’s big moment'); delete before.stories.day; delete after.stories.day;
  assert.deepEqual(after, before, `${id}: only its own page changes`); assert.deepEqual(said, []);
}

// ---- 6. nobody in two places while one plays, and the Map and the doors say the same ----
world(45); at(12, 13 * 60 + 30);
const twice = () => ALL.filter((id) => Object.keys(ROOMS).filter((p) => friends.here(id, p)).length > 1);
for (const id of IDS) {
  const { place } = CROSS_SCENES[id], was = Object.fromEntries(ALL.map((who) => [who, whereabouts.at(who)?.zone]));
  whereabouts.comeOver(crossover.cast(id), place);
  for (const who of crossover.cast(id)) assert.ok(whereabouts.in(who, place) && whereabouts.words(who).includes(ROOMS[place].name), `${id}: ${who} is there on the Map too`);
  assert.deepEqual(twice(), []); for (const who of ALL) if (!crossover.cast(id).includes(who)) assert.equal(whereabouts.at(who)?.zone, was[who]);
  whereabouts.comeOver(null); for (const who of ALL) assert.equal(whereabouts.at(who)?.zone, was[who], `${id}: then everybody goes on with their day`);
}
whereabouts.comeOver(['vox'], 'circus_stage'); assert.match(whereabouts.note('lara_live')?.who || '', /Vox/, 'a note on his door'); whereabouts.comeOver(null);
assert.ok(places.open('circus_stage'));
console.log(`Crossover OK: ${CHATS.length} chats, none twice before the rest; ${IDS.length} little scenes, one a day (${order.join(', ')}), and nothing hangs on them.`);
