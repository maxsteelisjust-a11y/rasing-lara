// Dress-up sheet: tabs per slot, owned accessories to wear or take off, locked ones show their shop price.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { ACCESSORIES, SLOTS } from '../data/accessories.js';
import { liveEntries } from '../core/content.js';
import { openSheet } from './sheet.js';
import { toast } from './toast.js';

let tab = 'neck';

export function openWardrobe() {
  openSheet({
    id: 'wardrobe', title: '🎀 Dress Lara', compact: true,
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
  const items = liveEntries(ACCESSORIES).filter(([, a]) => a.slot === tab)
    .sort(([a], [b]) => owned.has(b) - owned.has(a));
  body.querySelector('.grid').innerHTML =
    `<button class="item none${worn ? '' : ' on'}" data-id=""><span class="nothing">∅</span><small>None</small></button>` +
    items.map(([id, a]) => {
      const has = owned.has(id);
      return `<button class="item${worn === id ? ' on' : ''}${has ? '' : ' locked'}" data-id="${id}">
        <img src="${url(a.img)}" alt="" loading="lazy"><small>${has ? a.name : `🔒 ${a.price} 🪙`}</small></button>`;
    }).join('');
}

function choose(id, body) {
  if (id && !state.bag.accessories.includes(id)) {
    toast(`${ACCESSORIES[id].name} — find it in the Town shop later 🛍️`, 2400);
    return;
  }
  const same = state.lara.wear[tab] === id;
  state.lara.wear[tab] = same ? null : id;
  bus.emit('wear:changed');
  if (state.lara.wear[tab]) bus.emit('lara:showoff');
  bus.emit('save:now');
  render(body);
}
