// Odin, the small serious dog who lives with Lara (docs/REFINE_PLAN.md §11): numbers, spots and lists. Rules: systems/odin.js, his picture: actors/Odin.js, his life in a room: scenes/roomOdin.js,
// what he does there: scenes/odinActs.js (every day), odinJokes.js (mischief), odinCare.js (looking after him). What friends say about him: data/odinLines.js. He never talks: a pose, now and then a small sign.
// All ms are real time: he lives at the player's pace, however fast the days go. [a, b] = somewhere between.
export const ODIN = {
  size: 0.75,                                      // he sits this share of Lara's sitting height
  walk: 125, run: 330,                             // room units a second at full size
  tint: 0.4, edge: 0.55,                           // he takes this share of the evening light, and his light edge is this strong at night
  hides: 0.08,                                     // he makes way as soon as he covers this share of Lara
  room: { stay: [80000, 200000], away: [40000, 110000], here: 0.62 },   // how long in the room Daddy sees, how long out of it, and how often he comes back here from next door
  follow: { chance: 0.55, after: [2200, 5000] },   // trots after Lara when she changes rooms
  joke: [150000, 280000], play: [170000, 330000], calm: 25000,          // ms between two jokes, two games, and quiet after anything special
  sign: 1700, dish: 1,
  nights: 0.5,                                     // so often he sleeps in the bedroom, at the foot of her bed
  pet: { again: 6000, ms: 2600 },                  // a second tap within `again` = a belly rub
};

// Where he likes to lie, sit and look about, per room (his feet); a spot something stands on or in front of is skipped, and any free piece of floor will do. seat = a place that is really Lara's.
export const SPOTS = {
  bedroom:  { nap: [[350, 1090], [250, 1045], [450, 1100]], sun: [250, 1045], foot: [[430, 1045], [560, 1050], [330, 1050]] },
  lounge:   { nap: [[150, 1062], [372, 1140], [250, 1060]], sun: [310, 1075], fire: [150, 1062], seat: { at: [364, 846], stand: [364, 972] } },
  kitchen:  { nap: [[420, 1120], [390, 1040], [560, 1050]], sun: [420, 1120], dish: [472, 1300], jar: [262, 936], cook: [530, 948] },
  bathroom: { nap: [[370, 1075], [250, 1070], [520, 1080]], sun: [250, 1070], tub: [[300, 965], [470, 960], [360, 980]] },
};

// What he does when nothing is going on: a share of luck each, day and night.
export const LIFE = [
  { act: 'sit',    day: 5, night: 2, ms: [7000, 15000] },
  { act: 'stroll', day: 6, night: 1, ms: [4000, 9000] },
  { act: 'nap',    day: 3, night: 9, ms: [35000, 75000] },
  { act: 'watch',  day: 4, night: 1, ms: [9000, 18000] },       // sits down by Lara and looks at what she looks at
];
export const NIGHT = { from: 1230, to: 390 };                   // game minutes

export const GAMES = ['zoomies', 'chase', 'tug', 'thief'];

// Mischief. from = after so many times looked after (six are there from the start, then a new one every fifth time). rooms = only there; on = not by itself but when that happens; needs = a toy, a mood.
export const LEARN_EVERY = 5;
export const JOKES = {
  carry:   { from: 0 },
  jar:     { from: 0, rooms: ['kitchen'] },
  lieon:   { from: 0 },
  inout:   { from: 0, on: 'enter' },
  sofa:    { from: 0, rooms: ['lounge'], on: 'sofa' },
  copycat: { from: 0, on: 'trick' },
  hide:    { from: 5, rooms: ['bedroom'], lara: true, needs: 'toy' },
  faint:   { from: 10 },
  shadow:  { from: 15, lara: true },
  ghost:   { from: 20, lara: true },
  boo:     { from: 25, lara: true },
  heap:    { from: 30 },
};
export const CHANCES = { inout: 0.16, sofa: 0.6, copycat: 0.5, bed: 0.16 };   // bed = he lies down in hers instead of on the floor
// Things that are not his (a picture and its size next to Lara). toy = only once she has it.
export const LOOT = [
  { img: 'items/towel_lilac', size: 0.3 }, { img: 'items/brush_lilac', size: 0.27 }, { img: 'items/biscuit', size: 0.22 }, { img: 'items/bath_sponge', size: 0.27 }, { img: 'items/yarn_ball', size: 0.2 },
  { img: 'items/toy_chewed_sock', size: 0.28, toy: 'chewed_sock' },
];

// Begging: one step after another, `ms` each; the last one is falling over. bite = what Daddy may give him, once a game day.
export const BEG = { ms: 4200, closer: 34, steps: ['sit', 'closer', 'beg', 'eyes', 'faint'], bite: 'items/biscuit', bowl: 0.5 };   // bowl = how often he comes to watch her eat from her bowl (at a meal: always)

// Looking after him. every = about once in so many game days, first = the first time, this many days after he moved in (poorly never in the first six). At most one of these a game day, besides his food. Not done by
// the next morning: it has sorted itself out. sign = what the small sign over his head shows (a picture or an emoji). taps = taps or strokes it takes.
export const CARE = {
  muddy:  { every: 4, first: 2, sign: '🛁', taps: 6, room: 'bathroom' },
  brush:  { every: 5, first: 4, sign: 'items/brush_lilac', taps: 6 },
  nails:  { every: 10, first: 6, sign: '🐾', taps: 4 },
  ears:   { every: 10, first: 9, sign: '👂', taps: 2 },
  poorly: { every: 12, first: 8, sign: ['💧', '🧸', '💗'], taps: 3 },
};
export const CARE_FROM = [480, 840];                            // the sign comes up between these game minutes
export const FOOD = { from: 420, stare: 960, sign: 'odin/dish_empty' };   // breakfast time; from `stare` on he carries the empty bowl to whoever forgot
export const EVENING = 1080;                                    // from here on he says thank you for a care of today
export const SETTLED = 25000;                                   // Daddy went off in the middle of it: after so long he gets up, and it can be done later

export const SNEEZE = [9000, 20000];                            // with a cold: one very small sneeze now and then
