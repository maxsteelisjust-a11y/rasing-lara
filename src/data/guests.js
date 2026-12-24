// Who may show up in town (docs/TOWN_PLAN.md §4), read by systems/guests.js only. A visitor is let in when they are met, have these
// hearts and the bakery has these stars; when they are there stands in data/timetables.js, so nobody is in two places.
// A visitor with no row never comes to town. order = hearts before they order at the bakery, when that is more.
export const GUESTS_PER_SHIFT = 2;   // at most this many visitors in one shift

export const GUESTS = {
  pierrot: { hearts: 0, stars: 1 },
  smg4:    { hearts: 2, stars: 2 },
  mahito:  { hearts: 2, order: 3, stars: 2 },
  gojo:    { hearts: 2, stars: 2 },
  pomni:   { hearts: 2, stars: 3 },
  jax:     { hearts: 2, stars: 3 },
  vox:     { hearts: 3, stars: 3 },
};
