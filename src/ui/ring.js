// Tap Lara: a small arc of round buttons over her head (data/ring.js): Pet (a happy hop, or Wake while she
// sleeps), Cuddle, Treat (the first snack from TREATS in the fridge, else the Market) and Talk (the talk box).
// She stops and tilts her head while it is open; the ring follows her, and closes after a pick, on a tap
// anywhere else, when a sheet opens or by itself.
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { state } from '../core/state.js';
import { RING, RING_CLOSE_MS, TREATS } from '../data/ring.js';
import { FOODS } from '../data/food.js';
import { fridge } from '../systems/fridge.js';
import { give } from '../systems/cooking.js';
import { openTalk } from './talk.js';
import { openFridge } from './kitchen.js';
import { toast } from './toast.js';
import { iconHtml } from './icon.js';

const RADIUS = 92;                       // CSS px from the middle of the arc
const ANGLES = [-162, -114, -66, -18];   // degrees, 0 = right, -90 = straight up
const EDGE = 34;                         // keep buttons this far inside the screen

let el = null, timer = null, raf = null;

export function initRing() {
  bus.on('lara:tapped', open);
  bus.on('place:changed', close);
  bus.on('sheet:opened', close);
  document.addEventListener('pointerdown', (e) => { if (el && !e.target.closest('#ring')) close(); }, true);
}

const asleep = () => state.lara.activity === 'sleeping';

function open() {
  const room = scenes.room();
  if (!room || document.body.classList.contains('minigame')) return;
  close();
  el = document.createElement('div');
  el.id = 'ring';
  el.innerHTML = RING.map((r, i) => {
    const b = asleep() && r.asleep ? { ...r, ...r.asleep } : r;
    return `<button data-act="${r.id}" style="--d:${i * 40}ms"><span>${iconHtml(b)}</span><small>${b.label}</small></button>`;
  }).join('');
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    close();
    act(b.dataset.act, room);
  });
  document.getElementById('app').append(el);
  room.brain.listen(RING_CLOSE_MS);
  place();
  timer = setTimeout(close, RING_CLOSE_MS);
}

/** Keep the arc over her head (she may still be finishing a step). */
function place() {
  const room = scenes.room();
  if (!el || !room?.lara) return;
  const L = room.lara, head = room.screenPoint(L.headPoint());
  const w = el.parentElement.clientWidth, h = el.parentElement.clientHeight;
  const cx = head.x, cy = head.y + RADIUS * 0.55;
  el.querySelectorAll('button').forEach((b, i) => {
    const a = (ANGLES[i] * Math.PI) / 180;
    const x = Math.min(w - EDGE, Math.max(EDGE, cx + RADIUS * Math.cos(a)));
    const y = Math.min(h - EDGE, Math.max(EDGE + 60, cy + RADIUS * Math.sin(a)));
    b.style.left = `${x}px`; b.style.top = `${y}px`;
  });
  raf = requestAnimationFrame(place);
}

function close() {
  clearTimeout(timer);
  cancelAnimationFrame(raf);
  el?.remove();
  el = null;
}

function act(id, room) {
  const { brain } = room;
  if (id === 'pet') brain.onTap();
  else if (id === 'cuddle') brain.cuddle();
  else if (id === 'talk') openTalk();
  else if (id === 'treat') {
    if (asleep()) { toast('Shh… Lara is sleeping 💤 Treats when she wakes up', 2200); return; }
    const treat = TREATS.find((t) => fridge.count(t) > 0);
    if (treat && give(treat)) return;
    toast(`No treats left · ${FOODS[TREATS[0]].name} at the Market 🛒`, 2400);
    setTimeout(() => openFridge('market'), 400);
  }
}
