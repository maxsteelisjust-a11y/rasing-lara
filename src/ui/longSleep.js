// A long sleep: hold Lara's bed (scenes/roomInput.js, bus 'bed:hold') and a card asks: a nap until the evening, or a sleep until tomorrow (rules: systems/morning.js). Not while anything else
// is going on. In the first days a small tip tells of it when there is nothing left to do or she is tired (words and how often: data/help.js).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { morning } from '../systems/morning.js';
import { potty } from '../systems/potty.js';
import { visitNow } from '../systems/atHome.js';
import { help } from '../systems/help.js';
import { doneForToday } from '../systems/nextSteps.js';
import { LOW } from '../data/needs.js';
import { HOUSE, HOME_ROOM } from '../data/rooms.js';
import { VISITORS } from '../data/visitors.js';
import { SLEEP_TIP as TIP } from '../data/help.js';
import { card } from './ask.js';
import { nightFalls } from './morningOffer.js';
import { toast, news } from './toast.js';

const CHECK_MS = 5000, WAKE_MS = 500;
const ASIDE = '.sheet, .dialogue, .cutscene, .duel, .reveal, .bigmoment, .shift, .cupshow, .ask-card, #nightfall, #knock';   // a screen that is up: no tip now

/** Why she can't sleep for long right now (a few words), or null. */
export function notNow() {
  const room = scenes.room(), v = visitNow();
  if (!room?.brain || room.leaving || scenes.moving || room.meetings.running || document.body.classList.contains('minigame')) return 'Not in the middle of this 🌙';
  if (potty.trip) return 'The potty first 🚽';
  if (v) return `${VISITORS[v.who].name} is still here. Say goodbye first 🚪`;
  return null;
}

/** She sleeps while the time goes by (pass = systems/morning.js), in her bed at home; resolves when she is awake again. */
export const sleepAway = (words, pass) => new Promise((done) => scenes.goThen(HOME_ROOM, () => nightFalls(words, () => {
  const { brain } = scenes.room();
  if (!brain.sleeping) brain.sleepNow(true);
  pass();
  const up = setInterval(() => { if (state.lara.activity !== 'awake' || document.getElementById('nightfall')) return; clearInterval(up); done(); }, WAKE_MS);
})));

export async function askSleep() {
  const no = notNow();
  if (no) { toast(no, 2400); return; }
  const napping = morning.canNap();
  const id = await card({ title: '🌙 A long sleep?', text: `${state.chapter.done && state.chapter.day === state.clock.day ? 'Today’s chapter is told. ' : ''}The time goes by while she sleeps. She wakes up rested.`, buttons: [
    ...(napping ? [{ id: 'nap', label: '☀️ Nap until evening<small>she wakes at 17:00</small>', wide: true }] : []),
    { id: 'night', label: '🌙 Long sleep until tomorrow<small>she wakes at about 7:00</small>', hot: true, wide: true },
    { id: 'no', label: 'Not now', wide: true },
  ] });
  if (id !== 'nap' && id !== 'night') return;
  if (notNow()) { toast(notNow(), 2400); return; }
  help.enough('longSleep');   // he knows how: no more tips
  sleepAway(id === 'nap' ? 'Sweet dreams, Lara' : 'Good night, Lara', () => (id === 'nap' ? morning.nap() : morning.pass()));
}

/** The tip: in the first days once a day at most, an old save hears it once. */
function tip() {
  const room = scenes.room(), day = state.clock.day, told = help.count('longSleep');
  if (told >= (day <= TIP.days ? Math.min(day, TIP.most) : 1) || !HOUSE.includes(state.place) || notNow() || room.brain.sleeping || document.querySelector(ASIDE)) return;
  if (state.lara.needs.energy >= LOW && !doneForToday()) return;
  help.first('longSleep');
  news(TIP.text, 4200);
}

export function initLongSleep() {
  bus.on('bed:hold', askSleep);
  setInterval(tip, CHECK_MS);
}
