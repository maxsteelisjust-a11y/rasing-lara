// Skills (data/skills.js): each skill's level and XP in the save, XP from training (capped at the tier top until the
// skill's Cup is won, data/cups.js; Track's cap: the scents she has followed), and skill gates ({ skill, level } in data/zones.js). A training session itself: ui/training.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { SKILLS, TIERS, XP, TRAIN, trailCap } from '../data/skills.js';
import { skillCap } from '../data/cups.js';

export const skills = {
  of(id) { return state.skills[id] || { level: 0, xp: 0 }; },
  level(id) { return this.of(id).level; },
  /** The top level she can reach now: the tier top, lifted by each Cup won (systems/cups.js), or by scents followed (systems/scents.js). */
  cap(id) { return SKILLS[id]?.trails ? trailCap(id, state.scents.n) : skillCap(state.cups[id]); },
  /** Is that the very top? */
  top(id) { return this.cap(id) >= TIERS.at(-1); },
  /** At the cap: what lifts it. */
  capText(id) {
    if (this.top(id)) return 'the very top ⭐';
    if (!SKILLS[id].trails) return 'win the Cup 🏆';
    const left = SKILLS[id].trails.find((t) => t > state.scents.n) - state.scents.n;
    return `follow ${left} more scent${left === 1 ? '' : 's'} 👃`;
  },
  /** XP still needed for the next level (null at the cap). */
  need(id) { const s = this.of(id); return s.level >= this.cap(id) ? null : XP.need[s.level]; },
  atCap(id) { return this.level(id) >= this.cap(id); },
  /** Has she had a lesson at all? */
  trained() { return Object.values(state.skills).some((s) => s.level > 0 || s.xp > 0); },

  /** Add XP; returns the levels gained. */
  addXp(id, xp) {
    const s = (state.skills[id] ||= { level: 0, xp: 0 });
    let ups = 0;
    const cap = this.cap(id);
    s.xp += xp;
    while (s.level < cap && s.xp >= XP.need[s.level]) { s.xp -= XP.need[s.level]; s.level++; ups++; }
    if (s.level >= cap) s.xp = 0;
    if (ups) bus.emit('skill:up', { id, level: s.level });
    return ups;
  },

  /** A skill gate { skill, level }: true when Lara is good enough. */
  meets(gate) { return !gate || this.level(gate.skill) >= gate.level; },
  /** What a closed gate says. */
  needText(gate) { return `Lara needs ${SKILLS[gate.skill]?.short || gate.skill} ${gate.level} 🐾`; },

  canTrain() { return state.lara.needs.energy >= TRAIN.energyMin; },
};
