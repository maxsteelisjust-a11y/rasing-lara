// Recipes cooked at the kitchen stove (DESIGN §4.8). Cooking always fills Lara's hunger to 100; the
// cooking minigame's stars only add a bonus (ECONOMY.starBonus). needs = ingredients used (data/food.js),
// game = its cooking minigame in data/minigames.js (3–5 steps; harder recipes have more steps and a higher
// level, so tighter timing). img = picture of the dish (food menu, Journal collection). gain = extra needs the dish adds.
// say = what Lara says after eating it (one at random).
// favourite: true = she adores it (extra fun in `gain`, her happiest lines). learn: true = hidden until a quest teaches it
// (reward { recipe } in data/visitors.js, kept in state.bag.recipes).
export const RECIPES = {
  pancakes: {
    name: 'Puppy pancakes', img: 'items/dish_pancakes', needs: { flour: 1, egg: 1, milk: 1 },
    game: 'cook_pancakes', gain: { energy: 5 }, say: ['Pancakes! Best breakfast ever!', 'Fluffy and sweet~'],
  },
  porridge: {
    name: 'Berry milk porridge', img: 'items/dish_porridge', needs: { milk: 1, rice: 1, berries: 1 },
    game: 'cook_porridge', gain: { thirst: 15 }, say: ['Warm and berry-ful!', 'Mmm, cosy tummy~'],
  },
  stew: {
    name: 'Chicken carrot stew', img: 'items/dish_stew', needs: { chicken: 1, carrot: 2, rice: 1 },
    game: 'cook_stew', gain: { energy: 12 }, say: ['So yummy, Daddy!', 'I feel super strong now!'],
  },
  cake: {
    name: 'Pumpkin moon cake', img: 'items/dish_cake', needs: { pumpkin: 1, flour: 1, egg: 1, honey: 1 },
    game: 'cook_cake', gain: { fun: 10 }, say: ['A cake just for me?!', '*sparkly eyes* Moon cake!'],
  },
  pizza: {
    name: 'Moon pizza', img: 'items/dish_pizza', needs: { flour: 1, tomato: 1, cheese: 1 }, learn: true, favourite: true,
    game: 'cook_pizza', gain: { fun: 18, affection: 6 }, say: ['PIZZA! Daddy, it stretches!', 'Cheese on my nose. Worth it.'],
  },
  spaghetti: {
    name: 'Meatball-free spaghetti', img: 'items/dish_spaghetti', needs: { noodles: 1, tomato: 2, cheese: 1 }, learn: true, favourite: true,
    game: 'cook_spaghetti', gain: { fun: 18, affection: 6 }, say: ['*slurrrp* Best. Noodle. Ever.', 'I got sauce on my bow! Again?'],
  },
  ramen: {
    name: 'Cosy ramen', img: 'items/dish_ramen', needs: { noodles: 1, egg: 1, chicken: 1 }, learn: true, favourite: true,
    game: 'cook_ramen', gain: { fun: 18, affection: 8 }, say: ['Warm all the way to my tail!', 'Can we have this every day? Please?'],
  },
};
