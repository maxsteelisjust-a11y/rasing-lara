// Her habits (data/habits.js): counts what Daddy does with Lara, day by day, and tells what she is into lately: how strongly each kind colours her own ideas (actors/brain.js) and the line on her Journal
// page. Only the last days count, so it drifts. Data and state only, so plain Node can test it (tools/test_tricks.mjs). Saved in state.habits = { game day: { dig: points } }.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { HABITS as H } from '../data/habits.js';

export const habits = {
  init() { for (const [kind, k] of Object.entries(H.kinds)) for (const [event, points] of k.on) bus.on(event, () => this.add(kind, points)); },

  add(kind, points) {
    const day = (state.habits[state.clock.day] ||= {});
    day[kind] = Math.min(H.most, (day[kind] || 0) + points);
    for (const d of Object.keys(state.habits)) if (+d <= state.clock.day - H.days) delete state.habits[d];
  },

  /** { cuddle: points, ... } of the last days. */
  lately() {
    const out = Object.fromEntries(Object.keys(H.kinds).map((k) => [k, 0]));
    for (const [d, day] of Object.entries(state.habits)) if (+d > state.clock.day - H.days && +d <= state.clock.day) for (const k of Object.keys(out)) out[k] += day[k] || 0;
    return out;
  },

  /** How much each kind colours her: its share of it all (0..1), less while there is little to go by. */
  pull(kind) { const all = this.lately(), sum = Object.values(all).reduce((a, b) => a + b, 0); return sum ? (all[kind] / sum) * Math.min(1, sum / H.sure) : 0; },

  /** Her habit now, or null (nothing yet, or a bit of everything). */
  top() {
    const all = this.lately(), sum = Object.values(all).reduce((a, b) => a + b, 0), [kind, n] = Object.entries(all).sort((a, b) => b[1] - a[1])[0];
    return sum >= H.sure && n / sum >= H.share ? kind : null;
  },
  /** The line on her Journal page, or null in the first days. */
  line() { const sum = Object.values(this.lately()).reduce((a, b) => a + b, 0), top = this.top(); return sum < H.sure ? null : top ? { icon: H.kinds[top].icon, text: H.kinds[top].label } : { icon: '🌸', text: H.mixed }; },
};
