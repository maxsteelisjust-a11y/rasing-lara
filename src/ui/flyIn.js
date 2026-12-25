// A small reward needs no window (data/bigMoments.js): it is held up over Lara with its name for a moment and flies to its place in the top bar: coins to the purse, everything else to the Diary's book.
// It takes no taps and nothing waits for it.
import { url } from '../core/assets.js';
import { scenes } from '../core/scenes.js';
import { FLY } from '../data/bigMoments.js';

const TO = { coins: '#coinPill', book: '#journalBtn' };
const LIFT = 150;        // above her feet, room pixels

/** things = [{ img or sign, text, to: 'coins' | 'book' }]. Resolves when the last one is on its way. */
export async function flyIn(things) {
  const room = scenes.room(), app = document.getElementById('app'), box = app.getBoundingClientRect();
  const at = room?.lara ? room.screenPoint({ x: room.lara.x, y: room.lara.y - LIFT }) : { x: box.width / 2, y: box.height * 0.45 };
  const from = { x: Math.min(box.width - 80, Math.max(80, at.x)), y: Math.min(box.height * 0.7, Math.max(150, at.y)) };
  for (const [i, t] of things.entries()) {
    if (i) await new Promise((r) => setTimeout(r, FLY.gap));
    const el = document.createElement('div'), pic = t.img ? `<img src="${url(t.img)}" alt="">` : `<span>${t.sign}</span>`;
    el.className = 'flyin';
    el.innerHTML = `${pic}<small>${t.text}</small>`;
    el.style.left = `${from.x}px`; el.style.top = `${from.y - (i % 2) * 34}px`;
    app.append(el);
    setTimeout(() => away(el, TO[t.to]), FLY.show);
  }
  await new Promise((r) => setTimeout(r, FLY.show));
}

function away(el, to) {
  const goal = document.querySelector(to), a = el.getBoundingClientRect(), b = goal?.getBoundingClientRect();
  el.querySelector('small').remove();
  if (!b?.width) { el.remove(); return; }
  const x = b.x + b.width / 2 - (a.x + a.width / 2), y = b.y + b.height / 2 - (a.y + a.height / 2);
  el.animate([{ transform: 'translate(-50%,-50%)' }, { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(.35)`, opacity: 0.9 }], { duration: FLY.fly, easing: 'cubic-bezier(.5,-.2,.7,1)', fill: 'forwards' })
    .finished.catch(() => {}).then(() => { el.remove(); goal.classList.remove('pop'); void goal.offsetWidth; goal.classList.add('pop'); });
}
