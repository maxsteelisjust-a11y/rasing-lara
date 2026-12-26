// The end of a lesson (ui/training.js): one small card over the lawn with the stars, the XP bar filling up, a new level with its own little moment, and "Again" (at once) or "Done".
import { SKILLS, TRAIN, XP } from '../data/skills.js';
import { NEEDS } from '../data/needs.js';
import { bus } from '../core/bus.js';
import { skills } from '../systems/skills.js';
import { card } from './ask.js';
import { pic } from './icon.js';

const FILL_MS = 520;      // one way of the bar
const gains = Object.entries(TRAIN.gain).filter(([, v]) => v > 0).map(([k, v]) => `+${v} ${NEEDS[k].label}`).join(' · ');

/** was = { level, xp } before it. True = once more. */
export async function lessonEnd(id, stars, was) {
  const def = SKILLS[id], now = skills.of(id), ups = now.level - was.level, tired = !skills.canTrain();
  const top = skills.atCap(id) && !ups;     // no room for more XP before the next cup
  const share = (level, xp) => (skills.atCap(id) && level === now.level ? 1 : xp / XP.need[level]);
  const note = skills.atCap(id) ? `Top of this tier: ${skills.capText(id)}` : `${now.xp} of ${skills.need(id)} XP to ${def.short} ${now.level + 1}`;
  const pick = await card({
    look: 'lesson', icon: pic(def, 'ic'), title: def.name,
    html: `<div class="stars">${[1, 2, 3].map((n) => `<i class="${n <= stars ? 'on' : ''}" style="animation-delay:${n * 110}ms">★</i>`).join('')}</div>
      <div class="xp"><b>${def.short} ${was.level}</b><i><u style="width:${share(was.level, was.xp) * 100}%"></u></i><small>${top ? 'full' : `+${XP.base + XP.stars[stars]} XP`}</small></div>
      <p class="up" ${ups ? '' : 'hidden'}>🎉 ${def.short} ${now.level}!</p>
      <p class="note">${note}<br>${tired ? 'She is too sleepy for one more 💤' : gains}</p>`,
    buttons: [{ id: 'no', label: 'Done' }, tired ? { id: 'nap', label: 'To her bed 💤', hot: true } : { id: 'again', label: 'Again', hot: true }],
    shown: (el) => fill(el, was.level, now.level, share(now.level, now.xp), def.short),
  });
  if (pick === 'nap') bus.emit('guide:go', { nap: true });
  return pick === 'again';
}

/** The bar runs full for every new level, then to where it stands now. */
async function fill(el, from, to, end, name) {
  const bar = el.querySelector('.xp u'), label = el.querySelector('.xp b'), up = el.querySelector('.up');
  const run = (a, b) => bar.animate([{ width: a }, { width: `${b * 100}%` }], { duration: FILL_MS, easing: 'ease-out', fill: 'forwards' }).finished;
  await new Promise((r) => setTimeout(r, 250));
  for (let level = from; level < to; level++) {
    await run(level === from ? bar.style.width : '0%', 1);
    label.textContent = `${name} ${level + 1}`;
    up.classList.add('now');
  }
  await run(from === to ? bar.style.width : '0%', end);
}
