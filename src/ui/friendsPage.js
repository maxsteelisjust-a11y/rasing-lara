// The Friends page of the Journal (also the park dock's Visitors button): every visitor with their hearts, when and where
// they come, gifts Lara found they love, their current quest with how far it is, and a Battle button once they can be battled. Not-met visitors show as a hint.
import { url, info } from '../core/assets.js';
import { state } from '../core/state.js';
import { liveEntries } from '../core/content.js';
import { VISITORS, FRIENDSHIP } from '../data/visitors.js';
import { ROOMS } from '../data/rooms.js';
import { FOODS } from '../data/food.js';
import { friends } from '../systems/friends.js';
import { meetings } from '../systems/meetings.js';
import { presentJob } from '../systems/presentJob.js';
import { JOB_TEXT } from '../data/presentJob.js';
import { homeOf } from '../systems/stands.js';
import { visitNow, atHome } from '../systems/atHome.js';
import { VISIT_TEXT } from '../data/visits.js';
import { places } from '../systems/places.js';
import { bigScenes } from '../systems/bigScenes.js';
import { battles } from '../systems/battles.js';
import { partyCard } from './partyNews.js';
import { battleButton, battleTaps } from './battlePage.js';

const face = (v, mood) => (v.head && info(`${v.head}_${mood}`) ? `${v.head}_${mood}` : v.portrait);   // dialogue head, else the portrait
const time = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

/** Their next quest is held back by a scene still to be seen (quest `after`). */
const waits = (v, f) => { const after = v.quests?.[f.quest]?.after; return !!after && (meetings.isAgain(after) || !meetings.isDone(after)); };

/** An 8 or 10 heart scene that is waiting: where, or that today already had one. */
function bigScene(id) {
  const s = bigScenes.owed(id);
  return s ? `<p class="quest">💗 ${bigScenes.spent() ? 'Has something to tell Lara, tomorrow' : `Has something to tell Lara: ${ROOMS[bigScenes.place(s)].name}`}</p>` : '';
}

export function friendsPage(el) {
  el.innerHTML = `<h3>💌 Lara’s friends</h3>${liveEntries(VISITORS).map(([id, v]) => {
    const f = friends.of(id), h = friends.hearts(id), q = friends.quest(id), qs = friends.questState(id);
    const { zone, hours } = homeOf(id), where = `${ROOMS[zone]?.name || zone} · ${time(hours[0])}–${time(hours[1])}`;
    const starts = f.met && f.from > state.clock.day ? '<p>Visits from tomorrow ✨</p>' : '';
    if (!f.met) return `<div class="scrap friend unmet${v.locked ? ' locked' : ''}"><img src="${url(face(v, 'neutral'))}" alt=""><div><h3>${v.locked ? '???' : v.name}</h3><p>Not met yet</p><p class="hint">${meetings.hintFor(id) || `Comes to the ${where}`}</p></div></div>`;
    const loves = Object.entries(f.given).filter(([, k]) => k === 'liked').map(([food]) => FOODS[food]?.name).filter(Boolean);
    return `<div class="scrap friend"><img src="${url(face(v, 'happy'))}" alt="">
      <div><h3>${v.name}</h3>
        <p class="hearts">${'♥'.repeat(h)}<s>${'♥'.repeat(FRIENDSHIP.max - h)}</s> <small>${h}/${FRIENDSHIP.max}</small></p>
        <i class="bar"><u style="width:${Math.round(friends.toNext(id) * 100)}%"></u></i>
        <p>${atHome(id) ? VISIT_TEXT.page(ROOMS[visitNow().room].name) : where}</p>${v.den && zone !== v.den.zone && places.open(v.den.zone) ? `<p>At home: ${ROOMS[v.den.zone].name} (Map)</p>` : ''}${starts}
        ${loves.length ? `<p>Loves: ${loves.join(', ')}</p>` : '<p class="hint">Try gifts to find what they love.</p>'}
        ${q ? `<p class="quest">📜 <b>${q.title}</b> ${qs === 'new' ? '· talk to get it' : qs === 'ready' ? '· done, talk to hand in!' : `· ${q.hint} <small>${friends.questProgress(id)}</small>`}</p>`
          : `<p class="quest">📜 ${waits(v, f) ? meetings.hintFor(id) : friends.held(id) || 'All quests done for now ✨'}</p>`}
        ${presentJob.can(id) ? `<p class="quest">${JOB_TEXT.page}</p>` : ''}
        ${bigScene(id)}
        ${battles.blocked(id) ? '' : battleButton(id, '⚔️ Card battle')}
      </div></div>`;
  }).join('')}${partyCard()}
  <p class="hint">Hearts grow when Lara chats, plays and gets gifts (once a day each) and with quests. More friends visit later.</p>`;
  battleTaps(el, 'friends');
}
