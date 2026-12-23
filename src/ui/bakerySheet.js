// The bakery's paper work: the Help wanted note (tap the paper in the window), the job sheet (stars, what the next one needs, today's special, the wild berry, shifts
// left, the counter with the friends' treats) and B.'s notes. Stars earned outside a shift (a lesson, a cup) are told here. Rules: systems/bakery.js; the shift itself: ui/shift.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { url } from '../core/assets.js';
import { ECONOMY } from '../data/economy.js';
import { B, PIECES, TEXT, BERRY, BERRY_PIECE } from '../data/bakery.js';
import { bakery } from '../systems/bakery.js';
import { guests } from '../systems/guests.js';
import { fridge } from '../systems/fridge.js';
import { wallet } from '../systems/wallet.js';
import { liveIds } from '../core/content.js';
import { FOODS } from '../data/food.js';
import { VISITORS } from '../data/visitors.js';
import { openSheet } from './sheet.js';
import { startShift } from './shift.js';
import { addNote } from './notes.js';
import { toast } from './toast.js';

const SHOP = 'bakery';
const FIRST_NOTE_MS = 1600;
const pic = (id) => `<img src="${url(id)}" alt="" draggable="false">`;
export const starRow = (n) => `<div class="bk-stars">${[1, 2, 3, 4, 5].map((i) => pic(i <= n ? 'items/star_full' : 'items/star_empty')).join('')}</div>`;

/** A paper note with buttons. Resolves with the button's id (null = tapped away). */
export function paperNote(lines, buttons) {
  return new Promise((done) => {
    const el = document.createElement('div');
    el.className = 'bk-note';
    el.innerHTML = `<div class="paper">${pic('items/help_wanted')}<div class="words">${lines.map((l, i) => `<p class="${i ? '' : 'top'}">${l}</p>`).join('')}</div></div>
      <div class="btns">${buttons.map((b) => `<button data-id="${b.id}" class="${b.hot ? 'hot' : ''}">${b.label}</button>`).join('')}</div>`;
    el.addEventListener('click', (e) => {
      const id = e.target.closest('button')?.dataset.id;
      if (!id && e.target.closest('.paper')) return;
      el.remove();
      done(id || null);
    });
    document.getElementById('app').append(el);
  });
}

export async function openHelpWanted() {
  if (await paperNote(B.sign, [{ id: 'yes', label: '🥐 Take the job', hot: true }, { id: 'no', label: 'Maybe later' }]) === 'yes') { toast(TEXT.hired, 2600); scenes.go(SHOP); }
}

/** Jobs on the town dock, Stars on the bakery dock. */
export function openJobs() {
  if (!bakery.hiring()) { toast(TEXT.notHiring, 2800); return; }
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
  const item = (id) => `<span class="bk-item">${pic(PIECES[id].img)}<small>${PIECES[id].name}</small></span>`;
  const berry = special.berry ? item(BERRY_PIECE) : state.bag.finds[BERRY] && special.id !== BERRY_PIECE ? `<button class="bk-berry">${pic('items/forage_berry')}<small>Add a wild berry<br>(${state.bag.finds[BERRY]} in the bag)</small></button>` : '';
  body.innerHTML = `${starRow(b.stars)}
    ${next?.n === 1 ? `<p class="hint bk-next">⬜ ${next.ask} for the first star.<br>Opens: ${next.opens}</p>`
      : next ? `<div class="bar-row"><span>⭐</span><b>Star ${next.n}</b><i><u style="width:${Math.min(100, Math.round((b.points / next.points) * 100))}%;background:#f0c25a"></u></i><small>${b.points}/${next.points}</small></div>
      <p class="hint bk-next">${next.met.points ? '✅' : '⬜'} ${next.points} points · ${next.met.need ? '✅' : '⬜'} ${next.ask}<br>Opens: ${next.opens}</p>`
      : '<p class="hint bk-next">Five stars. Her name is on the sign. B. is very proud, asleep.</p>'}
    <div class="bk-day"><div><b>Today’s special</b><small>double tips</small></div>${item(special.id)}${berry}</div>
    <button class="bk-go"${why && state.place === SHOP ? ' disabled' : ''}>${state.place === SHOP ? `🔔 Start a shift` : '🚪 To the bakery'}</button>
    <p class="hint bk-left">${why ? B[why] : late ? TEXT.late(VISITORS[late].name) : `${left} of ${ECONOMY.bakery.perDay} shifts left today · ⚡ ${ECONOMY.bakery.energy} each`}</p>
    ${counterHtml()}`;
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
    if (!document.body.classList.contains('shift-on')) setTimeout(() => toast(TEXT.star(n), 3200), 2600);
  });
  bus.on('bakery:shift', ({ first, coins, tips }) => { addNote('🥐', `Lara worked at the bakery: +${coins + tips} 🪙.${first ? ` ${TEXT.morning}.` : ''}`); });
  bus.on('room:ready', ({ place }) => {
    if (place !== SHOP || state.bakery.sign.noted) return;
    setTimeout(async () => {
      if (state.place !== SHOP || state.bakery.sign.noted) return;
      state.bakery.sign.noted = true;
      bus.emit('save:now');
      if (await paperNote(['Dear staff,', B.first], [{ id: 'go', label: '🔔 Start the first shift', hot: true }, { id: 'no', label: 'Look around first' }]) === 'go') startShift();
    }, FIRST_NOTE_MS);
  });
}
