// Every quest of every friend, from being asked to its reward: it can start, be finished, pays once, survives closing and reopening at every step, and never blocks another one.
// Plain Node: `node tools/test_quests.mjs`. Run after touching quests (data/visitors.js, data/closeFriends.js), systems/friends.js, shiftJob.js, timetables or places.
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {} };   // systems/skills.js can start a minigame; the rules under test never do
const { state, freshState, replaceState } = await import('../src/core/state.js');
const { sanitize } = await import('../src/core/saveClean.js');
const { friends } = await import('../src/systems/friends.js');
const { bigScenes } = await import('../src/systems/bigScenes.js');
const { questBeats } = await import('../src/systems/questBeats.js');
const { bakery } = await import('../src/systems/bakery.js');
const { settle, initBakery } = await import('../src/systems/shiftPay.js');
const { curio } = await import('../src/systems/curio.js');
const { fridge } = await import('../src/systems/fridge.js');
const { skills } = await import('../src/systems/skills.js');
const { places } = await import('../src/systems/places.js');
const { whereabouts } = await import('../src/systems/whereabouts.js');
const { seasons } = await import('../src/systems/seasons.js');
const { VISITORS, FRIENDSHIP } = await import('../src/data/visitors.js');
const { jobHours } = await import('../src/systems/jobHours.js');
const { guests } = await import('../src/systems/guests.js');
const { MEETINGS } = await import('../src/data/meetings.js');
const { BIG_SCENES } = await import('../src/data/bigScenes.js');
const { GROUP_EVENTS } = await import('../src/data/groupEvents.js');
const { TURN } = await import('../src/data/presentJob.js');
const { LATER_QUESTS } = await import('../src/data/closeFriends.js');
const { CRAFTS } = await import('../src/data/shops.js');
const { ROOMS } = await import('../src/data/rooms.js');
const { FOODS } = await import('../src/data/food.js');

friends.init(); bigScenes.init(); initBakery();
const WHO = Object.keys(VISITORS).filter((id) => VISITORS[id].quests?.length);
const copy = (o) => JSON.parse(JSON.stringify(o));
/** The game is closed and opened again. */
const reopen = () => { replaceState(copy(state)); sanitize(); };
/** Everybody has just been met; the bakery is up and running. */
function world(day = 3) {
  replaceState(freshState());
  Object.assign(state.clock, { day, minutes: 10 * 60 });
  state.meetings.done = Object.keys(MEETINGS);
  Object.assign(state.bakery, { stars: 5, shifts: 9 });
  state.daddy.coins = 2000;
  state.shop.curio = true;
  for (const id of Object.keys(VISITORS)) Object.assign(friends.of(id), { met: true, from: 0, points: FRIENDSHIP.perHeart });
  friends.of('pierrot').points = 2 * FRIENDSHIP.perHeart;
  state.unlocked.rooms.push('circus_gate');   // the circus is open, or nobody had met Pomni and Jax
}
const HOUR = { gojo: 19.5, mahito: 11, pierrot: 15.5, smg4: 10, jax: 13, pomni: 15.5, vox: 21.5 };
/** A bakery shift worked well (or with one wrong tray). Returns who came. */
function shift(hour, { right = true, goose = true } = {}) {
  if (state.clock.minutes > hour * 60) state.clock.day++;
  state.clock.minutes = hour * 60;
  state.bakery.day = 0;
  const plan = bakery.plan();
  const served = plan.customers.map((c, i) => ({ who: c.who, guest: !!c.guest, flawless: right, right: right || i > 0, stars: right || i > 0 ? 3 : 1, coins: 5, tip: 0 }));
  settle(bakery, served, plan.customers.length, { goosed: goose && plan.surprise?.id === 'goose', late: plan.late });
  return plan.customers.filter((c) => c.guest).map((c) => c.who);
}
/** Do what a quest needs, one bit at a time, closing the game after each bit. */
const DO = {
  skill: (n) => { assert.ok(skills.cap(n.skill) >= n.level, `${n.skill} ${n.level} is within reach without a cup`); while (!skills.meets(n)) { skills.addXp(n.skill, 5); reopen(); } },
  give: (n) => { assert.ok(FOODS[n.give] && FOODS[n.give].kind !== 'treat' && fridge.price(n.give) > 0, `${n.give} is for sale`); fridge.add({ [n.give]: 1 }); },
  dig: (n) => { for (let i = 0; i < n.dig; i++) { state.stats.digs++; reopen(); for (let b; (b = questBeats.owed('park'));) { questBeats.seen(b.who); reopen(); } } },   // the friend's little moment at each find
  find: (n) => { for (let i = 0; i < n.count; i++) { friends.pickUp(now, i); friends.pickUp(now, i); reopen(); } },
  visit: (n) => { state.place = n.visit; },
  craft: (n) => { for (const id of Object.keys(CRAFTS).slice(0, n.craft)) { state.clock.minutes = 11 * 60; for (const [f, k] of Object.entries(CRAFTS[id])) state.bag.finds[f] = (state.bag.finds[f] || 0) + k; assert.ok(curio.reshape(id), `${id}: ${curio.why(id)}`); reopen(); } },
  act: (n) => { friends.tally('act', { game: n.game, stars: n.stars - 1 }); assert.notEqual(friends.questState(now), 'ready'); friends.tally('act', { game: n.game, stars: n.stars }); },
  serve: () => shifts(HOUR[now]), great: () => shifts(10), clean: () => { shift(10, { right: false }); assert.notEqual(friends.questState(now), 'ready', 'a wrong tray is not a clean shift'); shifts(10); }, goose: () => { shift(10, { goose: false }); shifts(10); },
};
const shifts = (hour) => { for (let i = 0; i < 8 && !friends.done(now); i++) { shift(hour); reopen(); } };
let now = null, played = 0;

for (const who of WHO) {
  world(); now = who;
  for (let i = 0; i < VISITORS[who].quests.length; i++) {
    const q = VISITORS[who].quests[i], what = `${who} ${q.id}`, need = q.need;
    // Waiting: it says what for, and that can be had.
    for (let day = 0; friends.held(who) && day < 60; day++) { assert.equal(friends.questState(who), null); friends.addPoints(who, FRIENDSHIP.talk); state.clock.day++; }
    assert.equal(friends.quest(who)?.id, q.id, `${what}: offered next (${friends.held(who)})`);
    assert.equal(friends.questState(who), 'new', what);
    reopen(); assert.equal(friends.questState(who), 'new', `${what}: still there tomorrow`);
    if (need.give) delete state.fridge[need.give];
    state.place = 'town'; friends.accept(who); reopen();
    assert.equal(friends.questState(who), 'active', `${what}: taken`);
    assert.equal(typeof friends.questProgress(who), 'string');
    // Done, with the game closed in between.
    const kind = Object.keys(DO).find((k) => need[k] !== undefined);
    assert.ok(kind, `${what}: this test knows its need`);
    DO[kind](need);
    if (need.visit) { assert.ok(places.open(need.visit), `${what}: ${need.visit} is open`); assert.equal(friends.visiting(need.visit), who); }
    if (q.alone) state.place = 'bedroom';   // nobody else around
    assert.equal(friends.questState(who), 'ready', `${what}: ready (${friends.questProgress(who)})`);
    reopen(); assert.equal(friends.questState(who), 'ready', `${what}: still ready after closing`);
    if (q.found) { const zone = friends.sceneAt(who); assert.ok(ROOMS[zone] && friends.fits(who, zone), `${what}: its scene has a place`); if (need.find) assert.ok(ROOMS[zone].finds[need.find].length >= need.count, `${what}: enough of them lie in ${zone}`); }
    // The reward, once.
    const before = copy(state), r = q.reward, owned = r.toy && before.bag.toys.includes(r.toy);
    friends.complete(who);
    assert.equal(state.friends[who].quest, i + 1, what);
    assert.equal(state.daddy.coins - before.daddy.coins, (r.coins || 0) + (owned ? FRIENDSHIP.ownedToyCoins : 0), `${what}: the coins`);
    if (r.toy) assert.equal(state.bag.toys.filter((t) => t === r.toy).length, 1, `${what}: the toy once`);
    if (r.recipe) assert.equal(state.bag.recipes.filter((t) => t === r.recipe).length, 1, `${what}: the recipe once`);
    if (r.food) assert.equal(fridge.count(r.food), (before.fridge[r.food] || 0) + 1, `${what}: the treat`);
    if (need.give) assert.equal(fridge.count(need.give), before.fridge[need.give] - 1, `${what}: given away`);
    const after = copy({ coins: state.daddy.coins, bag: state.bag, friend: state.friends[who] });
    reopen();
    assert.deepEqual(copy({ coins: state.daddy.coins, bag: state.bag, friend: state.friends[who] }), after, `${what}: kept after closing`);
    assert.notEqual(friends.quest(who)?.id, q.id, `${what}: not offered again`);
    played++;
  }
  assert.equal(friends.quest(who), null);
  // Then the 8 and the 10 heart scenes, on days of their own.
  for (const id of Object.keys(BIG_SCENES).filter((x) => BIG_SCENES[x].who === who)) {
    friends.of(who).points = BIG_SCENES[id].hearts * FRIENDSHIP.perHeart;
    assert.ok(bigScenes.spent() || (LATER_QUESTS[who] && BIG_SCENES[id].hearts === 8), `${id}: the day had its big moment`);   // Jax's last quest is none
    assert.equal(bigScenes.due(who), bigScenes.spent() ? null : id, `${id}: not on the same day`);
    state.clock.day++; reopen();
    assert.equal(bigScenes.due(who), id);
    assert.ok(places.open(bigScenes.place(id)), `${id}: ${bigScenes.place(id)} is open`);
    const coins = state.daddy.coins, paid = bigScenes.finish(id);
    assert.ok(paid > 0 && state.daddy.coins === coins + paid);
    reopen(); assert.equal(bigScenes.finish(id), 0, `${id}: once`);
  }
}

// Everybody's quests at the same time: each step of each chain asked together, all of them get done, nobody waits for somebody else for good.
world(20);
for (const id of WHO) Object.assign(friends.of(id), { points: 10 * FRIENDSHIP.perHeart, scenes: [2, 4, 6] });
const left = () => WHO.filter((id) => friends.quest(id));
for (let round = 0; round < 12 && left().length; round++) {
  for (const id of left()) if (friends.questState(id) === 'new') friends.accept(id);
  reopen();
  const want = left();
  for (const id of want) { now = id; const n = friends.quest(id).need, kind = Object.keys(DO).find((k) => n[k] !== undefined); state.place = 'bedroom'; if (kind !== 'clean' || !friends.done(id)) { if (['act', 'find', 'clean', 'goose'].includes(kind) && friends.questState(id) === 'ready') continue; DO[kind](n); } }
  for (const id of want) { const n = friends.quest(id).need; state.place = n.visit || 'bedroom'; const at = state.friends[id].quest; assert.equal(friends.questState(id), 'ready', `${id} ${friends.quest(id).id}, all together: ${friends.questProgress(id)}`); friends.complete(id); assert.equal(state.friends[id].quest, at + 1); }
}
assert.equal(left().length, 0, 'all chains end');

// Nothing to find lies under a mark that may stand in the same place (the picnic basket, a "!", a 💗): it could be neither seen nor tapped there.
const marks = (zone, owner) => [...Object.values(GROUP_EVENTS).filter((e) => e.place === zone).map((e) => e.mark), ...Object.values(MEETINGS).filter((m) => m.trigger.zone === zone && !m.trigger.prop && m.who !== owner).map((m) => m.at), ...(zone === 'park' ? [TURN.mark] : [])];
for (const [zone, def] of Object.entries(ROOMS)) for (const [item, list] of Object.entries(def.finds || {})) for (const [x, y] of list) for (const [mx, my] of marks(zone, WHO.find((id) => VISITORS[id].quests.some((q) => q.need.find === item)))) {
  assert.ok(Math.abs(x - mx) > 80 || y < my - 130 || y > my + 60, `${zone}: the ${item} at ${x},${y} lies under the mark at ${mx},${my}`);
}

// Where to go: whoever has a quest with a scene is in its place by day, today or tomorrow, in every season; and an hour named in a hint is right on every day plan.
const today = seasons.today;
for (const date of [new Date(2026, 5, 1), new Date(2026, 11, 24)]) {
  seasons.today = () => date;
  world(20);
  for (const id of WHO) friends.of(id).points = 10 * FRIENDSHIP.perHeart;
  for (const who of WHO) for (const q of VISITORS[who].quests.filter((x) => x.found && !x.need.visit && !x.need.find)) {
    friends.of(who).quest = VISITORS[who].quests.indexOf(q); friends.of(who).questOn = true;
    const zone = friends.sceneAt(who); let days = 0;
    for (let day = 20; day < 23; day++) { let there = false; for (let m = 9 * 60; m < 21 * 60; m += 15) { Object.assign(state.clock, { day, minutes: m }); there ||= !!whereabouts.in(who, zone); } days += there; }
    assert.ok(days >= 2, `${q.id}: ${who} is in ${zone} on ${days} of 3 days`);
  }
}
seasons.today = today;
// When they come: the running quest says it (systems/jobHours.js), and at every hour it says "here now" she can really serve them.
let hours = 0;
for (const who of WHO) for (const [n, q] of VISITORS[who].quests.entries()) {
  assert.doesNotMatch(q.hint || '', /\d:00–|\bcomes \d/, `${q.id}: hours are not typed into a hint`);
  world(20); assert.equal(jobHours.comes(who), '');
  Object.assign(friends.of(who), { points: 9 * FRIENDSHIP.perHeart, quest: n, questOn: true });
  if (q.need.serve === undefined && q.need.craft === undefined) { assert.equal(jobHours.comes(who), '', `${q.id} waits for nobody`); continue; }
  for (let day = 20; day < 23; day++) for (let m = 0; m < 1440; m += 15) {
    Object.assign(state.clock, { day, minutes: m }); state.bakery.day = 0; state.lara.needs.energy = 100;
    const text = jobHours.comes(who), here = text.endsWith('here now'), can = q.need.craft ? guests.may(who) : !bakery.blocked() && (q.need.from ? bakery.lateGuest() === who : guests.may(who, 'bakery'));
    assert.match(text, /^\S+ comes \d+:\d\d to \d+:\d\d · (here now|in \d+ (minutes|hours?)|tomorrow from \d+:\d\d)$/, `${q.id} at ${m / 60}`);
    assert.equal(here, can, `${q.id}, day ${day}, ${m / 60}:00: "${text}"`);
    if (here && q.need.serve) { const plan = bakery.plan(); assert.ok(plan.customers.some((c) => c.who === who), `${q.id}: they come`); assert.equal(!!plan.late, !!q.need.from); if (plan.late) assert.equal(plan.customers.length, 1, 'nobody else'); }
    hours++;
  }
}
// All three shifts worked by day, and only then does Gojo come: the door opens for him alone, in his hour and only while he has asked.
world(20);
Object.assign(friends.of('gojo'), { points: 8 * FRIENDSHIP.perHeart, quest: VISITORS.gojo.quests.findIndex((q) => q.id === 'gojo_secret'), questOn: true });
state.clock.minutes = 15 * 60; Object.assign(state.bakery, { day: state.clock.day, today: 3 });
assert.equal(bakery.blocked(), bakery.soldWhy(), 'nobody before his hour');
state.clock.minutes = HOUR.gojo * 60;
assert.equal(bakery.blocked(), null, 'the door is open for him');
const alone = bakery.plan();
assert.deepEqual([alone.late, alone.customers.map((c) => c.who)], [true, ['gojo']]);
settle(bakery, [{ who: 'gojo', guest: true, right: true, flawless: true, stars: 3, coins: 5, tip: 0 }], 1, { late: true });
assert.equal(friends.questState('gojo'), 'ready'); assert.equal(state.bakery.today, 3, 'not one of the three'); assert.ok(bakery.blocked(), 'and shut again');
console.log(`Quests OK: ${played} quests of ${WHO.length} friends, one by one and all together, ${hours} times asked when somebody comes.`);
