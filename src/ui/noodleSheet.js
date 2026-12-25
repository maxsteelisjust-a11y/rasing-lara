// The Noodle Bar's paper work: the Help wanted note under the lantern, the job sheet (today's special, shifts left, hours), the news that it is hiring, its diary lines.
// Rules: systems/noodleBar.js, words: data/noodleBar.js; the shift itself: ui/shift.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { ECONOMY } from '../data/economy.js';
import { noodleBar } from '../systems/noodleBar.js';
import { places } from '../systems/places.js';
import { keyOf } from '../systems/wayTo.js';
import { jobHours } from '../systems/jobHours.js';
import { openSheet } from './sheet.js';
import { startShift } from './shift.js';
import { paperNote, pieceTag, starRow, leaveFirstNote } from './jobPaper.js';
import { addNote } from './notes.js';
import { toast } from './toast.js';
import { bigMoment } from './bigMoment.js';
import { ROOMS } from '../data/rooms.js';

const { id: BAR, notes, text, pieces } = noodleBar.def;

export async function openNoodleHelp() {
  if (await paperNote(notes.sign, [{ id: 'yes', label: '🍜 Take the job', hot: true }, { id: 'no', label: 'Maybe later' }]) !== 'yes') return;
  if (!places.open(BAR)) { toast(text.hiredLater, 3200); return; }
  toast(text.hired, 2600);
  scenes.go(BAR);
}

/** From the town's Jobs sheet, or the bar's own dock. */
export function openNoodleJobs() {
  openSheet({ id: 'jobs', title: '🍜 The Noodle Bar', compact: true, build: jobSheet });
}

function jobSheet(body, close) {
  const here = state.place === BAR, why = noodleBar.blocked(), { perDay, energy } = ECONOMY.bakery;
  body.innerHTML = `<p class="bk-hours">${jobHours.now(BAR)}<br><b>${noodleBar.left()} of ${perDay}</b> shifts left today, both jobs (${noodleBar.def.keeps} is kept for here) · ⚡ ${energy} each</p>
    ${starRow(state.bakery.stars)}
    <p class="hint bk-next">The evening job. It pays like the bakery and earns the same star points.</p>
    <div class="bk-day"><div><b>Today’s special</b><small>double tips</small></div>${pieceTag(pieces[noodleBar.special().id])}</div>
    <button class="bk-go"${why && (here || why === 'shut') ? ' disabled' : ''}>${here ? '🔔 Start a shift' : '🚪 To the Noodle Bar'}</button>
    ${why ? `<p class="hint bk-left">${notes[why]}</p>` : ''}`;
  body.querySelector('.bk-go').addEventListener('click', () => { close(); if (here) startShift(); else if (places.open(BAR)) scenes.go(BAR); else toast(places.lockText(BAR), 3000, { go: keyOf(BAR) }); });
}

/** Tell Daddy once that the Noodle Bar is hiring (a fresh fourth star, or an old save that already has it). */
function tellNews(aloud) {
  if (!noodleBar.hiring() || noodleBar.save.sign.told) return;
  noodleBar.save.sign.told = true;
  addNote(text.icon, text.news);
  if (aloud) bigMoment('place', { img: ROOMS[BAR].day, title: ROOMS[BAR].name, sub: text.news });
}

export function initNoodleSheet() {
  bus.on('bakery:star', () => tellNews(true));
  bus.on('shift:paid', ({ job, coins, tips }) => { if (job === noodleBar) addNote(text.icon, text.diary(coins + tips)); });
  leaveFirstNote(noodleBar);
  tellNews(0);
}
