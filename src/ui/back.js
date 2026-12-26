// The phone's back button: it closes what is open instead of leaving the game. Every screen marks the button a back press stands for with `data-back` (its ✕, "Later", "Bye"…; on the screen itself: a tap
// beside it), and the one on top is tapped. With nothing open the first press only asks; the second one leaves. How: a few steps of browser history are kept in reserve, one is used up per press.
import { toast } from './toast.js';

const STEPS = 4;
const HOLDS = '.cutscene, #nightfall, .reveal, .duel, .shift, .cupshow, .digtap, .ticketshow, #welcome';   // on these without such a button (a scene plays, a pack opens) the press does nothing
const TEXT = { leave: 'Press back once more to leave the game 💗', mini: 'Lara is in the middle of it! “Skip” ends a step 🐾' };
let left = window.history.state?.lara || 0, leaving = false;

const seen = (e) => e.getClientRects().length > 0 && !e.disabled;

/** Close the top screen. False = there was none. */
export function closeTop() {
  const app = document.getElementById('app');
  const roots = [...app.children].filter((e) => !e.matches('.out, .away, #stage')).map((e, i) => ({ e, i, z: +getComputedStyle(e).zIndex || 0 })).sort((a, b) => b.z - a.z || b.i - a.i);
  const mini = document.body.classList.contains('minigame');
  for (const { e } of roots) {
    if (mini && !e.matches('.dialogue, .reveal, .bigmoment, .ask-card, .card-view')) continue;   // the minigame lies over everything else
    const button = e.matches('[data-back]') ? e : [...e.querySelectorAll('[data-back]')].filter(seen).at(-1);
    if (button) { button.click(); return true; }
    if (e.matches('.dialogue')) { e.click(); return true; }   // somebody is talking: on to the next line
    if (e.matches(HOLDS)) return true;
  }
  if (mini) { toast(TEXT.mini); return true; }
  return false;
}

/** Browsers only count steps made after a tap, so every tap fills them up again. */
function refill() {
  leaving = false;
  try { while (left < STEPS) window.history.pushState({ lara: ++left }, ''); } catch { /* a page that may not: back works as ever */ }
}

export function initBack() {
  document.addEventListener('click', refill, true);
  window.addEventListener('popstate', (e) => {
    left = e.state?.lara || 0;
    if (leaving) return;
    if (closeTop()) { if (!left) refill(); return; }
    toast(TEXT.leave, 2600);
    leaving = true;
    if (left) window.history.go(-left);
  });
}
