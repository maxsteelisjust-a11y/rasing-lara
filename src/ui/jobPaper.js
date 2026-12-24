// Paper shared by all of Lara's jobs in town (ui/bakerySheet.js, ui/noodleSheet.js): a note on the Help wanted paper with buttons, the row of stars, and B.'s first
// note the first time she comes in. Styles: ui/shift.css.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { scenes } from '../core/scenes.js';
import { startShift } from './shift.js';

const FIRST_NOTE_MS = 1600;
export const pic = (id) => `<img src="${url(id)}" alt="" draggable="false">`;
export const starRow = (n) => `<div class="bk-stars">${[1, 2, 3, 4, 5].map((i) => pic(i <= n ? 'items/star_full' : 'items/star_empty')).join('')}</div>`;

/** A paper note with buttons. The one that says yes stands right, as on every card. Resolves with the button's id (null = tapped away). */
export function paperNote(lines, buttons) {
  return new Promise((done) => {
    const el = document.createElement('div');
    el.className = 'bk-note';
    el.dataset.back = '';
    el.innerHTML = `<div class="paper">${pic('items/help_wanted')}<div class="words">${lines.map((l, i) => `<p class="${i ? '' : 'top'}">${l}</p>`).join('')}</div></div>
      <div class="btns">${[...buttons].sort((a, b) => !!a.hot - !!b.hot).map((b) => `<button data-id="${b.id}" class="${b.hot ? 'hot' : ''}">${b.label}</button>`).join('')}</div>`;
    el.addEventListener('click', (e) => {
      const id = e.target.closest('button')?.dataset.id;
      if (!id && e.target.closest('.paper')) return;
      el.remove();
      done(id || null);
    });
    document.getElementById('app').append(el);
  });
}

/** One picture with its name (a special of the day). */
export const pieceTag = (piece) => `<span class="bk-item">${pic(piece.img)}<small>${piece.name}</small></span>`;

/** B.'s note on the counter, the first time she walks into this job. It waits until nothing else is open (the Map, a talk). */
export function leaveFirstNote(job) {
  const waiting = () => state.place === job.def.id && !job.save.sign.noted;
  bus.on('room:ready', () => {
    if (waiting()) setTimeout(show, FIRST_NOTE_MS);
  });
  async function show() {
    if (!waiting() || scenes.moving) return;   // on her way out already: next time
    const busy = document.body.classList.contains('shift-on');   // she started a shift by herself: no invitation to the first one any more
    if (!busy && document.querySelector('.sheet, .dialogue, .bk-note')) { setTimeout(show, FIRST_NOTE_MS); return; }
    job.save.sign.noted = true;
    bus.emit('save:now');
    if (busy) return;
    const { notes } = job.def, why = job.blocked();   // no first shift now (shut, sold out for the day…): the note says why instead of offering one
    const buttons = why ? [{ id: 'no', label: 'Look around' }] : [{ id: 'go', label: '🔔 Start the first shift', hot: true }, { id: 'no', label: 'Look around first' }];
    if (await paperNote(['Dear staff,', notes.first, ...(why ? [notes[why]] : [])], buttons) === 'go') startShift();
  }
}
