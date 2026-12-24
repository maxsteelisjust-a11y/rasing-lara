// Guest rule test (docs/TOWN_PLAN.md §4, §14): plain Node, a second or two. `node tools/test_guests.mjs`, run after touching
// data/guests.js, systems/guests.js or visitor lines. A fresh save lets nobody into town and hears no name of a friend it has not met.
import assert from 'node:assert/strict';
const { guests, speakable } = await import('../src/systems/guests.js');
const { whereabouts } = await import('../src/systems/whereabouts.js');
import { GUESTS, GUESTS_PER_SHIFT } from '../src/data/guests.js';
import { VISITORS, FRIENDSHIP } from '../src/data/visitors.js';
import { bakery } from '../src/systems/bakery.js';
import { noodleBar } from '../src/systems/noodleBar.js';
import { FOLK } from '../src/data/townsfolk.js';
import { state, freshState, replaceState } from '../src/core/state.js';

const ids = Object.keys(VISITORS);
const at = (h) => { state.clock.minutes = h * 60; };
const meet = (id, hearts = 0) => { state.friends[id] = { points: hearts * FRIENDSHIP.perHeart, met: true, from: 0 }; };
const reset = (stars = 0) => { replaceState(freshState()); state.clock.day = 10; guests.stars = () => stars; };
const inTown = () => ids.filter((id) => guests.may(id));
const realStars = guests.stars;

// 1. A fresh save: nobody, whatever the hour or even the bakery's stars.
for (const stars of [realStars(), 5]) {
  reset(stars);
  for (let h = 0; h < 24; h += 0.5) { at(h); assert.deepEqual(inTown(), [], `fresh save, ${h}h, ${stars} stars`); }
  for (const place of ['bakery', 'noodle_bar']) assert.deepEqual(guests.forShift(place), [], 'no visitor in a shift');
  assert.deepEqual(Object.keys(state.friends), [], 'asking changes nothing in the save');
}
assert.equal(realStars(), 0, 'nobody has worked yet: no stars');
// …and in her first shifts at any hour, only the townsfolk come (never a visitor, never a visitor's line).
for (let h = 0; h < 24; h += 0.5) for (let i = 0; i < 20; i++) {
  at(h);
  for (const job of [bakery, noodleBar]) {
    const { customers } = job.plan();
    assert.ok(customers.length && customers.every((c) => FOLK[c.who] && !c.guest), `fresh ${job.def.id} shift at ${h}h: ${customers.map((c) => c.who)}`);
  }
}

// 2. Each rule row: in only when met, with the hearts, the stars and the hour (data/timetables.js).
/** The next hours in town, in hours: at the noodle bar only, or anywhere. */
const inTownFrom = (id, noodle) => { for (let h = 0; h < 24; h += 0.5) { at(h); const w = whereabouts.at(id); if (w?.zone === 'town' && !!w.noodle === noodle) return [w.from / 60, w.to / 60]; } return null; };
for (const [id, g] of Object.entries(GUESTS)) {
  reset(g.stars); meet(id, g.hearts);
  const [from, to] = inTownFrom(id, false);
  at(from);
  assert.ok(guests.may(id) || VISITORS[id].off, `${id} may come when everything is earned`);
  at(to - 0.5); assert.ok(guests.may(id), `${id} is still there just before closing`);
  at(to); assert.ok(!guests.may(id), `${id} is gone at closing time`);
  at(from - 0.5); assert.ok(!guests.may(id), `${id} is not early`);
  at(from);
  state.friends[id].met = false; assert.ok(!guests.may(id), `${id} not met`); state.friends[id].met = true;
  state.friends[id].from = 11; assert.ok(!guests.may(id), `${id} starts visiting tomorrow`); state.friends[id].from = 0;
  if (g.hearts) { meet(id, g.hearts - 1); assert.ok(!guests.may(id), `${id} needs ${g.hearts} hearts`); meet(id, g.hearts); }
  guests.stars = () => g.stars - 1; assert.ok(!guests.may(id), `${id} needs ${g.stars} bakery stars`);
}
assert.ok(!guests.may('nobody'), 'unknown id');

// 2b. An hour at the Noodle Bar (`noodle` in data/timetables.js): there and nowhere else, and only once the visitor is earned.
for (const [id, g] of Object.entries(GUESTS)) {
  const place = 'noodle_bar', come = () => guests.forShift(place).includes(id);
  reset(g.stars); meet(id, g.hearts);
  const hours = inTownFrom(id, true);
  assert.equal(!!hours, id === 'smg4');
  if (!hours) continue;
  const [from, to] = hours.map((h) => h * 60);
  at(from / 60); assert.ok(come() && !guests.may(id) && !guests.forShift('bakery').includes(id), `${id} comes to ${place}, not to the rest of town`);
  at(to / 60 - 0.5); assert.ok(come(), `${id} stays until closing`);
  at(to / 60); assert.ok(!come(), `${id} is gone at closing`);
  at(from / 60 - 0.5); assert.ok(!come(), `${id} is not early at ${place}`);
  at(from / 60);
  state.friends[id].met = false; assert.ok(!come(), `${id} not met`);
  meet(id, g.hearts - 1); assert.ok(!come(), `${id} needs ${g.hearts} hearts`);
  meet(id, g.hearts); state.friends[id].from = 11; assert.ok(!come(), `${id} starts visiting tomorrow`);
  state.friends[id].from = 0; guests.stars = () => g.stars - 1; assert.ok(!come(), `${id} needs ${g.stars} bakery stars`);
}

// 3. An `off` visitor never comes.
reset(5); meet('pierrot', 10); at(9);
VISITORS.pierrot.off = true; assert.ok(!guests.may('pierrot'), 'off stays out'); delete VISITORS.pierrot.off;

// 4. At most two visitors in one shift, never the same one twice.
reset(5); for (const id of ids) meet(id, 10);
let most = 0;
for (let h = 0; h < 24; h += 0.5) {
  at(h);
  const pick = guests.forShift('bakery');
  assert.ok(pick.length <= GUESTS_PER_SHIFT && new Set(pick).size === pick.length && pick.every((id) => guests.may(id)), `shift at ${h}h: ${pick}`);
  most = Math.max(most, inTown().length);
}
assert.ok(most > GUESTS_PER_SHIFT, 'the cap was really tested');

// 5. Lines: nobody is named before they are met.
reset();
const named = { mahito: 'Gojo', smg4: 'Vox' };
for (const [who, name] of Object.entries(named)) {
  const chat = VISITORS[who].lines.chat;
  assert.ok(!speakable(chat).some((l) => l.includes(name)), `${who} does not name ${name} on a fresh save`);
  meet(name.toLowerCase());
  assert.ok(speakable(chat).some((l) => l.includes(name)), `${who} names ${name} once met`);
  assert.ok(speakable(chat).every((l) => typeof l === 'string'), 'lines come out as text');
}
console.log('Guest rule test passed.');
