// SMG4's Blooper reel (data/bloopers.js): the sheet in his Edit Bay (print today's still, then it hangs there as a big framed still) and the film strip of all of them,
// which the Journal's Collection page shows too.
import { url } from '../core/assets.js';
import { BLOOPERS, REEL } from '../data/bloopers.js';
import { bloopers } from '../systems/bloopers.js';
import { openSheet } from './sheet.js';

/** One framed still with its caption. */
const still = (id) => `<figure class="still in"><img src="${url(BLOOPERS[id].img)}" alt=""><figcaption>${BLOOPERS[id].text}</figcaption></figure>`;

/** Every still as a small frame; the ones not printed yet are blank film. */
export function filmStrip() {
  return `<div class="filmstrip">${Object.entries(BLOOPERS).map(([id, b]) => (bloopers.got(id)
    ? `<figure><img src="${url(b.img)}" alt="" loading="lazy"><figcaption>${b.text}</figcaption></figure>` : '<figure class="blank"><b>?</b></figure>')).join('')}</div>`;
}
export const reelCount = () => `${Object.keys(BLOOPERS).filter((id) => bloopers.got(id)).length} of ${Object.keys(BLOOPERS).length}`;

export function openReel() {
  openSheet({
    id: 'reel', title: `🎞️ ${REEL.title}`,
    build(body) {
      const show = (fresh = null) => {
        const note = bloopers.full() ? REEL.full : bloopers.spent() ? REEL.tomorrow : bloopers.tape().length ? '' : REEL.empty;
        body.innerHTML = `<p class="hint">${REEL.hint}</p>${fresh ? still(fresh) : ''}
          ${note ? `<p class="reelnote">${note}</p>` : `<div class="row-btn"><button class="print">${REEL.print}</button></div>`}
          <h3>On the wall <span class="hint">${reelCount()}</span></h3>${filmStrip()}`;
        body.querySelector('.print')?.addEventListener('click', () => { navigator.vibrate?.(20); show(bloopers.print()); });
      };
      show();
    },
  });
}
