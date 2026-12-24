// The button "Sleep until morning" above the dock while Lara sleeps after dark (rules: systems/morning.js). Tapping it dims the screen for a moment, the night goes by, and she wakes in the morning.
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { morning } from '../systems/morning.js';

const CHECK_MS = 500, AFTER_MS = 2600;   // she has slept this long before the button comes
const DARK_MS = 900, NIGHT_MS = 1500;    // fading to dark, and how long the night shows
let button = null, night = null, since = 0;

const calm = () => { const r = scenes.room(); return !!r?.brain?.sleeping && !scenes.moving && !document.querySelector('.sheet, .dialogue, .cutscene, .duel, .reveal, .shift, .journal'); };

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
  button.onclick = pass;
  document.getElementById('app').append(button);
}

function pass() {
  if (night) return;
  button?.remove();
  button = null;
  night = document.createElement('div');
  night.id = 'nightfall';
  night.innerHTML = '<i>🌙</i><p>Good night, Lara</p>';
  document.getElementById('app').append(night);
  requestAnimationFrame(() => night.classList.add('in'));
  setTimeout(() => { morning.skip(); bus.emit('night:passed'); }, DARK_MS + NIGHT_MS / 2);
  setTimeout(() => { night.classList.remove('in'); setTimeout(() => { night.remove(); night = null; }, DARK_MS); }, DARK_MS + NIGHT_MS);
}
