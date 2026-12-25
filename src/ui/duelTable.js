// What every screen around a card battle is made of (ui/duelMenu.js, ui/cardCup.js), all on one .duel layer: the layer itself with its table mat, a page that waits for a button, buttons,
// a friend's line, the deck and mat choice, and the page after a battle (who won, what Lara gets).
import { url } from '../core/assets.js';
import { bus } from '../core/bus.js';
import { state } from '../core/state.js';
import { scenes } from '../core/scenes.js';
import { battles } from '../systems/battles.js';
import { cards as ownCards } from '../systems/cards.js';
import { decks, DECK_SLOTS } from '../systems/decks.js';
import { prizes } from '../systems/prizes.js';
import { VISITORS } from '../data/visitors.js';
import { NEEDS } from '../data/needs.js';
import { TALK, CHEER, MENU, MATS } from '../data/duels.js';
import { bigNumbers, cardHtml, holdToSee } from './cardView.js';
import { openPick } from './cardPick.js';
import { deckPage } from './deckPage.js';
import { pickOne } from './duelTalk.js';
import { signs } from './duel.js';

export const img = (key, cls = '') => `<img class="${cls}" src="${url(key)}" alt="">`;
const matNames = (m) => m.win.map((v) => VISITORS[v].name).join(' / ');

/** The layer everything is shown on. While it is open the room behind it rests. */
export function openTable(mat) {
  const el = document.createElement('div');
  let open = true;
  el.className = 'duel';
  bigNumbers(el);
  const t = {
    el,
    lay(id) { el.style.backgroundImage = `url("${url(MATS[id].img)}")`; },
    close() { open = false; scenes.rest(false); el.classList.remove('in'); setTimeout(() => el.remove(), 260); },
  };
  t.lay(mat);
  document.getElementById('app').append(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => { if (open) scenes.rest(true); }, 300);        // once the screen has faded in
  return t;
}

/** Show a page and wait for a button. html() is drawn again after every tap that on[act](value) handled (a promise: once it is done); any other button ends the page with
 *  { act, v }; ✕ ends it with null. */
export function page(t, html, on = {}) {
  const taps = new AbortController();
  t.el.innerHTML = '<button class="x" data-back data-x aria-label="Close">✕</button><div class="du-panel"><section></section></div>';
  t.el.classList.remove('late');
  const box = t.el.querySelector('section');
  const draw = () => { const top = box.scrollTop; box.innerHTML = signs(html()); box.scrollTop = top; };
  const wasHeld = holdToSee(t.el, taps.signal);
  draw();
  return new Promise((done) => {
    const end = (r) => { taps.abort(); done(r); };
    t.el.addEventListener('click', (e) => {
      if (wasHeld()) return;
      if (e.target.closest('[data-x]')) return end(null);
      const b = e.target.closest('[data-act]');
      if (!b || b.classList.contains('locked')) return;
      const { act, v } = b.dataset;
      if (!on[act]) return end({ act, v });
      const wait = on[act](v);
      if (wait?.then) wait.then(draw); else draw();
    }, { signal: taps.signal });
  });
}

export const button = (act, text, { v = '', cls = '', note = '' } = {}) => `<button class="${cls}" data-act="${act}" data-v="${v}">${text}${note ? `<small>${note}</small>` : ''}</button>`;
export const says = (head, name, line) => `<div class="du-foecard">${img(head)}<p><b>${name}</b> ${line}</p></div>`;
/** The mats: won ones can be picked (all = the test shows every mat). */
export function matRow(all) {
  const on = all ? state.settings.duelMat : battles.mat();
  return `<h3>${MENU.mat}</h3><div class="mats">${Object.entries(MATS).map(([id, m]) => {
    const open = all || battles.matWon(id);
    return button('mat', `${img(m.thumb)}<b>${m.name}</b>`, { v: id, cls: `${id === on ? 'on' : ''}${open ? '' : ' locked'}`, note: m.free ? TALK.matFree : open && !all ? '✓' : all ? matNames(m) : `🔒 ${MENU.matHow(matNames(m))}` });
  }).join('')}</div>`;
}
export const deckFan = (cards) => `<div class="fan10">${cards.map((id) => `<div>${cardHtml(id, { mini: true, shiny: ownCards.isShiny(id) })}</div>`).join('')}</div>`;

/** Which deck she plays with, and the care bonus. */
export function deckPart() {
  const { low, bonus } = battles.care(), { cards, lent } = decks.forBattle();
  return `<h3>${MENU.deck}</h3><div class="steps">${Array.from({ length: DECK_SLOTS }, (_, i) => button('deck', `<b>Deck ${i + 1}</b>`, { v: i, cls: i === state.cards.deck ? 'on' : '', note: MENU.deckNote(decks.list(i).length, decks.slot(i).auto, decks.forBattle(i).lent) })).join('')}</div>
    ${deckFan(cards)}${lent ? `<p class="matnote">${lent} lent by Daddy until Lara has ten of her own.</p>` : ''}
    ${button('edit', '✏️ Change cards', { cls: 'slim' })}
    <p class="care${bonus ? ' good' : ''}">${bonus ? MENU.care(bonus) : MENU.careLow(`${NEEDS[low].icon} ${NEEDS[low].label}`, battles.CARE)}</p>`;
}

/** A page with deckPart() and mats on it: what those buttons do, and the deck screen when it is asked for. on = more of its own buttons. */
export async function withDeck(t, html, on = {}) {
  for (;;) {
    const r = await page(t, html, { ...on, deck: (i) => decks.use(+i), mat: (m) => { battles.setMat(m); t.lay(m); } });
    if (r?.act !== 'edit') return r;
    await editPage(t);
  }
}

/** The deck screen inside the battle pages. */
function editPage(t) {
  const wait = page(t, () => `<div class="decks"></div><div class="goline">${button('back', 'Done', { cls: 'go' })}</div>`);
  deckPage(t.el.querySelector('.decks'), { hold: false });
  return wait;
}

/** After a battle: resolves 'again' | 'next' | 'change', or null for done. */
export async function afterPage(t, { name, head, line = null, r, pay, next = null, note = '', extra = '', again = null, change = true }) {
  const gifts = [pay?.coins && MENU.coins(pay.coins), pay?.points && MENU.friend(name), pay?.step && `★ ${pay.step}`, pay?.find && MENU.card].filter(Boolean);
  const mat = pay?.mat && MATS[pay.mat], choose = () => prizes.waiting().includes(pay?.pick), praise = pickOne(CHEER[r.won ? 'win' : 'lose']);
  const html = () => `${img('cards/art_lara_hero', 'hero')}<h2>${r.won ? TALK.win : TALK.lose}</h2>
      <p><b class="dad">${CHEER.who}</b> ${praise}</p>
      ${line ? says(head, name, line) : ''}
      <p class="score">Lara ${r.hearts[0]} 💗 ${r.hearts[1]} ${name}</p>
      ${r.tip ? `<p class="matnote">💡 ${r.tip}</p>` : ''}
      ${gifts.length ? `<p class="gifts">${gifts.map((g) => `<span>${g}</span>`).join('')}</p>` : ''}
      ${mat ? `<div class="matwon">${img(mat.thumb)}<p><b>${MENU.matWon(mat.name)}</b></p>${state.settings.duelMat === pay.mat ? `<small>${MENU.matUsed}</small>` : button('mat', MENU.useMat, { v: pay.mat })}</div>` : ''}
      ${note ? `<p class="note">${note}</p>` : ''}${extra}
      ${choose() ? button('pick', MENU.pick, { cls: 'go' }) : ''}
      ${next ? button('next', next, { cls: choose() ? '' : 'go' }) : ''}
      ${again === false ? '' : button('again', again || (r.won ? MENU.again : MENU.retry), { cls: next || choose() ? '' : 'go' })}
      ${change ? button('change', MENU.change) : ''}${button('done', MENU.done, { cls: again === false ? 'go' : '' })}`;
  if (pay?.find) bus.emit('finds:show', [pay.find]);
  const pick = await page(t, html, { pick: () => openPick(pay.pick), mat: (m) => { battles.setMat(m); t.lay(m); } });
  return pick && pick.act !== 'done' ? pick.act : null;
}
