// The Friends page of the Journal (also the Friends button on the docks): every visitor with their hearts, when and where
// they come, gifts Lara found they love, their current quest with how far it is, and a Battle button once they can be battled; Lara's circus ticket. Not-met visitors show as a hint.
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
import { whereabouts } from '../systems/whereabouts.js';
import { jobHours } from '../systems/jobHours.js';
import { visitNow, atHome } from '../systems/atHome.js';
import { VISIT_TEXT } from '../data/visits.js';
import { places } from '../systems/places.js';
import { bigScenes } from '../systems/bigScenes.js';
import { battles } from '../systems/battles.js';
import { goButton } from './goButton.js';
import { partyCard } from './partyNews.js';
import { battleButton, battleTaps } from './battlePage.js';
import { ticket } from '../systems/ticket.js';
import { RESIDENTS } from '../data/residents.js';
import { ticketHtml, TICKET_TEXT } from './ticketCard.js';
import { questBeats } from '../systems/questBeats.js';
import { scenes } from '../core/scenes.js';
import { closeSheet } from './sheet.js';

const face = (v, mood) => (v.head && info(`${v.head}_${mood}`) ? `${v.head}_${mood}` : v.portrait);   // dialogue head, else the portrait

/** Their next quest is held back by a scene still to be seen (quest `after`). */
const waits = (v, f) => { const after = v.quests?.[f.quest]?.after; return !!after && (meetings.isAgain(after) || !meetings.isDone(after)); };

/** ▶ Again: the little scenes of quests that are done, while that friend is where they can play. */
const again = (id) => { const list = questBeats.again(id); return list.length ? `<p class="again">${list.map((q) => `<button data-again="${q.id}">▶ Again: ${q.title}</button>`).join('')}</p>` : ''; };

/** An 8 or 10 heart scene that is waiting: where, or that today already had one. */
function bigScene(id) {
  const s = bigScenes.owed(id);
  return s ? `<p class="quest">${bigScenes.spent() ? '' : goButton({ friend: id, in: bigScenes.place(s) })}💗 ${bigScenes.spent() ? 'Has something to tell Lara, tomorrow' : `Has something to tell Lara: ${ROOMS[bigScenes.place(s)].name}`}</p>` : '';
}

/** Her ticket, and the two who run the circus: no hearts to count there. */
function circusCard() {
  if (!ticket.has()) return '';
  const { n, of, full, coloured } = ticket.card();
  return `<h3>🎪 At the circus</h3><div class="scrap circus"><div class="two">${Object.values(RESIDENTS).map((v) => `<img src="${url(`${v.head}_neutral`)}" alt="">`).join('')}<p>${TICKET_TEXT.two}</p></div>
    ${ticketHtml({ n, coloured })}<p>${TICKET_TEXT.page(n, of)}${full ? ` ${TICKET_TEXT.cards(full)}.` : ''}</p></div>`;
}

export function friendsPage(el) {
  let told = false;   // how to find out what they love: said once, not under every name
  el.innerHTML = `<h3>💌 Lara’s friends</h3>${liveEntries(VISITORS).map(([id, v]) => {
    const f = friends.of(id), h = friends.hearts(id), q = friends.quest(id), qs = friends.questState(id);
    const starts = f.met && f.from > state.clock.day ? '<p>Visits from tomorrow ✨</p>' : '';
    if (!f.met) return `<div class="scrap friend unmet${v.locked ? ' locked' : ''}"><img src="${url(face(v, 'neutral'))}" alt=""><div><h3>${v.locked ? '???' : v.name}</h3><p>Not met yet</p><p class="hint">${meetings.hintFor(id) || `Comes to the ${ROOMS[v.zone].name}`}</p></div></div>`;
    const loves = Object.entries(f.given).filter(([, k]) => k === 'liked').map(([food]) => FOODS[food]?.name).filter(Boolean);
    return `<div class="scrap friend"><img src="${url(face(v, 'happy'))}" alt="">
      <div><h3>${v.name}</h3>
        <p class="hearts">${'♥'.repeat(h)}<s>${'♥'.repeat(FRIENDSHIP.max - h)}</s> <small>${h}/${FRIENDSHIP.max}</small></p>
        <i class="bar"><u style="width:${Math.round(friends.toNext(id) * 100)}%"></u></i>
        ${atHome(id) ? `<p>${VISIT_TEXT.page(ROOMS[visitNow().room].name)}</p>` : starts ? '' : `<p>${whereabouts.words(id)}</p>`}${v.den && v.den.zone !== v.zone && places.open(v.den.zone) ? `<p>At home: ${ROOMS[v.den.zone].name} (Map)</p>` : ''}${starts}
        ${loves.length ? `<p>Loves: ${loves.join(', ')}</p>` : told ? '' : (told = true, '<p class="hint">Try gifts to find what they love.</p>')}
        ${q ? `<p class="quest">${goButton({ quest: id })}📜 <b>${q.title}</b> ${qs === 'new' ? '· talk to get it' : qs === 'ready' ? `· done, ${friends.fits(id) ? 'talk to hand in!' : `hand it in here: ${ROOMS[friends.sceneAt(id)].name}`}` : `· ${q.hint} ${jobHours.waits(id) ? `<b>${jobHours.comes(id)}</b> ` : ''}<small>${friends.questProgress(id)}</small>`}</p>`
          : `<p class="quest">📜 ${waits(v, f) ? meetings.hintFor(id) : friends.held(id) || 'All quests done for now ✨'}</p>`}
        ${presentJob.can(id) ? `<p class="quest">${JOB_TEXT.page}</p>` : ''}
        ${bigScene(id)}${again(id)}
        ${battles.blocked(id) ? '' : battleButton(id, '⚔️ Card battle')}
      </div></div>`;
  }).join('')}${circusCard()}${partyCard()}
  <p class="hint">Chats, games, gifts and quests make hearts grow.</p>`;
  battleTaps(el, 'friends');
  el.querySelectorAll('[data-again]').forEach((b) => b.addEventListener('click', () => { closeSheet(); scenes.room()?.meetings.playAgain(b.dataset.again); }));
}
