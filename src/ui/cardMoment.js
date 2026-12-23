// The big moment of a card on the duel table (data/cardMoments.js): how it lands, the flash, the little things that fly, and what the character says. Every piece is
// a one-shot CSS animation of transform + opacity (ui/cardMoments.css) that removes itself; taps go through it and nothing waits for it.
import { url } from '../core/assets.js';
import { MOMENTS, MOMENT_MS } from '../data/cardMoments.js';
import { CARDS } from '../data/cards.js';
import { voiced } from '../systems/guests.js';

const FX_MS = 1300;
const isPic = (b) => b.startsWith('particles/');
const pick = (list) => list[Math.floor(Math.random() * list.length)];

/** `n` little things of these pictures or signs, moving like `move` (also used by the card reveals). far = how far they fly, in px. */
export function bitsHtml([list, n, move], far = 70) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const b = list[i % list.length], a = (i / n) * Math.PI * 2 + Math.random() * 0.5, r = far * (0.75 + Math.random() * 0.45);
    const at = move === 'burst' ? `--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r)}px`
      : move === 'orbit' ? `--a:${Math.round((i / n) * 360)}deg`
        : `--x:${Math.round(((i + 0.5) / n - 0.5) * far * 1.6)}px;--y:${far}px`;
    out += `<i class="bit ${move}" style="${at};--d:${Math.round(Math.random() * 90 + (move === 'burst' ? 0 : ((i * 5) % n) * 60))}ms">${isPic(b) ? `<img src="${url(b)}" alt="">` : b}</i>`;
  }
  return out;
}
const sheetHtml = (id) => `<span class="fxsheet"><img src="${url(`fx/${id}`)}" alt=""></span>`;

/** Play a moment in this lane. The card itself (.du-in) lands its own way; a Legendary also lights up the whole table. */
export function playMoment(lane, m, rarity = 'common') {
  if (!m) return;
  const el = document.createElement('div'), card = lane.querySelector('.du-in');
  el.className = `moment r-${rarity}`;
  el.style.setProperty('--tint', m.tint);
  el.innerHTML = `<span class="cmring"></span>${m.sheet ? sheetHtml(m.sheet) : ''}${m.bits ? bitsHtml(m.bits) : ''}`;
  lane.append(el);
  lane.classList.add('live');                                    // above the lanes beside it while things fly
  if (m.enter && card) card.classList.add(`en-${m.enter}`);
  if (rarity === 'legendary') {
    const wash = document.createElement('div');
    wash.className = 'du-wash';
    wash.style.setProperty('--tint', m.tint);
    lane.closest('.duel').append(wash);
    setTimeout(() => wash.remove(), FX_MS);
  }
  setTimeout(() => { el.remove(); if (!lane.querySelector('.moment')) lane.classList.remove('live'); if (m.enter) card?.classList.remove(`en-${m.enter}`); }, FX_MS);
}

/** What the character says, in a small bubble on their own card. */
export function sayLine(lane, id) {
  const lines = MOMENTS[id]?.lines;
  if (!lines) return;
  lane.querySelector('.cm-say')?.remove();
  const p = document.createElement('p');
  p.className = 'cm-say';
  p.textContent = pick(voiced(id, lines, true));   // the table is just the two of them
  p.style.animationDuration = `${MOMENT_MS}ms`;
  lane.append(p);
  setTimeout(() => p.remove(), MOMENT_MS);
}

/** Load the effect pictures of these cards ahead, so the first time does not stutter. */
export function warmMoments(ids) {
  const keys = new Set(ids.filter((id) => CARDS[id]).flatMap((id) => { const m = MOMENTS[id]; return m ? [m.sheet && `fx/${m.sheet}`, ...(m.bits?.[0] || []).filter(isPic)] : []; }).filter(Boolean));
  for (const k of keys) new Image().src = url(k);
}
