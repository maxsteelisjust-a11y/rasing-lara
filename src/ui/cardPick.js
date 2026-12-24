// Choosing a card that was won (systems/prizes.js): the cards of the choice in a row, the tapped one big above them, "Take this one" shows it like any other find (ui/cardReveal.js).
// Nothing is lost by deciding later: the choice waits, and pickNotice() puts it on top of the binder and the Battle tab. Styles in ui/reveal.css.
import { bus } from '../core/bus.js';
import { CARDS } from '../data/cards.js';
import { foeName, stepName } from '../data/duelFoes.js';
import { PICK } from '../data/reveals.js';
import { CARD_CUP } from '../data/cardCup.js';
import { cards } from '../systems/cards.js';
import { prizes } from '../systems/prizes.js';
import { cardHtml } from './cardView.js';

/** "2 cards to choose!" (or nothing). A tap on it (data-pick) should call openPick(). */
export const pickNotice = () => { const n = prizes.ready().length; return n ? `<button class="pickwait" data-pick>🎁 ${PICK.waiting(n)}</button>` : ''; };

/** Choose one after another, until none is left or Daddy decides later. */
export async function openPicks() { while (await openPick()); }

/** Choose now. Resolves with the card's id once it has been shown, or null when Daddy decides later. */
export function openPick(pick = prizes.ready()[0]) {
  const ids = pick ? prizes.idsOf(pick) : [], shiny = pick?.why === 'shiny';
  if (!ids.length) return Promise.resolve(null);
  const words = PICK.why[pick.why], el = document.createElement('div');
  const title = words.title.replace('{who}', () => foeName(pick.who)).replace('{step}', () => stepName(pick.step)).replace('{rank}', () => CARD_CUP.ranks[pick.rank].name);
  const one = ids.length === 1;                     // a prize of one card: nothing to compare
  let on = one ? ids[0] : null;
  el.className = `reveal pick${ids.length > 4 ? ' many' : ''}`;
  const have = (id) => { if (shiny) return ''; const n = cards.count(id); return n ? `she has ${n}` : 'New!'; };
  const draw = () => {
    el.innerHTML = `<h3>${title}</h3><p>${on && !one ? CARDS[on].text : words.note}</p>
      <div class="big">${on ? cardHtml(on, { shiny }) : `<span>${PICK.tap}</span>`}</div>
      <div class="choices n${Math.min(4, ids.length)}"${one ? ' hidden' : ''}>${ids.map((id) => `<div class="cardcell${id === on ? ' on' : ''}" data-id="${id}">${cardHtml(id, { mini: true })}<small>${have(id)}</small></div>`).join('')}</div>
      <div class="ends"><button data-later data-back>${PICK.later}</button><button class="go" data-take${on ? '' : ' disabled'}>${PICK.take}</button></div>`;
  };
  draw();
  document.getElementById('app').append(el);
  return new Promise((done) => {
    const end = (id) => { el.classList.add('out'); setTimeout(() => el.remove(), 220); done(id); };
    el.addEventListener('click', (e) => {
      if (el.classList.contains('out')) return;
      const id = e.target.closest('[data-id]')?.dataset.id;
      if (id) { on = id; navigator.vibrate?.(8); return draw(); }
      if (e.target.closest('[data-later]')) return end(null);
      if (!on || !e.target.closest('[data-take]')) return;
      const find = prizes.take(pick, on);
      if (!find) return end(null);
      const off = bus.on('finds:done', () => { off(); end(on); });
      bus.emit('finds:show', [find]);
    });
  });
}
