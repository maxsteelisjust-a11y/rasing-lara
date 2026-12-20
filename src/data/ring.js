// Tap Lara = a small ring of actions around her (DESIGN §12). Order = clockwise from the top left.
// asleep = how the button looks while she sleeps (Pet becomes Wake). closeMs = the ring closes by itself.
// CUDDLE = what a cuddle does (pose, effect, need gains). TREATS = fridge snacks the Treat button gives, the first
// one in stock (data/food.js ids).
export const RING = [
  { id: 'pet',    icon: '🤚', label: 'Pet', asleep: { icon: '☀️', label: 'Wake' } },
  { id: 'cuddle', icon: '🤗', label: 'Cuddle' },
  { id: 'treat',  icon: '🦴', label: 'Treat' },
  { id: 'talk',   icon: '💬', label: 'Talk' },
];
export const RING_CLOSE_MS = 5000;

export const CUDDLE = { pose: 'pet', fx: 'affection_heart', ms: 1800, gain: { affection: 8, fun: 2 }, say: ['Snuggles!', 'I love cuddles, Daddy~', '*happy wiggle*'] };
export const TREATS = ['treats', 'biscuit', 'bone'];
