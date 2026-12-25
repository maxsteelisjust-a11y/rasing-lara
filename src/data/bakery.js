// Lara's Bakery as data (docs/TOWN_PLAN.md §5): what lies on the shelf, what each bakery star needs and opens, the one short touch per order, the
// surprises, and B.'s notes (B. owns the place and is always napping). BAKERY at the end puts it together as a job (what the fields mean: data/shift.js).
// Rules: systems/shiftJob.js + systems/bakery.js, numbers: ECONOMY.bakery, customers: data/townsfolk.js.
import { span24 } from '../core/hours.js';
import { FOLK, GUEST_LINES } from './townsfolk.js';

const OPEN = [8 * 60, 24 * 60];   // game minutes

export const PIECES = {
  bun:       { name: 'Bun', kind: 'base', img: 'items/bake_bun', star: 1 },
  tart:      { name: 'Tart', kind: 'base', img: 'items/bake_tart', star: 1 },
  mochi:     { name: 'Mochi', kind: 'base', img: 'items/bake_mochi', star: 2 },
  pizza:     { name: 'Pizza bread', kind: 'base', img: 'items/bake_pizza', star: 3 },
  mooncake:  { name: 'Moon cake', kind: 'base', img: 'items/bake_mooncake', star: 4 },
  berry:     { name: 'Berries', kind: 'topping', img: 'items/bake_berry', star: 1 },
  cream:     { name: 'Cream', kind: 'topping', img: 'items/bake_cream', star: 1 },
  honey:     { name: 'Honey', kind: 'topping', img: 'items/bake_honey', star: 2 },
  sprinkles: { name: 'Star sprinkles', kind: 'topping', img: 'items/bake_sprinkles', star: 3 },
  pumpkin:   { name: 'Pumpkin', kind: 'topping', img: 'items/bake_pumpkin', star: 4 },
  milk:      { name: 'Warm milk', kind: 'extra', img: 'items/food_pupmilk', star: 1 },
};

// What a bakery star asks for besides its points (ECONOMY.bakery.points) and what it opens. shift = finished shifts, skill = a skill level, cup = that
// dog-show cup won with any skill. A star is never taken away again.
export const CAP = { id: 'bakers_cap', stars: 2 };   // hers for free from this many stars (data/accessories.js)

export const STARS = [
  { need: { shifts: 1 }, ask: 'Finish the first shift', opens: 'Bun, tart, berries and cream' },
  { need: { skill: { skill: 'come', level: 1 } }, ask: 'Learn Come', opens: 'Mochi, honey and her baker’s cap' },
  { need: { skill: { skill: 'manners', level: 3 } }, ask: 'Sit level 3', opens: 'Pizza bread, star sprinkles, a longer queue' },
  { need: { cup: 'puppy' }, ask: 'Win any Puppy Cup', opens: 'Moon cake, pumpkin and a job at the Noodle Bar' },
  { need: { cup: 'garden' }, ask: 'Win any Garden Cup', opens: 'Her name on the sign, the longest queue' },
];

export const BERRY = 'forage_berry';           // the find (data/loot.js) she can put in for a second special: every order with berries
export const BERRY_PIECE = 'berry';

// The one short touch before serving: a single step of the minigame engine (docs/MINIGAMES.md), never the same mechanic twice in a row. img 'base' = whatever
// was ordered. The bakery star is the level, so it slowly gets trickier.
export const TOUCHES = [
  { id: 'stir', label: '🥣 Whisk', title: 'Whisk the glaze', tip: 'Draw circles round the bowl, not too fast', step: { mechanic: 'stir', turns: 3, speed: [0.45, 1.5], img: 'ui/cook_bowl' } },
  { id: 'hold', label: '🔥 Bake', title: 'Warm it up', tip: 'Hold, and let go in the pink zone', step: { mechanic: 'hold', count: 1, fillMs: 1700, zone: [0.6, 0.86], img: 'base', steam: true } },
  { id: 'ring', label: '✨ Decorate', title: 'Pat it into place', tip: 'Tap when the ring meets the middle', step: { mechanic: 'ring', count: 3, ms: 1400, img: 'base', at: [0.5, 0.46] } },
  { id: 'trace', label: '🍯 Drizzle', title: 'Drizzle on top', tip: 'Drag from the arrow to the star', step: { mechanic: 'trace', img: 'base', paths: [[[0.2, 0.42], [0.35, 0.3], [0.5, 0.44], [0.65, 0.3], [0.8, 0.42]]] } },
];

// At most one per shift, from the second shift on (data/shift.js). who = only once that visitor may be in town (systems/guests.js).
const SURPRISES = {
  goose: { barks: 3, shout: 'HONK.', sub: '[armed robbery]', tip: 'Tap the goose to bark! 🐶', done: 'He dropped it. He is not sorry.' },
  dark: { shout: 'click.', sub: '[the power is out]', tip: 'Bake by lantern. Move the light with your finger 🏮', done: 'And there was light. Thanks, whoever kicked the box.' },
  juggle: { who: 'pierrot', shout: 'boing.', sub: '[a juggling ball rolls in]', tip: 'Give it back', done: '*bows, wounded you served someone else first* 🔴 💔' },
  advert: { who: 'vox', shout: 'VOX TV!', sub: '[EAT BREAD. BUY EVERYTHING.]', tip: 'Very loud advert: this customer’s tip is doubled 📺' },
  window: { who: 'gojo', shout: 'crunch.', sub: '[Gojo ate the window display]', tip: 'He paid for it. Mostly in compliments. +5 🪙', coins: 5 },
};
// At 5 stars the goose has gone honest: when it would have been a robbery, he pays instead.
const GOOSE_PAYS = { shout: 'honk.', sub: '[surprisingly polite]', done: 'He paid in buttons. B. swapped them for coins.' };

const B = {
  sign: ['HELP WANTED', 'Must like bread.', 'Must not be the goose.', '—B.'],
  first: 'Gone napping. You’re in charge. —B.',
  sold: 'Sold out. Go home. —B.',
  kept: 'Enough bread. Your last shift is at the Noodle Bar. —B.',
  shut: `Shut. Even bread sleeps. Open ${span24(OPEN)}. —B.`,
  asleep: 'The staff is asleep. Fair. —B.',
  tired: 'Too tired to carry a bun. Nap first. —B.',
  // under the coins at the end of a shift, by its rating (1 to 3)
  end: {
    1: ['Some of that was bread. I’m told. —B.', 'Everyone lived. Good shift. —B.', 'Messy. I’ve seen worse. I was worse. —B.'],
    2: ['I slept through it. High praise. —B.', 'Nobody complained loudly. Promising. —B.', 'Nobody got bitten. Good work. —B.'],
    3: ['Who trained you? Not me. Well done. —B.', 'Perfect. I may never get up again. —B.', 'They smiled. In my shop. Unsettling. —B.'],
  },
};

export const TEXT = {
  hired: 'Lara has a job! The bakery door is open 🥐',
  star: (n) => (n === 5 ? '🌟 Five stars! It says “Lara’s Bakery” on the sign now!' : `🌟 The bakery has ${n} star${n > 1 ? 's' : ''}!`),
  late: (name, sold) => (sold ? `Sold out for today. The door is open just for ${name} 🤫` : `The next one is only for ${name}, nobody else comes in 🤫`),
  notHiring: 'The bakery window is empty. Maybe after the goose is dealt with 🪿',
  sniff: 'Lara keeps sniffing at the paper in the bakery window 🥐',
  morning: 'Lara earns her own coins now, so the morning coins are smaller',
  diary: (coins) => `Lara worked at the bakery: +${coins} 🪙.`, icon: '🥐',
  keep: 'Keep baking', points: 'Bakery points',
};

export const BAKERY = {
  id: 'bakery', save: 'bakery', hours: OPEN, pieces: PIECES, touches: TOUCHES, surprises: SURPRISES, goosePays: GOOSE_PAYS,
  notes: B, text: TEXT, lines: { ...FOLK, ...GUEST_LINES }, cheapest: 'bun',
};
