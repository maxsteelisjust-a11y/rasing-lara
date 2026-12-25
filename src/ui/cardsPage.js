// The Cards page of the Journal (the binder in the lounge, the lounge dock's Cards button), three tabs: Binder (ui/binderPage.js), Decks (ui/deckPage.js) and Battle (ui/battlePage.js).
import { binderPage } from './binderPage.js';
import { deckPage } from './deckPage.js';
import { battlePage } from './battlePage.js';

const TABS = { binder: ['📖 Binder', binderPage], decks: ['🃏 Decks', deckPage], battle: ['⚔️ Battle', battlePage] };
let tab = 'binder';
/** The tab the page opens on next time. */
export const showTab = (id) => { tab = id; };

export function cardsPage(el) {
  let cleanup = null;
  const show = () => {
    cleanup?.();
    el.innerHTML = `<div class="seg subtabs">${Object.entries(TABS).map(([id, [label]]) => `<button data-tab="${id}" class="${id === tab ? 'on' : ''}"><b>${label}</b></button>`).join('')}</div><div class="sub"></div>`;
    cleanup = TABS[tab][1](el.querySelector('.sub')) || null;
  };
  el.onclick = (e) => { const t = e.target.closest('[data-tab]')?.dataset.tab; if (t && t !== tab) { tab = t; show(); } };
  show();
  return () => { cleanup?.(); el.onclick = null; };
}
