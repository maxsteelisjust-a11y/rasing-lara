// The little guide 🧭 at the edge under the top bar: a tap opens the first hint in one line with its Go button (systems/nextSteps.js, ui/goThere.js). It opens by itself for a moment when a new hint comes
// first or nothing was tapped for a while; never during a scene, game, visit, talk or sleep, and never together with a message. Settings can switch it off. In the first ten minutes of a new game it
// also keeps the one thing glowing that comes next (ui/guidePaw.js). Numbers and words: data/guide.js, styles: guide.css.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { GUIDE, GUIDE_TEXT as T } from '../data/guide.js';
import { visitNow } from '../systems/atHome.js';
import { guide, nextSteps } from '../systems/nextSteps.js';
import { potty } from '../systems/potty.js';
import { goButton } from './goButton.js';
import { paw } from './guidePaw.js';
import { screenBusy } from './toast.js';
import { pic } from './icon.js';

const told = new Set();       // hints that have opened it since the game started
let el = null, top = null, openTill = 0, touched = 0, idle = false, thought = 0, since = 0;
const now = () => performance.now();
const room = () => { const r = scenes.room(); return r?.brain && !r.leaving && !scenes.moving ? r : null; };
const aside = () => !state.settings.guide || !room() || screenBusy();
/** May it speak up by itself now? */
const calm = () => !aside() && !document.hidden && now() - since > GUIDE.settleMs && state.lara.activity === 'awake' && !visitNow() && !potty.trip && !room().meetings.running && !document.querySelector('#toast.show, #needsCard.open, #waiting');

function think() {
  thought = now();
  [top] = nextSteps();
  if (top) guide.leads(top);
}

function open(ms) {
  think();
  const [icon, text] = top ? [top.icon, top.short] : T.done, go = top ? top.go : { bed: true };
  el.querySelector('.line').innerHTML = `<span>${icon}</span><p>${text}${top?.when ? `<small>${top.when}</small>` : ''}</p>${goButton(go)}`;
  el.classList.toggle('low', !!document.getElementById('visitSign'));   // the sign of a visit stands in the same row
  el.classList.add('open');
  openTill = now() + ms;
  if (top) told.add(top.id);
}
const close = () => { openTill = 0; el.classList.remove('open'); };

function look() {
  el.classList.toggle('away', aside());
  if (openTill && (now() > openTill || aside())) close();
  const first = room() && guide.first();
  paw.stay(state.settings.guide && first ? first.way : null);
  if (openTill || !calm()) return;
  if (now() - touched > GUIDE.idleMs && !idle) { idle = true; open(GUIDE.openMs); return; }
  if (now() - thought > GUIDE.thinkMs) think();
  if (top && !told.has(top.id) && !top.waits) open(GUIDE.openMs);
}

export function initGuide() {
  guide.init();
  el = document.createElement('div');
  el.id = 'guide';
  el.className = 'away';
  el.innerHTML = `<div class="line"></div><button class="fab" aria-label="${T.open}">${pic({ icon: '🧭', pic: 'ui/icon_guide' }, 'ic')}</button>`;
  document.getElementById('app').append(el);
  el.querySelector('.fab').addEventListener('click', () => { if (openTill) close(); else open(GUIDE.tapMs); });
  el.querySelector('.line').addEventListener('click', (e) => { if (e.target.closest('.way')) close(); });
  document.addEventListener('pointerdown', (e) => { touched = now(); idle = false; if (openTill && !el.contains(e.target)) close(); }, true);
  new MutationObserver(() => el.classList.toggle('away', aside() || !!document.querySelector('.sheet'))).observe(document.getElementById('app'), { childList: true });   // a page opens: gone at once
  const anew = () => { thought = 0; };
  for (const e of ['quest:accepted', 'quest:done', 'meeting:done', 'clock:newDay', 'friend:heart', 'train:done', 'shift:paid', 'lara:eat', 'lara:petted']) bus.on(e, anew);
  bus.on('place:changed', () => { since = now(); thought = 0; if (openTill) close(); });
  bus.on('room:ready', () => { since = now(); });
  setInterval(look, GUIDE.lookMs);
}
