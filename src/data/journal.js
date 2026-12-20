// The Journal (DESIGN §12): one scrapbook with a tab per page. soon = what a page says until its part of the game
// exists. The page builders live in ui/journalPages.js; Settings is a page too.
export const JOURNAL = [
  { id: 'profile',    icon: '🐶', label: 'Lara' },
  { id: 'diary',      icon: '📝', label: 'Diary' },
  { id: 'skills',     icon: '🏅', label: 'Skills' },
  { id: 'friends',    icon: '💌', label: 'Friends', soon: 'Visitors come to the park and become Lara\'s friends. Their friendship hearts and gifts will live here.' },
  { id: 'cards',      icon: '🃏', label: 'Cards' },
  { id: 'collection', icon: '🎀', label: 'Collection' },
  { id: 'quests',     icon: '📜', label: 'Quests',  soon: 'Friends will ask Lara for little favours. Each quest gives a reward, like a plush doll for the lounge display.' },
  { id: 'settings',   icon: '⚙️', label: 'Settings' },
];
