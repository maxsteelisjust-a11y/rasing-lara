// One card drawn in HTML (data/cards.js): the rarity frame, the picture in its window, name, cost star, text and the
// Power / Heart numbers in the two hearts. now = { power, heart } shows a friend's numbers right now (duels). mini = binder size (no text box); locked = a soft silhouette with "?".
// Also openCard(id): the card big in the middle of the screen (tap to close). Styles in ui/cards.css.
import { url } from '../core/assets.js';
import { CARDS, RARITY, TYPES, LAYOUT } from '../data/cards.js';
import { WORDS } from '../data/duels.js';

const LONG = 13;        // names longer than this get a smaller font so they fit the ribbon
const LONG_TEXT = 34;   // card text longer than this (keywords included) gets a smaller font so it fits the box
const pct = (o) => Object.entries(o).filter(([k]) => k !== 'radius').map(([k, v]) => `${k}:${v}%`).join(';');

export function cardHtml(id, { mini = false, locked = false, back = false, now = null } = {}) {
  if (back) return `<div class="card back"><img class="frame" src="${url('cards/card_back')}" alt=""></div>`;
  const c = CARDS[id], r = RARITY[c.rarity];
  const names = (c.keywords || []).map((k) => WORDS[k]?.name || k);
  const words = names.map((n) => `<b>${n}.</b> `).join('');
  const friend = c.type === 'friend';
  return `<div class="card r-${c.rarity}${mini ? ' mini' : ''}${locked ? ' locked' : ''}" data-card="${id}">
    <img class="art" style="${pct(LAYOUT.art)}" src="${url(c.art)}" alt="" loading="lazy">
    <img class="frame" src="${url(r.frame)}" alt="">
    <b class="name${c.name.length > LONG ? ' long' : ''}" style="top:${r.nameTop || LAYOUT.name.top}%">${locked ? '? ? ?' : c.name}</b>
    <i class="cost" style="${pct(LAYOUT.cost)}">${c.cost}</i>
    ${mini ? '' : `<p class="text${names.join('. ').length + c.text.length > LONG_TEXT ? ' long' : ''}" style="${pct(LAYOUT.text)}">${locked ? c.source : `${words}${c.text}`}<small>${r.label} ${TYPES[c.type]}</small></p>`}
    ${friend && !locked ? `<span class="pw" style="${pct(LAYOUT.power)}">${(now || c).power}</span><span class="ht" style="${pct(LAYOUT.heart)}">${(now || c).heart}</span>` : ''}
  </div>`;
}

/** Show one card big; tap anywhere to close. */
export function openCard(id, opts = {}) {
  const el = document.createElement('div');
  el.className = 'card-view';
  el.innerHTML = `<div class="holder">${cardHtml(id, opts)}</div>`;
  el.addEventListener('click', () => { el.classList.add('out'); setTimeout(() => el.remove(), 220); });
  document.getElementById('app').appendChild(el);
}
