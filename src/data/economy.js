// Every money and reward number in one place (DESIGN §13), so the game can be tuned after playtests.
// Tuning rule: keep gains slow, never more than about a third of the next purchase in a day.
export const ECONOMY = {
  startCoins: 25,

  // Coins found each new game morning (2.4 real hours at normal speed). Once she has finished her first bakery shift it is `bakery.morning` instead.
  dailyGift: 40,
  // Any of these makes it a day on which something was done: only after such a day the morning coins come (systems/wallet.js).
  busy: ['lara:eat', 'bowl:done', 'care:done', 'train:done', 'toy:played', 'dig:done', 'scent:found', 'friend:points', 'quest:done', 'meeting:done', 'shift:paid', 'cup:done', 'duel:over'],

  // Market prices in coins (ids from data/food.js). Snacks about 10; one recipe's ingredients 20–60 in all.
  prices: {
    egg: 6, milk: 6, flour: 8, carrot: 5, chicken: 14, rice: 7, berries: 9, honey: 10, pumpkin: 8, tomato: 6, cheese: 11, noodles: 8,
    biscuit: 10, bone: 12, treats: 15,
    water: 3, pupmilk: 7,
    // Signature treats, over the bakery counter (docs/TOWN_PLAN.md §8: 25 to 35).
    treat_gojo: 30, treat_pierrot: 30, treat_mahito: 25, treat_vox: 35, treat_pomni: 25, treat_jax: 28, treat_smg4: 30,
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
  // On the seat every tap of Daddy's fills the bar a little: `taps` = how many fill it, stages = which lines he says from which share on.
  potty: { taps: 12, stages: [{ from: 0, say: 'hold' }, { from: 0.4, say: 'cheer' }, { from: 0.7, say: 'almost' }], notNeeded: 80, gain: { affection: 6, fun: 3 }, coins: 3, oops: { reset: 35, gain: { hygiene: -20, affection: -4, fun: -8 } } },

  // Snacks are treats: they never fill hunger past this (meals from the kitchen fill her up).
  snackUpTo: 80,
  quickFrom: 2,             // a dish cooked with three stars this often can also be cooked in one short step (systems/cooking.js)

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

  // Friend Packs, in the binder and the Curio Shop (systems/packs.js): price, cards in a pack, packs a day, chances per card in % (so about every second pack holds a Rare), wanted = how many times
  // more often a card comes that she doesn't have yet. A keen player has them all in two to three weeks (`node tools/test_cards.mjs` plays it out).
  // What a spare copy is worth = RARITY.spare in data/cards.js.
  packs: { price: 60, cards: 3, perDay: 1, odds: { common: 80, rare: 20 }, wanted: 2 },

  // A full page of the binder (systems/cardPages.js) pays this much per card on it, once: 240 coins for the whole binder.
  cardPage: 5,

  // Card battles with visitors (systems/battles.js). Small on purpose: the fun is the battle, the cards come from digs and friendship.
  // win = coins per step (gentle, clever, tricky) for the first win of the day against that visitor, plus `points` of friendship; later wins that day pay
  // `winAgain`. firstTime = once, for each step beaten for the first time. lose = the soft treat, once a day per visitor, then `loseAgain`.
  // lesson = winning Gojo's lesson the first time. gain = what a battle does for her needs. care = extra Hearts when none of her needs is low.
  duels: { win: [8, 12, 16, 18], winAgain: 3, firstTime: 15, points: 2, lose: 5, loseAgain: 1, lesson: 20, gain: { win: { fun: 8, affection: 3 }, lose: { affection: 6 } }, care: 2,
    // cards of a rematch: at most perDay a day (all friends together), only the first win of the day against a friend, chance = how often that gives one, odds per rarity in %
    rematch: { perDay: 2, chance: 0.5, odds: { common: 70, rare: 30 } } },

  // The Card Cup (systems/cardCup.js): a lost try pays lose + beaten for every battle won in it; a rank won again gives a Friend Pack, or `again` coins once those are sold out. At most two tries in five days.
  cardCup: { lose: 5, beaten: 5, again: 60 },

  // The town's shops (systems/bowShop.js, curio.js). Item prices live with each item. shelf = what the Bow Shop shows a day (clothes or toys, and home pieces);
  // sell = what the Curio Shop pays for one spare find.
  shops: { shelf: { goods: 3, home: 1 }, sell: { forage_berry: 3, forage_feather: 4, forage_rose: 5, forage_moonstone: 8 } },

  // Lara's Bakery (systems/bakery.js, docs/TOWN_PLAN.md §5 and §7; `node tools/test_bakery.mjs` plays it out). perDay = paid shifts a game day, energy = what one costs
  // her (energyMin to start). Lists are by bakery stars (1 to 5): pay = coins per customer, customers = how many per shift. tip = coins for a 1, 2 or 3 star customer
  // (double for a special of the day). points = needed for each star. stars = what a customer gives: wrong tray, right tray, right tray + a good touch (from
  // `goodTouch` score). friend = friendship for serving a visitor, once a day each. morning = the morning coins once she has a job. huskTip / buttons = small extras.
  bakery: {
    perDay: 3, energy: 12, energyMin: 15, gain: { fun: 6, affection: 5 },
    pay: [6, 7, 8, 9, 10], customers: [3, 3, 4, 4, 5], tip: { 1: 0, 2: 2, 3: 4 },
    points: [0, 10, 18, 50, 100], stars: { wrong: 1, right: 2, great: 3 }, goodTouch: 0.74,
    friend: 2, morning: 20, huskTip: 2, buttons: 3,
  },

  // Circus Acts (systems/acts.js, DESIGN §7.2; `node tools/test_acts.mjs` holds them against the bakery). perDay = paid shows a day of each act, energy = what one costs her
  // (energyMin to be paid). coins = for 1, 2 or 3 stars, plus levelCoins for each level above the first. After that, or tired, a show is for fun: free, no coins, only
  // `funGain`. friend = friendship with whoever runs the act, once a day. A show is about half as long as a shift, so it pays about half.
  acts: { perDay: 2, energy: 6, energyMin: 12, coins: { 1: 10, 2: 16, 3: 22 }, levelCoins: 6, gain: { fun: 10, affection: 5 }, funGain: { fun: 4 }, friend: 2 },

  // Pierrot's puppet stories (systems/puppetShows.js): friendship with him for watching, one show a game day. Small on purpose, like a chat.
  puppets: { friend: 2 },

  // Scents (data/scents.js, systems/scents.js), one a game day: Track XP for following one; what a trail without a keepsake leads to (odds), coins [least, most], treats for the fridge;
  // rugCoins = for whoever has the moon rug already.
  scents: { xp: 20, small: { treat: 52, coins: 36, card: 12 }, coins: [8, 18], treats: ['biscuit', 'bone', 'treats'], rugCoins: 60 },

  // The two who run the circus. punches = holes on Lara's ticket until it is full (one a game day, systems/ticket.js), treat = what a full one brings (into the fridge).
  // story = the end of "One little star" (systems/circusStory.js), once: coins, friendship with Pierrot, a card.
  circus: { punches: 10, treat: 'treats', story: { coins: 25, points: 10, card: 'ticket_master' } },

  // The 8 and 10 heart scenes (systems/bigScenes.js): coins, once each, by hearts.
  stories: { 8: 30, 10: 60 },

  // Movie night and the picnic (systems/groupEvents.js): how many friends at how many hearts it takes; friendship for each friend there and coins the first time, later friendship only; game days between two of the same, and between movie night and picnic.
  groupEvents: { friends: 3, hearts: 4, points: 5, coins: 60, pointsAgain: 3, every: 4, apart: 2 },

  // Friends who come to the house (systems/visits.js): the first game day somebody may knock, hearts it takes, about how many free game minutes it takes until they do, how long they stay, how long
  // (real seconds) a knock waits for an answer; friendship with each of them and fun for Lara, once a visit. No coins.
  visits: { fromDay: 3, hearts: 2, every: 40, stay: 60, waitSecs: 25, points: 3, fun: 12 },

  // The Present Job at Christmas (systems/presentJob.js): presents a game day, friendship with the Grinch and Max for each one and at the end, with the friend she took it from, coins
  // at the end (once). bakerBelow = with fewer friends than this the bakery window is a job too. scarfAt = the present that earns the scarf.
  presentJob: { perDay: 3, each: 4, end: 10, friend: 1, coins: 40, bakerBelow: 2, scarfAt: 3 },
};
