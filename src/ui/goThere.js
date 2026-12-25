// Every Go button (ui/goButton.js, a message with a way: ui/toast.js, bus 'guide:go'): works out the way (systems/wayTo.js) and takes Lara there, as the Map does; then the thing glows (ui/guidePaw.js).
// A place that is still shut says why, with a Go to what opens it. Somebody who isn't there yet: a card says when, and offers a nap until then or a long sleep until tomorrow.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { DAY } from '../core/clock.js';
import { hm } from '../core/hours.js';
import { scenes } from '../core/scenes.js';
import { GUIDE, GUIDE_TEXT as T } from '../data/guide.js';
import { ROOMS } from '../data/rooms.js';
import { BEDTIME } from '../data/sky.js';
import { jobHours } from '../systems/jobHours.js';
import { morning } from '../systems/morning.js';
import { wayTo } from '../systems/wayTo.js';
import { card } from './ask.js';
import { openPicks } from './cardPick.js';
import { showTab } from './cardsPage.js';
import { openJournal } from './journal.js';
import { askSleep, notNow, sleepAway } from './longSleep.js';
import { initPaw, paw } from './guidePaw.js';
import { closeSheet } from './sheet.js';
import { toast } from './toast.js';

const cards = (tab) => () => { showTab(tab); openJournal('cards'); };
const PAGES = { picks: openPicks, battle: cards('battle'), cards: cards('binder'), sleep: askSleep };
const SHUT_MS = 3200;
const named = (id) => `${ROOMS[id].icon || '🏠'} ${ROOMS[id].name}`;

export function goThere(go) {
  const way = wayTo(go);
  closeSheet();
  paw.lead(null);   // the last one is over
  if (!way) { toast(T.notNow, 2400); return; }
  if (way.open) { PAGES[way.open](); paw.lead(way); }
  else if (way.shut) toast(way.shut, SHUT_MS, { go: way.key });
  else if (way.from) wait(way, go);
  else scenes.goThen(way.to, () => paw.lead(way));
}

/** Not yet: when, and what she could do until then. */
async function wait({ to, from, who }, go) {
  const later = from >= DAY, at = hm(from % DAY), nap = !later && from - state.clock.minutes >= GUIDE.napFrom && from < BEDTIME.from;
  const id = await card({ title: T.later(who), text: T.when(named(to), later ? jobHours.wait(from) : `from ${at}, ${jobHours.wait(from)}`), buttons: [
    ...(nap ? [{ id: 'nap', label: T.nap(at, who), hot: true, wide: true }] : []), ...(later ? [{ id: 'night', label: T.night, hot: true, wide: true }] : []), { id: 'no', label: T.no, wide: true }] });
  if (id !== 'nap' && id !== 'night') return;
  const no = notNow();
  if (no) { toast(no, 2400); return; }
  await sleepAway(id === 'nap' ? 'Sweet dreams, Lara' : 'Good night, Lara', () => (id === 'nap' ? morning.pass(from) : morning.pass()));
  if (id === 'nap') toast(T.awake(who, named(to)), 6000, { go });
}

export function initGoThere() {
  initPaw();
  bus.on('guide:go', goThere);
  document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-way]'); if (b) goThere(JSON.parse(decodeURIComponent(b.dataset.way))); });
}
