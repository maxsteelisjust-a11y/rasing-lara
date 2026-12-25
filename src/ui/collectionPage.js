// The Collection page of the Journal (the lounge dock's Collection button), two tabs: Dolls (a shelf with the doll of every friend: found or not, how to get it,
// a tap and Lara plays with it) and everything else she has (toys, recipes, accessories, the Blooper reel, finds).
import { REEL } from '../data/bloopers.js';
import { TOYS } from '../data/toys.js';
import { RECIPES } from '../data/recipes.js';
import { ACCESSORIES } from '../data/accessories.js';
import { FINDS } from '../data/loot.js';
import { VISITORS } from '../data/visitors.js';
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { liveEntries, liveIds } from '../core/content.js';
import { places } from '../systems/places.js';
import { knows } from '../systems/cooking.js';
import { filmStrip, reelCount } from './reel.js';
import { closeSheet } from './sheet.js';
import { toast } from './toast.js';

const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
const owned = (id) => state.bag.toys.includes(id);
export const dollIds = () => liveIds(TOYS).filter((id) => TOYS[id].plush);

/** Whose quest brings a doll: { name, met, quest }. */
function giver(id) {
  for (const [who, v] of Object.entries(VISITORS)) for (const q of v.quests || []) if (q.reward?.toy === id) return { name: v.name, met: !!state.friends[who]?.met, quest: q.title };
  return null;
}

function howTo(id) {
  const g = giver(id);
  return g?.met ? `${g.name}’s quest “${g.quest}”` : 'From a friend Lara hasn’t met yet';
}

function dolls(el) {
  const all = dollIds(), mine = all.filter(owned);
  el.innerHTML = `<h3>🎀 Her dolls <span class="hint">${mine.length} of ${all.length}${mine.length ? ' · tap one to play' : ''}</span></h3>
    <div class="dollshelf">${all.map((id) => { const t = TOYS[id], has = owned(id), known = has || giver(id)?.met;
      return `<button class="doll${has ? '' : ' missing'}" data-doll="${id}"><img src="${url(t.img)}" alt=""><b>${known ? t.name : '???'}</b><small>${has ? '' : howTo(id)}</small></button>`; }).join('')}</div>`;
  el.onclick = (e) => {
    const id = e.target.closest('[data-doll]')?.dataset.doll;
    if (!id) return;
    if (!owned(id)) { toast(`🎀 ${howTo(id)}`, 2600); return; }
    closeSheet();
    bus.emit('toy:play', { id, mode: TOYS[id].play[0] });
  };
}

function rest(el) {
  el.onclick = null;
  const toys = liveIds(TOYS).filter((id) => !TOYS[id].plush && owned(id));
  const acc = state.bag.accessories.filter((id) => ACCESSORIES[id]);
  const finds = Object.keys(FINDS).filter((id) => state.bag.finds?.[id] > 0);
  const card = (img, name) => `<div class="item"><img src="${url(img)}" alt="" loading="lazy"><small>${name}</small></div>`;
  el.innerHTML = `
    <h3>🎾 Toys</h3>
    <div class="grid">${toys.map((id) => card(TOYS[id].img, TOYS[id].name)).join('')}</div>
    <h3>🍳 Recipes</h3>
    <div class="grid">${liveEntries(RECIPES).map(([id, r]) => {
      const best = state.cooked?.[id] || 0, known = knows(id);
      return `<div class="item${best ? '' : ' locked'}"><img src="${url(r.img)}" alt="" loading="lazy">
        <small>${known ? r.name : '???'}</small><i class="love">${best ? stars(best) : known ? 'not cooked yet' : 'a friend knows it'}</i></div>`;
    }).join('')}</div>
    <h3>👗 Accessories <span class="hint">${acc.length} of ${liveIds(ACCESSORIES).length}</span></h3>
    <div class="grid">${acc.map((id) => card(ACCESSORIES[id].img, ACCESSORIES[id].name)).join('')}</div>
    ${state.reel.got.length || places.open('glitch_studio') ? `<h3>🎞️ ${REEL.title} <span class="hint">${reelCount()} · ${REEL.locked}</span></h3>${filmStrip()}` : ''}
    <h3>🌱 Finds <span class="hint">dug up in the park</span></h3>
    ${finds.length ? `<div class="grid">${finds.map((id) => `<div class="item"><img src="${url(FINDS[id].img)}" alt="" loading="lazy"><small>${FINDS[id].name}</small><i class="count">×${state.bag.finds[id]}</i></div>`).join('')}</div>`
      : '<div class="scrap soon small"><p>Seeds and little treasures Lara digs up show here. Cards live on the Cards page.</p></div>'}`;
}

const TABS = { dolls: ['🎀 Dolls', dolls], rest: ['🧺 Everything else', rest] };
let tab = 'dolls';

export function collectionPage(el) {
  const show = () => {
    el.innerHTML = `<div class="seg subtabs">${Object.entries(TABS).map(([id, [label]]) => `<button data-tab="${id}" class="${id === tab ? 'on' : ''}"><b>${label}</b></button>`).join('')}</div><div class="sub"></div>`;
    TABS[tab][1](el.querySelector('.sub'));
  };
  el.onclick = (e) => { const t = e.target.closest('[data-tab]')?.dataset.tab; if (t && t !== tab) { tab = t; show(); } };
  show();
  return () => { el.onclick = null; };
}
