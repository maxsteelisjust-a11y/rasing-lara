// Map sheet (last dock button): the rooms of the house in order, tap one to go there (soft fade); the places outside (the park) follow,
// then Friends' places: homes of visitors Lara has met (data/meetings.js HOMES; teleport when built, "later" otherwise).
// Also shows the room's name for a moment when Daddy arrives somewhere new.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { ROOMS, HOUSE, OUTSIDE } from '../data/rooms.js';
import { LATER_ZONES } from '../data/zones.js';
import { meetings } from '../systems/meetings.js';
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
      const homes = meetings.homes();
      const pin = (h) => `<button class="item room${h.zone ? '' : ' soon'}" data-home="${h.id}"><span class="big">${h.icon}</span><small>${h.name}</small><i>${h.zone ? 'Go' : 'Later'}</i></button>`;
      const later = Object.values(LATER_ZONES).filter((z) => !homes.some((h) => h.name === z.name))
        .map((z) => `<button class="item room soon" data-later="${z.name}"><span class="big">${z.icon}</span><small>${z.name}</small><i>Later</i></button>`).join('');
      body.innerHTML = `<p class="hint">Walk Lara to a door or the edge of a room, or jump straight there.</p>
        <div class="grid rooms">${HOUSE.map(card).join('')}
        ${OUTSIDE.map(card).join('')}</div>
        ${homes.length || later ? `<h3>Friends’ places</h3><div class="grid rooms">${homes.map(pin).join('')}${later}</div>` : ''}`;
      body.addEventListener('click', (e) => {
        const b = e.target.closest('button.item'); if (!b) return;
        if (b.dataset.later) { toast(`${b.dataset.later} opens later ✨`, 2000); return; }
        if (b.dataset.home) {
          const h = homes.find((x) => x.id === b.dataset.home);
          if (!h.zone) { toast(`${h.name}: ${h.note || 'later'} ✨`, 2200); return; }
          close();
          scenes.goThen(h.zone, () => scenes.room()?.brain.command({ x: h.spot[0], y: h.spot[1] }));   // teleport to the friend's place
          return;
        }
        close();
        if (b.dataset.go !== state.place) scenes.go(b.dataset.go);
      });
    },
  });
}
