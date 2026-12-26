// Training (Train on the park dock, or tap the training ring): pick a skill (data/skills.js) and its minigame starts at once, while Lara trots to the mat in the ring; at the end one small card with
// "Again" (ui/lessonEnd.js). She stays at the mat between lessons. skillRows() draws every skill's level + XP bar; the Journal (profile + Skills page) uses it too.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { SKILLS, XP, TRAIN } from '../data/skills.js';
import { needs } from '../systems/needs.js';
import { skills } from '../systems/skills.js';
import { help } from '../systems/help.js';
import { startMinigame, fetchMinigame } from '../minigames/engine.js';
import { lessonEnd } from './lessonEnd.js';
import { openSheet } from './sheet.js';
import { pic } from './icon.js';
import { toast, news } from './toast.js';

const PARK = 'park';
const KNOWN = 2;              // after so many lessons in a skill no tip card comes any more
const LESSON_MS = 600000;      // she stays at the mat as long as lessons go on,
const REST_MS = 12000;        // and so long after the last one
let lesson = false;           // one is going on: its card tells of a new level

export function initTraining() {
  bus.on('prop:train', openTraining);
  bus.on('skill:up', ({ id, level }) => { if (!lesson) news(`🎉 Lara reached ${SKILLS[id].short} ${level}!`); });
}

/** How far she is to the next level, 0 to 100 (100 = something else has to come first, e.g. a cup). */
const filled = (id) => { const need = skills.need(id); return need ? Math.round((skills.of(id).xp / need) * 100) : 100; };

/** Level + XP bar for every skill (bar-row style). */
export function skillRows() {
  return `<div class="bars">${Object.entries(SKILLS).map(([id, d]) => {
    const lv = skills.level(id), fill = filled(id);
    const note = lv ? `Lv ${lv}` : 'new';
    return `<div class="bar-row">${pic(d, 'ic')}<b>${d.short}</b><i><u style="width:${fill}%;background:#d9a5e8"></u></i><small>${note}</small></div>`;
  }).join('')}</div>`;
}

export function openTraining() {
  fetchMinigame(Object.values(SKILLS).map((d) => d.game));
  openSheet({
    id: 'training', title: '🏅 Training', compact: true,
    build(body, close) {
      const waits = Object.keys(SKILLS).filter((id) => skills.atCap(id) && !skills.top(id)), sign = (id) => (SKILLS[id].trails ? '👃' : '🏆');
      body.innerHTML = `${waits.length ? `<p class="hint">To go on: ${[...new Set(waits.map((id) => skills.capText(id)))].join(' · ')}</p>` : ''}<div class="grid rooms lessons">${Object.entries(SKILLS).map(([id, d]) => {
        const lv = skills.level(id);
        return `<button class="item room" data-skill="${id}">${pic(d)}<small>${d.name}</small>
          <span class="bar"><u style="width:${filled(id)}%"></u></span><i>${lv ? `Level ${lv}` : 'New!'}${waits.includes(id) ? ` ${sign(id)}` : ''}</i></button>`;
      }).join('')}</div>`;
      body.querySelector('.grid').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-skill]'); if (!b) return;
        close();
        scenes.goThen(PARK, () => train(b.dataset.skill));
      });
    },
  });
}

/** What the skill's minigame needs to know now: harder as she grows, no tip cards once he knows the lesson. */
const setup = (id) => ({ level: Math.max(1, skills.level(id)), known: help.count(`lesson_${id}`) >= KNOWN || skills.level(id) >= KNOWN });

/** The lesson, as often as he likes; stars give bonus XP, leaving early counts as one star. */
function train(id) {
  const room = scenes.room();
  if (!room || state.place !== PARK) return;
  if (room.brain.sleeping) { toast('Shh… Lara is sleeping 💤 Train her when she wakes up', 2400); return; }
  if (!skills.canTrain()) { room.lara.say('Too sleepy to train… 💤'); toast('A nap helps 💤', 2600, { go: { nap: true } }); return; }
  const [x, y] = room.painted.defs.ring.mat, stay = (ms, first = null) => room.brain.setPlan([{ walk: { x, y }, run: true }, first, { pose: 'idle', ms }].filter(Boolean));
  const finish = (stars) => {
    const was = { ...skills.of(id) };
    lesson = true;
    skills.addXp(id, XP.base + XP.stars[stars]);
    lesson = false;
    for (const [k, v] of Object.entries(TRAIN.gain)) needs.add(k, v);
    help.first(`lesson_${id}`);
    bus.emit('train:done', { id });
    bus.emit('save:now');
    return was;
  };
  const started = startMinigame(SKILLS[id].game, {
    ...setup(id),
    async result({ stars }) {
      const was = finish(stars);
      return (await lessonEnd(id, stars, was)) ? setup(id) : null;
    },
  });
  if (!started) return;
  stay(LESSON_MS);
  const off = bus.on('minigame:closed', (outcome) => { off(); if (!outcome) finish(1); if (room.sys.isActive()) stay(REST_MS, { pose: 'happy', ms: 900 }); });
}
