// Cups (Cups on the park dock): pick a skill, see its ladder of four cups (Puppy → Star) with what each needs, her best
// rosettes and the prize, and enter one. Entering takes Lara to the park, then the stage show (ui/cupShow.js) opens.
// openCups('circus') (Cups on the circus dock) lists the three circus cups instead (data/circusCups.js) and plays them on the circus Stage.
import { state } from '../core/state.js';
import { scenes } from '../core/scenes.js';
import { url } from '../core/assets.js';
import { liveEntries } from '../core/content.js';
import { SKILLS } from '../data/skills.js';
import { CUPS, TROPHY } from '../data/cups.js';
import { CIRCUS_ID, CIRCUS_CUPS } from '../data/circusCups.js';
import { ECONOMY } from '../data/economy.js';
import { cups } from '../systems/cups.js';
import { skills } from '../systems/skills.js';
import { help } from '../systems/help.js';
import { openSheet } from './sheet.js';
import { openCupShow } from './cupShow.js';
import { toast } from './toast.js';
import { pic } from './icon.js';

const stageOf = (ladder) => (ladder === CIRCUS_ID ? 'circus_stage' : 'park');   // where each ladder's show is held
let skill = 'manners';
let how = false;   // the line at the top, the first few times

export function openCups(ladder = 'dog') {
  if (ladder === CIRCUS_ID) skill = CIRCUS_ID; else if (skill === CIRCUS_ID) skill = 'manners';
  openSheet({
    id: 'cups', title: ladder === CIRCUS_ID ? '🎪 Circus cups' : '🏆 Dog-show cups', compact: true,
    build(body, close) {
      how = help.first('cups');
      render(body);
      body.addEventListener('click', (e) => {
        const t = e.target.closest('[data-skill]');
        if (t) { skill = t.dataset.skill; render(body); return; }
        const c = e.target.closest('[data-cup]');
        if (c) enter(c.dataset.cup, close);
      });
    },
  });
}

function render(body) {
  if (skill === CIRCUS_ID) {
    body.innerHTML = `${how ? '<p class="hint">Three acts on the circus stage, each one a different trick: Sit, Come and Jump. 2 rosettes win the cup. Pierrot judges 🎪</p>' : ''}
      <div class="cuplist">${liveEntries(CIRCUS_CUPS).map(([id, c]) => cupRow(id, c)).join('')}</div>`;
    return;
  }
  const ids = cups.skills();
  body.innerHTML = `${how ? '<p class="hint">Three rounds on the park stage, harder than training. 2 rosettes win the cup and lift her level cap 🌟</p>' : ''}
    <nav class="tabs cuptabs">${ids.map((id) => `<button data-skill="${id}" class="${id === skill ? 'on' : ''}">
      <img src="${url(TROPHY[id])}" alt=""><span>${SKILLS[id].short}</span><small>Lv ${skills.level(id)}</small></button>`).join('')}</nav>
    <div class="cuplist">${liveEntries(CUPS).map(([id, c]) => cupRow(id, c)).join('')}</div>`;
}

function cupRow(id, c) {
  const rec = cups.record(skill, id), lock = cups.lock(skill, id), won = cups.won(skill, id);
  const rosettes = [0, 1, 2].map((i) => `<img class="${i < rec.best ? 'on' : ''}" src="${url('ui/award_rosette_gold')}" alt="">`).join('');
  const prize = cups.prizeText(skill, id);
  const note = lock ? `🔒 ${lock}` : won ? 'Won! A replay pays a little' : rec.runs ? 'Not won yet, try again' : 'Ready to enter';
  return `<button class="cuprow${lock ? ' locked' : ''}${won ? ' won' : ''}" data-cup="${id}">
    <img class="tr" src="${url(c.trophy || TROPHY[skill])}" alt=""><div class="mid"><b>${c.name}</b><small>${note}</small>
    ${skill === CIRCUS_ID ? `<small>${c.acts.map((a) => `${pic(SKILLS[a.skill], 'ic')} ${a.name}`).join(' · ')}</small>` : ''}
    <small class="pz">🪙 ${ECONOMY.cups.coins[id]}${prize && !rec.prize ? ` · ${prize}` : ''}${c.card && !won ? ` · 🃏` : ''}</small></div>
    <div class="ros">${rosettes}</div></button>`;
}

/** Take Lara to the stage (the park's, or the circus Stage), then open the show. */
function enter(cup, close) {
  const lock = cups.lock(skill, cup);
  if (lock) { toast(lock, 2400, { go: cups.key(skill, cup) }); return; }
  if (cups.tired()) { toast('Lara is too tired for a show. A nap helps 💤', 2600, { go: { nap: true } }); return; }
  close();
  const stage = stageOf(skill);
  scenes.goThen(stage, () => {
    const room = scenes.room();
    if (room?.brain.sleeping) { toast('Shh… Lara is sleeping 💤 The show can wait', 2400); return; }
    if (state.place === stage) openCupShow(skill, cup);
  });
}
