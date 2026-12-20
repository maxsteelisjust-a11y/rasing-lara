// Settings sheet: time speed, fast-forward for testing, zoom, Lara size slider, full screen, save status,
// test helpers and start over.
import { state, SAVE_VERSION } from '../core/state.js';
import { bus } from '../core/bus.js';
import { clock } from '../core/clock.js';
import { saveGame, resetGame } from '../core/save.js';
import { needs } from '../systems/needs.js';
import { SPEEDS, FAST_FORWARD } from '../data/sky.js';
import { ZOOM } from '../data/camera.js';
import { SIZE } from '../data/lara.js';
import { ACCESSORIES } from '../data/accessories.js';
import { openSheet, closeSheet } from './sheet.js';
import { startMinigame } from '../minigames/engine.js';
import { toast } from './toast.js';
import { fullscreen } from './fullscreen.js';

const ago = (t) => {
  const s = Math.round((Date.now() - t) / 1000);
  return s < 5 ? 'just now' : s < 60 ? `${s} s ago` : `${Math.round(s / 60)} min ago`;
};

export function openSettings() {
  let tick;
  openSheet({
    id: 'settings', title: '⚙️ Settings',
    build(body) {
      body.innerHTML = `
        <h3>Time speed</h3>
        <div class="seg" id="speeds">${SPEEDS.map((s) => `<button data-v="${s.value}"><b>${s.label}</b><small>${s.note}</small></button>`).join('')}</div>
        <label class="row-toggle"><span>⏩ Fast-forward ×${FAST_FORWARD} <small>for testing day & night</small></span><input type="checkbox" id="ff"></label>
        <h3>Zoom <small class="hint">close ← → whole room</small></h3>
        <div class="row-range"><input type="range" id="zoom" min="${ZOOM.min}" max="${ZOOM.max}" step="${ZOOM.step}"><b id="zoomVal"></b></div>
        <h3>Lara size <small class="hint">testing: tell Claude the number you like</small></h3>
        <div class="row-range"><input type="range" id="size" min="${SIZE.min}" max="${SIZE.max}" step="${SIZE.step}"><b id="sizeVal"></b></div>
        <h3>Screen</h3>
        <div class="row-btn"><span>Full screen now</span><button id="fsNow">⛶ Full screen</button></div>
        <label class="row-toggle"><span>Go full screen on first tap <small>when the game opens</small></span><input type="checkbox" id="fsAuto"></label>
        <h3>Saving</h3>
        <p class="info">Lara's progress saves by itself every 10 seconds and whenever you leave the game.</p>
        <div class="row-btn"><span id="saved">Saved</span><button id="saveNow">💾 Save now</button></div>
        <h3>Test helpers</h3>
        <div class="row-btn"><span>Fill all of Lara's needs</span><button id="fill">💗 Fill</button></div>
        <div class="row-btn"><span>Unlock every accessory</span><button id="unlock">🎀 Unlock</button></div>
        <div class="row-btn"><span>Try every minigame move</span><button id="practice">🎯 Practice</button></div>
        <h3>Start over</h3>
        <div class="row-btn"><span>Erase the save and begin again</span><button id="reset" class="danger">Start over</button></div>
        <p class="ver">Save version ${SAVE_VERSION}</p>`;
      const mark = () => {
        for (const b of body.querySelectorAll('#speeds button')) b.classList.toggle('on', +b.dataset.v === state.settings.speed);
        const zoom = state.settings.zoom;
        if (document.activeElement !== body.querySelector('#zoom')) body.querySelector('#zoom').value = zoom;
        body.querySelector('#zoomVal').textContent = zoom >= ZOOM.max ? 'whole room' : `${Math.round(zoom * 100)}% of room`;
        body.querySelector('#ff').checked = clock.fast;
        body.querySelector('#fsAuto').checked = state.settings.fullscreen;
        const size = state.settings.laraSize ?? SIZE.base;
        body.querySelector('#size').value = size;
        body.querySelector('#sizeVal').textContent = `${Math.round(size * 100)}%${size === SIZE.base ? ' · default' : ''}`;
        body.querySelector('#saved').textContent = `Last saved ${ago(state.lastSaved)}`;
      };
      body.querySelector('#speeds').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        state.settings.speed = +b.dataset.v; saveGame(); mark();
      });
      body.querySelector('#zoom').addEventListener('input', (e) => {
        state.settings.zoom = +e.target.value; bus.emit('view:zoom'); mark();
      });
      body.querySelector('#zoom').addEventListener('change', () => saveGame());
      body.querySelector('#size').addEventListener('input', (e) => {
        const v = +e.target.value;
        state.settings.laraSize = Math.abs(v - SIZE.base) < 0.001 ? null : v;
        bus.emit('lara:size'); mark();
      });
      body.querySelector('#size').addEventListener('change', () => saveGame());
      body.querySelector('#ff').addEventListener('change', (e) => { clock.fast = e.target.checked; toast(clock.fast ? 'Fast-forward on ⏩' : 'Normal time'); });
      body.querySelector('#fsNow').addEventListener('click', () => fullscreen.enter());
      body.querySelector('#fsAuto').addEventListener('change', (e) => { state.settings.fullscreen = e.target.checked; saveGame(); });
      body.querySelector('#saveNow').addEventListener('click', () => { toast(saveGame() ? 'Saved 💾' : 'Could not save on this device'); mark(); });
      body.querySelector('#fill').addEventListener('click', () => { needs.fillAll(); toast('Lara feels wonderful ✨'); });
      body.querySelector('#unlock').addEventListener('click', () => {
        state.bag.accessories = Object.keys(ACCESSORIES); saveGame(); toast('Every accessory unlocked 🎀');
      });
      body.querySelector('#practice').addEventListener('click', () => { closeSheet(); startMinigame('practice'); });
      const reset = body.querySelector('#reset');
      reset.addEventListener('click', () => {
        if (reset.dataset.armed) return resetGame();
        reset.dataset.armed = '1'; reset.textContent = 'Tap again to erase';
        setTimeout(() => { delete reset.dataset.armed; reset.textContent = 'Start over'; }, 3500);
      });
      mark();
      tick = setInterval(mark, 1000);
    },
    onClose: () => clearInterval(tick),
  });
}

bus.on('save:done', () => document.getElementById('saved') && (document.getElementById('saved').textContent = 'Last saved just now'));
