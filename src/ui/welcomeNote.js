// The love letter: the first thing a new game shows, before anything else (words and places: data/welcome.js, look: welcome.css). Until Play is tapped no room opens (scenes/Boot.js waits for noteRead) and no time
// goes by (main.js); a game closed before that begins with the letter again (core/save.js). state.welcomed = Play has been tapped, then it never comes back; older saves and loaded copies have it from the start.
import { state } from '../core/state.js';
import { saveGame } from '../core/save.js';
import { sound } from '../core/sound.js';
import { url } from '../core/assets.js';
import { WELCOME as W, faceOf } from '../data/welcome.js';

const FOLD_MS = 950, FADE_MS = 220, HEARTS = 16, PETALS = 9, DRIFT = 7;
const at = (x, y, more = '') => `left:${x}%;top:${y}%;${more}`;
const img = (key, cls, style) => `<img class="${cls}" src="${url(key)}" alt="" draggable="false" style="${style}">`;
const many = (n, cls, inside = '') => Array.from({ length: n }, (_, i) => `<i class="${cls}" style="--i:${i};--x:${(i * 61 + 7) % 97}%">${inside}</i>`).join('');

const letter = () => `
  <div class="drift">${many(PETALS, 'petal')}</div>
  <div class="letter"><div class="paper" style="background-image:url(${url(W.paper)})"></div><u class="band"></u>${img(W.bow, 'bow', '')}<span class="seal">${img(W.seal, '', '')}</span>
    <div class="drift in">${many(DRIFT, 'heart', `<img src="${url(W.heart)}" alt="">`)}</div>
    <div class="words"><h1>${W.title.split(' ').map((w) => `<span>${w}</span>`).join(' ')}</h1><p>${W.text}</p><button>${W.play}</button></div></div>
  ${W.paws.map(([x, y, r]) => img(W.seal, 'thing paw', at(x, y, `width:5%;--r:${r}deg`))).join('')}
  ${W.things.map(([key, x, y, w, r], i) => img(key, 'thing', at(x, y, `width:${w}%;--r:${r}deg;--i:${i + W.faces.length}`))).join('')}
  ${W.faces.map(([who, x, y, r], i) => img(faceOf(who), 'face', at(x, y, `--r:${r}deg;--i:${i}`))).join('')}
  ${img(W.lara[0], 'her', at(W.lara[1], W.lara[2], `width:${W.lara[3]}%`))}`;

const pictures = () => [W.paper, W.bow, W.seal, W.heart, W.lara[0], ...W.faces.map(([who]) => faceOf(who)), ...W.things.map(([key]) => key)];
const ready = (key) => { const p = new Image(); p.src = url(key); return p.decode().catch(() => {}); };

let read = null;
/** Resolves once Play has been tapped (at once in a game that has begun). The first call shows the letter. */
export function noteRead() {
  return (read ||= state.welcomed ? Promise.resolve() : show());
}

async function show() {
  const el = document.createElement('div');
  el.id = 'welcome';
  document.getElementById('app').append(el);   // its ground covers everything while the pictures come
  await Promise.all(pictures().map(ready));
  el.innerHTML = letter();
  el.classList.add('open');
  await new Promise((played) => { el.querySelector('button').onclick = played; });
  state.welcomed = true;
  saveGame();
  sound.play('happy');
  const calm = state.settings.lessEffects;
  if (!calm) el.querySelector('.words').insertAdjacentHTML('beforeend', `<div class="burst">${many(HEARTS, 'heart', `<img src="${url(W.heart)}" alt="">`)}</div>`);
  el.classList.add('bye');
  await new Promise((done) => { setTimeout(done, calm ? FADE_MS : FOLD_MS); });
  setTimeout(() => el.remove(), FADE_MS);   // the game begins under it while it fades
}
