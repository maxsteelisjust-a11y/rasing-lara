// Circus acts (Acts on the circus dock): each friend's act with its three levels, her best stars and what a show pays today, or what the act still waits
// for. A tap on a level takes Lara to the circus Stage and starts it (systems/actShow.js); the friend has the last word, and the Jester after them. Pierrot's puppet stories have a card here too (ui/puppetTheatre.js). Rules: systems/acts.js.
import { state } from '../core/state.js';
import { scenes } from '../core/scenes.js';
import { url } from '../core/assets.js';
import { ACTS, ACT_TEXT as T } from '../data/acts.js';
import { ECONOMY } from '../data/economy.js';
import { VISITORS } from '../data/visitors.js';
import { acts } from '../systems/acts.js';
import { friends } from '../systems/friends.js';
import { playAct } from '../systems/actShow.js';
import { goButton } from './goButton.js';
import { openSheet } from './sheet.js';
import { puppetRow, enterPuppets } from './puppetTheatre.js';
import { heartScenes } from './visitorTalk.js';
import { addNote } from './notes.js';
import { toast } from './toast.js';

const E = ECONOMY.acts, STAGE = 'circus_stage';
const MOOD = { 1: 'annoyed', 2: 'neutral', 3: 'happy' };

export function openActs() {
  openSheet({
    id: 'acts', title: T.title,
    build(body, close) {
      body.innerHTML = `<p class="hint">${T.hint}</p><div class="actlist">${acts.ids().map(row).join('')}${puppetRow()}</div>`;
      body.addEventListener('click', (e) => {
        if (e.target.closest('[data-puppets]')) { enterPuppets(close); return; }
        const b = e.target.closest('[data-act]');
        if (b) enter(b.dataset.act, +b.dataset.level, close);
      });
    },
  });
}

function row(id) {
  const act = ACTS[id], v = VISITORS[act.who], lock = acts.lock(id), met = !!state.friends[act.who]?.met;
  const face = met ? `<img class="face" src="${url(`${v.head}_${lock ? 'neutral' : 'happy'}`)}" alt="">` : `<span class="face">❔</span>`;
  const head = `${face}<div class="mid"><b>${act.icon} ${met ? act.name : '???'}</b>`;
  if (lock) return `<section class="act locked"><header>${head}${lock.map((l) => `<small>${l.met ? '✅' : '🔒'} ${l.text}</small>`).join('')}</div>${goButton(lock.find((l) => !l.met)?.go)}</header></section>`;
  const best = acts.of(id).best, paid = acts.paid(id), away = acts.away(id);
  const status = away ? T.town(v.name, away) : paid ? T.left(acts.left(id), E.perDay, E.energy) : acts.left(id) ? T.tired : T.sold;
  return `<section class="act${away ? ' away' : ''}"><header>${head}<small>${act.hint}</small><small class="st">${status}</small></div></header>
    <div class="lv">${act.levels.map((name, i) => {
      const open = acts.open(id, i);
      return `<button data-act="${id}" data-level="${i}" class="${open ? '' : 'shut'}"><b>${name}</b><span class="s">${open ? `${'★'.repeat(best[i])}<u>${'★'.repeat(3 - best[i])}</u>` : '🔒'}</span><small>${paid ? `up to ${acts.coins(i, 3)} 🪙` : 'for fun'}</small></button>`;
    }).join('')}</div></section>`;
}

/** To the Stage, then the show. */
function enter(id, level, close) {
  const act = ACTS[id], away = acts.away(id);
  if (away) { toast(T.town(VISITORS[act.who].name, away), 2400); return; }
  if (!acts.open(id, level)) { toast(T.locked(act.levels[level - 1]), 2400); return; }
  close();
  scenes.goThen(STAGE, async () => {
    if (state.place !== STAGE || scenes.room()?.meetings?.running) return;
    if (scenes.room()?.brain.sleeping) { toast(T.sleeping, 2400); return; }
    await scenes.room().residents.host('before');
    if (state.place === STAGE && !scenes.room()?.meetings?.running) playAct(id, level, (r) => r && after(id, r));
  });
}

/** The friend's last word, a new heart if she earned one, and what to play next. */
async function after(id, { stars, line, scenes: list, opened }) {
  const act = ACTS[id];
  if (opened) addNote(act.icon, `${act.name}: 3 stars! "${opened}" is open now.`);
  await heartScenes(act.who, list, line, MOOD[stars]);
  if (!list.length) await scenes.room()?.residents.host(stars > 1 ? 'won' : 'lost');
  if (friends.quest(act.who)?.found && friends.questState(act.who) === 'ready') await scenes.room()?.meetings.playQuest(act.who);   // the show was what a quest asked for
}
