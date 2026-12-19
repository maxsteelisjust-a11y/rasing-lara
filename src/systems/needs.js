// Needs simulation: drains Lara's needs over game time and works out her mood.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { NEEDS } from '../data/needs.js';

const clamp = (v) => Math.max(0, Math.min(100, v));

export const needs = {
  tick(gameMinutes, { quiet = false } = {}) {
    const n = state.lara.needs;
    for (const [k, def] of Object.entries(NEEDS)) n[k] = clamp(n[k] - (def.drain * gameMinutes) / 60);
    if (!quiet) bus.emit('needs:changed', n);
  },
  add(key, amount) {
    state.lara.needs[key] = clamp(state.lara.needs[key] + amount);
    bus.emit('needs:changed', state.lara.needs);
  },
  mood() {
    const v = Object.values(state.lara.needs);
    return v.reduce((a, b) => a + b, 0) / v.length;
  },
};
