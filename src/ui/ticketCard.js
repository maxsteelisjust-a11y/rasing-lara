// Lara's golden ticket for the circus, drawn in CSS (ticket.css): in the Journal (Friends), in the scenes and when the Ticket Master punches it. Rules: systems/ticket.js.
import { ECONOMY } from '../data/economy.js';
import { state } from '../core/state.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const TICKET_TEXT = {
  top: 'The Moonlit Circus', admit: (name) => `Admit one ${name}`, rule: 'Rule 31a: one dog. This one.', stamp: '31a', full: 'A full card!',
  page: (n, of) => (n >= of ? 'Full, and coloured in. The next punch starts a new card.' : `${n} of ${of} punches. The Ticket Master at the Tent Gate gives one a day.`),
  cards: (n) => `${n} full card${n === 1 ? '' : 's'} so far`,
  two: 'The Jester and the Ticket Master run the Moonlit Circus.',
  treat: '🎫 A full card! The Ticket Master put a treat jar in her fridge.',
};

/** The ticket with n holes. coloured = filled in by him, fresh = the hole that is just being made. */
export function ticketHtml({ n = 0, coloured = false, fresh = -1 } = {}) {
  const holes = Array.from({ length: ECONOMY.circus.punches }, (_, i) => `<i class="${i < n ? 'on' : ''}${i === fresh ? ' fresh' : ''}">${i < n ? '' : '★'}</i>`).join('');
  return `<div class="ticket${coloured ? ' coloured' : ''}"><span class="paint"></span><b>${TICKET_TEXT.top}</b><strong>${TICKET_TEXT.admit(state.lara.name)} <em>🐾</em></strong><small>${TICKET_TEXT.rule}</small><p class="holes">${holes}</p><u>${TICKET_TEXT.stamp}</u></div>`;
}

const show = (into, html) => { const el = document.createElement('div'); el.className = 'ticketshow'; el.innerHTML = html; into.append(el); return el; };

/** In a scene: he colours a blank one in; it stays up until it is stamped (or punched) and goes to Lara. */
export async function playTicket(layer, act) {
  const el = layer.querySelector('.ticketshow') || show(layer, ticketHtml(act === 'punch' ? { n: 1, fresh: 0, coloured: true } : {})), t = el.querySelector('.ticket');
  if (act === 'colour') { await wait(300); t.classList.add('painting'); await wait(2200); t.classList.add('coloured'); return; }
  if (act === 'stamp') { t.classList.add('stamped'); navigator.vibrate?.(30); }
  await wait(1300);
  el.classList.add('out');
  await wait(380);
  el.remove();
}

/** At the daily punch, over the talk: today's hole goes in, and a full card is coloured. Resolves when it is over; a tap ends it sooner. */
export async function showPunch({ n, full }) {
  const el = show(document.getElementById('app'), ticketHtml({ n, fresh: n - 1 }));
  el.classList.add('over');
  let tapped = false;
  el.addEventListener('click', () => { tapped = true; });
  const pause = async (ms) => { for (const until = Date.now() + ms; Date.now() < until && !tapped;) await wait(50); };
  await pause(1300);
  if (full) { el.querySelector('.ticket').classList.add('painting'); await pause(2300); }
  el.classList.add('out');
  await wait(300);
  el.remove();
}
