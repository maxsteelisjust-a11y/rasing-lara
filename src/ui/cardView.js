// One card drawn in HTML (data/cards.js): the rarity frame, the picture in its window, name, cost star, text and the
// Power / Heart numbers in the two hearts. now = { power, heart } shows a friend's numbers right now, cost = what it costs right now (duels). shiny = it shimmers (systems/cards.js isShiny: only ever Lara's own cards); mini = binder size (no text box); locked = not hers yet: an empty window with a "?".
// Also openCard(id): the card big in the middle of the screen (tap to close), and holdToSee(): hold any card in a screen to open it big. Styles in ui/cards.css.
import { url } from '../core/assets.js';
import { CARDS, RARITY, TYPES, LAYOUT } from '../data/cards.js';
import { WORDS, ICONS } from '../data/duels.js';

const HOLD = 420;       // ms to hold a card before it opens big
const LONG = 13, LONGER = 17;   // names longer than this get a smaller font (or the smallest one) so they fit the ribbon
const LONG_TEXT = 34;   // card text longer than this (keywords included) gets a smaller font so it fits the box
const pct = (o) => Object.entries(o).filter(([k]) => k !== 'radius').map(([k, v]) => `${k}:${v}%`).join(';');

export function cardHtml(id, { mini = false, locked = false, back = false, now = null, cost = null, shiny = false } = {}) {
  if (back) return `<div class="card back"><img class="frame" src="${url('cards/card_back')}" alt=""></div>`;
  const c = CARDS[id], r = RARITY[c.rarity];
  const names = (c.keywords || []).map((k) => WORDS[k]?.name || k);
  const words = names.map((n) => `<b>${n}.</b> `).join('');
  const friend = c.type === 'friend';
  return `<div class="card r-${c.rarity}${mini ? ' mini' : ''}${locked ? ' locked' : ''}${shiny ? ' shiny' : ''}" data-card="${id}">
    ${locked ? `<span class="art" style="${pct(LAYOUT.art)}">?</span>` : `<img class="art" style="${pct(LAYOUT.art)}" src="${url(c.art)}" alt="" loading="lazy">`}
    <img class="frame" src="${url(r.frame)}" alt="">
    <b class="name${c.name.length > LONGER ? ' long longer' : c.name.length > LONG ? ' long' : ''}" style="top:${r.nameTop || LAYOUT.name.top}%">${locked ? '? ? ?' : c.name}</b>
    <i class="cost${cost !== null && cost < c.cost ? ' less' : ''}" style="${pct(LAYOUT.cost)}">${cost ?? c.cost}</i>
    ${mini ? '' : `<p class="text${names.join('. ').length + c.text.length > LONG_TEXT ? ' long' : ''}" style="${pct(LAYOUT.text)}">${locked ? '' : `${words}${c.text}`}<small>${r.label} ${TYPES[c.type]}</small></p>`}
    ${friend && !locked ? `<span class="pw" style="${pct(LAYOUT.power)}">${(now || c).power}</span><span class="ht" style="${pct(LAYOUT.heart)}">${(now || c).heart}</span>` : ''}
    ${shiny ? '<span class="sheen"><i></i></span>' : ''}
  </div>`;
}

/** Show one card big; tap anywhere to close. note = what is told under it (HTML), foot = { text, act }: a button under it that does something first. */
export function openCard(id, { foot = null, note = '', ...opts } = {}) {
  const el = document.createElement('div');
  el.className = 'card-view';
  el.dataset.back = '';
  el.innerHTML = `<div class="holder">${cardHtml(id, opts)}</div>${note ? `<div class="told">${note}</div>` : ''}${foot ? `<button class="foot">${foot.text}</button>` : ''}`;
  el.addEventListener('click', (e) => { if (el.classList.contains('out')) return; if (e.target.closest('.foot')) foot.act(); el.classList.add('out'); setTimeout(() => el.remove(), 220); });
  document.getElementById('app').appendChild(el);
}

const PIP = ['power', 'heart', 'star', 'hint', 'scoot'];      // icons the stylesheet draws behind numbers and on glowing spots (--ic-<id>)
/** Small cards inside el show their numbers big, on the duel icons (class .bignum, ui/cards.css). */
export function bigNumbers(el) {
  el.classList.add('bignum');
  for (const id of PIP) el.style.setProperty(`--ic-${id}`, `url("${new URL(url(ICONS[id]), document.baseURI).href}")`);
}

/** Hold a card anywhere inside root = see it big (open = how). Returns wasHeld(): true when the tap that just ended was such a hold (so it does nothing else). */
export function holdToSee(root, signal, open = openCard) {
  let timer = 0, held = false;
  const on = (type, fn) => root.addEventListener(type, fn, { signal });
  on('pointerdown', (e) => {
    held = false;
    clearTimeout(timer);
    const id = e.target.closest('.card:not(.locked)')?.dataset.card;
    if (id) timer = setTimeout(() => { held = true; open(id); }, HOLD);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) on(type, () => clearTimeout(timer));
  on('contextmenu', (e) => e.preventDefault());
  return () => { const was = held; held = false; return was; };
}
