// Finds shown one at a time (bus 'finds:show': what a dig brought up, systems/dig.js; what lay at the end of a scent, systems/scents.js; a visitor's card gift or present, systems/friends.js; a Friend Pack, systems/packs.js),
// tap to go on:
// a card waits face down in the light of its rarity, then turns over and sparkles: the rarer, the bigger the show (data/reveals.js). Coins and finds pop up, the very
// first dig opens the buried chest with the Starter Deck, and a pack is torn open first and ends with its cards side by side. Styles in ui/reveal.css.
// Small finds (data/bigMoments.js) get no screen: they fly to the top bar. One lot at a time, never over a big moment, a talk or a scene. Emits 'finds:done' when the last screen is gone.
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
import { flyIn } from './flyIn.js';
import { SMALL } from '../data/bigMoments.js';

const BURST_GAP = 420;   // ms between two bursts of the same card

const waiting = [];

export function initCardReveal() {
  bus.on('finds:show', (finds) => { waiting.push(finds); setTimeout(next, 300); });
}

/** The next lot, once the last one, any big moment, talk and scene are gone. */
function next() {
  if (!waiting.length) return;
  if (document.querySelector('.reveal:not(.pick), .bigmoment, .dialogue:not(.out), .cutscene')) { setTimeout(next, 200); return; }
  const finds = waiting.shift(), small = finds.filter(isSmall), done = async () => { bus.emit('save:now'); if (small.length) await tell(small); bus.emit('finds:done'); };
  if (small.length < finds.length) show(finds.filter((f) => !isSmall(f)), done); else done();
}

const isSmall = (f) => SMALL.kinds.includes(f.kind) || (f.kind === 'card' && !f.isNew && !f.shiny && SMALL.copies.includes(CARDS[f.id].rarity));
const FLIES = {
  coins: (f) => ({ sign: '🪙', text: `+${f.amount}`, to: 'coins' }),
  find: (f) => ({ img: FINDS[f.id].img, text: FINDS[f.id].name, to: 'book' }),
  treat: (f) => ({ img: FOODS[f.id].img, text: FOODS[f.id].name, to: 'book' }),
  card: (f) => ({ img: CARDS[f.id].art, text: `${CARDS[f.id].name}, one more`, to: 'book' }),
};
function tell(small) { bus.emit('find:shown', small[0].kind); return flyIn(small.map((f) => FLIES[f.kind](f))); }

/** Turn the finds into screens to show in order. */
function screens(finds) {
  return finds.flatMap((f) => {
    if (f.kind === 'starter') return [{ kind: 'chest' }, f];
    if (f.kind === 'pack') return [{ kind: 'wrapper' }, ...f.cards.map((c) => ({ kind: 'card', ...c })), { kind: 'packEnd', cards: f.cards }];
    return [f];
  });
}

function show(finds, done) {
  const list = screens(finds);
  let i = -1;
  const el = document.createElement('div');
  el.className = 'reveal';
  el.dataset.back = '';
  document.getElementById('app').appendChild(el);
  const next = () => {
    i++;
    if (i >= list.length) { el.classList.add('out'); setTimeout(() => el.remove(), 220); done(); return; }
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
  keepsake(el, s) {
    const k = KEEPSAKES[s.id];
    el.innerHTML = `<div class="stage">${glow()}<img class="find present" src="${url(k.img)}" alt=""></div><h3>${k.name}</h3><p>${SCENT_TEXT.foundSub(VISITORS[k.who].name)}</p>${tap}`;
  },
  prize(el, s) {
    const f = FURNITURE[s.id];
    el.innerHTML = `<div class="stage">${glow()}<img class="find present" src="${url(f.img)}" alt=""></div><h3>${f.name}</h3><p>${s.had ? SCENT_TEXT.rugOwned(s.coins) : SCENT_TEXT.rug}</p>${tap}`;
  },
  present(el, s) {
    const p = presents.item(s.id);
    el.innerHTML = `<div class="stage">${glow()}<img class="find present" src="${url(p.img)}" alt=""></div><h3>${p.name}</h3><p>${PRESENT_TEXT.where[p.bag]}</p>${tap}`;
  },
};

function draw(el, s) {
  delete el.dataset.busy;
  el.classList.remove('told-on');
  el.style.setProperty('--tint', s.kind === 'card' ? REVEAL[CARDS[s.id].rarity].tint : '#ffd9ec');
  bus.emit('find:shown', s.kind);
  DRAW[s.kind](el, s);
}
