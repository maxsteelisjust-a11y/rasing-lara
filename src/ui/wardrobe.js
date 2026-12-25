// Dress-up sheet: tabs per slot, owned accessories to wear or take off, locked ones say where they come from. A visitor's things show once they qualify.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { ACCESSORIES, SLOTS } from '../data/accessories.js';
import { liveEntries } from '../core/content.js';
import { guests } from '../systems/guests.js';
import { CRAFTER } from '../data/shops.js';
import { CAP } from '../data/bakery.js';
import { VISITORS } from '../data/visitors.js';
import { earn } from '../systems/wayTo.js';
import { openSheet } from './sheet.js';
import { toast } from './toast.js';

let tab = 'neck';

/** Nothing of a visitor's (a reshaped charm, their rack) shows before they qualify, unless she has it already. */
const shown = (id, a) => state.bag.accessories.includes(id)
  || (a.unlock ? !!state.friends[a.unlock.visitor]?.met : a.job ? state.job.on || state.job.done : a.made ? guests.earned(CRAFTER) : !a.stock || a.stock === 'bow' || guests.earned(a.stock));
/** A locked piece: the word under its picture, and what a tap on it says. */
const locked = (a) => (a.unlock ? [`${VISITORS[a.unlock.visitor].name} · ${a.unlock.hearts} ♥`, `a present from ${VISITORS[a.unlock.visitor].name} at ${a.unlock.hearts} hearts 💝`] : a.stock ? [`${a.price} 🪙`, 'sold at the Bow Shop in town 🎀'] : a.made ? ['Curio', 'made at the Curio Shop 🔮']
  : a.job ? ['The Job', 'part of the Present Job at Christmas 🎁'] : a.earned ? [`${CAP.stars} 🌟`, `hers at ${CAP.stars} bakery stars`] : ['Prize', 'a prize or a present 🎁']);

export function openWardrobe() {
  openSheet({
    id: 'wardrobe', title: '🎀 Dress up', compact: true,
    build(body) {
      body.innerHTML = `<nav class="tabs">${Object.entries(SLOTS).map(([k, s]) =>
        `<button data-tab="${k}">${s.icon} ${s.label}</button>`).join('')}</nav><div class="grid"></div>`;
      body.querySelector('.tabs').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        tab = b.dataset.tab; render(body);
      });
      body.querySelector('.grid').addEventListener('click', (e) => {
        const c = e.target.closest('.item'); if (!c) return;
        choose(c.dataset.id || null, body);
      });
      render(body);
    },
    onClose: () => bus.emit('lara:hold', false),
  });
  bus.emit('lara:hold', true);
}

function render(body) {
  for (const b of body.querySelectorAll('.tabs button')) b.classList.toggle('on', b.dataset.tab === tab);
  const owned = new Set(state.bag.accessories);
  const worn = state.lara.wear[tab];
  const items = liveEntries(ACCESSORIES).filter(([id, a]) => a.slot === tab && shown(id, a))
    .sort(([a], [b]) => owned.has(b) - owned.has(a));
  body.querySelector('.grid').innerHTML =
    `<button class="item none${worn ? '' : ' on'}" data-id=""><span class="nothing">∅</span><small>None</small></button>` +
    items.map(([id, a]) => {
      const has = owned.has(id);
      return `<button class="item${worn === id ? ' on' : ''}${has ? '' : ' locked'}" data-id="${id}">
        <img src="${url(a.img)}" alt="" loading="lazy"><small>${has ? a.name : `🔒 ${locked(a)[0]}`}</small></button>`;
    }).join('');
}

function choose(id, body) {
  if (id && !state.bag.accessories.includes(id)) {
    toast(`${ACCESSORIES[id].name}: ${locked(ACCESSORIES[id])[1]}`, 2400, { go: ACCESSORIES[id].earned ? { shift: 'bakery' } : earn(ACCESSORIES[id].stock ? { shop: true } : ACCESSORIES[id].unlock) });
    return;
  }
  const same = state.lara.wear[tab] === id;
  state.lara.wear[tab] = same ? null : id;
  bus.emit('wear:changed');
  if (state.lara.wear[tab]) bus.emit('lara:showoff');
  bus.emit('save:now');
  render(body);
}
