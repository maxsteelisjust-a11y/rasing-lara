// What happened to Lara today, for her dreams (data/bedtime.js DREAMS): listens to the game's events and keeps the newest of each
// in state.memories ({ id, key, day }). "Today" runs on past midnight until bedtime is over.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { clock } from '../core/clock.js';
import { BEDTIME } from '../data/sky.js';
import { MEMORY_KEEP } from '../data/bedtime.js';
import { MEETINGS } from '../data/meetings.js';

export const memories = {
  add(id, key = null) {
    const list = state.memories.filter((m) => !(m.id === id && m.key === key));
    list.unshift({ id, key, day: state.clock.day });
    state.memories = list.slice(0, MEMORY_KEEP);
  },

  /** Today's memories, newest first. */
  today() {
    const { day, minutes } = state.clock;
    const from = clock.isBedtime() && minutes < BEDTIME.to ? day - 1 : day;
    return state.memories.filter((m) => m.day >= from);
  },
};

export function initMemories() {
  const on = (event, id, key = () => null) => bus.on(event, (e) => memories.add(id, key(e)));
  bus.on('lara:eat', (e) => {
    const kind = ['meal', 'snack', 'drink'].find((k) => e[k]);
    if (kind) memories.add(kind, e[kind]);
  });
  bus.on('care:done', (e) => memories.add(e.id === 'bath' ? 'bath' : 'brush'));
  on('bowl:done', 'bowl');
  on('toy:played', 'toy', (id) => id);
  on('dig:done', 'dig');
  on('visitor:talk', 'friend', (e) => e.id);
  on('meeting:done', 'friend', (e) => MEETINGS[e.id]?.who);
  on('train:done', 'train', (e) => e.id);
  on('cup:done', 'cup');
  on('cardcup:won', 'cup');
  on('lara:petted', 'pet');
  on('lara:rolled', 'belly');
  on('lara:praised', 'praise');
  on('lara:cuddled', 'cuddle');
}
