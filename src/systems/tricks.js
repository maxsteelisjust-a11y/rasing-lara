// Lara's tricks (data/tricks.js): which ones she can do and how well (wrong, wobbly, neat, showing off), who can teach her one now, and what a friend says to one. A skill's trick goes by the skill's level,
// a friend's by how often she has done it. Data and state only, so plain Node can test it (tools/test_tricks.mjs). Saved in state.tricks = { untouchable: times done (0 = never learned) }.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { pick } from '../core/random.js';
import { TRICKS, STAGES, TIMES, TEACH, LESSONS, REACT } from '../data/tricks.js';
import { friends } from './friends.js';
import { skills } from './skills.js';

const heard = {};   // friend → what they said last to a trick (not saved)

export const tricks = {
  /** 0 = can't, then 1 to 10 for a skill's trick, or the stage's first level for a friend's. */
  level(id) {
    const t = TRICKS[id];
    if (t.skill) return skills.level(t.skill);
    const n = state.tricks[id] || 0;
    return n >= TIMES[2] ? STAGES[3].from : n >= TIMES[1] ? STAGES[2].from : n >= TIMES[0] ? STAGES[1].from : 0;
  },
  stage(id) { const lv = this.level(id); return STAGES.filter((s) => lv >= s.from).at(-1); },
  can(id) { return this.level(id) > 0; },
  known() { return Object.keys(TRICKS).filter((id) => this.can(id)); },

  /** She did it (asked, or practising by herself). */
  done(id) { if (TRICKS[id].who && this.can(id)) state.tricks[id] = Math.min(TIMES[2], state.tricks[id] + 1); },

  // ---- friends teach ------------------------------------------------------------------------
  of: (who) => Object.keys(TRICKS).find((id) => TRICKS[id].who === who) || null,
  /** The trick this friend would teach her now, or null. */
  offer(who) { const id = this.of(who); return id && !this.can(id) && friends.of(who).met && friends.hearts(who) >= TEACH.hearts ? id : null; },
  /** Everybody with a trick for her: friend ids. */
  offers() { return Object.keys(LESSONS).filter((who) => this.offer(who)); },
  learn(id) {
    if (this.can(id)) return false;
    state.tricks[id] = TIMES[0];
    bus.emit('trick:learned', { id });
    bus.emit('save:now');
    return true;
  },

  /** What this friend says to it: their own trick, somebody else's, or anything. */
  react(who, id) {
    const r = REACT[who], own = TRICKS[id].who === who ? r.mine : r.others[id], all = own?.length ? own : r.any;
    const fresh = all.filter((l) => l !== heard[who]), line = pick(fresh.length ? fresh : [...r.any].filter((l) => l !== heard[who]).concat(all).slice(0, 1));
    heard[who] = line;
    return friends.voice(who, [line])[0] || null;
  },
};
