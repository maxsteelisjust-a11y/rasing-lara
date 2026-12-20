// Talk to Lara (Talk in her tap ring, ui/ring.js): a little box where Daddy types (or taps a suggestion) things
// like "it's time for a nap". What she understands lives in data/commands.js; she answers in the room.
import { bus } from '../core/bus.js';
import { SUGGESTIONS } from '../data/commands.js';
import { openSheet } from './sheet.js';

export function openTalk() {
  openSheet({
    id: 'talk', title: '💬 Talk to Lara', compact: true,
    build(body, close) {
      body.innerHTML = `<form class="talk"><input type="text" maxlength="60" placeholder="Say something to Lara…" enterkeyhint="send" autocomplete="off"><button class="go">Say</button></form>
        <p class="hint">Try one of these:</p><div class="chips">${SUGGESTIONS.map((t) => `<button type="button" class="chip">${t}</button>`).join('')}</div>`;
      const say = (text) => { text = text.trim(); if (!text) return; close(); setTimeout(() => bus.emit('daddy:say', text), 320); };
      body.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); say(body.querySelector('input').value); });
      body.querySelector('.chips').addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) say(c.textContent); });
    },
  });
}
