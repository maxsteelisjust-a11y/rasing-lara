// Food Daddy buys at the fridge's Market and keeps in the fridge (prices live in economy.js).
// kind = 'ingredient' (cooked into recipes, data/recipes.js), 'snack' or 'drink' (given straight to Lara from the
// fridge; drinks fill thirst all the way, unlike the water bowl).
// icon = emoji shown until a picture exists; img = picture (wins over icon). gain = needs a snack adds
// (hunger stops at ECONOMY.snackUpTo). say = what she says after a snack (one at random).
export const FOODS = {
  egg:     { name: 'Egg',      kind: 'ingredient', icon: '🥚' },
  milk:    { name: 'Milk',     kind: 'ingredient', icon: '🥛', img: 'items/jug' },
  flour:   { name: 'Flour',    kind: 'ingredient', icon: '🌾', img: 'furniture/kitchen_canister_1' },
  carrot:  { name: 'Carrot',   kind: 'ingredient', icon: '🥕' },
  chicken: { name: 'Chicken',  kind: 'ingredient', icon: '🍗' },
  rice:    { name: 'Rice',     kind: 'ingredient', icon: '🍚' },
  berries: { name: 'Berries',  kind: 'ingredient', icon: '🫐', img: 'items/forage_berry' },
  honey:   { name: 'Honey',    kind: 'ingredient', icon: '🍯' },
  pumpkin: { name: 'Pumpkin',  kind: 'ingredient', icon: '🎃' },

  biscuit: { name: 'Bone biscuit', kind: 'snack', icon: '🍪', img: 'items/biscuit', gain: { hunger: 8, fun: 4 },
    say: ['Crunchy!', 'Mmm, biscuit!'] },
  bone:    { name: 'Chew bone',    kind: 'snack', icon: '🦴', img: 'items/bone',    gain: { hunger: 6, fun: 10 },
    say: ['*chomp chomp*', 'My bone!'] },
  treats:  { name: 'Treat jar',    kind: 'snack', icon: '🍬', img: 'items/treats',  gain: { hunger: 10, affection: 6 },
    say: ['Treats! You\'re the best, Daddy!', '*happy crunching*'] },

  water:   { name: 'Fresh water',  kind: 'drink', icon: '💧', img: 'items/water3', gain: { thirst: 60 },
    say: ['Ahh, so fresh!', '*lap lap lap*'] },
  pupmilk: { name: 'Puppy milk',   kind: 'drink', icon: '🍼', gain: { thirst: 45, affection: 5 },
    say: ['Warm milk~ yum!', 'Milky moustache!'] },
};
