// Dialogue panel (DESIGN §7, look of docs/reference/visitor_speech_bubbles.jpg): a framed cream panel at the bottom
// with the visitor's portrait, name and hearts, a pastel speech bubble (tap to go on) and choice buttons. A clear layer
// behind it keeps taps off the room while it is open. Promise based: await say(lines), await choose(options).
import { url } from '../core/assets.js';

let el = null;

export function openPanel({ name, portrait, hearts = 0, max = 10, bubble = null }) {
  closePanel();
  el = document.createElement('div');
  el.className = 'dialogue';
  el.innerHTML = `<div class="panel">
      <div class="head"><img class="portrait" src="${url(portrait)}" alt=""><b>${name}</b><span class="hearts"></span></div>
      <div class="bubble"><p></p><i class="more">▼</i></div>
      <div class="choices"></div>
    </div>`;
  if (bubble) el.style.setProperty('--bubble', bubble);
  document.getElementById('app').appendChild(el);
  setHearts(hearts, max);
}

export function setHearts(n, max = 10) {
  const h = el?.querySelector('.hearts');
  if (h) h.innerHTML = '♥'.repeat(n) + `<s>${'♥'.repeat(Math.max(0, max - n))}</s>`;
}

export const panelOpen = () => !!el;

/** Show lines one after another; resolves after the last one is tapped away. */
export function say(lines) {
  if (!el) return Promise.resolve();
  const p = el.querySelector('.bubble p'), more = el.querySelector('.more'), box = el.querySelector('.choices');
  box.innerHTML = '';
  el.querySelector('.bubble').hidden = false;
  return new Promise((done) => {
    let i = 0;
    const show = () => { p.textContent = lines[i]; p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); more.hidden = false; };
    const tap = () => {
      i++;
      if (i < lines.length) { show(); return; }
      el?.removeEventListener('click', tap);
      more.hidden = true;
      done();
    };
    show();
    setTimeout(() => el?.addEventListener('click', tap), 150);
  });
}

/** Buttons under the bubble; resolves with the chosen id. options: [{ id, label, note?, img?, off? }]. grid = picture tiles. */
export function choose(options, { grid = false, prompt = null } = {}) {
  if (!el) return Promise.resolve(null);
  if (prompt) el.querySelector('.bubble p').textContent = prompt;
  el.querySelector('.more').hidden = true;
  const box = el.querySelector('.choices');
  box.className = `choices${grid ? ' grid' : ''}`;
  box.innerHTML = options.map((o) => `<button data-id="${o.id}" class="${o.off ? 'off' : ''}${o.hot ? ' hot' : ''}">${o.img ? `<img src="${url(o.img)}" alt="">` : ''}<span>${o.label}</span>${o.note ? `<small>${o.note}</small>` : ''}</button>`).join('');
  return new Promise((done) => {
    box.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      e.stopPropagation();
      box.onclick = null;
      done(b.dataset.id);
    };
  });
}

export function closePanel() {
  if (!el) return;
  const old = el;
  el = null;
  old.classList.add('out');
  setTimeout(() => old.remove(), 200);
}
