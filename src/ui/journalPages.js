// Journal pages (ui/journal.js): Lara's profile (with her skills) and the Skills page are made here; the others: notes.js (Diary), friendsPage.js, cardsPage.js, collectionPage.js.
import { NEXT } from '../data/nextSteps.js';
import { nextSteps } from '../systems/nextSteps.js';
import { state } from '../core/state.js';
import { url } from '../core/assets.js';
import { needs } from '../systems/needs.js';
import { NEEDS } from '../data/needs.js';
import { POSES } from '../data/lara.js';
import { diaryPage } from './notes.js';
import { skillRows } from './training.js';
import { TRICKS } from '../data/tricks.js';
import { tricks } from '../systems/tricks.js';
import { habits } from '../systems/habits.js';
import { goButton } from './goButton.js';
import { cardsPage } from './cardsPage.js';
import { collectionPage } from './collectionPage.js';
import { friendsPage } from './friendsPage.js';
import { CARE_DAYS } from '../data/careDays.js';
import { careDays } from '../systems/careDays.js';
import { openPicks, pickNotice } from './cardPick.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const PAGES = { profile: profilePage, diary: diaryPage, skills: skillsPage, friends: friendsPage, cards: cardsPage, collection: collectionPage };

/** Today's list of the good care days, until the seventh is reached. */
function careHtml() {
  if (careDays.over()) return '';
  const { jobs, need, title, note, today } = CARE_DAYS, did = careDays.today();
  return `<h3>💗 ${title} <span class="hint">${careDays.good()} of ${need}</span></h3>
    <div class="scrap caredays"><p>${jobs.map((j) => `<em class="${did.includes(j.id) ? 'on' : ''}">${did.includes(j.id) ? '✓' : j.icon} ${j.label}</em>`).join('')}</p><p class="hint">${did.length === jobs.length ? today : note}</p></div>`;
}

/** What she is into lately (systems/habits.js), once there is something to tell. */
function habitLine() { const h = habits.line(); return h ? `<p class="habit">${h.icon} ${h.text}</p>` : ''; }

/** Every trick she can do and how well; nothing before the first. */
function trickList() {
  const known = tricks.known();
  return known.length ? `<h3>🎓 Tricks <span class="hint">ask for them: tap Lara, Talk</span></h3>
    <div class="scrap"><p class="chips">${known.map((id) => `<em>${TRICKS[id].icon} ${TRICKS[id].name} · ${tricks.stage(id).label}</em>`).join('')}</p></div>` : '';
}

function profilePage(el) {
  const L = state.lara, info = needs.moodInfo(), asleep = L.activity === 'sleeping';
  const cooked = Object.keys(state.cooked || {}).length;
  el.innerHTML = `
    <div class="scrap profile"><img src="${url(POSES[asleep ? 'doze' : info.face].img)}" alt="">
      <div><h3>${L.name}</h3><p>${cap(L.age)} · day ${state.clock.day} together</p>
      <p>${asleep ? 'Sleeping 💤' : info.label} · mood ${Math.round(needs.mood())}%</p>
      <p class="chips">${needs.conditions().map((c) => `<em>${c.icon} ${c.label}</em>`).join('')}</p>${habitLine()}</div></div>
    ${pickNotice()}
    <h3>🧭 ${NEXT.title}</h3>
    <ul class="notes next">${nextSteps().map((s) => `<li><span>${s.icon}</span><p>${s.text}${s.when ? `<small>🕐 ${s.when}</small>` : ''}</p>${goButton(s.go)}</li>`).join('') || `<li><span>🌸</span><p>${NEXT.calm}</p></li>`}</ul>
    ${careHtml()}
    <h3>How she feels</h3>
    <div class="bars">${Object.entries(NEEDS).map(([k, d]) => {
      const v = Math.round(L.needs[k]);
      return `<div class="bar-row"><span>${d.icon}</span><b>${d.label}</b><i><u style="width:${v}%;background:${d.color}"></u></i><small>${v}%</small></div>`;
    }).join('')}</div>
    <h3>Skills</h3>
    ${skillRows()}
    <h3>Together</h3>
    <div class="scrap"><p>🤚 ${state.stats.pets} pets · 💗 ${state.stats.taps} taps · 🍳 ${cooked} recipe${cooked === 1 ? '' : 's'} cooked</p>
      <p class="hint">Her traits grow as she does: they arrive with her ages (puppy → young → grown).</p></div>`;
  el.querySelector('[data-pick]')?.addEventListener('click', () => openPicks().then(() => profilePage(el)));
}

function skillsPage(el) {
  el.innerHTML = `<h3>🏅 Skills <span class="hint">trained in the ring in the park</span></h3>${skillRows()}${trickList()}
    <div class="scrap"><p class="hint">Training raises each skill to the top of its tier (3, 6, then 10). Winning that skill's Cup at the park stage lifts the
    cap; Track grows with the scents she has followed. Skills open new things: the bakery asks for Sit, the stepping stones for Jump.</p></div>`;
}
