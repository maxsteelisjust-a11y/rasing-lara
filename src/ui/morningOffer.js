// The button "Sleep until morning" above the dock while Lara sleeps after dark (rules: systems/morning.js), and nightFalls(): the screen goes dark for a moment while the time goes by.
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { morning } from '../systems/morning.js';

const CHECK_MS = 500, AFTER_MS = 2600;   // she has slept this long before the button comes
const DARK_MS = 500, NIGHT_MS = 1100;    // fading to dark, and how long the night shows
let button = null, night = null, since = 0;

const calm = () => { const r = scenes.room(); return !!r?.brain?.sleeping && !scenes.moving && !document.querySelector('.sheet, .dialogue, .cutscene, .duel, .reveal, .bigmoment, .shift, .journal, .ask-card, .minigame'); };

export function initMorningOffer() {
  setInterval(() => {
    const want = !night && morning.can() && calm();
    if (!want) { since = 0; button?.remove(); button = null; return; }
    since ||= performance.now();
    if (!button && performance.now() - since > AFTER_MS) show();
  }, CHECK_MS);
}

function show() {
  button = document.createElement('button');
  button.id = 'tillMorning';
  button.innerHTML = '🌙 Sleep until morning';
  button.onclick = () => nightFalls('Good night, Lara', () => morning.skip());
  document.getElementById('app').append(button);
}

/** The night comes down over the room with these words, `then` happens behind it, and it lifts again. */
export function nightFalls(words, then) {
  if (night) return;
  button?.remove();
  button = null;
  night = document.createElement('div');
  night.id = 'nightfall';
  night.innerHTML = `<i>🌙</i><p>${words}</p>`;
  document.getElementById('app').append(night);
  requestAnimationFrame(() => night.classList.add('in'));
  setTimeout(() => { then(); bus.emit('night:passed'); }, DARK_MS + NIGHT_MS / 2);
  setTimeout(() => { night.classList.remove('in'); setTimeout(() => { night.remove(); night = null; }, DARK_MS); }, DARK_MS + NIGHT_MS);
}
