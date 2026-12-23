// Who may show up in town (docs/TOWN_PLAN.md §4), read by systems/guests.js only. A visitor is let in when they are met, have these
// hearts, the bakery has these stars and it is inside their town hours (game minutes). Town hours never meet the same visitor's park or
// circus hours, so nobody is in two places. A visitor with no row never comes to town. order = hearts before they order at the bakery, when that is more.
export const GUESTS_PER_SHIFT = 2;   // at most this many visitors in one bakery shift

export const GUESTS = {
  pierrot: { hearts: 0, stars: 1, hours: [8 * 60, 12 * 60] },
  smg4:    { hearts: 2, stars: 2, hours: [9 * 60, 11 * 60] },
  mahito:  { hearts: 2, order: 3, stars: 2, hours: [9 * 60, 13 * 60] },
  gojo:    { hearts: 2, stars: 2, hours: [19 * 60, 21 * 60] },
  pomni:   { hearts: 2, stars: 3, hours: [12 * 60, 16 * 60] },
  jax:     { hearts: 2, stars: 3, hours: [12 * 60, 16 * 60] },
  vox:     { hearts: 3, stars: 3, hours: [18 * 60, 21 * 60] },
};
