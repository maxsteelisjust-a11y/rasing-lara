// The deck screen (docs/CARDS.md §9): three decks, Auto-fill, Lara's hero power and the cards she owns. A tab of the Journal's Cards page, and "Change cards" before a
// battle (ui/duelMenu.js). Tap a card below = one more copy, and out again once no more fit; tap one in the deck = take it out; hold any = see it big.
// The rules (ten cards, copies, auto decks, lent cards) are in systems/decks.js. Styles in ui/decks.css.
import { url } from '../core/assets.js';
import { state } from '../core/state.js';
import { isOn } from '../core/content.js';
import { battles } from '../systems/battles.js';
import { cards } from '../systems/cards.js';
import { decks, DECK_SLOTS } from '../systems/decks.js';
import { CARDS } from '../data/cards.js';
import { RULES } from '../data/duels.js';
import { VISITORS } from '../data/visitors.js';
import { bigNumbers, cardHtml, holdToSee } from './cardView.js';
import { signs } from './duel.js';
import { toast } from './toast.js';

const byCost = (a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name);

/** One friendly line about the deck. */
function advice(list, auto) {
  const friends = list.filter((id) => CARDS[id].type === 'friend'), early = friends.filter((id) => CARDS[id].cost <= RULES.firstStars).length;
  if (list.length < RULES.deck) return `${RULES.deck - list.length} free. Daddy lends simple cards for the empty places.`;
  if (early < 3) return 'Few friends for 1 or 2 ★: Lara may start slowly.';
  if (friends.length < 6) return 'Lots of tricks, few friends to fight.';
  return auto ? 'Auto deck: new cards join by themselves.' : 'A good mix. Ready to battle!';
}

/** hold = false when the screen around it already listens for held cards. */
export function deckPage(el, { hold = true } = {}) {
  const owned = Object.keys(state.cards.owned).filter((id) => isOn(CARDS[id]) && decks.most(id)).sort(byCost);
  const off = new AbortController();
  const wasHeld = hold ? holdToSee(el, off.signal) : () => false;
  bigNumbers(el);
  el.innerHTML = `<div class="seg decksel"></div><div class="decktray"></div><p class="hint deckinfo"></p>
    <div class="deckbtns"><button data-auto>✨ Auto-fill</button><button data-empty>Empty it</button></div>
    <h3>Hero power</h3><div class="heropick"></div>
    <h3>Your cards <span class="hint">tap = add or take out · hold = see it big</span></h3>
    ${owned.length ? `<div class="grid deckpool">${owned.map((id) => `<div class="cardcell" data-card-pick="${id}">${cardHtml(id, { mini: true, shiny: cards.isShiny(id) })}<i class="n"></i></div>`).join('')}</div>`
      : '<div class="scrap soon small"><p>No cards yet! Dig up the sparkly cracks in the park. Until then Daddy lends Lara a deck.</p></div>'}`;
  const $ = (q) => el.querySelector(q);
  function draw() {
    const list = decks.list(), { auto } = decks.slot();
    $('.decksel').innerHTML = Array.from({ length: DECK_SLOTS }, (_, i) => `<button data-slot="${i}" class="${i === state.cards.deck ? 'on' : ''}"><b>Deck ${i + 1}</b><small>${decks.list(i).length}/${RULES.deck}${decks.slot(i).auto ? ' ✨' : ''}</small></button>`).join('');
    $('.decktray').innerHTML = Array.from({ length: RULES.deck }, (_, i) => (list[i] ? `<div data-out="${i}">${cardHtml(list[i], { mini: true, shiny: cards.isShiny(list[i]) })}</div>` : '<div class="free">+</div>')).join('');
    $('.deckinfo').innerHTML = signs(advice(list, auto));
    $('[data-auto]').classList.toggle('on', auto);
    $('.heropick').innerHTML = battles.powers().map((p) => `<button data-hero="${p.id}" class="${p.id === battles.hero() ? 'on' : ''}${p.learned ? '' : ' locked'}"><img src="${url(p.img)}" alt=""><span><b>${p.name}</b><small>${signs(p.learned ? `${p.cost} ★ ${p.text}` : `🔒 ${VISITORS[p.learn.friend].name} teaches it at ${p.learn.hearts} ♥`)}</small></span></button>`).join('');
    el.querySelectorAll('[data-card-pick]').forEach((c) => {
      const id = c.dataset.cardPick, n = list.filter((x) => x === id).length;
      c.classList.toggle('in', n > 0);
      c.querySelector('.n').textContent = `${n}/${decks.most(id)}`;
    });
  }
  el.addEventListener('click', (e) => {
    if (wasHeld()) return;
    const hit = (q) => e.target.closest(q);
    if (hit('[data-slot]')) decks.use(+hit('[data-slot]').dataset.slot);
    else if (hit('[data-out]')) decks.takeOut(+hit('[data-out]').dataset.out);
    else if (hit('[data-auto]')) { decks.auto(); toast('✨ Filled with Lara’s best cards'); }
    else if (hit('[data-empty]')) decks.set([]);
    else if (hit('[data-hero]')) battles.setHero(hit('[data-hero]').dataset.hero);
    else if (hit('[data-card-pick]')) { if (!decks.tap(hit('[data-card-pick]').dataset.cardPick)) toast('The deck is full. Tap a card in it to take it out.'); }
    else return;
    draw();
  }, { signal: off.signal });
  draw();
  return () => off.abort();
}
