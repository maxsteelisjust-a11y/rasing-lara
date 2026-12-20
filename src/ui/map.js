// Map sheet (last dock button): the rooms of the house in order, tap one to go there (soft fade); the park shows when it
// opens. Also shows the room's name for a moment when Daddy arrives somewhere new.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { ROOMS, HOUSE, SOON } from '../data/rooms.js';
import { openSheet } from './sheet.js';
import { toast } from './toast.js';

export function initMap() {
  bus.on('place:changed', (place) => { const r = ROOMS[place]; if (r) setTimeout(() => toast(`${r.icon || '🏠'} ${r.name}`, 1400), 450); });
}

export function openMap() {
  openSheet({
    id: 'map', title: '🗺️ Where to?', compact: true,
    build(body, close) {
      const card = (id) => { const r = ROOMS[id]; const here = id === state.place;
        return `<button class="item room${here ? ' on' : ''}" data-go="${id}"><span class="big">${r.icon || '🏠'}</span><small>${r.name}</small><i>${here ? 'You are here' : 'Go'}</i></button>`; };
      body.innerHTML = `<p class="hint">Walk Lara to a door or the edge of a room, or jump straight there.</p>
        <div class="grid rooms">${HOUSE.map(card).join('')}
        <button class="item room soon" data-soon="park"><span class="big">🌳</span><small>Park</small><i>Soon</i></button></div>`;
      body.querySelector('.grid').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.soon) { toast(SOON[b.dataset.soon], 2200); return; }
        close();
        if (b.dataset.go !== state.place) scenes.go(b.dataset.go);
      });
    },
  });
}
