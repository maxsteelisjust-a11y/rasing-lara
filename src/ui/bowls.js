// Tapping a bowl: if it would do her good, Lara goes to eat or drink. If it is empty, or she needs more than a
// bowl gives (bowls only fill her halfway), a little card says so and offers the kitchen: the food menu for
// a full tummy, the fridge for fresh water. After a bowl a hint reminds Daddy that meals fill her right up.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { FURNITURE } from '../data/furniture.js';
import { FOODS } from '../data/food.js';
import { bowls } from '../systems/bowls.js';
import { fridge } from '../systems/fridge.js';
import { openSheet } from './sheet.js';
import { toast } from './toast.js';
import { openFridge, openFoodMenu } from './kitchen.js';

const WANTS_MORE = 90;   // under this she could use a kitchen meal or drink

export function initBowls() {
  bus.on('prop:bowl', tapBowl);
  bus.on('bowl:done', (type) => toast(bowls.need(type) === 'hunger'
    ? 'Half full 🍖 · a kitchen meal fills her tummy right up' : 'Half full 💧 · the kitchen fridge has fresh water', 2600));
}

function tapBowl({ slot, id }) {
  const type = FURNITURE[id].slot, need = bowls.need(type), hungry = need === 'hunger';
  if (bowls.full(type) && bowls.helps(type)) { bus.emit('bowl:go', slot); return; }
  const why = bowls.full(type) ? `The ${FURNITURE[id].name.toLowerCase()} only fills her halfway`
    : `The bowl is empty. It refills by itself in about ${bowls.minsLeft(type)} min ⏳`;
  if (state.lara.needs[need] >= WANTS_MORE) { toast(`${why} · Lara isn't ${hungry ? 'hungry' : 'thirsty'} right now 💕`, 2800); return; }
  askKitchen(hungry, why);
}

/** Little card: why the bowl can't help, and a button to the kitchen. */
export function askKitchen(hungry, why) {
  openSheet({
    id: 'bowl', title: hungry ? '🍖 Still hungry?' : '💧 Still thirsty?', compact: true,
    build(body, close) {
      body.innerHTML = `<p class="ask">${why}.</p>
        <p class="ask">${hungry ? 'A meal cooked in the kitchen fills Lara\'s tummy all the way.' : 'Fresh water from the kitchen fridge quenches her thirst all the way.'}</p>
        <div class="row-btn"><button data-later>Later</button><button class="go" data-kitchen>${hungry ? '🍳 Cook in the kitchen' : '🧊 To the kitchen fridge'}</button></div>`;
      body.querySelector('[data-later]').addEventListener('click', close);
      body.querySelector('[data-kitchen]').addEventListener('click', () => { close(); toKitchen(hungry); });
    },
  });
}

/** Go to the kitchen (if not there) and open the food menu or the fridge. */
function toKitchen(hungry) {
  const drinks = Object.keys(FOODS).some((f) => FOODS[f].kind === 'drink' && fridge.count(f) > 0);
  const open = () => (hungry ? openFoodMenu() : openFridge(drinks ? 'stock' : 'market'));
  if (state.place === 'kitchen') { setTimeout(open, 320); return; }
  const off = bus.on('room:ready', (room) => { if (room.place === 'kitchen') { off(); setTimeout(open, 700); } });
  scenes.go('kitchen');
}
