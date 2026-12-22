// The Cards page of the Journal (the binder in the lounge, the lounge dock's Cards button), three tabs: Binder, Decks (ui/deckPage.js) and Battle (ui/battlePage.js).
// Binder = every card by rarity, locked ones as soft silhouettes with where they come from, "7/18", copies (×2) and a "!" on
// cards Daddy hasn't looked at yet. Tap or hold a card to see it big. Opening the binder counts as looking at the new ones.
import { CARDS, RARITY } from '../data/cards.js';
import { liveIds } from '../core/content.js';
import { cards } from '../systems/cards.js';
import { cardHtml, openCard, holdToSee } from './cardView.js';
import { deckPage } from './deckPage.js';
import { battlePage } from './battlePage.js';

const TABS = { binder: ['📖 Binder', binderPage], decks: ['🃏 Decks', deckPage], battle: ['⚔️ Battle', battlePage] };
let tab = 'binder';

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

function binderPage(el) {
  const all = liveIds(CARDS);
  const fresh = new Set(cards.unseen());
  const cell = (id) => {
    const own = cards.owns(id), n = cards.count(id);
    return `<div class="cardcell" data-open="${own ? id : ''}">${cardHtml(id, { mini: true, locked: !own })}
      ${n > 1 ? `<i class="n">×${n}</i>` : ''}${fresh.has(id) ? '<i class="new">!</i>' : ''}
      <small>${own ? CARDS[id].name : CARDS[id].source}</small></div>`;
  };
  const owned = cards.ownedKinds();
  el.innerHTML = `<h3>🃏 Lara’s cards <span class="hint">${owned} of ${all.length}</span></h3>
    ${owned ? '' : '<div class="scrap soon small"><p>No cards yet! Teach Lara to Dig on the park mat, then dig up the sparkly cracks in the park. The first one hides a chest…</p></div>'}
    ${Object.entries(RARITY).map(([r, def]) => {
      const ids = all.filter((id) => CARDS[id].rarity === r);
      return ids.length ? `<h3>${def.label} <span class="hint">${ids.filter((id) => cards.owns(id)).length}/${ids.length}</span></h3>
        <div class="grid cards">${ids.map(cell).join('')}</div>` : '';
    }).join('')}
    <p class="hint">Spare copies above what a deck can hold turn into coins.</p>`;
  const off = new AbortController(), wasHeld = holdToSee(el, off.signal);
  el.addEventListener('click', (e) => { if (wasHeld()) return; const id = e.target.closest('[data-open]')?.dataset.open; if (id) openCard(id); }, { signal: off.signal });
  if (fresh.size) cards.markSeen([...fresh]);
  return () => off.abort();
}
