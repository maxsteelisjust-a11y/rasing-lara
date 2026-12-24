// Training (Train on the park dock, or tap the training mat): pick a skill (data/skills.js) and Lara trots to the mat for
// its minigame. skillRows() draws every skill's level + XP bar; the Journal (profile + Skills page) uses it too.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { SKILLS, XP, TRAIN } from '../data/skills.js';
import { NEEDS } from '../data/needs.js';
import { needs } from '../systems/needs.js';
import { skills } from '../systems/skills.js';
import { help } from '../systems/help.js';
import { startMinigame } from '../minigames/engine.js';
import { openSheet } from './sheet.js';
import { toast } from './toast.js';

const PARK = 'park';
const MAT = 'train_mat';

export function initTraining() {
  bus.on('prop:train', openTraining);
  bus.on('skill:up', ({ id, level }) => setTimeout(() => toast(`🎉 Lara reached ${SKILLS[id].short} ${level}!`, 2600), 900));
}

/** Level + XP bar for every skill (bar-row style). */
export function skillRows() {
  return `<div class="bars">${Object.entries(SKILLS).map(([id, d]) => {
    const lv = skills.level(id), need = skills.need(id), xp = skills.of(id).xp;
    const fill = d.soon ? 0 : need ? Math.round((xp / need) * 100) : 100;
    const note = d.soon ? 'soon' : lv ? `Lv ${lv}` : 'new';
    return `<div class="bar-row"><span>${d.icon}</span><b>${d.short}</b><i><u style="width:${fill}%;background:#d9a5e8"></u></i><small>${note}</small></div>`;
  }).join('')}</div>`;
}

export function openTraining() {
  openSheet({
    id: 'training', title: '🏅 Training', compact: true,
    build(body, close) {
      body.innerHTML = `${help.first('training') ? '<p class="hint">Pick a lesson. Stars give bonus XP. A lesson stops at the top of its tier until Lara wins that skill’s Cup 🏆</p>' : ''}
        <div class="grid rooms">${Object.entries(SKILLS).map(([id, d]) => {
          const lv = skills.level(id);
          const sub = d.soon ? 'Soon' : skills.atCap(id) ? `Lv ${lv} · win the Cup 🏆` : lv ? `Lv ${lv} · ${skills.of(id).xp}/${skills.need(id)} XP` : 'New lesson';
          return `<button class="item room${d.soon ? ' soon' : ''}" data-skill="${id}"><span class="big">${d.icon}</span><small>${d.name}</small><i>${sub}</i></button>`;
        }).join('')}</div>`;
      body.querySelector('.grid').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-skill]'); if (!b) return;
        const d = SKILLS[b.dataset.skill];
        if (d.soon) { toast(d.soon, 2200); return; }
        close();
        scenes.goThen(PARK, () => toMat(b.dataset.skill));
      });
    },
  });
}

/** Lara trots to the training mat, then the lesson starts. */
function toMat(id) {
  const room = scenes.room();
  if (!room || state.place !== PARK) return;
  if (room.brain.sleeping) { toast('Shh… Lara is sleeping 💤 Train her when she wakes up', 2400); return; }
  if (!skills.canTrain()) { room.lara.say('Too sleepy to train… 💤'); return; }
  const mat = room.props.spot(MAT);
  const p = mat ? room.clampToFloor({ x: mat.x, y: mat.y }) : room.homePoint();   // a flat mat's spot is its middle
  room.brain.setPlan([{ walk: p }, { pose: 'happy', ms: 500, call: () => train(id) }, { pose: 'idle', ms: 3000 }]);
}

const words = (gain) => Object.entries(gain).filter(([, v]) => v > 0).map(([k, v]) => `+${v} ${NEEDS[k]?.label || k}`).join(' · ');

/** The skill's minigame at her level (harder as she grows); stars give bonus XP, leaving early counts as one star. */
function train(id) {
  const def = SKILLS[id], xpFor = (stars) => XP.base + (XP.stars[stars] || 0);
  if (!def?.game) return;
  let done = false;
  const finish = (stars) => {
    if (done) return;
    done = true;
    skills.addXp(id, xpFor(stars));
    for (const [k, v] of Object.entries(TRAIN.gain)) needs.add(k, v);
    bus.emit('train:done', { id });
    bus.emit('save:now');
  };
  const started = startMinigame(def.game, {
    level: Math.max(1, skills.level(id)),
    rewards: (stars) => [`${def.icon} ${def.name} +${xpFor(stars)} XP`, words(TRAIN.gain)].filter(Boolean),
    onDone: ({ stars }) => finish(stars),
  });
  if (started) { const off = bus.on('minigame:closed', (outcome) => { off(); if (!outcome) finish(1); }); }
}
