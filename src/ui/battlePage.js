// The Battle tab of the Journal's Cards page: Gojo's lesson first, then every visitor with how far Lara has beaten them (★ per step), the table mat they guard
// and a Battle button, or what is still needed. Tapping sends 'battle:open' (ui/visitorTalk.js starts it). Rules in systems/battles.js.
import { url } from '../core/assets.js';
import { bus } from '../core/bus.js';
import { battles } from '../systems/battles.js';
import { cardCup } from '../systems/cardCup.js';
import { friends } from '../systems/friends.js';
import { VISITORS } from '../data/visitors.js';
import { NEEDS } from '../data/needs.js';
import { MATS, MENU } from '../data/duels.js';
import { FOE_HEARTS, LESSON, foeName } from '../data/duelFoes.js';
import { headOf } from './duelTalk.js';
import { goButton } from './goButton.js';
import { closeSheet } from './sheet.js';
import { signs } from './duel.js';
import { openPicks, pickNotice } from './cardPick.js';
import { cupBlock, openCardCup } from './cardCup.js';

/** Why not yet, in a few words. */
export const blockedText = (id, why = battles.blocked(id)) => (why === 'hearts' ? MENU.blocked.hearts(friends.hearts(id), FOE_HEARTS) : MENU.blocked[why]);
export const battleButton = (id, label = '⚔️ Battle') => `<button class="go" data-battle="${id}">${label}</button>`;
/** Taps on battle buttons anywhere inside el; back = the Journal page to come back to. */
export function battleTaps(el, back) {
  el.onclick = (e) => { const id = e.target.closest('[data-battle]')?.dataset.battle; if (id) { closeSheet(); bus.emit('battle:open', { id, back }); } };
}

export function battlePage(el) {
  const done = battles.lessonDone(), { low, bonus } = battles.care(), teacher = LESSON.who;
  const row = (id) => {
    const v = VISITORS[id], why = battles.blocked(id), f = battles.of(id), prize = battles.prize(id), mat = MATS[prize];
    if (why === 'meet') return `<div class="foerow off"><img src="${url(headOf(v.head))}" alt=""><div><b>???</b><small>${blockedText(id, why)}</small></div>${goButton({ friend: id })}</div>`;
    return `<div class="foerow${why ? ' off' : ''}"><img src="${url(headOf(v.head, why ? 'neutral' : 'happy'))}" alt=""><div><b>${foeName(id)}</b>
        <i class="stars">${battles.steps(id).map((s) => (s.beaten ? '★' : '☆')).join('')}</i>
        <small>${why ? blockedText(id, why) : f.wins + f.losses ? `Won ${f.wins} · lost ${f.losses}` : 'Not battled yet'}</small></div>
      ${mat ? `<span class="prize${battles.matWon(prize) ? ' won' : ''}"><img src="${url(mat.thumb)}" alt=""><small>${battles.matWon(prize) ? '✓ yours' : 'Win this mat'}</small></span>` : ''}
      ${why ? (why === 'hearts' ? goButton({ friend: id }) : '') : battleButton(id, 'Battle')}</div>`;
  };
  el.innerHTML = `${pickNotice()}${done ? '' : `<div class="scrap lesson"><h3>★ ${LESSON.title}</h3>${!battles.met(teacher) ? `<p>${MENU.noGojo}</p>${goButton({ friend: teacher })}` : `<p>${LESSON.note}</p>${battles.lessonOpen() ? battleButton(teacher, MENU.lesson) : `<p>${MENU.blocked.lessonSoon}</p>`}`}</div>`}
    <p class="hint">${signs(bonus ? MENU.care(bonus) : MENU.careLow(`${NEEDS[low].icon} ${NEEDS[low].label}`, battles.CARE))}</p>
    ${cardCup.waiting() ? cupBlock() : ''}${battles.ids().map(row).join('')}${cardCup.waiting() ? '' : cupBlock()}
    ${done ? `<p class="hint">Losing never costs anything. <button class="link" data-battle="lesson">Gojo’s lesson again</button></p>` : ''}`;
  battleTaps(el, 'cards');
  el.querySelector('[data-cup]')?.addEventListener('click', openCardCup);
  el.querySelector('[data-pick]')?.addEventListener('click', () => openPicks().then(() => battlePage(el)));
}
