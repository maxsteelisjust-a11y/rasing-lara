// Diary: remembers what happened (low needs, new days, welcome back) and lists it on the Journal's Diary page. News
// Daddy has not read yet puts a "!" on the Journal button in the top bar (it replaced the bell).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { clock } from '../core/clock.js';
import { NEEDS } from '../data/needs.js';
import { toast } from './toast.js';

const MAX = 30;

export function addNote(icon, text) {
  state.notes.unshift({ t: Date.now(), icon, text, when: `Day ${state.clock.day} · ${clock.time()}` });
  state.notes.length = Math.min(state.notes.length, MAX);
  bus.emit('notes:changed');
}

export function unread() { return state.notes.filter((n) => n.t > state.notesSeen).length; }

/** The Journal's Diary page: everything that happened, newest first. Opening it marks the news as read. */
export function diaryPage(body) {
  state.notesSeen = Date.now();
  bus.emit('notes:changed');
  body.innerHTML = state.notes.length
    ? `<ul class="notes">${state.notes.map((n) => `<li><span>${n.icon}</span><p>${n.text}<small>${n.when}</small></p></li>`).join('')}</ul>`
    : '<p class="empty">Nothing yet · Lara is having a calm day 🌸</p>';
}

/** Hook game events to notes. away = what loadGame() reported. */
export function initNotes(away) {
  bus.on('needs:low', ({ key, level }) => {
    const def = NEEDS[key];
    const text = level === 'critical' ? `${state.lara.name} really needs help: ${def.label} is almost empty!` : `${state.lara.name}'s ${def.label.toLowerCase()} is getting low.`;
    addNote(def.icon, text);
    if (level === 'critical') toast(`${def.icon} ${def.label} is almost empty!`);
  });
  bus.on('clock:newDay', (d) => addNote('🌅', `Day ${d} begins. ${state.lara.name} is one day older!`));
  bus.on('clock:phase', (ph) => toast(ph.toast));
  bus.on('game:resumed', welcome);
  if (away.awayMin > 3) welcome(away);
}

function welcome(away) {
  const h = Math.floor(away.awayMin / 60), m = Math.round(away.awayMin % 60);
  const span = h ? `${h} h ${m} min` : `${m} min`;
  const days = away.newDays ? ` · ${away.newDays} new day${away.newDays > 1 ? 's' : ''}` : '';
  addNote('🏡', `Welcome back! You were away ${span}${days}.`);
  setTimeout(() => toast(`Welcome back, Daddy! 💗`), 900);
}
