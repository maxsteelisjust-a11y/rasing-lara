// The bakery's paper work: the Help wanted note (tap the paper in the window), the job sheet (the time, the hours and the shifts left, stars, what the next one needs, today's special, the wild berry,
// whom a quest waits for, the way to the Noodle Bar's sheet, the counter with the friends' treats). Notes on paper: ui/jobPaper.js. Stars earned outside a shift (a lesson, a cup) are told here. Rules: systems/bakery.js; the shift itself: ui/shift.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { url } from '../core/assets.js';
import { ECONOMY } from '../data/economy.js';
import { PIECES, STARS, TEXT, BERRY, BERRY_PIECE } from '../data/bakery.js';
import { bakery } from '../systems/bakery.js';
import { noodleBar } from '../systems/noodleBar.js';
import { jobHours } from '../systems/jobHours.js';
import { guests } from '../systems/guests.js';
import { fridge } from '../systems/fridge.js';
import { wallet } from '../systems/wallet.js';
import { liveIds } from '../core/content.js';
import { FOODS } from '../data/food.js';
import { VISITORS } from '../data/visitors.js';
import { openSheet } from './sheet.js';
import { startShift } from './shift.js';
import { pic, paperNote, pieceTag, starRow, leaveFirstNote } from './jobPaper.js';
import { openNoodleJobs } from './noodleSheet.js';
import { addNote } from './notes.js';
import { toast } from './toast.js';
import { bigMoment } from './bigMoment.js';

const SHOP = 'bakery', B = bakery.def.notes;

export async function openHelpWanted() {
  if (await paperNote(B.sign, [{ id: 'yes', label: '🥐 Take the job', hot: true }, { id: 'no', label: 'Maybe later' }]) === 'yes') { toast(TEXT.hired, 2600); scenes.go(SHOP); }
}

/** Jobs on the town dock, Stars on the dock of the shop she works in. */
export function openJobs() {
  if (state.place === noodleBar.def.id) { openNoodleJobs(); return; }
  if (!bakery.hiring()) { toast(TEXT.notHiring, 2800, { go: { shift: 'bakery' } }); return; }
  if (!bakery.hired() && state.place !== SHOP) { openHelpWanted(); return; }
  openSheet({ id: 'jobs', title: '🥐 The bakery', compact: true, build: jobSheet });
}

/** The counter: each friend who shops here has a signature treat, a present for them (data/food.js kind 'treat'). */
function counterHtml() {
  const treats = liveIds(FOODS).filter((id) => FOODS[id].kind === 'treat' && guests.earned(FOODS[id].for));
  if (!treats.length) return '';
  const here = state.place === SHOP;
  return `<h3>🧁 The counter</h3><p class="hint">A friend’s own treat makes the best present. ${here ? `You have <b>${wallet.coins()} 🪙</b>.` : 'Buy them in the bakery.'}</p>
    <div class="grid food">${treats.map((id) => `<div class="item"><img src="${url(FOODS[id].img)}" alt=""><small>${FOODS[id].name}</small><i class="count">for ${VISITORS[FOODS[id].for].name}${fridge.count(id) ? ` · ×${fridge.count(id)}` : ''}</i>
      <button class="go" data-treat="${id}"${here && wallet.can(fridge.price(id)) ? '' : ' disabled'}>${fridge.price(id)} 🪙</button></div>`).join('')}</div>`;
}

function jobSheet(body, close) {
  const b = state.bakery, next = bakery.next(), special = bakery.special(), left = Math.max(0, bakery.left()), why = bakery.blocked();
  const late = bakery.lateGuest();
  const item = (id) => pieceTag(PIECES[id]);
  const berry = special.berry ? item(BERRY_PIECE) : state.bag.finds[BERRY] && special.id !== BERRY_PIECE ? `<button class="bk-berry">${pic('items/forage_berry')}<small>Add a wild berry<br>(${state.bag.finds[BERRY]} in the bag)</small></button>` : '';
  const sold = left <= 0, asks = jobHours.guests().map((id) => jobHours.comes(id)).filter(Boolean);
  body.innerHTML = `<p class="bk-hours">${jobHours.now(SHOP)}<br><b>${left} of ${ECONOMY.bakery.perDay - (noodleBar.hiring() ? noodleBar.def.keeps : 0)}</b> shifts left today</p>
    ${starRow(b.stars)}
    ${next?.n === 1 ? `<p class="hint bk-next">⬜ ${next.ask} for the first star.<br>Opens: ${next.opens}</p>`
      : next ? `<div class="bar-row"><span>⭐</span><b>Star ${next.n}</b><i><u style="width:${Math.min(100, Math.round((b.points / next.points) * 100))}%;background:#f0c25a"></u></i><small>${b.points}/${next.points}</small></div>
      <p class="hint bk-next">${next.met.points ? '✅' : '⬜'} ${next.points} points · ${next.met.need ? '✅' : '⬜'} ${next.ask}<br>Opens: ${next.opens}</p>`
      : '<p class="hint bk-next">Five stars. Her name is on the sign. B. is very proud, asleep.</p>'}
    <div class="bk-day"><div><b>Today’s special</b><small>double tips</small></div>${item(special.id)}${berry}</div>
    ${asks.length ? `<p class="hint bk-asks">${asks.map((text) => `📜 ${text}`).join('<br>')}</p>` : ''}
    <button class="bk-go"${why && state.place === SHOP ? ' disabled' : ''}>${state.place === SHOP ? `🔔 Start a shift` : '🚪 To the bakery'}</button>
    <p class="hint bk-left">${why ? B[why] : late ? TEXT.late(VISITORS[late].name, sold) : `⚡ ${ECONOMY.bakery.energy} a shift${noodleBar.hiring() ? `. ${noodleBar.def.keeps} more is only for the Noodle Bar` : ''}`}</p>
    ${noodleBar.hiring() && state.place !== SHOP ? `<button class="bk-other">🍜 The Noodle Bar <small>${jobHours.brief(noodleBar.def.id)}</small></button>` : ''}
    ${counterHtml()}`;
  body.querySelector('.bk-other')?.addEventListener('click', () => { close(); openNoodleJobs(); });
  body.querySelectorAll('[data-treat]').forEach((el) => el.addEventListener('click', () => {
    const id = el.dataset.treat;
    if (fridge.buy({ [id]: 1 })) { toast(`${FOODS[id].name} is in the fridge 🧁`, 1800); jobSheet(body, close); } else toast(`Not enough coins for ${FOODS[id].name} 🪙`, 1800);
  }));
  body.querySelector('.bk-berry')?.addEventListener('click', () => { if (bakery.useBerry()) { bus.emit('save:now'); jobSheet(body, close); } });
  body.querySelector('.bk-go').addEventListener('click', () => { close(); if (state.place === SHOP) startShift(); else scenes.go(SHOP); });
}

export function initBakerySheet() {
  bus.on('bakery:star', (n) => {
    addNote('🌟', TEXT.star(n));
    if (!document.body.classList.contains('shift-on')) bigMoment('star', { html: starRow(n), title: TEXT.star(n), sub: `Opens: ${STARS[n - 1].opens}` });
  });
  bus.on('shift:paid', ({ job, first, coins, tips }) => { if (job === bakery) addNote(TEXT.icon, `${TEXT.diary(coins + tips)}${first ? ` ${TEXT.morning}.` : ''}`); });
  leaveFirstNote(bakery);
}
