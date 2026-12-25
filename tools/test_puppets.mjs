// Pierrot's puppet stories (DESIGN §7.2): plain Node, a second. `node tools/test_puppets.mjs`, run after touching data/puppetShows.js or systems/puppetShows.js.
// Rules: shut until his quest is done, one a game day, every story in turn, never while he is in town. Stories: no word on the stage, short last words, known steps, pictures there.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PUPPET_SHOWS as P } from '../src/data/puppetShows.js';
import { VISITORS, FRIENDSHIP } from '../src/data/visitors.js';
import { ECONOMY } from '../src/data/economy.js';
import { state, freshState, replaceState } from '../src/core/state.js';
import { puppetShows } from '../src/systems/puppetShows.js';
import { voiced } from '../src/systems/guests.js';

const root = new URL('..', import.meta.url);
const quests = VISITORS[P.who].quests, opensAt = quests.findIndex((q) => q.id === P.after) + 1;
assert.ok(opensAt > 0, 'the quest that opens the stories exists');

// 1. Shut in a new game and until the quest is handed in.
replaceState(freshState());
assert.equal(puppetShows.open(), false);
for (let q = 0; q <= quests.length; q++) {
  state.friends[P.who] = { met: true, from: 0, points: 50, quest: q };
  assert.equal(puppetShows.open(), q >= opensAt, `after ${q} quests`);
}

// 2. The quest day has had its show; from then on one a day, in order, and round again.
Object.assign(state.clock, { day: 7, minutes: 15 * 60 });
puppetShows.begin();
assert.equal(puppetShows.today(), null, 'the first story waits for tomorrow');
const seen = [];
for (let day = 8; day < 8 + P.shows.length * 2; day++) {
  state.clock.day = day;
  assert.equal(puppetShows.due('circus_gate'), null, 'only on the Stage');
  seen.push(puppetShows.due(P.place).id);
  assert.equal(puppetShows.finish(), ECONOMY.puppets.friend);
  assert.equal(puppetShows.today(), null, 'one a day');
}
const ids = P.shows.map((s) => s.id);
assert.deepEqual(seen, [...ids, ...ids]);
assert.equal(new Set(ids).size, ids.length);
assert.ok(ECONOMY.puppets.friend <= FRIENDSHIP.play, 'a small reward');

// 3. Not while he is in town.
state.clock.day++;
state.bakery.stars = 1;
state.clock.minutes = 16 * 60;
assert.match(puppetShows.away(), /^[89]:00$/, 'tomorrow morning');
assert.equal(puppetShows.due(P.place), null);
state.clock.minutes = 10 * 60;
assert.ok(puppetShows.due(P.place));

// 4. The stories themselves.
const scene = ['meetingScene', 'sceneProps', 'sceneGames'].map((f) => readFileSync(new URL(`src/scenes/${f}.js`, root), 'utf8')).join('');
for (const s of P.shows) {
  assert.ok(s.title && s.icon && s.steps.length > 8, s.id);
  let up = [], taps = 0;
  for (const step of s.steps) {
    const kind = Object.keys(step)[0];
    assert.ok(scene.includes(`s.${kind}`) || scene.includes(`async ${kind}(`) || scene.includes(` ${kind}(ms`), `${s.id}: unknown step "${kind}"`);
    assert.ok(!step.say, `${s.id}: he never talks on the stage`);
    if (step.mime) assert.ok(!/\p{L}/u.test(step.show), `${s.id}: a word in a picture bubble: ${step.show}`);
    if (step.sprite && kind === 'sprite') assert.ok(VISITORS[P.who].sprites[step.sprite.name], `${s.id}: no picture "${step.sprite.name}"`);
    if (step.puppets) {
      assert.equal(new Set(step.puppets).size, step.puppets.length, `${s.id}: the same puppet twice`);
      for (const img of step.puppets) assert.ok(existsSync(new URL(`assets/${img}.webp`, root)), img);
      if (step.out) assert.ok(up.includes(step.out) && !step.puppets.includes(step.out), `${s.id}: ${step.out} topples but is not up`);
      up = step.puppets;
    }
    if (step.bark || step.offer || step.trail) taps++;
    if (step.bark) assert.ok(up.some((img) => step.at === `puppet:${img}`), `${s.id}: barks at a puppet that is not up`);
  }
  assert.ok(taps <= 1, `${s.id}: one small tap at most`);
  assert.ok(!/\p{L}/u.test(s.last.text.replace(/\*[^*]*\*/g, '')), `${s.id}: the mimed last word has a spoken word`);
  assert.ok(s.last.words.split(/\s+/).length <= 12, `${s.id}: last words over 12`);
  assert.ok(!/damn|hell|shit/i.test(s.last.words), `${s.id}: he never swears`);
  assert.equal(voiced(P.who, [s.last], false)[0], s.last.text, 'with others around he only mimes');
  assert.equal(voiced(P.who, [s.last], true)[0], s.last.words, 'alone with her he says it');
}
console.log(`Puppet stories OK: ${P.shows.length} stories, one a day, +${ECONOMY.puppets.friend} friendship.`);
