// HTML overlay: top HUD (portrait, need rings, coins, clock) and bottom action bar, plus toasts.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { clock } from '../core/clock.js';
import { NEEDS } from '../data/needs.js';

const BAR = [
  { id: 'care', icon: '🧺', label: 'Care' },
  { id: 'play', icon: '🎾', label: 'Play' },
  { id: 'train', icon: '🏅', label: 'Train' },
  { id: 'map', icon: '🗺️', label: 'Map' },
  { id: 'bag', icon: '🎀', label: 'Bag' },
  { id: 'journal', icon: '📖', label: 'Journal' },
];

const ring = (key) => `<div class="need" data-need="${key}" title="${NEEDS[key].label}">
  <svg viewBox="0 0 36 36"><circle class="track" cx="18" cy="18" r="15"/><circle class="fill" cx="18" cy="18" r="15" stroke="${NEEDS[key].color}"/></svg>
  <span>${NEEDS[key].icon}</span></div>`;

export function initHud() {
  const hud = document.getElementById('hud');
  hud.innerHTML = `
    <div class="top">
      <div class="portrait"><img src="assets/lara/happy.webp" alt=""></div>
      <div class="who"><b>${state.lara.name}</b><small id="clock" title="Tap to speed up time">${clock.label()}</small></div>
      <div class="coins">🪙 <span id="coins">${state.daddy.coins}</span></div>
    </div>
    <div class="needs">${Object.keys(NEEDS).map(ring).join('')}</div>`;

  document.getElementById('bar').innerHTML = BAR.map((b) =>
    `<button data-act="${b.id}"><span>${b.icon}</span><small>${b.label}</small></button>`).join('');
  document.getElementById('bar').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    toast(`${btn.textContent.trim()} arrives in the next update ✨`);
  });

  const clk = document.getElementById('clock');
  clk.addEventListener('click', () => { clock.fast = !clock.fast; clk.classList.toggle('fast', clock.fast); toast(clock.fast ? 'Time ×60 ⏩' : 'Normal time'); });

  bus.on('needs:changed', renderNeeds);
  bus.on('toast', toast);
  renderNeeds(state.lara.needs);
  setInterval(() => { clk.textContent = clock.label(); document.getElementById('coins').textContent = state.daddy.coins; }, 500);
}

let lastDraw = 0;
function renderNeeds(n) {
  const now = performance.now();
  if (now - lastDraw < 250) return; lastDraw = now;
  const C = 2 * Math.PI * 15;
  for (const el of document.querySelectorAll('.need')) {
    const v = n[el.dataset.need];
    const fill = el.querySelector('.fill');
    fill.style.strokeDasharray = `${C}`;
    fill.style.strokeDashoffset = `${C * (1 - v / 100)}`;
    el.classList.toggle('low', v < 25);
  }
}

let toastTimer;
export function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}
