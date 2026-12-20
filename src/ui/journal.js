// The Journal (DESIGN §12): one scrapbook sheet with a tab per page (data/journal.js): Lara's profile, Diary,
// Skills, Friends, Collection, Quests and Settings. Opens from the book in the top bar (a "!" there = diary news),
// or straight on a page (the lounge dock's Collection button).
import { JOURNAL } from '../data/journal.js';
import { openSheet } from './sheet.js';
import { PAGES, soonPage } from './journalPages.js';

let page = 'profile';

export function openJournal(start = null) {
  if (start) page = start;
  let cleanup = null;
  openSheet({
    id: 'journal', title: '📖 Lara\'s Journal',
    build(body) {
      body.classList.add('journal');
      body.innerHTML = `<nav class="tabs">${JOURNAL.map((p) => `<button data-page="${p.id}">${p.icon} ${p.label}</button>`).join('')}</nav>
        <div class="page"></div>`;
      const show = () => {
        cleanup?.();
        const def = JOURNAL.find((p) => p.id === page) || JOURNAL[0];
        for (const b of body.querySelectorAll('.tabs button')) b.classList.toggle('on', b.dataset.page === def.id);
        body.querySelector('.tabs .on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
        body.scrollTop = 0;
        const el = body.querySelector('.page');
        cleanup = (def.soon ? soonPage(el, def) : PAGES[def.id](el)) || null;
      };
      body.querySelector('.tabs').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        page = b.dataset.page; show();
      });
      show();
    },
    onClose: () => cleanup?.(),
  });
}
