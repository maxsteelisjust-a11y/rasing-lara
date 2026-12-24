// The Binder tab of the Cards page (ui/cardsPage.js): cards waiting to be chosen (ui/cardPick.js), today's Friend Pack (systems/packs.js), then one page per world (data/cardPages.js). A missing card shows
// a "?" with the surest way to get it under it; a tap tells all ways (systems/cardWays.js). A full page pays a few coins once. Owned cards: copies (×2), a "!" on new ones (opening their page
// counts as looking at them), shiny ones shimmer; tap or hold = big, and there the spares can be traded.
import { url } from '../core/assets.js';
import { bus } from '../core/bus.js';
import { cards } from '../systems/cards.js';
import { cardPages } from '../systems/cardPages.js';
import { waysTo } from '../systems/cardWays.js';
import { packs } from '../systems/packs.js';
import { wallet } from '../systems/wallet.js';
import { liveIds } from '../core/content.js';
import { CARDS } from '../data/cards.js';
import { BINDER as T, WAYS } from '../data/cardPages.js';
import { PACK, SPARE } from '../data/reveals.js';
import { toast } from './toast.js';
import { cardHtml, openCard, holdToSee } from './cardView.js';
import { openPicks, pickNotice } from './cardPick.js';

let page = null;      // the world that is open; the first one with something new when the binder opens

/** The Friend Pack counter (systems/packs.js), here and at the Curio Shop. Its button carries data-pack. */
export function packCounter() {
  const why = packs.blocked(), sold = why === 'sold';
  return `<div class="packshop${sold ? ' sold' : ''}"><img src="${url(sold ? PACK.open : PACK.closed)}" alt=""><div><b>${PACK.name}</b><p>${sold ? PACK.soldNote : packs.again() ? PACK.again(packs.stock().map((id) => CARDS[id].name)) : PACK.what(packs.size())}</p>
      ${sold ? `<p class="sure">${PACK.sold}</p>` : `<button data-pack${why ? ' disabled' : ''}>${PACK.buy(packs.price())}<small>${why === 'coins' ? PACK.poor : PACK.left(packs.left())}</small></button>`}</div></div>
    <p class="packodds">${sold ? '' : `${PACK.coins(wallet.coins())}. `}${sold || packs.again() ? '' : PACK.range(packs.stock().map((id) => CARDS[id].rarity), liveIds(CARDS).length)}</p>`;
}

/** One card in its place on the page. */
function cell(id, fresh) {
  const own = cards.owns(id), n = cards.count(id);
  return `<div class="cardcell" data-open="${id}">${cardHtml(id, { mini: true, locked: !own, shiny: cards.isShiny(id) })}
    ${n > 1 ? `<i class="n${cards.spares(id) ? ' spare' : ''}">×${n}</i>` : ''}${fresh ? '<i class="new">!</i>' : ''}
    <small class="${own ? '' : 'way'}">${own ? CARDS[id].name : waysTo(id)[0]?.short || ''}</small></div>`;
}

/** What is told under a card that was tapped: how to get it (or more of it). */
function about(id) {
  const own = cards.owns(id), n = cards.count(id), shiny = cards.isShiny(id), more = own && !shiny && CARDS[id].rarity !== 'legendary', ways = own && !more ? [] : waysTo(id).filter((w) => !own || w.again);
  return `${own ? `<p>${shiny ? T.shiny : `${T.copies(n)}${more ? ` ${T.third}` : ''}`}</p>` : ''}
    ${ways.length ? `<b>${own ? WAYS.more : WAYS.how}</b><ul>${ways.map((w) => `<li>${w.long}</li>`).join('')}</ul>` : ''}`;
}

function binderHtml(pages, on, fresh) {
  const own = pages.reduce((n, p) => n + p.own, 0), all = pages.reduce((n, p) => n + p.cards.length, 0), spare = cards.spareWorth();
  return `${own ? '' : `<div class="scrap soon small"><p>${T.empty}</p></div>`}
    ${pickNotice()}
    ${packCounter()}
    <h3>🃏 Lara’s cards <span class="hint">${own} of ${all}</span></h3>
    <nav class="worlds">${pages.map((p) => `<button data-page="${p.id}" class="${p.id === on.id ? 'on' : ''}"><b>${p.short}</b><small>${p.full ? '✓ ' : ''}${p.own}/${p.cards.length}</small>${p.cards.some((c) => fresh.includes(c)) || (p.full && !p.paid) ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>
    <h3>${on.name} <span class="hint">${on.full && on.paid ? T.done : `${on.own}/${on.cards.length}`}</span></h3>
    ${on.full && !on.paid ? `<button class="pickwait" data-full="${on.id}">🎁 ${T.full(on.coins)}</button>` : ''}
    <div class="grid cards">${on.cards.map((id) => cell(id, fresh.includes(id))).join('')}</div>
    ${spare.copies ? `<button class="tradeall" data-trade>${SPARE.all(spare.copies, spare.coins)}</button>` : ''}
    <p class="hint">${SPARE.hint}</p>`;
}

export function binderPage(el) {
  const off = new AbortController();
  const draw = () => {
    const pages = cardPages.list(), fresh = cards.unseen(), news = (p) => p.cards.some((c) => fresh.includes(c));
    const on = pages.find((p) => p.id === page) || pages.find(news) || pages[0];
    page = on.id;
    el.innerHTML = binderHtml(pages, on, fresh);
    if (news(on)) cards.markSeen(on.cards.filter((c) => fresh.includes(c)));
  };
  const trade = (ids) => { toast(SPARE.done(cards.trade(ids))); draw(); };
  const open = (id) => {
    const { copies, coins } = cards.spareWorth([id]);
    openCard(id, { locked: !cards.owns(id), shiny: cards.isShiny(id), note: about(id), foot: copies ? { text: SPARE.one(copies, coins), act: () => trade([id]) } : null });
  };
  const wasHeld = holdToSee(el, off.signal, open);
  el.addEventListener('click', (e) => {
    if (wasHeld()) return;
    const hit = (q) => e.target.closest(q);
    if (hit('[data-pack]')) { const pack = packs.buy(); if (pack) { hit('[data-pack]').disabled = true; bus.emit('finds:show', [pack]); } }
    else if (hit('[data-pick]')) openPicks().then(draw);
    else if (hit('[data-trade]')) trade();
    else if (hit('[data-full]')) { toast(T.got(cardPages.take(hit('[data-full]').dataset.full))); draw(); }
    else if (hit('[data-page]')) { page = hit('[data-page]').dataset.page; draw(); }
    else if (hit('[data-open]')) open(hit('[data-open]').dataset.open);
  }, { signal: off.signal });
  page = null;
  draw();
  const stop = bus.on('finds:done', draw);
  return () => { off.abort(); stop(); };
}
