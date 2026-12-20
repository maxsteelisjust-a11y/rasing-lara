// Finds shown one at a time (bus 'finds:show': what a dig brought up, systems/dig.js; a visitor's card gift, systems/friends.js),
// tap to go on:
// a card flips over from its back with the pack glow and a sparkle ("New card!" or the coins for a spare copy), coins and
// finds pop up, and the very first dig opens the buried chest with the Starter Deck. Styles in ui/cards.css.
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { CARDS, RARITY } from '../data/cards.js';
import { FINDS } from '../data/loot.js';
import { cardHtml } from './cardView.js';

const FLIP_MS = 450;   // the card waits face down this long, then turns

export function initCardReveal() {
  bus.on('finds:show', (finds) => setTimeout(() => show(finds), 300));
}

/** Turn the finds into screens to show in order. */
function screens(finds) {
  const out = [];
  for (const f of finds) {
    if (f.kind === 'starter') { out.push({ chest: true }); out.push({ starter: f.cards }); }
    else out.push(f);
  }
  return out;
}

function show(finds) {
  const list = screens(finds);
  if (!list.length) return;
  const el = document.createElement('div');
  el.className = 'reveal';
  document.getElementById('app').appendChild(el);
  let i = -1;
  const next = () => {
    i++;
    if (i >= list.length) { el.classList.add('out'); setTimeout(() => el.remove(), 220); bus.emit('save:now'); return; }
    draw(el, list[i]);
  };
  el.addEventListener('click', () => { if (!el.dataset.busy) next(); });
  next();
}

const glow = () => `<img class="glow" src="${url('cards/pack_glow')}" alt="">`;
const spark = () => `<img class="spark" src="${url('cards/new_sparkle')}" alt="">`;
const tap = '<i class="tapnext">Tap to continue</i>';

function draw(el, s) {
  if (s.chest) {
    el.innerHTML = `<div class="stage">${glow()}<img class="find" src="${url('items/chest_closed')}" alt=""></div>
      <h3>A buried chest!</h3><p>Something is rattling inside…</p>${tap}`;
    el.dataset.busy = '1';
    setTimeout(() => { el.querySelector('.find').src = url('items/chest_open'); el.querySelector('p').textContent = 'It’s full of cards!'; delete el.dataset.busy; }, 900);
    return;
  }
  if (s.starter) {
    const ids = [...new Set(s.starter.map((c) => c.id))];
    el.innerHTML = `<h3>Lara’s Starter Deck!</h3><p>${s.starter.length} cards for the binder in the lounge 🃏</p>
      <div class="fan">${ids.map((id) => cardHtml(id, { mini: true })).join('')}</div>${tap}`;
    return;
  }
  if (s.kind === 'card') {
    const c = CARDS[s.id], r = RARITY[c.rarity];
    const line = s.spare ? `A spare copy · +${s.spare} 🪙` : s.isNew ? 'New card! It’s in the binder 🃏' : 'Another copy for the deck';
    el.innerHTML = `<div class="stage">${glow()}<div class="flip down">${cardHtml(s.id)}${cardHtml(null, { back: true })}</div>${s.isNew ? spark() : ''}</div>
      <h3><img src="${url(r.gem)}" alt="">${r.label}!</h3><p>${line}</p>${tap}`;
    el.dataset.busy = '1';
    setTimeout(() => { el.querySelector('.flip').classList.remove('down'); }, FLIP_MS);
    setTimeout(() => delete el.dataset.busy, FLIP_MS + 500);
    return;
  }
  delete el.dataset.busy;
  if (s.kind === 'coins') {
    el.innerHTML = `<div class="stage"><span class="coin">🪙</span></div><h3>+${s.amount} coins</h3><p>Lara dug up some shiny coins!</p>${tap}`;
    return;
  }
  const f = FINDS[s.id];
  el.innerHTML = `<div class="stage"><img class="find" src="${url(f.img)}" alt=""></div><h3>${f.name}</h3>
    <p>${f.kind === 'seed' ? 'For the garden, when it opens 🌱' : 'A little treasure for the collection ✨'}</p>${tap}`;
}
