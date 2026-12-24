// Talking with the Jester or the Ticket Master (bus 'resident:talk' from scenes/residents.js): the dialogue panel with Chat, a pat for the Jester, Lara's ticket for the Ticket Master, and Bye.
// They have no hearts, no gifts and no quests. Lines: systems/residents.js, the ticket: systems/ticket.js.
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { RESIDENTS } from '../data/residents.js';
import { residents } from '../systems/residents.js';
import { ticket } from '../systems/ticket.js';
import { openPanel, closePanel, say, choose, panelOpen } from './dialogue.js';
import { hold } from './visitorTalk.js';
import { showPunch, TICKET_TEXT } from './ticketCard.js';
import { addNote } from './notes.js';
import { news } from './toast.js';

const LOOKS = { annoyed: 'annoyed', laugh: 'laugh', surprised: 'surprised' };   // the whole figure makes the face of the line too

export function initResidentTalk() { bus.on('resident:talk', ({ id, done }) => talk(id).finally(done)); }

/** Say it, with the figure in the room pulling the same face. */
function speak(id, lines, look = null) {
  const mood = /^\[(\w+)\]/.exec(lines[0])?.[1], key = RESIDENTS[id].sprites[look || LOOKS[mood]];
  if (key) scenes.room()?.residents.wear(id, key, 2600);
  return say(lines);
}

async function talk(id) {
  const v = RESIDENTS[id], room = scenes.room(), img = room?.residents.list[id]?.img;
  if (!img) return;
  hold(true);
  openPanel({ name: v.name, portrait: v.portrait, head: v.head, bubble: v.bubble, max: 0, feet: room.screenPoint(img).y });
  try {
    await speak(id, residents.line(id, ['hello']));
    for (;;) {
      const options = [{ id: 'chat', label: '💬 Chat' }, { id: 'bye', label: '👋 Bye' }];
      if (id === 'jester') options.splice(1, 0, { id: 'pet', label: '🖐️ Pet him' });
      else options.unshift({ id: 'ticket', label: '🎫 Punch her ticket', hot: ticket.ready(), off: !ticket.ready() });
      const pick = await choose(options);
      if (!pick || pick === 'bye' || !panelOpen()) break;
      if (pick === 'chat') await speak(id, residents.chat(id));
      if (pick === 'pet') await speak(id, residents.line(id, ['petted']), 'surprised');
      if (pick === 'ticket') await punch(id);
    }
    if (panelOpen()) await speak(id, residents.line(id, ['bye']), id === 'jester' ? 'bow' : 'offer');
  } finally { closePanel(); hold(false); }
}

/** Today's hole: his note about what she did, the punch itself, a word that goes with it. */
async function punch(id) {
  const p = ticket.punch();
  if (!p) { await speak(id, [ticket.again()], 'hush'); return; }
  await speak(id, p.lines, 'hush');
  await showPunch(p);
  await speak(id, p.word, p.full ? 'laugh' : 'offer');
  if (p.full) { addNote('🎫', `Ten punches: ${TICKET_TEXT.cards(ticket.card().full)}.`); news(TICKET_TEXT.treat, 3400); }
}
