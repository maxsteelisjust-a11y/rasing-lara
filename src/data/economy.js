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

  // Potty trips (DESIGN §4.4, systems/potty.js). She only goes when the need is at or below `notNeeded`; a trip refills it to full
  // and gives a little love, fun and coins. If the need hits 0 she has an oops: the need resets to `oops.reset`, hygiene, love
  // and fun dip a little, Daddy tidies up (no shaming).
  potty: { notNeeded: 80, gain: { affection: 6, fun: 3 }, coins: 3, oops: { reset: 35, gain: { hygiene: -20, affection: -4, fun: -8 } } },

  // Snacks are treats: they never fill hunger past this (meals from the kitchen fill her up).
  snackUpTo: 80,

  // Bowls are fillers (DESIGN §4.8): they lift hunger / thirst only up to `upTo`, then stay empty and refill
  // by themselves after `refillMins` game minutes (12 real minutes at normal speed). Free.
  bowls: { upTo: 50, refillMins: 120 },

  // Dog-show cups (DESIGN §5.2, data/cups.js) and circus cups (data/circusCups.js, three acts): a show = 3 rounds of the skill's minigame, harder than training.
  // A round earns a rosette at `rosetteStars` stars (silver at 2, gold at 3); `winRosettes` rosettes win the cup, and the first win
  // lifts that skill's level cap. Coins = the cup's number × share[rosettes]; a replay of a cup already won pays `replay` of that.
  // The first 3-rosette win of a cup + skill also gives that pair's prize (accessory, decoration or card); a decoration she already
  // has turns into `decoCoins`. A whole show costs `gain` of her needs and she needs `energyMin` energy to enter.
  cups: {
    energyMin: 25,
    gain: { fun: 12, affection: 6, energy: -18 },
    rosetteStars: 2,
    winRosettes: 2,
    coins: { puppy: 100, garden: 200, moon: 350, star: 500, ticket: 120, bigtop: 240, gala: 420 },   // the last three = the circus cups (data/circusCups.js)
    share: { 0: 0.1, 1: 0.3, 2: 0.7, 3: 1 },
    replay: 0.25,
    decoCoins: 40,
  },

  // Friend Packs in the binder (systems/packs.js): price, cards in a pack, packs a day, chances per card in % (never a Legendary). Every pack holds a Rare or
  // better, every `epicEvery`th an Epic. What a spare copy is worth = RARITY.spare in data/cards.js.
  packs: { price: 60, cards: 3, perDay: 3, odds: { common: 70, rare: 24, epic: 6 }, epicEvery: 10 },

  // Card battles with visitors (systems/battles.js). Small on purpose: the fun is the battle, the cards come from digs and friendship.
  // win = coins per step (gentle, clever, tricky) for the first win of the day against that visitor, plus `points` of friendship; later wins that day pay
  // `winAgain`. firstTime = once, for each step beaten for the first time. lose = the soft treat, once a day per visitor, then `loseAgain`.
  // lesson = winning Gojo's lesson the first time. gain = what a battle does for her needs. care = extra Hearts when none of her needs is low.
  duels: { win: [8, 12, 16], winAgain: 3, firstTime: 15, points: 2, lose: 5, loseAgain: 1, lesson: 20, gain: { win: { fun: 8, affection: 3 }, lose: { affection: 6 } }, care: 2 },
};
