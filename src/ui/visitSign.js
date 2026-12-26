// The knock at the door and the little sign (data/visits.js, rules systems/visits.js, the visit itself scenes/roomVisit.js). A small card says who is there: "Let them in" or "Not now"; without an
// answer they leave quietly. While somebody is visiting and Daddy is in another room of the house, a small sign at the top shows where they are (tap = go there). Also the diary line at the end.
import { bus } from '../core/bus.js';
import { state } from '../core/state.js';
import { DAY } from '../core/clock.js';
import { url } from '../core/assets.js';
import { scenes } from '../core/scenes.js';
import { visits } from '../systems/visits.js';
import { visitNow } from '../systems/atHome.js';
import { friends } from '../systems/friends.js';
import { potty } from '../systems/potty.js';
import { VISITS, VISIT_TEXT as T } from '../data/visits.js';
import { VISITORS } from '../data/visitors.js';
import { ROOMS, HOUSE } from '../data/rooms.js';
import { ECONOMY } from '../data/economy.js';
import { taken } from '../scenes/roomVisit.js';
import { addNote } from './notes.js';
import { news } from './toast.js';
import { pic } from './icon.js';

const CHECK_MS = 3000;
const SETTLE_MS = 6000;       // a room has to be up this long: never while moving between rooms
const LATER_MS = 2200;        // "Not now": how long their answer stays
const FURNITURE = ['toast', 'hud', 'stage', 'dock', 'visitSign', 'knock', 'waiting', 'tillMorning', 'guide', 'guidePaw'];   // what always lies in #app; anything else there is a sheet, a talk, a scene…
let card = null, sign = null, upAt = 0, clockAt = null;

const gameNow = () => state.clock.day * DAY + state.clock.minutes;
const doorName = (id) => VISITS[id].title || T.door(VISITORS[id].name);

/** What Lara cannot be called away from now. */
function busy() {
  const room = scenes.room(), out = [];
  if (!room?.brain || room.leaving || Date.now() - upAt < SETTLE_MS) return ['moving'];
  if (document.body.classList.contains('minigame')) out.push('minigame');
  if (potty.trip) out.push('potty');
  if (room.meetings.running) out.push('scene');
  if (taken(room.brain)) out.push('lara');
  return out;
}
/** … and what Daddy is in the middle of. */
const screens = () => [...document.getElementById('app').children].filter((el) => !FURNITURE.includes(el.id)).map((el) => el.id || el.className);

export function initVisits() {
  bus.on('room:ready', () => { upAt = Date.now(); showSign(); });
  bus.on('place:changed', (place) => { if (!HOUSE.includes(place)) putAway(); showSign(); });
  bus.on('visit:started', showSign);
  bus.on('visit:over', over);
  visits.init();
  setInterval(check, CHECK_MS);
}

function check() {
  const now = gameNow(), went = clockAt === null ? 0 : now - clockAt;
  clockAt = now;
  if (card) { if (!card.dataset.said && (busy().length || state.lara.activity !== 'awake')) putAway(); return; }   // something came up: they come back another day
  const id = visits.roll(Math.min(went, 30), [...busy(), ...screens()]);
  if (id) knock(id);
}

export function knock(id) {
  const v = VISITORS[id], line = friends.voice(id, [VISITS[id].knock])[0], room = scenes.room();
  card = document.createElement('section');
  card.id = 'knock';
  card.innerHTML = `<img src="${url(v.head ? `${v.head}_happy` : v.portrait)}" alt=""><div><b>${doorName(id)}</b><p>${line}</p><span><button class="no" data-back>${T.no}</button><button class="yes">${T.yes}</button></span></div>`;
  document.getElementById('app').append(card);
  navigator.vibrate?.([30, 80, 30]);
  room?.fx('door_knock', room.lara, 1);
  if (room && !taken(room.brain)) room.brain.setPlan([{ pose: 'tilt', ms: 2200, say: T.heard }, { pose: 'look', ms: 3000 }]);
  const mine = card, timer = setTimeout(() => { if (card === mine) putAway(); }, ECONOMY.visits.waitSecs * 1000);
  card.querySelector('.yes').onclick = () => { clearTimeout(timer); putAway(); visits.letIn(id); };
  card.querySelector('.no').onclick = () => {
    clearTimeout(timer);
    mine.dataset.said = '1';
    mine.querySelector('p').textContent = friends.voice(id, [VISITS[id].later])[0];
    mine.querySelector('span').remove();
    setTimeout(() => { if (card === mine) putAway(); }, LATER_MS);
  };
}

function putAway() {
  const old = card;
  card = null;
  if (!old) return;
  old.classList.add('out');
  setTimeout(() => old.remove(), 250);
}

/** Who is here and in which room, while Daddy is in another one. */
function showSign() {
  const v = visitNow(), want = v && HOUSE.includes(state.place) && state.place !== v.room;
  if (!want) { sign?.remove(); sign = null; return; }
  if (sign) return;
  const who = VISITORS[v.who], room = ROOMS[v.room];
  sign = document.createElement('button');
  sign.id = 'visitSign';
  sign.innerHTML = `<img src="${url(who.head ? `${who.head}_happy` : who.portrait)}" alt=""><span>${pic(room, 'ic')} ${T.sign(who.name, room.name)}</span>`;
  sign.onclick = () => { if (visitNow()) scenes.go(visitNow().room); };
  document.getElementById('app').append(sign);
}

function over({ id, why, note }) {
  showSign();
  addNote('🚪', note);
  if (why === 'away') return;
  const { name } = VISITORS[id];
  news(why === 'left' ? T.left(name) : T.gone(name), 2400);
}
