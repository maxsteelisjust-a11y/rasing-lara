// The Noodle Bar's paper work: the Help wanted note under the lantern, the job sheet (today's special, shifts left, hours), the news that it is hiring, its diary lines.
// Rules: systems/noodleBar.js, words: data/noodleBar.js; the shift itself: ui/shift.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { ECONOMY } from '../data/economy.js';
import { noodleBar } from '../systems/noodleBar.js';
import { places } from '../systems/places.js';
import { openSheet } from './sheet.js';
import { startShift } from './shift.js';
import { paperNote, pieceTag, starRow, leaveFirstNote } from './jobPaper.js';
import { addNote } from './notes.js';
import { toast } from './toast.js';

const { id: BAR, notes, text, pieces } = noodleBar.def;
const NEWS_MS = 6500;   // after the new star's own message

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
  body.innerHTML = `${starRow(state.bakery.stars)}
    <p class="hint bk-next">The evening job. It pays like the bakery and earns the same star points.</p>
    <div class="bk-day"><div><b>Today’s special</b><small>double tips</small></div>${pieceTag(pieces[noodleBar.special().id])}</div>
    <button class="bk-go"${why && (here || why === 'shut') ? ' disabled' : ''}>${here ? '🔔 Start a shift' : '🚪 To the Noodle Bar'}</button>
    <p class="hint bk-left">${why ? notes[why] : `${noodleBar.left()} of ${perDay} shifts left today, both jobs (${noodleBar.def.keeps} is kept for here) · ⚡ ${energy} each`}</p>`;
  body.querySelector('.bk-go').addEventListener('click', () => { close(); if (here) startShift(); else if (places.open(BAR)) scenes.go(BAR); else toast(places.lockText(BAR), 3000); });
}

/** Tell Daddy once that the Noodle Bar is hiring (a fresh fourth star, or an old save that already has it). */
function tellNews(wait) {
  if (!noodleBar.hiring() || noodleBar.save.sign.told) return;
  noodleBar.save.sign.told = true;
  addNote(text.icon, text.news);
  if (wait) setTimeout(() => toast(text.news, 3600), wait);
}

export function initNoodleSheet() {
  bus.on('bakery:star', () => tellNews(NEWS_MS));
  bus.on('shift:paid', ({ job, coins, tips }) => { if (job === noodleBar) addNote(text.icon, text.diary(coins + tips)); });
  leaveFirstNote(noodleBar);
  tellNews(0);
}
