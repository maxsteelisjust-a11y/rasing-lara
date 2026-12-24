// The Journal (DESIGN §12): one scrapbook sheet with a tab per page (data/journal.js): Lara's profile, Diary,
// Skills, Friends, Collection, Quests and Settings, on cream paper under the lilac moon-and-rose cover (ui/journal_*;
// the card binder in the lounge is a different book). Opens from the book in the top bar (a "!" there = diary news),
// or straight on a page (the lounge dock's Collection and Cards buttons, the card binder).
import { url } from '../core/assets.js';
import { JOURNAL } from '../data/journal.js';
import { openSheet } from './sheet.js';
import { PAGES } from './journalPages.js';
import { cards } from '../systems/cards.js';
import { prizes } from '../systems/prizes.js';

// A dot on a tab when its page has news.
const BADGES = { cards: () => cards.unseen().length > 0 || prizes.waiting().length > 0 };

let page = 'profile';

export function openJournal(start = null) {
  if (start) page = start;
  let cleanup = null;
  openSheet({
    id: 'journal', title: `<img class="cover" src="${url('ui/journal_cover')}" alt=""> Lara's Journal`,
    build(body) {
      body.classList.add('journal');
      body.parentElement.classList.add('journal-book');
      body.parentElement.style.setProperty('--paper', `url("${new URL(url('ui/journal_paper'), document.baseURI).href}")`);  // absolute: CSS reads it from the stylesheet's folder
      body.innerHTML = `<nav class="tabs">${JOURNAL.map((p) => `<button data-page="${p.id}">${p.icon}<span class="lbl"> ${p.label}</span>${BADGES[p.id]?.() ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>
        <div class="page"></div>`;
      const show = () => {
        cleanup?.();
        const def = JOURNAL.find((p) => p.id === page) || JOURNAL[0];
        for (const b of body.querySelectorAll('.tabs button')) b.classList.toggle('on', b.dataset.page === def.id);
        if (def.id === 'cards') body.querySelector('[data-page="cards"] .dot')?.remove();
        body.querySelector('.tabs .on')?.scrollIntoView({ inline: 'center', block: 'nearest' });
        body.scrollTop = body.scrollLeft = 0;
        const el = body.querySelector('.page');
        cleanup = PAGES[def.id](el) || null;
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
