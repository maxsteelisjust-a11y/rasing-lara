// Decorate sheet: a tab per furniture slot of the room Daddy is in; tap a style to swap it live in the
// room (the camera shows that slot). Locked styles say how they unlock (data/furniture.js). Opens from the
// dock's Decor button, or on a piece's own tab when Daddy presses and holds it in the room.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { ROOMS } from '../data/rooms.js';
import { FURNITURE, SLOT_TYPES, unlockText } from '../data/furniture.js';
import { decor } from '../systems/decor.js';
import { earn } from '../systems/wayTo.js';
import { openSheet } from './sheet.js';
import { toast } from './toast.js';
import { seasons } from '../systems/seasons.js';

let tab = null;

export function initDecorate() {
  bus.on('prop:hold', ({ slot }) => openDecorate(slot));
}

export function openDecorate(slot = null) {
  const roomId = state.place, room = ROOMS[roomId];
  const slots = Object.entries(room?.slots || {}).filter(([id, d]) => (!d.season || seasons.active(d.season)) && decor.options(roomId, id).length).map(([id]) => id);   // seasonal slots only while their season is on, a Friends' corner once there is a friend
  if (!slots.length) { toast('Nothing to decorate here yet ✨'); return; }
  if (slots.includes(slot)) tab = slot;
  if (!slots.includes(tab)) tab = slots[0];
  openSheet({
    id: 'decorate', title: `🛋️ Decorate · ${room.name}`, compact: true,
    build(body) {
      body.innerHTML = `<nav class="tabs">${slots.map((s) => {
        const t = SLOT_TYPES[decor.type(roomId, s)] || { label: s, icon: '✨' };
        return `<button data-tab="${s}">${t.icon} ${room.slots[s].label || t.label}</button>`;
      }).join('')}</nav><div class="grid decor"></div>`;
      body.querySelector('.tabs').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        tab = b.dataset.tab; render(body, roomId);
      });
      body.querySelector('.grid').addEventListener('click', (e) => {
        const c = e.target.closest('.item'); if (!c) return;
        const id = c.dataset.id || null;
        if (id && !decor.owns(id)) { toast(`${FURNITURE[id].name} · ${unlockText(FURNITURE[id].unlock)} 🔒`, 2400, { go: earn(FURNITURE[id].unlock) }); return; }
        if (decor.chosen(roomId, tab) !== id) decor.choose(roomId, tab, id);
        render(body, roomId);
      });
      render(body, roomId);
      requestAnimationFrame(() => body.querySelector('.tabs .on')?.scrollIntoView({ inline: 'center', block: 'nearest' }));   // opened on a piece far along the row
    },
    onClose: () => bus.emit('view:focus', null),
  });
}

function render(body, roomId) {
  for (const b of body.querySelectorAll('.tabs button')) b.classList.toggle('on', b.dataset.tab === tab);
  bus.emit('view:focus', tab);
  const on = decor.chosen(roomId, tab);
  const empty = decor.once(roomId, tab) ? `<button class="item none${on ? '' : ' on'}" data-id=""><span class="nothing">∅</span><small>Empty</small></button>` : '';
  body.querySelector('.grid').innerHTML = empty + decor.options(roomId, tab).map((id) => {
    const f = FURNITURE[id], has = decor.owns(id), at = decor.once(roomId, tab) && id !== on && decor.standing(id);
    return `<button class="item${on === id ? ' on' : ''}${has ? '' : ' locked'}" data-id="${id}">
      <img src="${url(f.img)}" alt="" loading="lazy"><small>${at ? `${f.name} · ${ROOMS[at[0]].name}` : has ? f.name : `🔒 ${unlockText(f.unlock)}`}</small></button>`;
  }).join('');
}
