// Little pop-up message at the bottom of the room (also reachable via bus 'toast').
import { bus } from '../core/bus.js';

let timer;
export function toast(msg, ms = 2000) {
  const t = document.getElementById('toast');
  if (!t || !msg) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => t.classList.remove('show'), ms);
}

bus.on('toast', (m) => toast(m));
