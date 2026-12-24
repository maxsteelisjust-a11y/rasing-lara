// Good care days (systems/careDays.js): seven of them give the card "Daddy's Got You". A day counts as soon as everything in `jobs` was done that game day, in any order. A day
// that is missed only pauses the count, it never starts over. jobs: { id, icon, label, on: [[bus event, test of what came with it]] }. Shown on the Journal's Lara page.
export const CARE_DAYS = {
  need: 7, card: 'daddys_hug',
  jobs: [
    { id: 'food', icon: '🍓', label: 'Food', on: [['lara:eat', (e) => e.meal || e.snack], ['bowl:done', (type) => type === 'food_bowl']] },
    { id: 'drink', icon: '💧', label: 'A drink', on: [['lara:eat', (e) => e.drink], ['bowl:done', (type) => type === 'water_bowl']] },
    { id: 'clean', icon: '🫧', label: 'Bath or brush', on: [['care:done']] },
    { id: 'play', icon: '🎾', label: 'Play or train', on: [['toy:played'], ['train:done']] },
    { id: 'pet', icon: '💗', label: 'Pets', on: [['lara:petted'], ['lara:cuddled']] },
  ],
  title: 'Good care days',
  note: 'All five in one day make a good care day. Miss a day? Nothing is lost, it just waits.',
  today: 'Today is a good care day! 💗',
  toast: (n, of) => `💗 A good care day! ${n} of ${of}`,
  diary: (n, of) => `Lara was fed, washed, played with and petted: good care day ${n} of ${of}.`,
  ready: 'Seven good care days! Something waits in the Journal 🎁',
};
