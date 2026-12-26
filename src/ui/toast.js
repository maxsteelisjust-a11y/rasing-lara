// The little message, one at a time. toast() = the answer to a tap: it shows at once. news() = something that happened: it waits until no other message, screen or scene is there, so nothing is said over
// anything else and nothing gets lost. Also by bus: 'toast'. It stands low over the dock, and at the top while a sheet, a talk or a card has the bottom of the screen.
import { bus } from '../core/bus.js';
import { goButton } from './goButton.js';

const GAP_MS = 260, LOOK_MS = 300, SEEN_MS = 1200;      // between two messages, how often news looks whether it may, and how long a message must have stood to count as read
const GO_MS = 5000;                                     // a message with a Go button stays long enough to tap it
const KEEP = 6, FRESH_MS = 120000;                      // news waiting at most, and how long it stays news
const BUSY = '#welcome, .bigmoment, .sheet.open, .dialogue:not(.out), .cutscene, .duel, .reveal:not(.out), .card-view, .shift, .cupshow, .digtap, .ask-card, .bk-note, .bk-end, #knock, #nightfall, #ring, .ticketshow';
const LOW = '.sheet.open, .dialogue:not(.out):not(.high), #knock, #tillMorning, .shift, .digtap, .duel, .cupshow, .ask-card, .bk-note, .bk-end';
let last = 0, until = 0, shown = null, queue = [], look = 0;

const el = () => document.getElementById('toast');
const now = () => performance.now();
/** How long this message has been there to read, in ms. A moment in which the page stood still (a slow phone opens a screen, the app was away) counts only for a blink. */
const stood = () => shown.stood + Math.min(now() - last, LOOK_MS * 2);

function show(m) {
  const t = el();
  shown = { ...m, stood: 0 };
  last = now();
  t.textContent = m.msg;
  if (m.go) { const words = document.createElement('span'); words.textContent = m.msg; t.replaceChildren(words); t.insertAdjacentHTML('beforeend', goButton(m.go)); }
  t.classList.toggle('way', !!m.go);
  t.classList.toggle('top', !!document.querySelector(LOW));
  t.classList.add('show');
  look ||= setInterval(tick, LOOK_MS);
}

function hide() { el().classList.remove('show'); shown = null; until = now() + GAP_MS; }
/** Something has the screen: a page, a talk, a scene, a game. */
export const screenBusy = () => document.body.classList.contains('minigame') || !!document.querySelector(BUSY);

/** News that went away before anybody could read it comes back later. */
const unread = () => shown?.news && stood() < SEEN_MS;

/** go = a way (systems/wayTo.js): the message gets a Go button. */
export function toast(msg, ms = 2000, { go = null } = {}) {
  if (!el() || !msg) return;
  if (unread()) queue.unshift(shown);
  show({ msg, ms: go ? Math.max(ms, GO_MS) : ms, go });
}

/** fresh = ms after which it is no news any more (the name of a place one has just walked into). */
export function news(msg, ms = 2600, { fresh = FRESH_MS } = {}) {
  if (!el() || !msg || shown?.msg === msg || queue.some((q) => q.msg === msg)) return;
  queue.push({ msg, ms, news: true, till: now() + fresh });
  if (queue.length > KEEP) queue.shift();
  look ||= setInterval(tick, LOOK_MS);
  tick();
}

function tick() {
  queue = queue.filter((q) => q.till > now());
  if (shown) {
    shown.stood = stood(); last = now();
    if (shown.stood >= shown.ms) hide();
    else if (shown.news && screenBusy()) { if (unread()) queue.unshift(shown); hide(); }   // a screen opened: news steps aside
    else el().classList.toggle('top', !!document.querySelector(LOW));
  } else if (!queue.length) { clearInterval(look); look = 0; } else if (now() >= until && !screenBusy() && !document.getElementById('dayCard')) show(queue.shift());
}

bus.on('toast', (m) => toast(m));
