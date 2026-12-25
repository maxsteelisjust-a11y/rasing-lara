// Lara's tricks and habits (data/tricks.js, data/habits.js, docs/REFINE_PLAN.md §5), plain Node, a second: `node tools/test_tricks.mjs`, run after touching tricks, habits, behaviours or a friend.
// Every trick can be learned, by an old save too; how well she does it only ever grows; pictures and lines are fine; her habit tints, drifts back, and never turns her into somebody else.
import assert from 'node:assert/strict';
import manifest from '../assets/manifest.js';
import { state, freshState, replaceState } from '../src/core/state.js';
import { sanitize } from '../src/core/saveClean.js';
import { MIGRATIONS } from '../src/core/saveSteps.js';
import { bus } from '../src/core/bus.js';
import { TRICKS, STAGES, TIMES, LESSONS, TEACH, REACT, UNSURE, DONE, PROUD } from '../src/data/tricks.js';
import { HABITS } from '../src/data/habits.js';
import { BEHAVIOURS } from '../src/data/behaviours.js';
import { POSES } from '../src/data/lara.js';
import { SPEECH } from '../src/data/speech.js';
import { SKILLS } from '../src/data/skills.js';
import { VISITORS } from '../src/data/visitors.js';
import { COMMANDS, understand } from '../src/data/commands.js';
import { tricks } from '../src/systems/tricks.js';
import { habits } from '../src/systems/habits.js';
import { friends } from '../src/systems/friends.js';

habits.init();
const tests = [], test = (name, fn) => tests.push([name, fn]);
const fresh = () => replaceState(freshState());
const words = (l) => l.replace(/\[[a-z ]+\]/g, '').split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
const text = (l) => (typeof l === 'string' ? [l] : [l.text, l.words]);
const ids = Object.keys(TRICKS), FX = Object.keys(manifest.fx);

test('the data: real poses and effects, one trick per friend, one lesson per friend', () => {
  for (const id of ids) {
    const t = TRICKS[id];
    assert.ok(!!t.skill !== !!t.who, `${id}: from a lesson or from a friend`);
    if (t.skill) assert.ok(SKILLS[t.skill], id);
    assert.ok(t.wrong.length && t.proud.length && t.words.length, id);
    for (const s of [...t.steps, ...t.wrong.flat()]) {
      assert.ok(s.go || POSES[s.pose], `${id}: pose ${s.pose}`);
      assert.ok(s.go || s.ms || s.dodge, `${id}: a step takes time`);
      if (s.fx) assert.ok(FX.includes(s.fx), `${id}: effect ${s.fx}`);
    }
    const ms = t.steps.reduce((n, s) => n + (s.ms || s.dodge || 900), 0);
    assert.ok(ms <= 7000, `${id}: short (${ms} ms)`);
  }
  assert.deepEqual(ids.map((id) => TRICKS[id].who).filter(Boolean).sort(), Object.keys(LESSONS).sort());
  assert.deepEqual([...Object.keys(LESSONS), 'max'].sort(), Object.keys(VISITORS).sort(), 'every friend but Max teaches one');
  assert.deepEqual(Object.keys(REACT).sort(), Object.keys(VISITORS).sort(), 'everybody has a word to it');
});

test('the lines: short, never twice the same, Pierrot only mimes, Max only barks, at most one swear a lesson', () => {
  const said = [];
  for (const [who, l] of Object.entries(LESSONS)) { said.push(...[...l.show, ...l.oops, ...l.done].flatMap(text)); assert.ok(([...l.show, ...l.oops, ...l.done].flatMap(text).join(' ').match(/\b(hell|damn|shit|ass)\b/gi) || []).length <= 1, who); }
  for (const r of Object.values(REACT)) said.push(...r.mine, ...Object.values(r.others).flat(), ...r.any);
  for (const id of ids) { said.push(...TRICKS[id].proud, ...TRICKS[id].steps.map((s) => s.say), ...TRICKS[id].wrong.flat().map((s) => s.say)); }
  said.push(...UNSURE, ...DONE, ...PROUD);
  const lines = said.filter(Boolean);
  for (const l of lines) assert.ok(words(l) <= 13, `"${l}" is ${words(l)} words`);
  assert.equal(new Set(lines).size, lines.length - 1, 'every line once (her two sneezes are the same on purpose)');
  for (const l of [...REACT.pierrot.mine, ...Object.values(REACT.pierrot.others).flat(), ...REACT.pierrot.any]) assert.match(l, /^\*.*\*/, l);
  for (const l of REACT.max.any) assert.match(l, /^(Woof!( \[wag\])?|\*.*\*)$/, l);
  for (const r of Object.values(REACT)) for (const id of Object.keys(r.others)) assert.ok(TRICKS[id], id);
});

test('Daddy can say every trick, in every way, and the old words still work', () => {
  for (const id of ids) for (const w of TRICKS[id].words) assert.equal(understand(`${w}, Lara!`)?.trick, id, w);
  assert.equal(understand('Good girl')?.id, 'praise');
  assert.equal(understand('It\'s time for a nap')?.id, 'sleep');
  assert.equal(understand('Let\'s play fetch')?.id, 'play');
  assert.equal(understand('wake up')?.id, 'wake');
  assert.ok(COMMANDS.filter((c) => c.id !== 'trick').every((c) => c.reply?.length));
});

test('a lesson trick goes by her skill, a friend\'s by how often she did it; nothing is ever lost', () => {
  fresh();
  assert.equal(tricks.known().length, 0);
  for (const [lv, st] of [[0, 'wrong'], [1, 'wobbly'], [2, 'wobbly'], [3, 'neat'], [5, 'neat'], [6, 'show'], [10, 'show']]) { state.skills.manners.level = lv; assert.equal(tricks.stage('sit').id, st, `level ${lv}`); }
  assert.equal(tricks.stage('star').id, 'wrong');
  tricks.done('star'); assert.equal(tricks.can('star'), false, 'doing it wrong teaches nothing by itself');
  assert.ok(tricks.learn('star')); assert.equal(tricks.learn('star'), false);
  let last = 0;
  for (let i = 0; i < 20; i++) { tricks.done('star'); const lv = tricks.level('star'); assert.ok(lv >= last); last = lv; }
  assert.equal(tricks.stage('star').id, 'show');
  assert.equal(state.tricks.star, TIMES.at(-1));
  state.clock.day += 500; sanitize(); assert.equal(tricks.stage('star').id, 'show', 'also after a very long time');
  assert.ok(STAGES.every((s, i) => !i || s.from > STAGES[i - 1].from));
});

test('every friend teaches theirs at 4 hearts, once', () => {
  fresh();
  for (const who of Object.keys(LESSONS)) {
    const f = friends.of(who); f.met = true;
    for (let p = 0; friends.hearts(who) < TEACH.hearts; p++) { assert.equal(tricks.offer(who), null, `${who} with ${friends.hearts(who)} hearts`); f.points += 5; }
    const id = tricks.offer(who);
    assert.equal(TRICKS[id].who, who);
    tricks.learn(id);
    assert.equal(tricks.offer(who), null);
  }
  assert.equal(tricks.offer('max'), null);
  assert.equal(tricks.offers().length, 0);
  assert.equal(tricks.known().length, 8);
});

test('friends have a word to every trick and never the same twice in a row', () => {
  fresh();
  for (const who of Object.keys(REACT)) for (const id of ids) { let last = null; for (let i = 0; i < 6; i++) { const l = tricks.react(who, id); assert.ok(l, `${who}: ${id}`); if (REACT[who].any.length > 1 || REACT[who].others[id]) assert.notEqual(l, last, `${who}: ${id}`); last = l; } }
});

test('old saves: the step, and a broken one is mended without losing a trick', () => {
  const old = JSON.parse(JSON.stringify(freshState())); old.version = 56; delete old.tricks; delete old.habits; old.skills.jump.level = 4;
  replaceState(MIGRATIONS[56](old)); sanitize();
  assert.equal(state.version, 57); assert.equal(tricks.stage('jump').id, 'neat');
  Object.assign(state, { tricks: { puppet: 2, bow: 999, gone: 4, breath: 'x', sit: 5 }, habits: { 1: { dig: 5, x: 3 }, 99: { cook: 4 }, y: 7 } }); sanitize();
  assert.deepEqual(state.tricks, { puppet: 2, bow: TIMES.at(-1) });
  assert.deepEqual(state.habits, { 1: { dig: 5 } });
  state.tricks = null; state.habits = []; sanitize(); assert.deepEqual([state.tricks, state.habits], [{}, {}]);
});

test('habits: counted from what Daddy does, only the last seven days with something in them, one long evening is not everything', () => {
  fresh();
  assert.equal(habits.line(), null, 'nothing to tell on the first day');
  for (const [kind, k] of Object.entries(HABITS.kinds)) for (const [event, points] of k.on) { fresh(); bus.emit(event, {}); assert.equal(habits.lately()[kind], points, event); }
  fresh();
  for (let i = 0; i < 50; i++) bus.emit('dig:done');
  assert.equal(habits.lately().dig, HABITS.most); assert.equal(habits.top(), null, 'one evening is not a habit');
  state.clock.day++; for (let i = 0; i < 3; i++) bus.emit('dig:done');
  assert.equal(habits.top(), 'dig'); assert.match(habits.line().text, /digger/);
  for (let d = 0; d < HABITS.days; d++) { state.clock.day++; bus.emit('lara:petted'); bus.emit('lara:petted'); }
  assert.equal(habits.top(), 'cuddle', 'it drifts'); assert.equal(habits.lately().dig, 0);
  assert.ok(Object.keys(state.habits).length <= HABITS.days);
  const was = habits.lately(); state.clock.day += 30; assert.deepEqual(habits.lately(), was, 'days slept away change nothing');
  for (let d = 0; d < HABITS.days; d++, state.clock.day++) for (const e of ['train:done', 'dig:done', 'toy:played', 'cook:end']) bus.emit(e, {});
  assert.equal(habits.top(), null); assert.equal(habits.line().text, HABITS.mixed);
});

test('her own ideas are tinted, not turned over', () => {
  const w = (b, pull) => b.weight + Object.entries(b.habit || {}).reduce((t, [k, n]) => t + n * (pull[k] || 0), 0);
  for (const kind of Object.keys(HABITS.kinds)) {
    const day = BEHAVIOURS.filter((b) => b.night !== true), all = day.reduce((t, b) => t + w(b, { [kind]: 1 }), 0), hers = day.reduce((t, b) => t + (b.habit?.[kind] ? w(b, { [kind]: 1 }) : 0), 0);
    assert.ok(hers / all > 0.06, `${kind} shows (${(hers / all).toFixed(2)})`); assert.ok(hers / all < 0.35, `${kind} is not all she does (${(hers / all).toFixed(2)})`);
    assert.ok(BEHAVIOURS.some((b) => b.habit?.[kind] && SPEECH[b.talk]), `${kind}: she says something about it`);
  }
  for (const b of BEHAVIOURS) for (const k of Object.keys(b.habit || {})) assert.ok(HABITS.kinds[k], b.id);
});

let bad = 0;
for (const [name, fn] of tests) try { fn(); console.log('ok  ', name); } catch (e) { bad++; console.log('FAIL', name, '\n    ', e.message.split('\n').slice(0, 6).join('\n     ')); }
console.log(bad ? `${bad} failed` : 'tricks and habits are fine');
process.exit(bad ? 1 : 0);
