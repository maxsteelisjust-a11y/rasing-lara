// Care sheet (Care button on the bedroom dock): Lara's daily care in one place, with how full each need is (data/careMenu.js). Meals and
// the fridge take Daddy to the kitchen, the bath to the bathroom tub (tapping the tub starts one too), "To bed" to the bedroom;
// brushing works anywhere. careGo(id) does the same from the needs card. Routines themselves are data (data/care.js) played as minigames.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { clock } from '../core/clock.js';
import { scenes } from '../core/scenes.js';
import { NEEDS } from '../data/needs.js';
import { CARE_MENU, BED } from '../data/careMenu.js';
import { HOME_ROOM } from '../data/rooms.js';
import { CARE } from '../data/care.js';
import { startCare } from '../systems/care.js';
import { potty } from '../systems/potty.js';
import { help } from '../systems/help.js';
import { openSheet } from './sheet.js';
import { toast } from './toast.js';
import { toKitchen } from './bowls.js';
import { pic } from './icon.js';

/** What every line of the Care menu does (data/careMenu.js); the needs card uses the same. */
const GO = {
  meal: () => toKitchen(true),
  fridge: () => toKitchen(false),
  bath: () => care('bath'),
  brush: () => care('brush'),
  potty: () => potty.go(),
  bed: toBed,
  toys: () => bus.emit('prop:toys', {}),
};
export const careGo = (id) => GO[id]();

/** Into her bed from wherever they are: to the bedroom, and the lights go out. */
function toBed() {
  scenes.goThen(HOME_ROOM, () => { if (state.lara.lightsOut || state.lara.activity === 'sleeping') toast('Shh… Lara is sleeping 💤'); else bus.emit('prop:lamp', {}); });
}

export function initCare() {
  bus.on('prop:bath', () => care('bath'));
  // Her bed: a tap tucks her in, like the lamp (and lights on again); a rested puppy by day stays up.
  bus.on('prop:bed', () => { if (state.lara.lightsOut || clock.isDark() || clock.isBedtime() || state.lara.needs.energy < BED.rested) bus.emit('prop:lamp', {}); else toast(BED.day, 2600); });
}

/** Start a care routine, going to its room first if it has one. */
export function care(id) {
  if (potty.trip) { toast('Potty first, then the rest 🚽', 1800); return; }
  const room = CARE[id]?.room;
  if (state.lara.activity === 'sleeping') toast('Shh… Lara wakes up for a little pampering 💤', 1800);
  if (room) scenes.goThen(room, () => startCare(id));
  else setTimeout(() => startCare(id), 320);
}

export function openCare() {
  openSheet({
    id: 'care', title: '🧺 Care', compact: true,
    build(body, close) {
      body.innerHTML = `${help.first('care') ? '<p class="hint">Bowls fill her halfway · meals, drinks and baths fill her right up.</p>' : ''}
        <div class="grid rooms">${Object.entries(CARE_MENU).map(([id, it]) => `<button class="item room" data-care="${id}">
          ${pic(it)}<small>${it.label}</small>
          <i>${NEEDS[it.need].icon} ${Math.round(state.lara.needs[it.need])}%</i></button>`).join('')}</div>`;
      body.querySelector('.grid').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-care]'); if (!b) return;
        close();
        careGo(b.dataset.care);
      });
    },
  });
}
