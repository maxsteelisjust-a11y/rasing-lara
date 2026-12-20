// Map sheet (last dock button): the rooms of the house in order, tap one to go there (soft fade); the places outside (the park) follow.
// Also shows the room's name for a moment when Daddy arrives somewhere new.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { ROOMS, HOUSE, OUTSIDE } from '../data/rooms.js';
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
        ${OUTSIDE.map(card).join('')}</div>`;
      body.querySelector('.grid').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        close();
        if (b.dataset.go !== state.place) scenes.go(b.dataset.go);
      });
    },
  });
}
