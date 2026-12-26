// Slim top bar (DESIGN §12): Lara's face with her mood ring (tap = a card with all her needs), small rings only
// for needs that are low (hidden otherwise), the sun/moon with the time, coins, the Journal book, which shows a
// "!" when the diary has news (it replaces the old bell), and the small ⚙️ that opens Settings (full screen too).
import { state } from '../core/state.js';
import { pic } from './icon.js';
import { bus } from '../core/bus.js';
import { clock } from '../core/clock.js';
import { url } from '../core/assets.js';
import { needs } from '../systems/needs.js';
import { NEEDS, LOW } from '../data/needs.js';
import { POSES } from '../data/lara.js';
import { unread } from './notes.js';
import { CARE_MENU, PLAY } from '../data/careMenu.js';
import { careGo } from './care.js';
import { openJournal } from './journal.js';
import { openSettings } from './settings.js';
import { news } from './toast.js';

const C = 2 * Math.PI * 15;    // need ring circumference
const MC = 2 * Math.PI * 29;   // mood ring circumference
const CARD_MS = 9000;          // the needs card closes by itself
const $ = (id) => document.getElementById(id);

const ring = (key, cls = 'need') => `<button class="${cls}" data-need="${key}" aria-label="${NEEDS[key].label}">
  <svg viewBox="0 0 36 36"><circle class="track" cx="18" cy="18" r="15"/><circle class="fill" cx="18" cy="18" r="15"
  stroke="${NEEDS[key].color}" stroke-dasharray="${C}"/></svg><span>${NEEDS[key].icon}</span></button>`;

export function initHud() {
  $('hud').innerHTML = `
    <div class="topbar">
      <button class="portrait" id="portrait" aria-label="Lara's needs">
        <svg viewBox="0 0 64 64"><circle class="track" cx="32" cy="32" r="29"/><circle id="moodRing" class="fill" cx="32" cy="32" r="29" stroke-dasharray="${MC}"/></svg>
        <img id="face" alt="">
      </button>
      <div class="lows" id="lows"></div>
      <span class="grow"></span>
      <div class="stats">
        <button class="pill" id="sunPill" aria-label="Time of day"><i id="sunIcon"></i><span id="time"></span></button>
        <div class="pill coins" id="coinPill">🪙 <span id="coins"></span><i id="coinPop"></i></div>
      </div>
      <button class="icon" id="journalBtn" aria-label="Journal"><img src="${url('ui/journal_cover')}" alt=""><i id="bang">!</i></button>
      <button class="icon gear" id="settingsBtn" aria-label="Settings">⚙️</button>
    </div>
    <div class="needs-card" id="needsCard">
      <div class="who"><b>${state.lara.name}</b> <span id="moodWord"></span><span id="chips"></span></div>
      <div class="needs">${Object.keys(NEEDS).map((k) => `<div class="cell">${ring(k)}<small data-v="${k}"></small></div>`).join('')}</div>
      <div class="help"><p class="say" id="needSay"></p><button class="go" id="needGo" hidden></button></div>
    </div>
    <div class="tip" id="tip"></div>`;

  $('portrait').addEventListener('click', () => toggleCard());
  $('lows').addEventListener('click', (e) => { const b = e.target.closest('[data-need]'); if (b) toggleCard(b.dataset.need, true); });
  $('needsCard').addEventListener('click', (e) => { const b = e.target.closest('[data-need]'); if (b) explain(b.dataset.need); else if (e.target === $('needsCard')) toggleCard(null, false); });
  $('needGo').addEventListener('click', () => { toggleCard(null, false); careGo($('needGo').dataset.go); });
  bus.on('sheet:opened', () => toggleCard(null, false));
  $('sunPill').addEventListener('click', () => showTip(`Day ${state.clock.day} · ${clock.time()} · ${clock.phase().label}${clock.flies() ? ' · the time flies while she sleeps' : clock.fast ? ' · ⏩ fast' : ''}`));
  $('journalBtn').addEventListener('click', () => openJournal(unread() ? 'diary' : null));
  $('settingsBtn').addEventListener('click', openSettings);
  document.addEventListener('pointerdown', (e) => { if (cardOpen() && !e.target.closest('#needsCard, #portrait, #lows')) toggleCard(null, false); }, true);

  bus.on('needs:changed', renderNeeds);
  bus.on('needs:show', (key) => toggleCard(key, true));
  bus.on('notes:changed', renderBadge);
  bus.on('coins:changed', coinPop);
  renderNeeds();
  renderBadge();
  renderTime();
  setInterval(renderTime, 250);
}

const cardOpen = () => $('needsCard').classList.contains('open');
let cardTimer;

/** Open or close the card with all her needs (key = a need to explain right away). */
function toggleCard(key = null, open = !cardOpen()) {
  $('needsCard').classList.toggle('open', open);
  if (open) $('needsCard').dataset.back = ''; else delete $('needsCard').dataset.back;   // the phone's back button closes it
  clearTimeout(cardTimer);
  if (!open) return;
  lastDraw = 0; renderNeeds();
  if (key) explain(key); else { $('needSay').textContent = 'Tap a ring to see what helps.'; $('needGo').hidden = true; }
  cardTimer = setTimeout(() => toggleCard(null, false), CARD_MS);
}

function explain(key) {
  const def = NEEDS[key];
  $('needSay').textContent = `${def.icon} ${def.label} ${Math.round(state.lara.needs[key])}% · ${def.comes}`;
  const help = def.help === 'toys' ? PLAY : CARE_MENU[def.help];
  $('needGo').hidden = !help;
  if (help) { $('needGo').innerHTML = `${pic(help, 'ic')} ${help.label}`; $('needGo').dataset.go = def.help; }
  for (const b of document.querySelectorAll('#needsCard .need')) b.classList.toggle('on', b.dataset.need === key);
  clearTimeout(cardTimer);
  cardTimer = setTimeout(() => toggleCard(null, false), CARD_MS);
}

/** Coins went up or down: the pill pops and shows the change for a moment. */
function coinPop({ change, why }) {
  $('coins').textContent = state.daddy.coins;
  const pill = $('coinPill'), pop = $('coinPop');
  pop.textContent = change > 0 ? `+${change}` : `${change}`;
  pop.className = change > 0 ? 'up' : 'down';
  pill.classList.remove('pop'); void pill.offsetWidth; pill.classList.add('pop');
  if (why) news(`${why} · +${change} 🪙`, 2800);
}

let tipTimer;
function showTip(text) {
  const t = $('tip');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

const fill = (el, v) => { el.querySelector('.fill').style.strokeDashoffset = `${C * (1 - v / 100)}`; };

let lastDraw = 0, lowKeys = '';
function renderNeeds() {
  const now = performance.now();
  if (now - lastDraw < 250) return;
  lastDraw = now;
  const n = state.lara.needs;
  // Only low needs get a ring in the bar (most urgent first, at most three).
  const lows = Object.keys(NEEDS).filter((k) => n[k] < LOW).sort((a, b) => n[a] - n[b]).slice(0, 3);
  if (lows.join() !== lowKeys) { lowKeys = lows.join(); $('lows').innerHTML = lows.map((k) => ring(k, 'need low')).join(''); $('hud').classList.toggle('crowded', lows.length > 1); }
  for (const el of document.querySelectorAll('#hud .need')) fill(el, n[el.dataset.need]);
  if (cardOpen()) {
    for (const el of document.querySelectorAll('#needsCard small[data-v]')) el.textContent = `${Math.round(n[el.dataset.v])}%`;
    for (const el of document.querySelectorAll('#needsCard .need')) el.classList.toggle('low', n[el.dataset.need] < LOW);
  }
  const mood = needs.mood(), info = needs.moodInfo();
  const moodRing = $('moodRing');
  moodRing.style.strokeDashoffset = `${MC * (1 - mood / 100)}`;
  moodRing.style.stroke = `hsl(${200 + (mood / 100) * 135}, ${50 + mood / 3}%, ${72 - mood / 8}%)`;
  const asleep = state.lara.activity === 'sleeping';
  const src = url(POSES[asleep ? 'doze' : info.face].img);
  if (!$('face').src.endsWith(src)) $('face').src = src;
  $('moodWord').textContent = `· ${asleep ? 'Sleeping 💤' : info.label} · mood ${Math.round(mood)}%`;
  $('chips').innerHTML = needs.conditions().map((c) => `<em title="${c.label}">${c.icon} ${c.label}</em>`).join('');
}

let lastAsleep = null;
function renderTime() {
  $('time').textContent = clock.time();
  $('sunIcon').textContent = clock.sky().night > 0.5 ? '🌙' : '☀️';
  $('sunPill').classList.toggle('fast', clock.fast || clock.flies());
  $('coins').textContent = state.daddy.coins;
  const asleep = state.lara.activity === 'sleeping';
  if (asleep !== lastAsleep) { lastAsleep = asleep; lastDraw = 0; renderNeeds(); }
}

function renderBadge() {
  $('bang').classList.toggle('on', unread() > 0);
}
