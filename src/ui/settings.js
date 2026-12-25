// The Settings sheet (the ⚙️ in the top bar): draws the rows of data/settings.js and does what their buttons say. What a setting changes: core/settings.js.
import { state, SAVE_VERSION } from '../core/state.js';
import { bus } from '../core/bus.js';
import { saveGame, safetyCopy, swapGame } from '../core/save.js';
import { settings } from '../core/settings.js';
import { about } from '../core/copies.js';
import { needs } from '../systems/needs.js';
import { help } from '../systems/help.js';
import { GROUPS, RANGES, NORMAL, ASK } from '../data/settings.js';
import { ACCESSORIES } from '../data/accessories.js';
import { liveIds } from '../core/content.js';
import { openSheet, closeSheet } from './sheet.js';
import { ask } from './ask.js';
import { saveCopy, loadCopy } from './copyCards.js';
import { startMinigame } from '../minigames/engine.js';
import { openTestDuel } from './duelMenu.js';
import { toast } from './toast.js';
import { fullscreen } from './fullscreen.js';

const ago = (t) => {
  const s = Math.round((Date.now() - t) / 1000);
  return s < 5 ? 'just now' : s < 60 ? `${s} seconds ago` : `${Math.round(s / 60)} min ago`;
};

/** What the buttons do. */
const ACTS = {
  full: () => fullscreen.toggle(),
  help() { help.again(); saveGame(); toast('Help will show again 💡'); },
  saveNow() { toast(saveGame() ? 'Saved 💾' : 'Could not save on this device'); },
  copy: saveCopy,
  load: loadCopy,
  async putBack() {
    const old = safetyCopy();
    if (old && await ask({ ...ASK.putBack, text: ASK.putBack.text(about(old), about(state)) }) && !swapGame(old)) toast(ASK.full, 4000);
  },
  async reset() {
    if (!await ask({ ...ASK.reset, text: ASK.reset.text(about(state)), danger: true }) || !await ask({ ...ASK.resetSure, danger: true })) return;
    if (!swapGame(null)) toast(ASK.full, 4000);
  },
  async normal() { if (await ask(ASK.normal)) { settings.toNormal(); saveGame(); toast('Normal settings are back 🌸'); } },
  fill() { needs.fillAll(); toast('Lara feels wonderful ✨'); },
  unlock() { state.bag.accessories = liveIds(ACCESSORIES); saveGame(); toast('Every accessory unlocked 🎀'); },
  practice() { closeSheet(); startMinigame('practice'); },
  duel() { closeSheet(); openTestDuel(); },
};

const head = (r) => `<p>${r.text}<b data-says="${r.key}"></b></p>`;
const slide = (r) => `<input type="range" aria-label="${r.text}" data-key="${r.key}" min="${RANGES[r.key].min}" max="${RANGES[r.key].max}" step="${RANGES[r.key].step}">`;
const ROW = {
  button: (r) => `<div class="row-btn" data-row="${r.act}"><span${r.live ? ` data-live="${r.live}"` : ''}>${r.text}</span><button data-act="${r.act}"${r.danger ? ' class="danger"' : ''}>${r.button}</button></div>`,
  switch: (r) => `<label class="row-toggle" data-row="${r.key}"><span>${r.text}<small>${r.note}</small></span><input type="checkbox" data-key="${r.key}"></label>`,
  slider: (r) => `<div class="row-range" data-row="${r.key}">${head(r)}${slide(r)}<p class="ends"><small>${r.low}</small><small>${r.high}</small></p></div>`,
  volume: (r) => `<div class="row-range row-volume" data-row="${r.key}">${head(r)}<div><button data-mute="${r.on}" aria-label="${r.text} on or off"></button>${slide(r)}</div></div>`,
  choice: (r) => `<p class="rowname">${r.text}</p><div class="seg" data-row="${r.key}">${r.options.map((o) => `<button data-key="${r.key}" data-v="${o.value}"><b>${o.label}</b><small>${o.note}</small></button>`).join('')}</div>`,
};
const draw = (g) => {
  const rows = `${g.info ? `<p class="info">${g.info}</p>` : ''}${g.rows.map((r) => ROW[r.kind](r)).join('')}`;
  return g.extra ? `<details class="setgroup" data-group="${g.id}"><summary>${g.title}</summary>${rows}<p class="ver">Save version ${SAVE_VERSION}</p></details>` : `<section class="setgroup" data-group="${g.id}">${g.title ? `<h3>${g.title}</h3>` : ''}${rows}</section>`;
};

export function openSettings() {
  let stop;
  openSheet({ id: 'settings', title: '⚙️ Settings', build: (body) => { stop = settingsPage(body); }, onClose: () => stop?.() });
}

/** Fill the sheet. Returns a function that stops its clock when it closes. */
function settingsPage(body) {
  body.innerHTML = GROUPS.map(draw).join('');
  const all = (sel) => body.querySelectorAll(sel), rows = GROUPS.flatMap((g) => g.rows), safety = safetyCopy();
  const live = { saved: () => ASK.saved(ago(state.lastSaved)), safety: () => (safety ? ASK.safety(about(safety)) : '') };
  if (!safety) body.querySelector('[data-row="putBack"]').remove();
  if (!fullscreen.supported()) for (const row of ['full', 'fullscreen']) body.querySelector(`[data-row="${row}"]`).remove();
  const rowOf = (key) => rows.find((r) => r.key === key), heard = (r) => settings.get(r.on) && settings.get(r.key) > 0;
  /** The speaker beside a volume: off, or on again (as loud as before; from nothing at the normal volume). */
  const mute = (r) => {
    const on = !heard(r);
    if (on && !settings.get(r.key)) settings.set(r.key, NORMAL[r.key]);
    settings.set(r.on, on);
  };
  const mark = () => {
    for (const b of all('[data-mute]')) { const on = heard(rows.find((r) => r.on === b.dataset.mute)); b.textContent = on ? '🔊' : '🔇'; b.setAttribute('aria-pressed', on); b.closest('.row-volume').classList.toggle('quiet', !on); }
    for (const input of all('input[data-key]')) { if (input.type === 'checkbox') input.checked = settings.get(input.dataset.key); else { input.value = settings.get(input.dataset.key); input.style.setProperty('--at', `${((input.value - input.min) / (input.max - input.min)) * 100}%`); } }
    for (const b of all('.seg button')) b.classList.toggle('on', +b.dataset.v === settings.get(b.dataset.key));
    for (const s of all('[data-says]')) { const key = s.dataset.says; s.textContent = rowOf(key).says(settings.get(key), RANGES[key].own ?? heard(rowOf(key))); }
    for (const s of all('[data-live]')) s.textContent = live[s.dataset.live]();
    const full = body.querySelector('[data-act="full"]');
    if (full) full.textContent = fullscreen.active() ? '⛶ Leave full screen' : rows.find((r) => r.act === 'full').button;
  };
  body.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mute) { mute(rows.find((r) => r.on === b.dataset.mute)); saveGame(); } else if (b.dataset.v) { settings.set(b.dataset.key, +b.dataset.v); saveGame(); } else if (b.dataset.act) await ACTS[b.dataset.act]();
    document.activeElement?.blur?.();
    mark();
  });
  body.addEventListener('input', (e) => { const { key } = e.target.dataset; if (key) { settings.set(key, e.target.type === 'checkbox' ? e.target.checked : +e.target.value); if (rowOf(key)?.on) settings.set(rowOf(key).on, true); mark(); } });
  body.addEventListener('change', (e) => { const { key } = e.target.dataset; if (key) saveGame(); if (rowOf(key)?.sample) bus.emit('tap'); });
  mark();
  const tick = setInterval(mark, 1000), offs = [bus.on('save:done', mark), bus.on('view:resized', mark)];
  return () => { clearInterval(tick); offs.forEach((off) => off()); };
}
