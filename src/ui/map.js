// Map sheet (last dock button): the rooms of the house in order, tap one to go there (soft fade); the places outside (the park) follow, then her jobs in town with their hours (systems/jobHours.js),
// then Friends' places: homes of visitors Lara has met (data/meetings.js HOMES; teleport when built and open, "later" otherwise). Small faces show who is where right now, a nose where paw prints lie today (data/scents.js).
// Also shows the room's name for a moment when Daddy arrives somewhere new.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { scenes } from '../core/scenes.js';
import { ROOMS, HOUSE, OUTSIDE } from '../data/rooms.js';
import { meetings } from '../systems/meetings.js';
import { places } from '../systems/places.js';
import { keyOf } from '../systems/wayTo.js';
import { friends } from '../systems/friends.js';
import { scents } from '../systems/scents.js';
import { whereabouts } from '../systems/whereabouts.js';
import { jobHours } from '../systems/jobHours.js';
import { help } from '../systems/help.js';
import { VISITORS } from '../data/visitors.js';
import { openSheet } from './sheet.js';
import { toast, news } from './toast.js';
import { bigMoment } from './bigMoment.js';
import { addNote } from './notes.js';

export function initMap() {
  // A new heart, a quest asked or finished, or a new day can open a secret place: say so once, after whatever that moment already says, and keep it in the bell.
  const appear = () => {
    for (const [id, r] of Object.entries(ROOMS)) {
      const text = r.opens?.appear;
      if (!text || state.unlocked.rooms.includes(id) || !places.open(id)) continue;
      state.unlocked.rooms.push(id);
      addNote(r.icon, text);
      bigMoment('place', { img: r.day, title: r.name, sub: text });
      bus.emit('save:now');
    }
  };
  bus.on('friend:heart', appear);
  bus.on('quest:done', appear);
  bus.on('quest:accepted', appear);   // an invitation
  bus.on('clock:newDay', appear);
  appear();   // the day may have turned while the game was closed
  bus.on('place:changed', (place) => { const r = ROOMS[place]; if (r) setTimeout(() => news(`${r.icon || '🏠'} ${r.name}`, 1400, { fresh: 1200 }), 450); });
}

/** A small face for everybody who is in one of these places right now, with a "!" when they have something to ask or to finish. */
const faces = (...zones) => {
  const who = [...new Set(zones)].flatMap((z) => whereabouts.who(z)).filter((id) => VISITORS[id].head);
  const nose = zones.includes(scents.today()?.zone) ? '<b class="face nose" title="Paw prints">👃</b>' : '';
  if (!who.length && !nose) return '';
  const face = (id) => { const st = friends.questState(id), v = VISITORS[id]; return `<b class="face${st === 'new' || st === 'ready' ? ' asks' : ''}" title="${v.name}"><img src="${url(`${v.head}_neutral`)}" alt="${v.name}"></b>`; };
  return `<span class="faces">${nose}${who.map(face).join('')}</span>`;
};

export function openMap() {
  openSheet({
    id: 'map', title: '🗺️ Where to?', compact: true,
    build(body, close) {
      const card = (id) => { const r = ROOMS[id]; const here = id === state.place, later = !here && !places.open(id);
        return `<button class="item room${here ? ' on' : ''}${later ? ' soon' : ''}" data-go="${id}">${later ? '' : faces(id)}<span class="big">${r.icon || '🏠'}</span><small>${r.name}</small><i>${here ? '📍 You are here' : later ? 'Later' : 'Go'}</i></button>`; };
      const jobs = Object.keys(jobHours.all()).map((id) => { const r = ROOMS[id], here = id === state.place, shut = !here && !places.open(id);   // her work in town, with the hours
        return `<button class="item room${here ? ' on' : ''}${shut ? ' soon' : ''}" data-go="${id}"><span class="big">${r.icon}</span><small>${r.name}</small><i>${here ? '📍 You are here' : jobHours.brief(id)}</i></button>`; });
      const homes = meetings.homes();
      const shut = (h) => !h.zone || !places.open(h.zone);   // not built yet, or not earned yet (data/zones.js `opens`)
      const pin = (h) => {   // who is in, or when somebody is back
        const zones = [h.zone, ...(h.also || [])], who = shut(h) ? '' : faces(...zones), back = !who && !shut(h) && zones.map((z) => whereabouts.note(z)?.back).filter(Boolean)[0];
        return `<button class="item room${shut(h) ? ' soon' : ''}" data-home="${h.id}">${who}<span class="big">${h.icon}</span><small>${h.name}</small><i>${shut(h) ? 'Later' : back || 'Go'}</i></button>`;
      };
      body.innerHTML = `${help.first('map') ? '<p class="hint">Walk Lara to a door or the edge of a room, or jump straight there.</p>' : ''}
        <div class="grid rooms">${HOUSE.map(card).join('')}
        ${OUTSIDE.map(card).join('')}</div>
        ${jobs.length ? `<h3>Lara’s jobs</h3><div class="grid rooms">${jobs.join('')}</div>` : ''}
        ${homes.length ? `<h3>Friends’ places</h3><div class="grid rooms">${homes.map(pin).join('')}</div>` : ''}`;
      body.addEventListener('click', (e) => {
        const b = e.target.closest('button.item'); if (!b) return;
        if (b.dataset.home) {
          const h = homes.find((x) => x.id === b.dataset.home);
          if (shut(h)) { toast(`${h.name}: ${h.zone ? places.lockText(h.zone) : h.note || 'later'} ✨`, 2600, { go: h.zone && keyOf(h.zone) }); return; }
          close();
          scenes.goThen(h.zone, () => scenes.room()?.brain.command({ x: h.spot[0], y: h.spot[1] }));   // teleport to the friend's place
          return;
        }
        const id = b.dataset.go;
        if (id !== state.place && !places.open(id)) { toast(places.lockText(id), 2800, { go: keyOf(id) }); return; }
        close();
        scenes.go(id);   // also the way back to this room while the next one still loads
      });
    },
  });
}
