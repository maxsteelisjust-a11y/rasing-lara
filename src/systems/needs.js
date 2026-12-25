// Needs simulation: drains/refills Lara's needs by activity, works out mood, conditions and low alerts.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { NEEDS, ACTIVITIES, MOODS, CONDITIONS, LOW, CRITICAL } from '../data/needs.js';

const clamp = (v) => Math.max(0, Math.min(100, Number.isFinite(v) ? v : 50));
const alerted = {}; // need -> 'low' | 'critical', so each dip alerts once

export const needs = {
  /** Run the simulation for some game minutes. activity defaults to what Lara is doing now. pace = how fast they go down (0 = not at all, in the middle of a scene: systems/needsPace.js); what she gains stays. */
  tick(gameMinutes, { activity = state.lara.activity, quiet = false, pace = 1 } = {}) {
    const act = ACTIVITIES[activity] || ACTIVITIES.awake;
    const n = state.lara.needs;
    for (const [k, def] of Object.entries(NEEDS)) {
      const mult = act.mult[k] ?? act.mult['*'] ?? 1;
      const gain = act.gain[k] ?? 0;
      n[k] = clamp(n[k] + ((gain - def.drain * mult * pace) * gameMinutes) / 60);
    }
    this.checkLow(quiet);
    if (!quiet) bus.emit('needs:changed', n);
  },

  add(key, amount) {
    state.lara.needs[key] = clamp(state.lara.needs[key] + amount);
    this.checkLow();
    bus.emit('needs:changed', state.lara.needs);
  },

  /** After a long time away or a whole night: no need is below `floor` because of it (one that was lower before stays where it was). */
  atLeast(floor, before) {
    const n = state.lara.needs;
    for (const k of Object.keys(NEEDS)) n[k] = Math.max(n[k], Math.min(floor, before[k]));
  },

  fillAll() {
    for (const k of Object.keys(NEEDS)) state.lara.needs[k] = 100;
    this.checkLow();
    bus.emit('needs:changed', state.lara.needs);
  },

  /** Weighted average of all needs, 0..100. */
  mood() {
    let sum = 0, w = 0;
    for (const [k, def] of Object.entries(NEEDS)) { sum += state.lara.needs[k] * def.weight; w += def.weight; }
    return sum / w;
  },

  moodInfo() {
    const m = this.mood();
    return MOODS.find((row) => m >= row.min) || MOODS[MOODS.length - 1];
  },

  conditions() {
    const n = state.lara.needs;
    return CONDITIONS.filter((c) => (c.all ? Object.values(n).every((v) => v >= c.all) : n[c.need] < c.below));
  },

  /** The most urgent need under LOW, or null. */
  lowest() {
    let best = null;
    for (const [k, v] of Object.entries(state.lara.needs)) if (v < LOW && (!best || v < state.lara.needs[best])) best = k;
    return best;
  },

  checkLow(quiet = false) {
    for (const [k, v] of Object.entries(state.lara.needs)) {
      const level = v < CRITICAL ? 'critical' : v < LOW ? 'low' : null;
      if (!level) { if (v > LOW + 5) delete alerted[k]; continue; }
      if (alerted[k] === level || (alerted[k] === 'critical' && level === 'low')) continue;
      alerted[k] = level;
      if (!quiet) bus.emit('needs:low', { key: k, level });
    }
  },
};
