// The Noodle Bar as data (docs/TOWN_PLAN.md §8): Lara's evening job, once the bakery has OPENS_AT stars. Same shift as the bakery (what the
// fields mean: data/shift.js), other things on the shelf: everything here is open from the first shift, no recipe or quest needed. Its lines: data/noodleLines.js.
import { span, span24 } from '../core/hours.js';
import { NOODLE_LINES } from './noodleLines.js';

export const OPEN = [18 * 60, 21 * 60];   // game minutes

export const OPENS_AT = 4;   // bakery stars (data/zones.js asks for the same)

const PIECES = {
  ramen:     { name: 'Ramen', kind: 'base', img: 'items/noodle_base_ramen', star: 1, lay: { y: -46, size: 44, spread: 21 } },
  spaghetti: { name: 'Spaghetti', kind: 'base', img: 'items/noodle_base_spaghetti', star: 1, lay: { y: -41, size: 42, spread: 20 } },
  pizza:     { name: 'Pizza', kind: 'base', img: 'items/noodle_base_pizza', star: 1, lay: { y: -40, size: 44, spread: 23 } },
  egg:       { name: 'Egg', kind: 'topping', img: 'items/noodle_topping_egg', star: 1 },
  chicken:   { name: 'Chicken', kind: 'topping', img: 'items/noodle_topping_chicken', star: 1 },
  basil:     { name: 'Basil', kind: 'topping', img: 'items/noodle_topping_basil', star: 1 },
  mushrooms: { name: 'Mushrooms', kind: 'topping', img: 'items/noodle_topping_mushrooms', star: 1 },
  milk:      { name: 'Warm milk', kind: 'extra', img: 'items/food_pupmilk', star: 1 },
};

// The bakery's four touches in evening clothes: same mechanics and numbers, so a shift is as hard (and as well paid) here as there.
const TOUCHES = [
  { id: 'stir', label: '🥄 Stir', title: 'Stir the sauce', tip: 'Draw circles round the bowl, not too fast', step: { mechanic: 'stir', turns: 3, speed: [0.45, 1.5], img: 'ui/cook_bowl' } },
  { id: 'hold', label: '🔥 Cook', title: 'Get it steaming', tip: 'Hold, and let go in the pink zone', step: { mechanic: 'hold', count: 1, fillMs: 1700, zone: [0.6, 0.86], img: 'base', steam: true } },
  { id: 'ring', label: '✨ Plate up', title: 'Make it pretty', tip: 'Tap when the ring meets the middle', step: { mechanic: 'ring', count: 3, ms: 1400, img: 'base', at: [0.5, 0.46] } },
  { id: 'trace', label: '🫗 Pour', title: 'Pour the sauce', tip: 'Drag from the arrow to the star', step: { mechanic: 'trace', img: 'base', paths: [[[0.2, 0.42], [0.35, 0.3], [0.5, 0.44], [0.65, 0.3], [0.8, 0.42]]] } },
];

const SURPRISES = {
  goose: { barks: 3, shout: 'HONK.', sub: '[he wants noodles now]', tip: 'Tap the goose to bark! 🐶', done: 'He dropped it. One noodle is still in his beak.' },
  dark: { shout: 'click.', sub: '[the power is out]', tip: 'Cook by lantern. Move the light with your finger 🏮', done: 'And there was light. The soup looks less haunted.' },
  juggle: { who: 'pierrot', shout: 'boing.', sub: '[a juggling ball rolls in]', tip: 'Give it back', done: '*bows, wounded you served someone else first* 🔴 💔' },
  advert: { who: 'vox', shout: 'VOX TV!', sub: '[SLURP NOW. THINK LATER.]', tip: 'Very loud advert: this customer’s tip is doubled 📺' },
  window: { who: 'gojo', shout: 'sluuurp.', sub: '[Gojo “tested” the broth]', tip: 'He paid for it. Mostly in compliments. +5 🪙', coins: 5 },
};

export const NOODLE_BAR = {
  keeps: 1,   // of the day's paid shifts (ECONOMY.bakery.perDay), once it is hiring, this many can only be worked here
  id: 'noodle_bar', save: 'noodle', hours: OPEN, pieces: PIECES, touches: TOUCHES, surprises: SURPRISES,
  goosePays: { shout: 'honk.', sub: '[table for one]', done: 'He paid in buttons. B. swapped them for coins.' },
  notes: {   // B. owns this one too
    sign: ['HELP WANTED', `Noodle Bar, ${span24(OPEN)}.`, 'No slurping the stock.', '—B.'],
    first: 'I own this one too. I nap here too. Good luck. —B.',
    sold: 'Sold out. My two shops share three shifts a day. —B.',
    shut: `Shut. Noodles need their sleep. Open ${span24(OPEN)}. —B.`,
    asleep: 'The staff is asleep in the noodles. Fair. —B.',
    tired: 'Too tired to carry soup. Nap first. —B.',
    end: {
      1: ['Soup on the ceiling. New. —B.', 'Nobody drowned. Good shift. —B.'],
      2: ['I heard slurping. That’s good, right? —B.', 'Only one noodle on the floor. Promising. —B.'],
      3: ['They licked the bowls. Less washing up. —B.', 'Best soup in town. I dreamed about it. —B.'],
    },
  },
  text: {
    hired: 'Lara has an evening job! 🍜',
    hiredLater: `The job is yours! The Noodle Bar is open ${span(OPEN)} 🍜`,
    news: 'The Noodle Bar is hiring! Look for the noodle lantern in town 🍜',
    diary: (coins) => `Lara worked at the Noodle Bar: +${coins} 🪙.`, icon: '🍜',
    keep: 'Keep cooking', points: 'Bakery points',
  },
  lines: NOODLE_LINES, cheapest: 'ramen',
};
