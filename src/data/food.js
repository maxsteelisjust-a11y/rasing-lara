// Food Daddy buys at the fridge's Market and keeps in the fridge (prices live in economy.js).
// kind = 'ingredient' (cooked into recipes, data/recipes.js), 'snack' or 'drink' (given straight to Lara from the
// fridge; drinks fill thirst all the way, unlike the water bowl).
// img = picture (Market, fridge, recipe chips); icon = emoji stand-in for a new food until its picture exists.
// uses = what the item may be used for (docs/CONTENT_RULES.md section 2): written down as the game behaves today. off: true = finished but invisible.
// gain = needs a snack adds (hunger stops at ECONOMY.snackUpTo). say = what she says after a snack (one at random).
const INGREDIENT = ['cook', 'gift'], SNACK = ['feed', 'gift', 'quest'], DRINK = ['feed', 'gift'];   // today: raw ingredients are cooked or handed to a visitor, never fed to Lara
export const FOODS = {
  egg:     { name: 'Egg',      kind: 'ingredient', uses: INGREDIENT, img: 'items/food_egg' },
  milk:    { name: 'Milk',     kind: 'ingredient', uses: INGREDIENT, img: 'items/food_milk' },
  flour:   { name: 'Flour',    kind: 'ingredient', uses: INGREDIENT, img: 'items/food_flour' },
  carrot:  { name: 'Carrot',   kind: 'ingredient', uses: INGREDIENT, img: 'items/food_carrot' },
  chicken: { name: 'Chicken',  kind: 'ingredient', uses: INGREDIENT, img: 'items/food_chicken' },
  rice:    { name: 'Rice',     kind: 'ingredient', uses: INGREDIENT, img: 'items/food_rice' },
  berries: { name: 'Berries',  kind: 'ingredient', uses: INGREDIENT, img: 'items/food_berries' },
  honey:   { name: 'Honey',    kind: 'ingredient', uses: INGREDIENT, img: 'items/food_honey' },
  pumpkin: { name: 'Pumpkin',  kind: 'ingredient', uses: INGREDIENT, img: 'items/food_pumpkin' },

  biscuit: { name: 'Bone biscuit', kind: 'snack', uses: SNACK, img: 'items/biscuit', gain: { hunger: 8, fun: 4 },
    say: ['Crunchy!', 'Mmm, biscuit!'] },
  bone:    { name: 'Chew bone',    kind: 'snack', uses: SNACK, img: 'items/bone',    gain: { hunger: 6, fun: 10 },
    say: ['*chomp chomp*', 'My bone!'] },
  treats:  { name: 'Treat jar',    kind: 'snack', uses: SNACK, img: 'items/treats',  gain: { hunger: 10, affection: 6 },
    say: ['Treats! You\'re the best, Daddy!', '*happy crunching*'] },

  water:   { name: 'Fresh water',  kind: 'drink', uses: DRINK, img: 'items/food_water', gain: { thirst: 60 },
    say: ['Ahh, so fresh!', '*lap lap lap*'] },
  pupmilk: { name: 'Puppy milk',   kind: 'drink', uses: DRINK, img: 'items/food_pupmilk', gain: { thirst: 45, affection: 5 },
    say: ['Warm milk~ yum!', 'Milky moustache!'] },
};
