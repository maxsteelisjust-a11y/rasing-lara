// Finds shown one at a time (bus 'finds:show': what a dig brought up, systems/dig.js; what lay at the end of a scent, systems/scents.js; a visitor's card gift or present, systems/friends.js; a Friend Pack, systems/packs.js),
// tap to go on:
// a card waits face down in the light of its rarity, then turns over and sparkles: the rarer, the bigger the show (data/reveals.js). Coins and finds pop up, the very
// first dig opens the buried chest with the Starter Deck, and a pack is torn open first and ends with its cards side by side. Styles in ui/reveal.css.
// Emits 'finds:done' when the last screen is gone.
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { cards } from '../systems/cards.js';
import { packs } from '../systems/packs.js';
import { presents } from '../systems/presents.js';
import { PRESENT_TEXT } from '../data/presents.js';
import { CARDS, RARITY } from '../data/cards.js';
import { FINDS } from '../data/loot.js';
import { KEEPSAKES, SCENT_TEXT } from '../data/scents.js';
import { FOODS } from '../data/food.js';
import { FURNITURE } from '../data/furniture.js';
import { VISITORS } from '../data/visitors.js';
import { REVEAL, PACK, SPARE } from '../data/reveals.js';
import { cardHtml } from './cardView.js';
import { bitsHtml } from './cardMoment.js';

const BURST_GAP = 420;   // ms between two bursts of the same card

export function initCardReveal() {
  bus.on('finds:show', (finds) => setTimeout(() => show(finds), 300));
}

/** Turn the finds into screens to show in order. */
function screens(finds) {
  return finds.flatMap((f) => {
    if (f.kind === 'starter') return [{ kind: 'chest' }, f];
    if (f.kind === 'pack') return [{ kind: 'wrapper' }, ...f.cards.map((c) => ({ kind: 'card', ...c })), { kind: 'packEnd', cards: f.cards }];
    return [f];
  });
}

function show(finds) {
  const list = screens(finds);
  let i = -1;
  if (!list.length) return;
  const el = document.createElement('div');
  el.className = 'reveal';
  el.dataset.back = '';
  document.getElementById('app').appendChild(el);
  const next = () => {
    i++;
    if (i >= list.length) { el.classList.add('out'); setTimeout(() => el.remove(), 220); bus.emit('save:now'); bus.emit('finds:done'); return; }
    draw(el, list[i]);
  };
  el.addEventListener('click', (e) => {
    if (el.dataset.busy || i >= list.length) return;   // a second tap while the last page fades out
    if (list[i].kind === 'wrapper') return tear(el, next);
    if (list[i].kind !== 'packEnd' || e.target.closest('[data-act="done"]') || !e.isTrusted) next();   // the last page of a pack has a button, so a stray tap does nothing (the phone's back button is no stray tap)
  });
  next();
}

const glow = () => `<img class="glow" src="${url('cards/pack_glow')}" alt="">`;
const tap = '<i class="tapnext">Tap to continue</i>';

/** The pack rips open, lights up, and the first card comes by itself. */
function tear(el, next) {
  el.dataset.busy = '1';
  const img = el.querySelector('.pack');
  img.classList.add('rip');
  bus.emit('card:turned');
  setTimeout(() => {
    img.src = url(PACK.open);
    el.querySelector('.stage').insertAdjacentHTML('beforeend', `<div class="bits">${bitsHtml([['particles/px_sparkle_1', 'particles/px_hearts_1'], 10, 'burst'], 130)}</div>`);
  }, PACK.tearMs);
  setTimeout(next, PACK.tearMs + PACK.waitMs);
}

const DRAW = {
  chest(el) {
    el.innerHTML = `<div class="stage">${glow()}<img class="find" src="${url('items/chest_closed')}" alt=""></div>
      <h3>A buried chest!</h3><p>Something is rattling inside…</p>${tap}`;
    el.dataset.busy = '1';
    setTimeout(() => { el.querySelector('.find').src = url('items/chest_open'); el.querySelector('p').textContent = 'It’s full of cards!'; delete el.dataset.busy; }, 900);
  },
  starter(el, s) {
    const ids = [...new Set(s.cards.map((c) => c.id))];
    el.innerHTML = `<h3>Lara’s Starter Deck!</h3><p>${s.cards.length} cards for the binder in the lounge 🃏</p>
      <div class="fan">${ids.map((id) => cardHtml(id, { mini: true })).join('')}</div>${tap}`;
  },
  wrapper(el) {
    el.innerHTML = `<div class="stage">${glow()}<img class="pack" src="${url(PACK.closed)}" alt=""></div><h3>${PACK.ready}</h3><p>${PACK.tap}</p>`;
    new Image().src = url(PACK.open);
  },
  packEnd(el, s) {
    el.innerHTML = `<h3>${PACK.got}</h3><div class="three">${s.cards.map((c) => `<div class="cardcell">${cardHtml(c.id, { mini: true, shiny: cards.isShiny(c.id) })}${c.isNew ? '<i class="new">!</i>' : ''}<small>${c.isNew ? 'New!' : c.shiny ? 'Shiny! ✨' : c.spare ? `spare · ${c.spare} 🪙` : 'one more'}</small></div>`).join('')}</div>
      <div class="ends"><button class="go" data-act="done">${PACK.done}</button><p>${packs.soldOut() ? PACK.sold : PACK.left(packs.left())}</p></div>`;
  },
  card(el, s) {
    const c = CARDS[s.id], r = RARITY[c.rarity], R = REVEAL[c.rarity];
    const line = s.shiny ? (c.rarity === 'legendary' ? SPARE.shiny : SPARE.third) : s.spare ? SPARE.found(s.spare) : s.isNew ? 'New card! It’s in the binder 🃏' : 'Another copy for the deck';
    el.innerHTML = `${R.rays ? '<span class="rays"></span>' : ''}<div class="stage"><span class="halo"></span>
        <div class="turn${R.tremble ? ' tremble' : ''}"><div class="flip down">${cardHtml(s.id, { shiny: s.shiny || cards.isShiny(s.id) })}${cardHtml(null, { back: true })}</div></div></div>
      <div class="told"><h3><img src="${url(r.gem)}" alt="">${r.label}!</h3><p>${line}</p></div>${tap}`;
    el.dataset.busy = '1';
    const stage = el.querySelector('.stage'), flip = el.querySelector('.flip');
    const at = (ms, fn) => setTimeout(() => { if (stage.isConnected) fn(); }, ms);      // never on the next card
    flip.style.transitionDuration = `${R.flip}ms`;
    flip.style.setProperty('--end', `${R.turns * 360}deg`);
    at(R.wait, () => {
      el.querySelector('.turn').classList.remove('tremble');
      flip.classList.remove('down');
      bus.emit('card:turned');
      if (R.flash) stage.insertAdjacentHTML('beforebegin', '<span class="flash"></span>');
    });
    const open = R.wait + R.flip * 0.7;
    R.bits.forEach((b, i) => at(open + i * BURST_GAP, () => stage.insertAdjacentHTML('beforeend', `<div class="bits">${bitsHtml(b, 150)}</div>`)));
    at(open, () => {
      el.classList.add('told-on');
      if (R.shine) flip.querySelector('.card').insertAdjacentHTML('beforeend', `<span class="shine"><i style="animation-iteration-count:${R.shine}"></i></span>`);
      if (R.fall) stage.insertAdjacentHTML('beforebegin', `<div class="fall">${bitsHtml(R.fall, 190)}</div>`);
    });
    at(R.wait + R.flip, () => { delete el.dataset.busy; });
  },
  coins(el, s) {
    el.innerHTML = `<div class="stage"><span class="coin">🪙</span></div><h3>+${s.amount} coins</h3><p>${s.sniffed ? SCENT_TEXT.coins : 'Lara dug up some shiny coins!'}</p>${tap}`;
  },
  keepsake(el, s) {
    const k = KEEPSAKES[s.id];
    el.innerHTML = `<div class="stage">${glow()}<img class="find present" src="${url(k.img)}" alt=""></div><h3>${k.name}</h3><p>${SCENT_TEXT.foundSub(VISITORS[k.who].name)}</p>${tap}`;
  },
  treat(el, s) {
    el.innerHTML = `<div class="stage"><img class="find" src="${url(FOODS[s.id].img)}" alt=""></div><h3>${FOODS[s.id].name}</h3><p>${SCENT_TEXT.treat}</p>${tap}`;
  },
  prize(el, s) {
    const f = FURNITURE[s.id];
    el.innerHTML = `<div class="stage">${glow()}<img class="find present" src="${url(f.img)}" alt=""></div><h3>${f.name}</h3><p>${s.had ? SCENT_TEXT.rugOwned(s.coins) : SCENT_TEXT.rug}</p>${tap}`;
  },
  present(el, s) {
    const p = presents.item(s.id);
    el.innerHTML = `<div class="stage">${glow()}<img class="find present" src="${url(p.img)}" alt=""></div><h3>${p.name}</h3><p>${PRESENT_TEXT.where[p.bag]}</p>${tap}`;
  },
  find(el, s) {
    const f = FINDS[s.id];
    el.innerHTML = `<div class="stage"><img class="find" src="${url(f.img)}" alt=""></div><h3>${f.name}</h3>
      <p>${f.kind === 'seed' ? 'For the garden, when it opens 🌱' : 'A little treasure for the collection ✨'}</p>${tap}`;
  },
};

function draw(el, s) {
  delete el.dataset.busy;
  el.classList.remove('told-on');
  el.style.setProperty('--tint', s.kind === 'card' ? REVEAL[CARDS[s.id].rarity].tint : '#ffd9ec');
  bus.emit('find:shown', s.kind);
  DRAW[s.kind](el, s);
}
