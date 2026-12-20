// Recipes cooked at the kitchen stove (DESIGN §4.8). Cooking always fills Lara's hunger to 100; the
// cooking minigame's stars only add a bonus (ECONOMY.cookBonus). needs = ingredients used (data/food.js),
// game = its cooking minigame in data/minigames.js (3–5 steps; harder recipes have more steps and a higher
// level, so tighter timing). img / icon = picture of the dish on the food menu. gain = extra needs the dish adds.
// say = what Lara says after eating it (one at random).
export const RECIPES = {
  pancakes: {
    name: 'Puppy pancakes', icon: '🥞', img: 'ui/cook_plate', needs: { flour: 1, egg: 1, milk: 1 },
    game: 'cook_pancakes', gain: { energy: 5 }, say: ['Pancakes! Best breakfast ever!', 'Fluffy and sweet~'],
  },
  porridge: {
    name: 'Berry milk porridge', icon: '🥣', img: 'items/premium', needs: { milk: 1, rice: 1, berries: 1 },
    game: 'cook_porridge', gain: { thirst: 15 }, say: ['Warm and berry-ful!', 'Mmm, cosy tummy~'],
  },
  stew: {
    name: 'Chicken carrot stew', icon: '🍲', img: 'items/meal3', needs: { chicken: 1, carrot: 2, rice: 1 },
    game: 'cook_stew', gain: { energy: 12 }, say: ['So yummy, Daddy!', 'I feel super strong now!'],
  },
  cake: {
    name: 'Pumpkin moon cake', icon: '🎂', img: 'furniture/kitchen_cookie_tray', needs: { pumpkin: 1, flour: 1, egg: 1, honey: 1 },
    game: 'cook_cake', gain: { fun: 10 }, say: ['A cake just for me?!', '*sparkly eyes* Moon cake!'],
  },
};
