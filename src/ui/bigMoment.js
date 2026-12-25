// A big reward has the screen for a moment (data/bigMoments.js): her pose, light, the picture large, two to three seconds, a tap ends it. One at a time: the next one waits until this one, and any other
// screen, talk or scene, is gone. bigMoment(kind, { img | html, n, name, title, sub }, { now }) resolves when it is over; now = at once, over a stage of its own (a cup, the end of a shift).
import { bus } from '../core/bus.js';
import { url } from '../core/assets.js';
import { scenes } from '../core/scenes.js';
import { BIG, BIG_MOMENTS } from '../data/bigMoments.js';
import { POSES } from '../data/lara.js';
import { VISITORS } from '../data/visitors.js';
import { screenBusy } from './toast.js';
import { bitsHtml } from './cardMoment.js';

const LOOK_MS = 300, OUT_MS = 220;
let queue = [], timer = 0;

const up = () => !!document.querySelector('.bigmoment');
const inRoom = () => { const r = scenes.room(); return r && !scenes.moving && !r.meetings?.running; };      // the game is open, she is somewhere and nobody plays a scene
const free = (m) => !up() && (m.now || (!screenBusy() && !document.getElementById('dayCard') && inRoom()));

export function bigMoment(kind, data = {}, { now = false } = {}) {
  return new Promise((done) => { queue.push({ kind, data, now, done }); look(); });
}

function look() {
  clearTimeout(timer);
  const i = queue.findIndex(free);
  if (i >= 0) show(...queue.splice(i, 1));
  if (queue.length) timer = setTimeout(look, LOOK_MS);
}

function show({ kind, data, done }) {
  const m = BIG_MOMENTS[kind], el = document.createElement('div'), sub = data.sub ?? m.sub?.(data.name), born = performance.now();
  el.className = `bigmoment ${kind}`;
  el.dataset.back = '';
  el.style.setProperty('--tint', m.tint);
  el.innerHTML = `<span class="rays"></span><div class="stage"><span class="halo"></span>${data.html || `<img class="what" src="${url(data.img)}" alt="">`}${data.n && kind === 'heart' ? `<b class="n">💗 ${data.n}</b>` : ''}
    <div class="bits">${bitsHtml(m.bits, 160)}</div></div><h3>${data.title || m.title(data.n)}</h3>${sub ? `<p>${sub}</p>` : ''}<img class="her" src="${url(POSES[m.pose].img)}" alt="">`;
  document.getElementById('app').append(el);
  bus.emit('moment:big', kind);
  let over = false;
  const end = () => { if (over) return; over = true; clearTimeout(t); el.classList.add('out'); setTimeout(() => { el.remove(); done(); look(); }, OUT_MS); }, t = setTimeout(end, BIG.ms);
  el.addEventListener('click', () => { if (performance.now() - born > BIG.tap) end(); });
}

export function initBigMoments() {
  bus.on('friend:heart', ({ id, hearts, from = hearts - 1 }) => {
    const n = BIG.hearts.filter((h) => h > from && h <= hearts).at(-1), v = VISITORS[id];
    if (n) bigMoment('heart', { n, name: v.name, img: v.portrait });
  });
}
