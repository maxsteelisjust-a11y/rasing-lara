// The Jester's word before and after a cup at the circus: ringmaster() = a small strip with his head at the top of the show (ui/cupShow.js); it goes away by itself, or with a tap, and holds nothing up. ringLine() = the same as a block on a
// page (ui/cardCup.js). On the Stage itself (acts, puppet stories) he stands there and says it in a bubble: host() in scenes/residents.js. Lines: data/residentLines.js (before, won, lost).
import { url } from '../core/assets.js';
import { RESIDENTS } from '../data/residents.js';
import { residents } from '../systems/residents.js';
import { splitMood } from './dialogue.js';

const MS = 3600, R = RESIDENTS.jester;
let strip = null;

/** pool: 'before', 'won' or 'lost'. over = the screen it belongs to (that one draws itself anew, so the strip hangs beside it and leaves with it). */
export function ringmaster(pool, over) {
  if (!residents.known()) return;
  strip?.remove();
  const parts = residents.line('jester', [pool]), el = strip = document.createElement('button');
  el.className = 'ringmaster';
  let i = 0, timer;
  const next = () => {
    clearTimeout(timer);
    if (i >= parts.length || !over.isConnected) { el.classList.add('out'); setTimeout(() => el.remove(), 260); return; }
    const [mood, text] = splitMood(parts[i++]), staff = mood === 'staff';
    el.innerHTML = `<img src="${url(`${R.head}_${staff ? 'neutral' : mood}`)}" alt=""><span><b>${R.name}</b><em class="${staff ? 'staff' : ''}">${staff ? '🃏 ' : ''}${text}</em></span>`;
    timer = setTimeout(next, MS);
  };
  el.addEventListener('click', next);
  document.getElementById('app').append(el);
  next();
}

/** What he says there, for says() of ui/duelTable.js: { head, name, text }, or null while Lara has not met him. */
export function ringLine(pool) {
  if (!residents.known()) return null;
  const parts = residents.line('jester', [pool]).map((l) => splitMood(l));
  return { head: `${R.head}_${parts.map(([m]) => m).find((m) => m !== 'staff') || 'neutral'}`, name: R.name, text: parts.map(([m, t]) => (m === 'staff' ? `🃏 ${t}` : t)).join('<br>') };
}
