// Game clock and day/night: turns real time into game minutes, a smooth "night" amount 0..1 and phases.
import { state } from './state.js';
import { bus } from './bus.js';
import { SKY, PHASES, BEDTIME, NIGHT, LIGHT_SHARE, SLEEP_PACE, FAST_FORWARD } from '../data/sky.js';

export const DAY = 24 * 60;

function lerpColor(a, b, t) {
  const ch = (s) => ((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t;
  return (Math.round(ch(16)) << 16) | (Math.round(ch(8)) << 8) | Math.round(ch(0));
}
const smooth = (t) => t * t * (3 - 2 * t);
let lastPhase = null;
const DARK = (NIGHT.to - NIGHT.from + DAY) % DAY;   // game minutes of night in a day
const PACE = { dark: DARK / DAY / (1 - LIGHT_SHARE), light: (DAY - DARK) / DAY / LIGHT_SHARE };

export const clock = {
  fast: false, // test fast-forward ×60 (not saved, no button: set `__lara.clock.fast = true` from the console)

  /** Advance by real milliseconds; returns game minutes passed. */
  advance(realMs) {
    const gm = (realMs / 60000) * state.settings.speed * this.pace() * (this.fast ? FAST_FORWARD : 1) * (this.flies() ? SLEEP_PACE : 1);
    this.add(gm);
    return gm;
  },

  /** The time flies while Lara sleeps (not while a friend is at the house: they would be gone in a moment). */
  flies() { return state.lara.activity === 'sleeping' && !state.visits.now; },

  /** How quickly time goes by at this hour: nights are quick, days are slow (data/sky.js). */
  pace(m = state.clock.minutes) { return this.isDark(m) ? PACE.dark : PACE.light; },
  isDark(m = state.clock.minutes) { return m >= NIGHT.from || m < NIGHT.to; },

  /** Add game minutes, rolling days over. quiet = no events (offline catch-up). */
  add(gm, { quiet = false } = {}) {
    const c = state.clock;
    c.minutes += gm;
    while (c.minutes >= DAY) {
      c.minutes -= DAY; c.day += 1;
      if (!quiet) bus.emit('clock:newDay', c.day);
    }
    const ph = this.phase();
    if (lastPhase && ph.id !== lastPhase && !quiet) bus.emit('clock:phase', ph);
    lastPhase = ph.id;
  },

  phase(m = state.clock.minutes) {
    let p = PHASES[0];
    for (const ph of PHASES) if (m >= ph.from) p = ph;
    return p;
  },

  /** How dark it is (0..1) and the room tint, smoothly blended between keyframes. */
  sky(m = state.clock.minutes) {
    let i = SKY.findIndex((k) => k.m > m) - 1;
    if (i < 0) i = SKY.length - 2;
    const a = SKY[i], b = SKY[i + 1];
    const t = smooth(Math.min(1, Math.max(0, (m - a.m) / (b.m - a.m || 1))));
    return { night: a.night + (b.night - a.night) * t, tint: lerpColor(a.tint, b.tint, t) };
  },

  /** It is getting dark, or will within `ahead` game minutes. */
  darkSoon(ahead = 60, m = state.clock.minutes) { return [0, 0.5, 1].some((t) => this.sky((m + ahead * t) % DAY).night > 0); },

  isBedtime(m = state.clock.minutes) { return m >= BEDTIME.from || m < BEDTIME.to; },

  time(m = state.clock.minutes) {
    const t = Math.floor(m);
    return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  },
};
