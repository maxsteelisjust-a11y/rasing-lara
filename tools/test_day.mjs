// Day and night: how much of the playing time is light, coming back after a long time away, "Sleep until morning". Plain Node: `node tools/test_day.mjs`
import assert from 'node:assert/strict';
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.document = { addEventListener() {}, getElementById: () => null };
const { state, freshState, replaceState } = await import('../src/core/state.js');
const { clock, DAY } = await import('../src/core/clock.js');
const { catchUp } = await import('../src/core/save.js');
const { morning } = await import('../src/systems/morning.js');
const { bus } = await import('../src/core/bus.js');
const { SKY, PHASES } = await import('../src/data/sky.js');
const { NEEDS } = await import('../src/data/needs.js');
const { noodleBar } = await import('../src/systems/noodleBar.js');

const reset = (minutes = 480, day = 5) => { replaceState(freshState()); Object.assign(state.clock, { day, minutes }); };
const abs = () => state.clock.day * DAY + state.clock.minutes;

// ---- a day of playing ------------------------------------------------------------------------------
reset(0);
let real = 0, light = 0, bright = 0;
while (state.clock.day === 5) { clock.advance(1000); real += 1 / 60; const n = clock.sky().night; if (n < 0.5) light += 1 / 60; if (n < 0.05) bright += 1 / 60; }
assert.ok(Math.abs(real - DAY / state.settings.speed) < 1, `a day still takes ${DAY / state.settings.speed} real minutes (${real.toFixed(1)})`);
assert.ok(light / real > 0.73 && light / real < 0.8, `about three quarters is light (${(light / real).toFixed(2)})`);
assert.ok(bright / real > 0.58, `most of it is full day (${(bright / real).toFixed(2)})`);
for (let m = 420; m <= 1140; m += 10) assert.equal(clock.sky(m).night, 0, `bright at ${clock.time(m)}`);
assert.ok(clock.sky(1200).night < 0.5 && clock.sky(1200).night > 0.1, 'sunset at 20:00');
assert.ok(SKY.every((k) => k.night <= 0.85), 'night is never pitch dark');
assert.ok(PHASES.every((p, i) => !i || p.from > PHASES[i - 1].from));
const stay = (from, to) => { reset(from); let r = 0; while (state.clock.minutes < to) { clock.advance(1000); r += 1 / 60; } return r; };
const [open, shut] = noodleBar.def.hours;
assert.ok(stay(open, shut) >= 18, `the Noodle Bar is open at least as long as before (${stay(open, shut).toFixed(1)} real minutes)`);

// ---- away ----------------------------------------------------------------------------------------------
for (let from = 0; from < DAY; from += 15) for (const mins of [2, 5, 10, 25, 30, 45, 60, 90, 120, 180, 480, 3000, 60 * 24 * 30]) {
  reset(from);
  const before = abs(), needs = { ...state.lara.needs }, what = `${clock.time(from)}, ${mins} real minutes away → day ${state.clock.day} ${clock.time()}`;
  const away = catchUp(mins), after = abs();
  assert.ok(after >= before && after - before <= DAY + 0.01, `${what}: never back, never more than a day (${after - before})`);
  assert.ok(away.newDays <= 1, what);
  if (mins >= 35) assert.ok(clock.sky().night < 0.05, `${what}: he comes back to daylight (${clock.time()})`);
  if (mins >= 35) { assert.equal(state.lara.activity, 'awake'); for (const k of Object.keys(NEEDS)) assert.ok(state.lara.needs[k] >= Math.min(30, needs[k]) - 0.01, `${what}: ${k} ${state.lara.needs[k]}`); }
}
reset(600); state.lara.needs.thirst = 8; catchUp(5000); assert.ok(state.lara.needs.thirst >= 8 - 0.01, 'a need that was low already does not get worse');
reset(940); catchUp(35); assert.equal(state.clock.day, 5); assert.ok(state.clock.minutes <= 1050, 'the evening waited: the Noodle Bar can still be reached');

// ---- sleep until morning ----------------------------------------------------------------------------------
reset(720); state.lara.activity = 'sleeping'; assert.ok(!morning.can(), 'not for a nap by day');
reset(1330); assert.ok(!morning.can(), 'not while she is awake');
for (const from of [1235, 1330, 1439, 60, 400]) {
  reset(from); state.lara.activity = 'sleeping'; Object.assign(state.lara.needs, { bladder: 32, thirst: 40, energy: 20 });
  let days = 0; const off = bus.on('clock:newDay', () => days++), day = state.clock.day;
  assert.ok(morning.skip(), `from ${clock.time(from)}`); off();
  assert.equal(Math.round(state.clock.minutes), 425); assert.equal(state.clock.day, from > 425 ? day + 1 : day); assert.equal(days, from > 425 ? 1 : 0, 'the new day is announced once');
  assert.ok(state.lara.needs.energy >= 90 && state.lara.needs.bladder >= 32 && state.lara.needs.thirst >= 35, 'rested, and nothing is urgent');
  assert.ok(!morning.can(), 'morning now');
}
console.log('Day and night test passed');
