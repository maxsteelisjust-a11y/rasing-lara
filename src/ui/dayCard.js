// The beginning and the end of a day (docs/STORY_DAYS.md §2): when Lara wakes, a small card "Day 8" with today's main thing and its Go button (systems/chapter.js, words: data/chapters.js), once a day; at night a line in the Diary.
// The card asks for nothing: any tap puts it away, and it steps aside for whatever takes the screen. While it is up other news waits (ui/toast.js).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { clock } from '../core/clock.js';
import { scenes } from '../core/scenes.js';
import { CHAPTERS as C } from '../data/chapters.js';
import { help } from '../systems/help.js';
import { mainHint } from '../systems/nextSteps.js';
import { goButton } from './goButton.js';
import { addNote } from './notes.js';
import { news, screenBusy } from './toast.js';

const CHECK_MS = 600, LEAST_MS = 400, STAYS_MS = 15000;   // a tap that was on its way does not put it away; by itself it goes after a while
const MORNING = 6 * 60;
let card = null, at = 0;

/** She is up, it is day, and nobody and nothing has the screen. */
const calm = () => {
  const r = scenes.room();
  return !!r?.brain && !r.brain.sleeping && !r.leaving && !scenes.moving && !r.meetings?.running && !screenBusy() && state.lara.activity === 'awake' && state.clock.minutes >= MORNING && !clock.isBedtime();
};

function look() {
  if (card) { if (!calm() || performance.now() - at > STAYS_MS) away(); return; }
  const day = state.clock.day;
  if (day < C.from || state.chapter.card >= day || !calm()) return;
  state.chapter.card = day;
  const h = mainHint();
  if (h) show(day, h);
}

function show(day, { icon, short, go, when }) {
  card = document.createElement('div');
  card.id = 'dayCard';
  card.innerHTML = `<b>${C.title(day)}</b><p><i>${icon}</i><span>${short}${when ? `<small>${when}</small>` : ''}</span>${goButton(go)}</p>`;
  card.onclick = away;   // also after Go (ui/goThere.js hears the button first)
  at = performance.now();
  document.getElementById('app').append(card);
}

function away() {
  const old = card;
  card = null;
  old?.classList.add('out');
  setTimeout(() => old?.remove(), 260);
}

export function initDayCard() {
  bus.on('chapter:told', (text) => addNote('📖', text));
  bus.on('chapter:done', () => { if (help.first('chapter')) news(C.done, 4200); });   // the first few times; later the last row of What next? says it
  document.addEventListener('pointerdown', (e) => { if (card && !card.contains(e.target) && performance.now() - at > LEAST_MS) away(); }, true);
  setInterval(look, CHECK_MS);
}
