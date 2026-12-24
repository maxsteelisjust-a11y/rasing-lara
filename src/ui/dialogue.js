// Dialogue panel (DESIGN §7, look of docs/reference/visitor_speech_bubbles.jpg): a framed cream panel at the bottom
// with the visitor's portrait, name and hearts, a pastel speech bubble (tap to go on) and choice buttons. A clear layer
// behind it keeps taps off the room while it is open. Promise based: await say(lines, mood), await choose(options).
// Head: the visitor's pixel head shows the mood of each line (head_<id>_neutral / _happy / _annoyed / _surprised / _shy / _laugh); a line can carry
// its own mood tag ('[annoyed] Ugh…'); a missing mood falls back to neutral, then to the portrait.
import { url, info } from '../core/assets.js';

const TAG = /^\[(neutral|happy|annoyed|surprised|shy|sad|laugh|staff)\]\s*/;   // staff = the Jester's puppet staff squeaks it
const ALIAS = { sad: 'shy', staff: 'neutral' };   // one shy / sad picture serves both
let el = null, head = null, portrait = null;

/** Show the head for a mood (neutral if that mood has no picture, the portrait if there is no head at all). */
function setMood(mood) {
  mood = ALIAS[mood] || mood;
  const img = el?.querySelector('.portrait');
  if (!img) return;
  const key = [head && `${head}_${mood}`, head && `${head}_neutral`].find((k) => k && info(k));
  img.src = url(key || portrait);
  img.classList.toggle('head', !!key);
}

/** A line's own mood tag, if it has one: [mood, text]. */
export function splitMood(line, mood = 'neutral') {
  const m = TAG.exec(line);
  return m ? [m[1], line.slice(m[0].length)] : [mood, line];
}

const AWAY = ['bye', 'back', 'no', 'later'];   // the choice the phone's back button stands for
const PANEL_SPACE = 350;   // CSS px the panel and the dock take at the bottom (the tallest panel, with its choices)

/** feet = how far down the screen (CSS px) the speaker's feet are: if the panel would hide them, it opens at the top instead. */
export function openPanel({ name, portrait: pic, head: heads = null, hearts = 0, max = 10, bubble = null, feet = 0 }) {
  closePanel();
  head = heads; portrait = pic;
  el = document.createElement('div');
  el.className = 'dialogue';
  el.innerHTML = `<div class="panel">
      <div class="head"><img class="portrait" src="${url(pic)}" alt=""><b>${name}</b><span class="hearts"></span></div>
      <div class="bubble"><p></p><i class="more">▼</i></div>
      <div class="choices"></div>
    </div>`;
  if (bubble) el.style.setProperty('--bubble', bubble);
  const app = document.getElementById('app');
  el.classList.toggle('high', feet > app.clientHeight - PANEL_SPACE);
  app.appendChild(el);
  setHearts(hearts, max);
  setMood('neutral');
}

export function setHearts(n, max = 10) {
  const h = el?.querySelector('.hearts');
  if (h) h.innerHTML = '♥'.repeat(n) + `<s>${'♥'.repeat(Math.max(0, max - n))}</s>`;
}

export const panelOpen = () => !!el;

/** Show lines one after another (mood = the head for lines without their own tag); resolves after the last is tapped away. */
export function say(lines, mood = 'neutral') {
  if (!el) return Promise.resolve();
  const p = el.querySelector('.bubble p'), more = el.querySelector('.more'), box = el.querySelector('.choices');
  box.innerHTML = '';
  el.querySelector('.bubble').hidden = false;
  return new Promise((done) => {
    let i = 0;
    const show = () => { const [m, text] = splitMood(lines[i], mood); setMood(m); p.textContent = m === 'staff' ? `🃏 ${text}` : text; p.classList.toggle('staff', m === 'staff'); p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); more.hidden = false; };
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
  if (prompt) { el.querySelector('.bubble p').textContent = prompt; setMood('neutral'); }
  el.querySelector('.more').hidden = true;
  const box = el.querySelector('.choices');
  box.className = `choices${grid ? ' grid' : ''}`;
  box.innerHTML = options.map((o) => `<button data-id="${o.id}"${AWAY.includes(o.id) ? ' data-back' : ''} class="${o.off ? 'off' : ''}${o.hot ? ' hot' : ''}">${o.img ? `<img src="${url(o.img)}" alt="">` : ''}<span>${o.label}</span>${o.note ? `<small>${o.note}</small>` : ''}</button>`).join('');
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
