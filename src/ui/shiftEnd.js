// The card at the end of a shift, at any job: coins and tips, star points, a new star, B.'s note, and one more shift if there is one left. Then any visitor who
// gained a heart by being served says so, and a quest finished at the counter is handed in. result = settle() in systems/shiftPay.js. Resolves true when Daddy wants another shift.
import { state } from '../core/state.js';
import { STARS, TEXT } from '../data/bakery.js';
import { DADDY } from '../data/townsfolk.js';
import { bakery } from '../systems/bakery.js';
import { starRow } from './jobPaper.js';
import { bigMoment } from './bigMoment.js';
import { heartScenes, handInHere } from './visitorTalk.js';
import { TWIST_TEXT } from '../data/regulars.js';

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export async function shiftEnd(job, { coins, tips, points, star, first, flower, scenes, ready }) {
  const { notes, text } = job.def, why = job.blocked(), next = bakery.next(), again = !why && !scenes.length && !ready.length;
  if (star) await bigMoment('star', { html: starRow(star), title: TEXT.star(star), sub: `Opens: ${STARS[star - 1].opens}` }, { now: true });
  const el = document.createElement('div');
  el.className = 'bk-end';
  el.innerHTML = `<section><h2>${first ? 'First shift done!' : 'Shift done!'}</h2>
    <p class="rate">${'★'.repeat(points)}<u>${'★'.repeat(3 - points)}</u></p>
    <ul><li><span>Pay</span><b>+${coins} 🪙</b></li><li><span>Tips</span><b>+${tips} 🪙</b></li><li><span>${text.points}</span><b>+${points}${next ? ` (${state.bakery.points}/${next.points})` : ''}</b></li></ul>
    ${star ? `<div class="new">${starRow(star)}<b>${TEXT.star(star)}</b><small>Opens: ${STARS[star - 1].opens}</small></div>` : next?.met.points ? `<p class="need">⭐ Next star: ${next.ask}</p>` : ''}
    ${flower ? `<p class="need">${TWIST_TEXT.flower}</p>` : ''}
    <p class="dad">💬 ${DADDY.end}</p>
    <p class="b">${(why === 'sold' || why === 'kept' ? notes[why] : pick(notes.end[points])).replace('—B.', '<nobr>—B.</nobr>')}</p>
    <div class="btns">${again ? '<button data-again>🔔 Another shift</button>' : ''}<button class="hot" data-back>Done</button></div></section>`;
  document.getElementById('app').append(el);
  const more = await new Promise((done) => el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) done('again' in b.dataset); }));
  el.remove();
  for (const s of scenes) await heartScenes(s.id, s.list);
  for (const id of ready) await handInHere(id);
  return more;
}
