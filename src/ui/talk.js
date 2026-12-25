// Talk to Lara (Talk in her tap ring, ui/ring.js): a little box where Daddy types (or taps a suggestion) things
// like "it's time for a nap", or asks for one of her tricks. What she understands lives in data/commands.js; she answers in the room.
import { bus } from '../core/bus.js';
import { SUGGESTIONS } from '../data/commands.js';
import { TRICKS } from '../data/tricks.js';
import { tricks } from '../systems/tricks.js';
import { openSheet } from './sheet.js';

/** One chip per trick: what she can do, best first, then what she could learn on the mat (she will have a go). What friends teach shows once she knows it. */
function trickChips() {
  const all = Object.keys(TRICKS).filter((id) => TRICKS[id].skill || tricks.can(id)).sort((a, b) => tricks.level(b) - tricks.level(a));
  return all.map((id) => { const t = TRICKS[id], st = tricks.stage(id).id; return `<button type="button" class="chip trick ${st}" data-say="${t.words[0]}">${t.icon} ${t.name}${st === 'show' ? ' ✨' : ''}</button>`; }).join('');
}

export function openTalk() {
  openSheet({
    id: 'talk', title: '💬 Talk to Lara', compact: true,
    build(body, close) {
      body.innerHTML = `<form class="talk"><input type="text" maxlength="60" placeholder="Say something to Lara…" enterkeyhint="send" autocomplete="off"><button class="go">Say</button></form>
        <p class="hint">Try one of these:</p><div class="chips">${SUGGESTIONS.map((t) => `<button type="button" class="chip">${t}</button>`).join('')}</div>
        <p class="hint">Or ask for a trick:</p><div class="chips tricks">${trickChips()}</div>`;
      const say = (text) => { text = text.trim(); if (!text) return; close(); setTimeout(() => bus.emit('daddy:say', text), 320); };
      body.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); say(body.querySelector('input').value); });
      body.addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) say(c.dataset.say || c.textContent); });
    },
  });
}
