// Game clock and day/night: turns real time into game minutes and a smooth "night" amount 0..1.
import { state } from './state.js';
import { bus } from './bus.js';

const DAY = 24 * 60;

// Keyframes for how dark it is (0 = full day, 1 = full night) and the tint colour.
const SKY = [
  { m: 0,    night: 1,   tint: 0x8f80d6 },
  { m: 300,  night: 1,   tint: 0x8f80d6 },
  { m: 390,  night: 0.4, tint: 0xffd0b5 }, // dawn
  { m: 480,  night: 0,   tint: 0xffffff },
  { m: 1050, night: 0,   tint: 0xffffff },
  { m: 1140, night: 0.45,tint: 0xffb3c6 }, // dusk
  { m: 1230, night: 1,   tint: 0x8f80d6 },
  { m: DAY,  night: 1,   tint: 0x8f80d6 },
];

function lerpColor(a, b, t) {
  const r = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t;
  const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t;
  const bl = (a & 255) + ((b & 255) - (a & 255)) * t;
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(bl);
}
const smooth = (t) => t * t * (3 - 2 * t);

export const clock = {
  fast: false,
  /** Advance by real milliseconds; returns game minutes passed. */
  advance(realMs) {
    const mult = this.fast ? 60 : 1;
    const gm = (realMs / 60000) * state.clock.speed * mult;
    state.clock.minutes += gm;
    if (state.clock.minutes >= DAY) { state.clock.minutes -= DAY; state.clock.day += 1; bus.emit('clock:newDay', state.clock.day); }
    return gm;
  },
  sky() {
    const m = state.clock.minutes;
    let i = SKY.findIndex((k) => k.m > m) - 1;
    if (i < 0) i = 0;
    const a = SKY[i], b = SKY[i + 1];
    const t = smooth((m - a.m) / (b.m - a.m || 1));
    return { night: a.night + (b.night - a.night) * t, tint: lerpColor(a.tint, b.tint, t) };
  },
  label() {
    const m = Math.floor(state.clock.minutes);
    const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0');
    const icon = h >= 6 && h < 19 ? '☀︎' : '☾';
    return `${icon} Day ${state.clock.day} · ${String(h).padStart(2, '0')}:${mm}`;
  },
};
