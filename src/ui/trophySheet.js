// What the lounge's painted trophy shelf and picture frames say when Daddy taps them: the cups Lara has won, and the two friends she is closest to (systems/cosy.js).
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { cosy } from '../systems/cosy.js';
import { friends } from '../systems/friends.js';
import { VISITORS } from '../data/visitors.js';
import { openSheet } from './sheet.js';
import { toast } from './toast.js';

export function initTrophies() {
  bus.on('prop:trophies', openTrophies);
  bus.on('prop:photos', () => {
    const names = cosy.closest().map((id) => `${VISITORS[id].name} ${friends.hearts(id)} ♥`);
    toast(names.length ? `🖼️ Lara’s closest: ${names.join(' and ')}` : '🖼️ Two empty frames, for Lara’s two closest friends', 2600);
  });
}

function openTrophies() {
  const won = cosy.trophies();
  if (!won.length) { toast('🏆 The shelf is still empty. It is waiting for Lara’s first cup!', 2800); return; }
  openSheet({
    id: 'trophies', title: '🏆 Lara’s cups', compact: true,
    build(body) { body.innerHTML = `<div class="grid">${won.map((t) => `<div class="item"><img src="${url(t.img)}" alt=""><small><b>${t.title}</b><br>${t.cups.join('<br>')}</small></div>`).join('')}</div>`; },
  });
}
