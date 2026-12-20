// Every money and reward number in one place (DESIGN §13), so the game can be tuned after playtests.
// Tuning rule: keep gains slow, never more than about a third of the next purchase in a day.
export const ECONOMY = {
  startCoins: 25,

  // Coins found each new game morning (2.4 real hours at normal speed), until jobs, training and cups pay.
  dailyGift: 40,

  // Market prices in coins (ids from data/food.js). Snacks about 10; one recipe's ingredients 20–60 in all.
  prices: {
    egg: 6, milk: 6, flour: 8, carrot: 5, chicken: 14, rice: 7, berries: 9, honey: 10, pumpkin: 8,
    biscuit: 10, bone: 12, treats: 15,
    water: 3, pupmilk: 7,
  },

  // What a fresh save finds in the fridge: enough for one pancake breakfast, two biscuits and a drink.
  starterFridge: { flour: 1, egg: 1, milk: 1, biscuit: 2, water: 1 },

  // Care minigames (cooking, bath, brushing) always do their job (a meal fills hunger to 100, a bath leaves her
  // fully clean). Stars add this on top: need points and coins.
  starBonus: {
    1: { coins: 0, gain: { fun: 4 } },
    2: { coins: 3, gain: { fun: 8, affection: 4 } },
    3: { coins: 6, gain: { fun: 12, affection: 8 } },
  },

  // Snacks are treats: they never fill hunger past this (meals from the kitchen fill her up).
  snackUpTo: 80,

  // Bowls are fillers (DESIGN §4.8): they lift hunger / thirst only up to `upTo`, then stay empty and refill
  // by themselves after `refillMins` game minutes (12 real minutes at normal speed). Free.
  bowls: { upTo: 50, refillMins: 120 },
};
