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
    const same = (m) => m.id === id && m.key === key, main = state.memories.some((m) => same(m) && m.main && m.day === state.clock.day), list = state.memories.filter((m) => !same(m));
    list.unshift({ id, key, day: state.clock.day, ...(main && { main }) });
    state.memories = list.slice(0, MEMORY_KEEP);
  },

  /** The main thing of her day (systems/chapter.js): the friend it was about, or null. She dreams of it first. */
  main(who) {
    this.add(who ? 'friend' : 'story', who);
    state.memories[0].main = true;
  },

  /** Today's memories: the main thing first, then newest first. */
  today() {
    const { day, minutes } = state.clock;
    const from = clock.isBedtime() && minutes < BEDTIME.to ? day - 1 : day;
    return state.memories.filter((m) => m.day >= from).sort((a, b) => !!b.main - !!a.main);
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
