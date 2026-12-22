// Skills (data/skills.js): each skill's level and XP in the save, XP from training (capped at the tier top until the
// skill's Cup is won, data/cups.js), skill gates ({ skill, level } in data/zones.js) and starting a training session at the park mat.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { needs } from './needs.js';
import { startMinigame } from '../minigames/engine.js';
import { SKILLS, XP, TRAIN } from '../data/skills.js';
import { skillCap } from '../data/cups.js';
import { NEEDS } from '../data/needs.js';

const words = (gain) => Object.entries(gain).filter(([, v]) => v > 0).map(([k, v]) => `+${v} ${NEEDS[k]?.label || k}`).join(' · ');

export const skills = {
  of(id) { return state.skills[id] || { level: 0, xp: 0 }; },
  level(id) { return this.of(id).level; },
  /** The top level she can reach now: the tier top, lifted by each Cup won (systems/cups.js). */
  cap(id) { return skillCap(state.cups[id]); },
  /** XP still needed for the next level (null at the cap). */
  need(id) { const s = this.of(id); return s.level >= this.cap(id) ? null : XP.need[s.level]; },
  atCap(id) { return this.level(id) >= this.cap(id); },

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
  needText(gate) { if (gate.later && SKILLS[gate.skill]?.soon) return gate.later; return `Lara needs ${SKILLS[gate.skill]?.short || gate.skill} ${gate.level} 🐾`; },

  canTrain() { return state.lara.needs.energy >= TRAIN.energyMin; },

  /** Play the skill's minigame at her level (harder as she grows); stars give bonus XP. Returns false if it can't start. */
  train(id, onEnd) {
    const def = SKILLS[id];
    if (!def?.game) return false;
    const xpFor = (stars) => XP.base + (XP.stars[stars] || 0);
    let done = false;
    const finish = (stars) => {
      if (done) return;
      done = true;
      const ups = this.addXp(id, xpFor(stars));
      for (const [k, v] of Object.entries(TRAIN.gain)) needs.add(k, v);
      onEnd?.({ stars, ups, level: this.level(id) });
      bus.emit('train:done', { id });
      bus.emit('save:now');
    };
    const started = startMinigame(def.game, {
      level: Math.max(1, this.level(id)),
      rewards: (stars) => [`${def.icon} ${def.name} +${xpFor(stars)} XP`, words(TRAIN.gain)].filter(Boolean),
      onDone: ({ stars }) => finish(stars),
    });
    if (started) { const off = bus.on('minigame:closed', (outcome) => { off(); if (!outcome) finish(1); }); }
    return started;
  },
};
