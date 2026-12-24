// The small soft sign while the next place is still loading (core/scenes.js, bus 'move:waiting'). It covers nothing and takes no taps: the room behind it carries on.
import { bus } from '../core/bus.js';

export function initWaiting() {
  let el = null;
  bus.on('move:waiting', (on) => {
    if (!on) { el?.remove(); el = null; return; }
    if (el) return;
    el = document.createElement('div');
    el.id = 'waiting';
    el.innerHTML = '<i>🐾</i><i>🐾</i><i>🐾</i><span>On our way…</span>';
    document.getElementById('app').append(el);
  });
}
