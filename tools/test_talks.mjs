// What friends say when Daddy taps Chat, on paper: the small talks (data/talks.js: by hearts, in order, one a game day, each once), the lines by hearts (data/friendLines.js), nothing twice before the rest was heard,
// Pierrot only alone, the Jester and the Ticket Master after their scenes, old saves. Plain Node: `node tools/test_talks.mjs`, run after touching talks, friendLines, friends.js, residents.js or guests.js. The panel itself: `node tools/test_talks_play.mjs`.
import assert from 'node:assert/strict';
globalThis.Phaser = { Scene: class {}, Math: {} };
const { state, freshState, replaceState } = await import('../src/core/state.js');
const { sanitize } = await import('../src/core/saveClean.js');
const { MIGRATIONS } = await import('../src/core/saveSteps.js');
const { friends } = await import('../src/systems/friends.js');
const { talks } = await import('../src/systems/talks.js');
const { residents } = await import('../src/systems/residents.js');
const { TALKS } = await import('../src/data/talks.js');
const { FRIEND_LINES, STAGES } = await import('../src/data/friendLines.js');
const { VISITORS, FRIENDSHIP } = await import('../src/data/visitors.js');
const { STORY } = await import('../src/data/circusStory.js');

const tests = [], test = (name, fn) => tests.push([name, fn]);
const IDS = Object.keys(VISITORS), of = (who) => Object.keys(TALKS).filter((id) => TALKS[id].who === who);
/** Everybody met, with these hearts. */
const world = (hearts, day = 20) => {
  replaceState(freshState()); state.clock.day = day; state.clock.minutes = 13 * 60;
  for (const id of IDS) Object.assign(friends.of(id), { met: true, points: hearts * FRIENDSHIP.perHeart, scenes: [2, 4, 6, 8, 10], quest: VISITORS[id].quests?.length || 0 });
};
const plain = (l) => l.text ?? l, clean = (l) => plain(l).replace(/^\[\w+\]\s*/, '');
const isTalk = (r) => Object.values(TALKS).some((t) => t.steps === r.lines);

test('every talk comes, in the order of hearts, one a game day, and never again', () => {
  world(10);
  for (const who of IDS) {
    const mine = of(who), said = [];
    for (let day = 21; day < 21 + mine.length + 3; day++) {
      state.clock.day = day;
      const r = friends.chat(who); if (isTalk(r)) said.push(mine.find((id) => TALKS[id].steps === r.lines));
      for (let k = 0; k < 4; k++) assert.ok(!isTalk(friends.chat(who)), `${who}: a second talk on day ${day}`);
    }
    if (VISITORS[who].silent) continue;   // Pierrot: the next test but one
    assert.deepEqual(said, mine, `${who}: all of them, in order`);
  }
});

test('a talk waits for its hearts', () => {
  for (const who of IDS.filter((id) => !VISITORS[id].silent)) for (let h = 0; h <= 10; h++) {
    world(h);
    const got = []; for (let d = 21; d < 30; d++) { state.clock.day = d; const id = talks.next(who); if (id && !got.includes(id)) { got.push(id); talks.tell(id); } }
    assert.deepEqual(got, of(who).filter((id) => TALKS[id].from <= h), `${who} at ${h} hearts`);
  }
});

test('Pierrot has talks only once he has found his words, and alone with her', () => {
  world(10); const p = friends.of('pierrot');
  assert.ok(of('pierrot').length >= 3);
  p.quest = 0; assert.equal(talks.next('pierrot', true), null, 'no words yet');
  p.quest = VISITORS.pierrot.quests.length; assert.equal(talks.next('pierrot', false), null, 'somebody is there');
  assert.ok(talks.next('pierrot', true), 'alone');
});

test('the lines by hearts: the right stage, also for lines that need somebody', () => {
  for (const who of IDS) for (let h = 0; h <= 10; h++) {
    world(h); const stage = STAGES.filter((s) => s <= h).length - 1;
    for (const pool of ['greet', 'chat', 'bye']) {
      const mine = FRIEND_LINES[who][pool][stage].map(clean), others = FRIEND_LINES[who][pool].flatMap((l, i) => (i === stage ? [] : l.map(clean))), now = friends.fitting(who, pool).map((i) => clean(VISITORS[who].lines[pool][i]));
      for (const l of mine) assert.ok(now.includes(l), `${who} ${pool} at ${h}: "${l}" is missing`);
      for (const l of others) assert.ok(!now.includes(l) || mine.includes(l), `${who} ${pool} at ${h}: "${l}" is from another stage`);
    }
  }
});

test('nobody says a line twice before the others were heard, and Chat stays open all day', () => {
  for (const who of IDS) for (const h of [0, 5, 10]) {
    world(h); friends.chat(who); state.clock.day++; while (talks.next(who, true)) talks.tell(talks.next(who, true));
    const n = friends.fitting(who, 'chat').length, today = [], next = [];
    for (let k = 0; k < n; k++) { const r = friends.chat(who); assert.ok(!r.again, `${who}: something new ${k + 1} of ${n}`); today.push(clean(r.lines[0])); }
    assert.equal(new Set(today).size, n, `${who} at ${h}: twice on one day: ${today}`);
    const late = friends.chat(who); assert.ok(late.again && late.lines.length === 1, `${who}: tomorrow again`);
    state.clock.day++; for (let k = 0; k < 2; k++) next.push(clean(friends.chat(who).lines[0]));
    assert.ok(!next.includes(today.at(-1)), `${who}: the last line of yesterday comes first today`);
  }
});

test('nobody is named whom she has not met, whatever Chat brings', () => {
  const name = Object.fromEntries(IDS.filter((x) => x !== 'max').map((id) => [id, new RegExp(`\\b${VISITORS[id].name.replace('The ', '')}\\b`)]));
  for (const who of IDS) {
    world(10); for (const id of IDS) if (id !== who && !(who === 'grinch' && id === 'max') && !(who === 'max' && id === 'grinch') && !(who === 'jax' && id === 'pomni') && !(who === 'pomni' && id === 'jax')) friends.of(id).met = false;
    for (let d = 21; d < 40; d++) { state.clock.day = d; for (let k = 0; k < 12; k++) for (const s of friends.chat(who).lines) for (const [id, re] of Object.entries(name)) assert.ok(id === who || friends.of(id).met || !re.test(s.lara ?? s.does ?? plain(s)), `${who} names ${id}: ${plain(s)}`); }
  }
});

test('the first Chat of a day still counts for the friendship, the others do not', () => {
  world(3); const p = () => friends.of('gojo').points, a = p();
  friends.chat('gojo'); const b = p(); assert.equal(b - a, FRIENDSHIP.talk); friends.chat('gojo'); friends.chat('gojo'); assert.equal(p(), b);
});

test('the two who run the circus tell theirs after their scenes, once', () => {
  for (const who of ['jester', 'ticket_master']) {
    world(5); const told = [];
    for (let n = 0; n <= STORY.length; n++) for (let k = 0; k < 4; k++) { state.circus.story.n = n; state.clock.day++; const l = residents.chat(who), id = of(who).find((x) => TALKS[x].steps === l); if (id) { assert.ok(n >= TALKS[id].story, id); told.push(id); } assert.ok(!of(who).some((x) => TALKS[x].steps === residents.chat(who)), 'one a day'); }
    assert.deepEqual([...told].sort(), of(who).sort());
  }
});

test('a save keeps what was told and heard; an old one gets all of them, one a day', () => {
  world(10); friends.chat('vox'); friends.chat('vox'); const before = structuredClone(JSON.parse(JSON.stringify(state)));
  sanitize(); assert.deepEqual(JSON.parse(JSON.stringify(state.talks)), before.talks, 'nothing is lost by loading');
  const old = structuredClone(before); delete old.talks; old.version = 59;
  replaceState({ ...freshState(), ...MIGRATIONS[59](old) }); sanitize();
  assert.deepEqual(state.talks.told, []); assert.equal(friends.of('vox').points, before.friends.vox.points, 'hearts stay');
  state.clock.day = 60; assert.ok(isTalk(friends.chat('vox')), 'the first talk on the next day');
  state.talks = { told: ['nobody', 'gojo_rematch', 7], heard: { 'gojo:chat': [999, 1], 'gojo:bye': ['x'] }, today: { gone: 3 } }; sanitize();
  assert.deepEqual(state.talks.told, ['gojo_rematch']); for (let k = 0; k < 9; k++) friends.chat('gojo');
});

let bad = 0;
for (const [name, fn] of tests) try { fn(); console.log('ok  ', name); } catch (e) { bad++; console.log('FAIL', name, '\n    ', String(e.message).slice(0, 400)); }
console.log(bad ? `${bad} failed` : 'Talks test passed.'); process.exit(bad ? 1 : 0);
