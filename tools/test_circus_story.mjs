// The Jester, the Ticket Master, Lara's ticket and "One little star": plain Node, seconds. `node tools/test_circus_story.mjs`, run after touching data/residents.js, residentLines.js, circusMoments.js, circusStory.js,
// Pierrot's hours or systems/residents.js, ticket.js, circusStory.js. The scenes themselves are played in the browser by tools/test_circus_play.mjs.
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {} };
const { state, freshState, replaceState } = await import('../src/core/state.js');
const { bus } = await import('../src/core/bus.js');
const { sanitize } = await import('../src/core/saveClean.js');
const { residents, partsOf } = await import('../src/systems/residents.js');
const { circusStory: story } = await import('../src/systems/circusStory.js');
const { ticket } = await import('../src/systems/ticket.js');
const { friends } = await import('../src/systems/friends.js');
const { whereabouts } = await import('../src/systems/whereabouts.js');
const { nextSteps } = await import('../src/systems/nextSteps.js');
const { chapter } = await import('../src/systems/chapter.js');
const { places } = await import('../src/systems/places.js');
const { cards } = await import('../src/systems/cards.js');
const { waysTo } = await import('../src/systems/cardWays.js');
const { cardCup } = await import('../src/systems/cardCup.js');
const { puppetShows } = await import('../src/systems/puppetShows.js');
const { RESIDENT_LINES, NOTES, CHAT } = await import('../src/data/residentLines.js');
const { STORY } = await import('../src/data/circusStory.js');
const { MOMENTS } = await import('../src/data/circusMoments.js');
const { VISITORS, FRIENDSHIP } = await import('../src/data/visitors.js');
const { FURNITURE } = await import('../src/data/furniture.js');
const { ECONOMY } = await import('../src/data/economy.js');

const copy = (o) => JSON.parse(JSON.stringify(o));
const reopen = () => { replaceState(copy(state)); sanitize(); };
const at = (day, hour) => Object.assign(state.clock, { day, minutes: Math.round(hour * 60) });
const quests = VISITORS.pierrot.quests, after = (id) => quests.findIndex((q) => q.id === id) + 1;
const FLYERS = after('pierrot_flyers'), FRIEND = after('pierrot_friend');
/** Pierrot is a friend, has his flyers, and the tent is up. */
function world({ day = 5, quest = FLYERS, hearts = 2 } = {}) {
  replaceState(freshState());
  at(day, 12);
  Object.assign(friends.of('pierrot'), { met: true, from: 0, points: hearts * FRIENDSHIP.perHeart, quest });
}

// 1. How the circus opens: his two hearts, day 3 and his flyers; the way there says which one is missing.
world({ quest: 0 });
assert.equal(places.open('circus_gate'), false, 'no flyers, no tent');
assert.match(places.lockText('circus_gate'), /flyers/, 'the way in says so');
world({ day: 2 });
assert.equal(places.open('circus_gate'), false, 'not before day 3');
world({ hearts: 1 });
assert.equal(places.open('circus_gate'), false, 'not before two hearts');
assert.match(places.lockText('circus_gate'), /2 💗/);
world();
assert.equal(places.open('circus_gate'), true);
assert.ok(whereabouts && FLYERS < FRIEND, 'flyers first, the smallest show later');

// 2. Where they are: always somewhere, only in the circus; each day Pierrot has the Stage to himself for at least an hour, and with something private to hand in the Jester leaves at once.
world({ day: 20, quest: quests.length });
state.circus.story.n = 1;
for (let day = 20; day < 26; day++) {
  let alone = 0;
  for (let m = 0; m < 24 * 60; m += 10) {
    at(day, m / 60);
    for (const id of residents.ids) assert.ok(['circus_gate', 'circus_stage'].includes(residents.stand(id).zone), `${id} on day ${day} at ${m}`);
    assert.equal(residents.stand('ticket_master').zone, 'circus_gate', 'he never leaves his booth');
    state.place = 'circus_stage';
    if (whereabouts.in('pierrot', 'circus_stage') && friends.alone('pierrot')) alone += 10;
  }
  assert.ok(alone >= 60, `day ${day}: Pierrot is alone on the Stage for ${alone} minutes`);
}
state.circus.story.n = 0;
at(20, 13);
assert.equal(residents.stand('jester'), null, 'nobody has seen the Jester before the first scene');
assert.ok(residents.stand('ticket_master'));

// 3. What they say: 45 different things each and more, nothing twice before the pool is through, 10 more once the story is over; Lara's needs first; nobody is named she hasn't met.
for (const id of residents.ids) {
  world({ day: 20 });
  state.circus.story.n = STORY.length;
  const all = Object.values(RESIDENT_LINES[id]).flat().length;
  assert.ok(all >= 45, `${id} has ${all} things to say`);
  assert.ok(RESIDENT_LINES[id].after.length >= 10, `${id}: ${RESIDENT_LINES[id].after.length} after the story`);
  assert.ok(RESIDENT_LINES[id].after.every((l) => partsOf(l).length));
  for (const pool of Object.keys(RESIDENT_LINES[id])) {
    state.circus.heard = {};
    const list = RESIDENT_LINES[id][pool], can = list.filter((l) => !l.if && !l.met), seen = new Set();
    for (let i = 0; i < can.length; i++) { const said = residents.line(id, [pool]).join('|'); if (can.length > 1) assert.ok(!seen.has(said), `${id} ${pool} says "${said}" twice`); seen.add(said); reopen(); }
    if (can.length > 1) assert.notEqual(residents.line(id, [pool]).join('|'), [...seen].at(-1), `${id} ${pool}: not the same one again right away`);
  }
  state.circus.heard = {};
  for (let i = 0; i < 150; i++) { const said = residents.chat(id).join(' '); assert.ok(!/Gojo|Pomni|Jax|Mahito/.test(said), `${id} names somebody she hasn't met: ${said}`); }
  state.circus.story.n = 2;
  const later = new Set(RESIDENT_LINES[id].after.map((l) => partsOf(l)[0]));
  for (let i = 0; i < 200; i++) assert.ok(!later.has(residents.chat(id)[0]) || Object.entries(RESIDENT_LINES[id]).some(([p, l]) => p !== 'after' && l.some((x) => partsOf(x)[0] === later)), `${id} is ahead of the story`);
}
world({ day: 20 });
state.circus.story.n = 1;
state.lara.needs.hunger = 5;
const hungry = RESIDENT_LINES.jester.needs.filter((l) => l.if === 'hungry').map((l) => partsOf(l)[0]);
assert.ok(hungry.includes(residents.chat('jester')[0]), 'her empty tummy comes first');

// 4. The little moments: one a day, only with those who are there, the ones she has not seen first.
world({ day: 30 });
assert.equal(residents.moment('circus_gate', ['pomni', 'jax'], true), null, 'none before the first scene');
state.circus.story.n = STORY.length;
const played = [];
for (let day = 30; day < 30 + Object.keys(MOMENTS).length; day++) {
  at(day, 13);
  const id = residents.moment('circus_gate', ['pomni', 'jax'], true) && day % 2 ? residents.moment('circus_gate', ['pomni', 'jax'], true) : residents.moment('circus_stage', ['pierrot'], true);
  assert.ok(id, `a moment on day ${day}`);
  residents.played(id);
  played.push(id);
  assert.equal(residents.moment(MOMENTS[id].place, ['pomni', 'jax'], true), null, 'one a day');
  reopen();
}
assert.ok(MOMENTS[played[0]].after && MOMENTS[played[1]].after, 'the new ones first, once the story is over');
state.circus.moment = { day: 0, seen: [] };
for (let i = 0; i < 9; i++) { at(60 + i, 13); const id = residents.moment('circus_gate', [], false); assert.ok(!MOMENTS[id].needs && !MOMENTS[id].cast.includes('pierrot'), `${id} needs somebody who is not there`); residents.played(id); }

// 5. The ticket: one punch a game day, ten make a card, a missed day costs nothing; what he says is true.
world();
assert.equal(ticket.ready(), false, 'no ticket yet');
state.bag.furniture = Object.keys(FURNITURE).slice(0, 3);
story.finish();
ticket.init({});
assert.equal(ticket.ready(), true);
assert.ok(!ticket.facts().furniture, 'what stood there before is no news');
const treats = () => state.fridge[ECONOMY.circus.treat] || state.fridge.items?.[ECONOMY.circus.treat] || 0;
let had = JSON.stringify(state.fridge), day = 5;
for (let n = 1; n <= 10; n++) {
  at(day += n % 3 ? 1 : 2, 12);                                    // now and then a day is missed
  const p = ticket.punch();
  assert.equal(p.n, n);
  assert.equal(p.full, n === 10);
  assert.ok(p.lines[0].length && p.word.length && !/[{}]|undefined/.test([...p.lines, ...p.word].join()), p.lines[0]);
  assert.equal(ticket.punch(), null, 'one a day');
  if (n < 10) assert.equal(JSON.stringify(state.fridge), had, 'the treat comes with the tenth');
  reopen();
}
assert.notEqual(JSON.stringify(state.fridge), had, 'a treat for a full card');
void treats;
assert.deepEqual(ticket.card(), { n: 10, of: 10, full: 1, coloured: true });
at(day += 1, 12);
assert.equal(ticket.punch().n, 1, 'a new card');
/** Something happens; the next day's note. */
const told = (what, words, event, data) => { at(day += 4, 12); bus.emit(event, data); reopen(); const p = ticket.punch(); assert.match(p.lines[0], words, `${what}: "${p.lines[0]}"`); assert.equal(NOTES[what].lines.length > 0, true); };
told('cup', /place|cup/i, 'cup:won', {});
told('won', /Gojo/, 'battle:done', { id: 'gojo', won: true });
told('trick', /Sit/, 'skill:up', { id: 'manners', level: 1 });
told('visitor', /Vox/, 'visit:started', { id: 'vox' });
at(day += 4, 12);
state.bag.furniture.push(Object.keys(FURNITURE)[5]);
assert.match(ticket.punch().lines[0], new RegExp(FURNITURE[Object.keys(FURNITURE)[5]].name.replace(/[^\w ]/g, '.')), 'the new piece');
at(day += 1, 12);
assert.ok(!ticket.facts().furniture, 'told once');
at(day += 5, 12);
const quiet = ticket.note();
assert.ok(NOTES[quiet.fact].lines.includes(quiet.lines[0]), `nothing happened: "${quiet.lines[0]}" (${quiet.fact})`);

// 6. The story: in order, one scene a day, closed and opened again after every part; what each one waits for.
/** Play the part that is due here. */
const play = (place, choice) => { const p = story.due(place); assert.ok(p, `scene ${state.circus.story.n + 1}.${state.circus.story.part + 1} is due at ${place}`); assert.ok(story.hint(), 'What next? knows'); const r = story.finish(choice); reopen(); return r; };
const none = (why) => { for (const p of ['circus_gate', 'circus_stage']) assert.equal(story.due(p), null, why); };
const told2 = () => nextSteps().some((s) => s.id === 'circus') || chapter.possible().some((k) => k.startsWith('circus:'));   // told today, or kept for one of the next days (systems/chapter.js)
world({ quest: 0 });
none('not while the tent is shut');
assert.equal(told2(), false);
world();
state.stories.day = state.clock.day;                               // even on a day with a big scene: the first one waits for nothing
assert.equal(story.due('circus_stage'), null);
assert.ok(told2(), 'the guide sends her there');
let r = play('circus_gate');
assert.ok(r.first && ticket.has());
none('one scene a day');
at(9, 13);
none('scene 2 waits for Pierrot’s quest');
assert.equal(story.waiting(), false);
friends.of('pierrot').quest = FRIEND;
assert.equal(story.due('circus_gate'), null);
state.stories.day = 9;
none('not on a day with a big heart scene');
state.stories.day = 0;
state.events.movie = { day: 9, count: 1, told: true };
none('not on a day with a get-together');
state.events = {};
const real = [cardCup.isOpen, cardCup.ready];
Object.assign(cardCup, { isOpen: () => true, ready: () => true });
none('not on a day of the Card Cup');
[cardCup.isOpen, cardCup.ready] = real;
play('circus_stage');
assert.equal(state.stories.day, 9, 'it was today’s big moment');
at(10, 13);
assert.equal(play('circus_stage'), null, 'part 1 of 3');
assert.equal(story.due('circus_stage'), null, 'the next part is at the gate');
at(11, 3);
state.stories.day = 11;
none('somebody else’s big day: what has begun goes on tomorrow');
at(12, 3);                                                         // two days later, in the night
assert.equal(play('circus_gate'), null);
play('circus_stage', 'told');
assert.equal(state.circus.story.choice, 'told');
at(13, 12);
none('the last one is in the evening');
assert.equal(story.waiting(), true);
at(13, 23);
none('and not after 23');
at(13, 18);
const coins = state.daddy.coins, points = friends.of('pierrot').points, own = cards.count?.('ticket_master') ?? state.cards.owned?.ticket_master ?? 0;
assert.ok(waysTo('ticket_master').some((w) => w.kind === 'story'), 'the binder says where the card is');
r = play('circus_stage');
assert.equal(state.daddy.coins - coins, ECONOMY.circus.story.coins);
assert.equal(friends.of('pierrot').points - points, ECONOMY.circus.story.points);
assert.ok(cards.owns('ticket_master') && r.finds.length === 1, `a card (had ${own})`);
assert.ok(story.over() && residents.over());
none('the story is told');
assert.equal(told2(), false);
assert.deepEqual(story.posters('circus_gate').map((p) => p.from), ['star']);
assert.deepEqual(story.posters('circus_stage'), []);

// 7. Nothing of Pierrot's waits for it: his quests, the puppet stories and the friends of the tent go on with the story untouched.
world({ day: 40, quest: FRIEND, hearts: 6 });
at(40, 15);
assert.equal(puppetShows.open(), true);
assert.ok(puppetShows.due('circus_stage'), 'a puppet story, whatever the Jester thinks');
assert.equal(state.circus.story.n, 0);

// 8. The words: steps for somebody she has not met, or flyers he has not got back, are left out.
world({ quest: FLYERS });
const lines = (steps) => steps.filter((s) => s.say).flatMap((s) => s.lines).join('|');
assert.match(lines(story.steps(STORY[0].parts[0])), /All four/);
assert.doesNotMatch(lines(story.steps(STORY[0].parts[0])), /empty folder/);
friends.of('pierrot').quest = 0;
assert.match(lines(story.steps(STORY[0].parts[0])), /empty folder/, 'an old save whose tent stood without the flyers');
const ask = () => Object.keys(story.steps(STORY[2].parts[1]).find((s) => s.ask).ask);
assert.deepEqual(ask(), ['ticket_master']);
friends.of('pomni').met = true;
assert.deepEqual(ask(), ['pomni', 'ticket_master']);

console.log(`Circus test passed: ${Object.entries(RESIDENT_LINES).map(([id, p]) => `${id} ${Object.values(p).flat().length} lines`).join(', ')}, ${Object.keys(MOMENTS).length} moments, ${STORY.length} scenes, ${Object.keys(CHAT).length} people.`);
