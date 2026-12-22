// Tap Lara = a small ring of actions around her (DESIGN §12). Order = clockwise from the top left.
// img = the button's picture (icon = emoji while there is none); asleep = how the button looks while she sleeps
// (Pet becomes Wake). closeMs = the ring closes by itself. Play = a game with her favourite toy (its first game in
// data/toys.js), wherever she is; which toy is her favourite is picked in the house toy sheet.
// CUDDLE = what a cuddle does (pose, effect, need gains). TREATS = fridge snacks the Treat button gives, the first
// one in stock (data/food.js ids).
export const RING = [
  { id: 'pet',    img: 'ui/icon_pet', label: 'Pet', asleep: { img: null, icon: '☀️', label: 'Wake' } },
  { id: 'cuddle', img: 'ui/icon_cuddle', label: 'Cuddle' },
  { id: 'praise', img: 'ui/icon_praise', label: 'Praise' },
  { id: 'treat',  img: 'ui/icon_treat', label: 'Treat' },
  { id: 'play',   img: 'ui/icon_play', label: 'Play' },
  { id: 'talk',   img: 'ui/icon_talk', label: 'Talk' },
];
export const RING_CLOSE_MS = 5000;

export const CUDDLE = { pose: 'pet', fx: 'affection_heart', ms: 1800, gain: { affection: 8, fun: 2 }, say: ['Snuggles!', 'I love cuddles, Daddy~', '*happy wiggle*'] };
export const TREATS = ['treats', 'biscuit', 'bone'];
