// Care sheet (Care button on the bedroom dock): Lara's daily care in one place, with how full each need is. Meals and
// the fridge take Daddy to the kitchen, the bath to the bathroom tub (tapping the tub starts one too);
// brushing works anywhere. Routines themselves are data (data/care.js) played as minigames.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { NEEDS } from '../data/needs.js';
import { CARE } from '../data/care.js';
import { startCare } from '../systems/care.js';
import { potty } from '../systems/potty.js';
import { help } from '../systems/help.js';
import { openSheet } from './sheet.js';
import { toast } from './toast.js';
import { toKitchen } from './bowls.js';

const ITEMS = [
  { id: 'meal',  icon: '🍳', label: 'Cook a meal',     need: 'hunger',  go: () => toKitchen(true) },
  { id: 'fridge', icon: '🧊', label: 'Snacks & drinks', need: 'thirst',  go: () => toKitchen(false) },
  { id: 'bath',  icon: '🛁', label: 'Bath',            need: 'hygiene', go: () => care('bath') },
  { id: 'brush', icon: '🪮', label: 'Brush her fur',   need: 'hygiene', go: () => care('brush') },
  { id: 'potty', icon: '🚽', label: 'Potty',           need: 'bladder', go: () => potty.go() },
];

export function initCare() {
  bus.on('prop:bath', () => care('bath'));
}

/** Start a care routine, going to its room first if it has one. */
export function care(id) {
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
        <div class="grid rooms">${ITEMS.map((it) => `<button class="item room${it.soon ? ' soon' : ''}" data-care="${it.id}">
          <span class="big">${it.icon}</span><small>${it.label}</small>
          <i>${NEEDS[it.need].icon} ${Math.round(state.lara.needs[it.need])}%</i></button>`).join('')}</div>`;
      body.querySelector('.grid').addEventListener('click', (e) => {
        const b = e.target.closest('button[data-care]'); if (!b) return;
        const it = ITEMS.find((x) => x.id === b.dataset.care);
        if (it.soon) { toast(it.soon, 2200); return; }
        close();
        it.go();
      });
    },
  });
}
