// Top HUD v2: Lara portrait with mood ring, name, mood + condition chips, coins, bell, full screen, settings,
// a sky strip where the sun/moon glides across the day, and tappable need rings.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { clock, DAY } from '../core/clock.js';
import { url } from '../core/assets.js';
import { needs } from '../systems/needs.js';
import { NEEDS, LOW } from '../data/needs.js';
import { POSES } from '../data/lara.js';
import { openSettings } from './settings.js';
import { openNotes, unread } from './notes.js';
import { toast } from './toast.js';

const C = 2 * Math.PI * 15;    // need ring circumference
const MC = 2 * Math.PI * 29;   // mood ring circumference
const $ = (id) => document.getElementById(id);

const ring = (key) => `<button class="need" data-need="${key}" aria-label="${NEEDS[key].label}">
  <svg viewBox="0 0 36 36"><circle class="track" cx="18" cy="18" r="15"/><circle class="fill" cx="18" cy="18" r="15"
  stroke="${NEEDS[key].color}" stroke-dasharray="${C}"/></svg><span>${NEEDS[key].icon}</span></button>`;

export function initHud() {
  $('hud').innerHTML = `
    <div class="card">
      <div class="row">
        <button class="portrait" id="portrait" aria-label="Lara's mood">
          <svg viewBox="0 0 64 64"><circle class="track" cx="32" cy="32" r="29"/><circle id="moodRing" class="fill" cx="32" cy="32" r="29" stroke-dasharray="${MC}"/></svg>
          <img id="face" alt="">
        </button>
        <div class="who"><b>${state.lara.name}</b><div class="mood"><span id="moodWord"></span><span id="chips"></span></div></div>
        <div class="coins" id="coinPill">🪙 <span id="coins"></span><i id="coinPop"></i></div>
        <button class="icon" id="bell" aria-label="Notifications">🔔<i id="badge"></i></button>
        <button class="icon" id="fs" aria-label="Full screen">⛶</button>
        <button class="icon" id="gear" aria-label="Settings">⚙️</button>
      </div>
      <div class="needs">${Object.keys(NEEDS).map(ring).join('')}</div>
      <div class="tip" id="tip"></div>
    </div>
    <div class="sky"><div class="track"><i id="sun"></i></div><span id="time"></span></div>`;

  $('gear').addEventListener('click', openSettings);
  $('bell').addEventListener('click', openNotes);
  $('portrait').addEventListener('click', () => {
    const m = needs.moodInfo();
    showTip(`${state.lara.name} feels ${m.label.toLowerCase()} · mood ${Math.round(needs.mood())}%`);
  });
  document.querySelector('#hud .needs').addEventListener('click', (e) => {
    const b = e.target.closest('.need'); if (!b) return;
    const k = b.dataset.need, def = NEEDS[k], v = Math.round(state.lara.needs[k]);
    showTip(`${def.icon} ${def.label} ${v}% · ${def.comes}`);
  });

  bus.on('needs:changed', renderNeeds);
  bus.on('notes:changed', renderBadge);
  bus.on('coins:changed', coinPop);
  renderNeeds();
  renderBadge();
  renderTime();
  setInterval(renderTime, 250);
}

/** Coins went up or down: the pill pops and shows the change for a moment. */
function coinPop({ change, why }) {
  $('coins').textContent = state.daddy.coins;
  const pill = $('coinPill'), pop = $('coinPop');
  pop.textContent = change > 0 ? `+${change}` : `${change}`;
  pop.className = change > 0 ? 'up' : 'down';
  pill.classList.remove('pop'); void pill.offsetWidth; pill.classList.add('pop');
  if (why) toast(`${why} · +${change} 🪙`, 2800);
}

let tipTimer;
function showTip(text) {
  const t = $('tip');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

let lastDraw = 0;
function renderNeeds() {
  const now = performance.now();
  if (now - lastDraw < 250) return;
  lastDraw = now;
  const n = state.lara.needs;
  for (const el of document.querySelectorAll('#hud .need')) {
    const v = n[el.dataset.need];
    el.querySelector('.fill').style.strokeDashoffset = `${C * (1 - v / 100)}`;
    el.classList.toggle('low', v < LOW);
  }
  const mood = needs.mood(), info = needs.moodInfo();
  const ring = $('moodRing');
  ring.style.strokeDashoffset = `${MC * (1 - mood / 100)}`;
  ring.style.stroke = `hsl(${200 + (mood / 100) * 135}, ${50 + mood / 3}%, ${72 - mood / 8}%)`;
  const face = state.lara.activity === 'sleeping' ? 'doze' : info.face;
  const src = url(POSES[face].img);
  if (!$('face').src.endsWith(src)) $('face').src = src;
  $('moodWord').textContent = state.lara.activity === 'sleeping' ? 'Sleeping 💤' : info.label;
  $('chips').innerHTML = needs.conditions().map((c) => `<em title="${c.label}">${c.icon} ${c.label}</em>`).join('');
}

let lastLeft = 0;
function renderTime() {
  const m = state.clock.minutes, ph = clock.phase();
  $('time').textContent = `Day ${state.clock.day} · ${clock.time()} · ${ph.label}`;
  const sun = $('sun');
  const left = (m / DAY) * 100;
  sun.style.transition = left < lastLeft ? 'none' : '';
  sun.style.left = `${left}%`;
  sun.textContent = clock.sky().night > 0.5 ? '🌙' : '☀️';
  lastLeft = left;
  $('coins').textContent = state.daddy.coins;
  document.body.classList.toggle('fast', clock.fast);
  const asleep = state.lara.activity === 'sleeping';
  if (asleep !== $('moodWord').textContent.startsWith('Sleeping')) { lastDraw = 0; renderNeeds(); }
}

function renderBadge() {
  const n = unread();
  $('badge').textContent = n > 9 ? '9+' : n || '';
  $('badge').classList.toggle('on', n > 0);
}
