// Bottom sheet: a rounded card that slides up over the room. One open at a time; tap outside to close.
// Compact sheets announce themselves (bus 'view:cover') so the room can keep Lara visible above them.
import { bus } from '../core/bus.js';

let current = null;

/** Open a sheet. build(body) fills it. Returns { body, close }. */
export function openSheet({ id, title, build, onClose, compact = false }) {
  if (current?.id === id) { current.close(); return null; }
  current?.close();
  const back = document.createElement('div');
  back.className = 'sheet-back';
  const el = document.createElement('section');
  el.className = `sheet${compact ? ' compact' : ''}`;
  el.innerHTML = `<div class="grab"></div><header><h2>${title}</h2><button class="x" data-back aria-label="Close">✕</button></header><div class="body"></div>`;
  document.getElementById('app').append(back, el);
  const body = el.querySelector('.body');
  const close = () => {
    if (current?.el !== el) return;
    current = null;
    el.classList.remove('open'); back.classList.remove('open');
    setTimeout(() => { el.remove(); back.remove(); }, 280);
    onClose?.();
    bus.emit('view:cover', null);
    bus.emit('sheet:closed', id);
  };
  back.addEventListener('click', close);
  el.querySelector('.x').addEventListener('click', close);
  build(body, close);
  requestAnimationFrame(() => { el.classList.add('open'); back.classList.add('open'); });
  if (compact) bus.emit('view:cover', el); // the room slides up so Lara stays above this sheet
  current = { id, el, close };
  bus.emit('sheet:opened', id);
  return { body, close };
}

export function closeSheet() { current?.close(); }
bus.on('place:changed', closeSheet);   // a sheet belongs to the place it was opened in
