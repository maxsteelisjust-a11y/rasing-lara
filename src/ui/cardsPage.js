// The Cards page of the Journal (the binder in the lounge, the lounge dock's Cards button), three tabs: Binder, Decks (ui/deckPage.js) and Battle (ui/battlePage.js).
// Binder = cards waiting to be chosen (ui/cardPick.js), Friend Packs for coins (systems/packs.js), then every card by rarity, locked ones as soft silhouettes with where they come from, "7/18", copies (×2) and a
// "!" on cards Daddy hasn't looked at yet. Tap or hold a card to see it big; spare copies are traded for coins there, or all at once. Opening the binder counts
// as looking at the new ones.
import { url } from '../core/assets.js';
import { bus } from '../core/bus.js';
import { CARDS, RARITY } from '../data/cards.js';
import { liveIds } from '../core/content.js';
import { cards } from '../systems/cards.js';
import { packs } from '../systems/packs.js';
import { wallet } from '../systems/wallet.js';
import { ECONOMY } from '../data/economy.js';
import { PACK, SPARE } from '../data/reveals.js';
import { toast } from './toast.js';
import { cardHtml, openCard, holdToSee } from './cardView.js';
import { openPicks, pickNotice } from './cardPick.js';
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

/** The Friend Pack counter (systems/packs.js), here and at the Curio Shop. Its button carries data-pack. */
export function packCounter() {
  const why = packs.blocked(), sold = why === 'sold';
  return `<div class="packshop${sold ? ' sold' : ''}"><img src="${url(sold ? PACK.open : PACK.closed)}" alt=""><div><b>${PACK.name}</b><p>${sold ? PACK.soldNote : PACK.what(ECONOMY.packs)}</p>
      ${sold ? `<p class="sure">${PACK.sold}</p>` : `<button data-pack${why ? ' disabled' : ''}>${PACK.buy(packs.price)}<small>${why === 'coins' ? PACK.poor : PACK.left(packs.left())}</small></button>`}</div></div>
    <p class="packodds">${sold ? '' : `${PACK.coins(wallet.coins())}. `}${PACK.range(packs.stock().length, liveIds(CARDS).length)}. ${PACK.rest}</p>`;
}

/** Every card by rarity. fresh = the ones that get a "!". */
function binderHtml(fresh) {
  const all = liveIds(CARDS), owned = cards.ownedKinds(), spare = cards.spareWorth();
  const cell = (id) => {
    const own = cards.owns(id), n = cards.count(id);
    return `<div class="cardcell" data-open="${own ? id : ''}">${cardHtml(id, { mini: true, locked: !own })}
      ${n > 1 ? `<i class="n${cards.spares(id) ? ' spare' : ''}">×${n}</i>` : ''}${fresh.includes(id) ? '<i class="new">!</i>' : ''}
      <small>${own ? CARDS[id].name : CARDS[id].source}</small></div>`;
  };
  return `<h3>🃏 Lara’s cards <span class="hint">${owned} of ${all.length}</span></h3>
    ${owned ? '' : '<div class="scrap soon small"><p>No cards yet! Teach Lara to Dig on the park mat, then dig up the sparkly cracks in the park. The first one hides a chest…</p></div>'}
    ${pickNotice()}
    ${packCounter()}
    ${spare.copies ? `<button class="tradeall" data-trade>${SPARE.all(spare.copies, spare.coins)}</button>` : ''}
    ${Object.entries(RARITY).map(([r, def]) => {
      const ids = all.filter((id) => CARDS[id].rarity === r);
      return ids.length ? `<h3>${def.label} <span class="hint">${ids.filter((id) => cards.owns(id)).length}/${ids.length}</span></h3>
        <div class="grid cards">${ids.map(cell).join('')}</div>` : '';
    }).join('')}
    <p class="hint">${SPARE.hint}</p>`;
}

function binderPage(el) {
  const off = new AbortController();
  const draw = () => { const fresh = cards.unseen(); el.innerHTML = binderHtml(fresh); if (fresh.length) cards.markSeen(fresh); };
  const trade = (ids) => { toast(SPARE.done(cards.trade(ids))); draw(); };
  const open = (id) => {
    const { copies, coins } = cards.spareWorth([id]);
    openCard(id, { foot: copies ? { text: SPARE.one(copies, coins), act: () => trade([id]) } : null });
  };
  const wasHeld = holdToSee(el, off.signal, open);
  el.addEventListener('click', (e) => {
    if (wasHeld()) return;
    const hit = (q) => e.target.closest(q);
    if (hit('[data-pack]')) { const pack = packs.buy(); if (pack) { hit('[data-pack]').disabled = true; bus.emit('finds:show', [pack]); } }
    else if (hit('[data-pick]')) openPicks().then(draw);
    else if (hit('[data-trade]')) trade();
    else if (hit('[data-open]')?.dataset.open) open(hit('[data-open]').dataset.open);
  }, { signal: off.signal });
  draw();
  const stop = bus.on('finds:done', draw);
  return () => { off.abort(); stop(); };
}
