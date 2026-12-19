// Every piece of furniture that can stand in a room slot (rooms.js lists each room's slots).
// Adding a new carpet = one picture + one line here, no code.
// slot   = which kind of slot it fits. img = picture. empty = picture when used up (bowls, later).
// size   = how tall it is next to Lara standing at the same spot (2.5 = two and a half Laras tall).
//          Carpets use the slot's width instead (they are flattened to the floor, never resized by hand).
// yaw    = turns the picture so it stands at an angle (degrees; negative = front faces left, see propTurn.js).
// sleep  = (beds) where she curls up: [x, y] as a share of the bed's width / height, measured from
//          the middle of its bottom edge (y goes up). shadow = soft shadow width as a share of the picture.
// unlock = how Daddy gets it: { start: true } | { shop: coins } | { friend: 'Gojo', level: 2 } |
//          { quest: 'id' } | { explore: 'meadow' }. For testing, every piece starts owned (state.js).
export const SLOT_TYPES = {
  bed:        { label: 'Bed',        icon: '🛏️' },
  carpet:     { label: 'Carpet',     icon: '🧶' },
  food_bowl:  { label: 'Food bowl',  icon: '🍖' },
  water_bowl: { label: 'Water bowl', icon: '💧' },
  toy_basket: { label: 'Toy basket', icon: '🧺' },
};

export const FURNITURE = {
  den_rose:     { name: 'Rose cage',      slot: 'bed', img: 'furniture/den_rose',  size: 1.9, yaw: -24, sleep: [0.08, 0.1],  unlock: { start: true } },
  den_cream:    { name: 'Cream canopy',   slot: 'bed', img: 'furniture/den_cream', size: 1.9, yaw: -24, sleep: [0, 0.12],    unlock: { shop: 120 } },
  den_lilac:    { name: 'Moon nest',      slot: 'bed', img: 'furniture/den_lilac', size: 1.8, yaw: -24, sleep: [0.05, 0.2],  unlock: { friend: 'Gojo', level: 2 } },

  carpet_rose:  { name: 'Rose paw rug',   slot: 'carpet', img: 'furniture/carpet_rose',  unlock: { start: true } },
  carpet_cream: { name: 'Cream bow rug',  slot: 'carpet', img: 'furniture/carpet_cream', unlock: { shop: 60 } },
  carpet_lilac: { name: 'Lilac moon rug', slot: 'carpet', img: 'furniture/carpet_lilac', unlock: { explore: 'meadow' } },

  food_bowl_rose:  { name: 'Rose paw bowl',  slot: 'food_bowl', img: 'furniture/food_bowl_rose',  empty: 'furniture/food_bowl_rose_empty',  size: 0.25, unlock: { start: true } },
  food_bowl_cream: { name: 'Cream rose bowl', slot: 'food_bowl', img: 'furniture/food_bowl_cream', empty: 'furniture/food_bowl_cream_empty', size: 0.25, unlock: { shop: 30 } },
  food_bowl_lilac: { name: 'Moon bowl',       slot: 'food_bowl', img: 'furniture/food_bowl_lilac', empty: 'furniture/food_bowl_lilac_empty', size: 0.25, unlock: { quest: 'first_cup' } },

  water_bowl_rose:  { name: 'Rose paw water',  slot: 'water_bowl', img: 'furniture/water_bowl_rose',  empty: 'furniture/water_bowl_rose_empty',  size: 0.25, unlock: { start: true } },
  water_bowl_cream: { name: 'Cream rose water', slot: 'water_bowl', img: 'furniture/water_bowl_cream', empty: 'furniture/water_bowl_cream_empty', size: 0.25, unlock: { shop: 30 } },
  water_bowl_lilac: { name: 'Moon water',       slot: 'water_bowl', img: 'furniture/water_bowl_lilac', empty: 'furniture/water_bowl_lilac_empty', size: 0.25, unlock: { quest: 'first_cup' } },

  basket_rose:  { name: 'Rose basket',  slot: 'toy_basket', img: 'furniture/basket_rose',  size: 0.8, unlock: { start: true } },
  basket_cream: { name: 'Cream basket', slot: 'toy_basket', img: 'furniture/basket_cream', size: 0.8, unlock: { shop: 80 } },
  basket_lilac: { name: 'Moon basket',  slot: 'toy_basket', img: 'furniture/basket_lilac', size: 0.8, unlock: { friend: 'Pomni', level: 1 } },
};

/** Words for the Decorate screen: how a locked piece is unlocked. */
export function unlockText(u = {}) {
  if (u.start) return 'Starter';
  if (u.shop) return `Shop · ${u.shop} 🪙`;
  if (u.friend) return `${u.friend} · friend ${u.level}`;
  if (u.quest) return 'Quest reward';
  if (u.explore) return `Found in the ${u.explore}`;
  return '';
}
