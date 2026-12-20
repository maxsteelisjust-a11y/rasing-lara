// Bottom action bar: Home · Care · Play · Decor · Map · Dress · Journal. Opens panels or says when they arrive.
// Home closes any open sheet and goes back to the bedroom; already there, Lara trots over to Daddy. Map = map.js,
// Care = care.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { HOME_ROOM } from '../data/rooms.js';
import { closeSheet } from './sheet.js';
import { openWardrobe } from './wardrobe.js';
import { openDecorate } from './decorate.js';
import { openToys } from './toys.js';
import { openMap } from './map.js';
import { openCare } from './care.js';
import { toast } from './toast.js';

const BAR = [
  { id: 'home',    icon: '🏠', label: 'Home',    open: goHome },
  { id: 'care',    icon: '🧺', label: 'Care',    open: openCare },
  { id: 'play',    icon: '🎾', label: 'Play',    open: openToys },
  { id: 'decor',   icon: '🛋️', label: 'Decor',   open: openDecorate },
  { id: 'map',     icon: '🗺️', label: 'Map',     open: openMap },
  { id: 'bag',     icon: '🎀', label: 'Dress',   open: openWardrobe },
  { id: 'journal', icon: '📖', label: 'Journal', soon: 'Lara\'s journal is being written' },
];

function goHome() {
  closeSheet();
  if (state.place !== HOME_ROOM) scenes.go(HOME_ROOM);
  else bus.emit('home:here');
}

export function initBar() {
  const bar = document.getElementById('bar');
  bar.innerHTML = BAR.map((b) =>
    `<button data-act="${b.id}" class="${b.open ? 'live' : 'soon'}"><span>${b.icon}</span><small>${b.label}</small></button>`).join('');
  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    const b = BAR.find((x) => x.id === btn.dataset.act);
    if (b.open) b.open(); else toast(`${b.soon} ✨`, 2400);
  });
}
