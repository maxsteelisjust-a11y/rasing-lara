// What a dig spot gives (DESIGN §6.2, docs/CARDS.md §8). systems/dig.js rolls it.
// DIG_SPOTS: a zone shows one crack at a time; respawnMin = game minutes before the next crack appears (rest = longer in these places: one a game day);
//   gate = skill needed to dig (data/skills.js).
// DIG_LOOT[zone]: weights = chance of each kind of find (card / coins / forage); coins = [min, max];
//   forage = which finds can come up; cardOdds = rarity weights for a card; pity = digs in a row without a card
//   before the next one always gives a card. The very first dig gives the Starter Deck chest instead (STARTER in cards.js).
// FINDS: every find (the seeds are no longer in the ground, owner 25 Dec 2026; who still has some sells them in the Curio Shop): name, picture, kind (kept in the bag, shown in the Journal Collection), uses ('sell' = the Curio Shop buys it,
//   'craft' = Mahito reshapes it, 'cook' = the bakery's wild berry; 'gift' is meant for later).
export const DIG_SPOTS = { respawnMin: 90, rest: { circus_gate: 1440, gojo_academy: 1440 }, gate: { skill: 'dig', level: 1 } };

// Tap-to-dig (scenes/digAction.js): taps needed (fewer per Dig level above 1, never below minTaps), stars by how fast
// Daddy tapped (taps per second for 3 and 2 stars), what she says proudly, how long her proud turn takes (happy, celebrate)
// before the finds show, and the mess: clods = [least, most] per tap, clodScale = their size, maxClods = most in the air;
// splat: chance = a tap throws dirt at the screen, twice = a second blob comes with it, size = [small, big] in screen px,
// ms = how long one stays, max = most on screen (the oldest goes first; keep it low for the Wave 10).
export const DIG_ACTION = { taps: 16, fewerPerLevel: 2, minTaps: 8, stars: { 3: 4, 2: 2.5 },
  clods: [8, 12], clodScale: [0.7, 2], maxClods: 60, splat: { chance: 0.65, twice: 0.35, size: [56, 128], ms: 4800, max: 8 },
  proud: ['I found something!', 'Look, Daddy, look!', '*proud wiggle* Treasure!'], proudMs: [350, 1300] };

export const DIG_LOOT = {
  park: {
    weights: { card: 40, coins: 36, forage: 24 },   // a card in 40 of 100 (owner)
    coins: [4, 12],
    forage: ['forage_berry', 'forage_feather', 'forage_moonstone', 'forage_rose'],
    cardOdds: { common: 70, rare: 25, epic: 5 },
    pity: 5,
  },
};

export const FINDS = {
  seed_blossom:     { name: 'Blossom seeds', img: 'items/seed_blossom', kind: 'seed', uses: ['sell'] },
  seed_sprout:      { name: 'Sprout seeds', img: 'items/seed_sprout', kind: 'seed', uses: ['sell'] },
  seed_lavender:    { name: 'Lavender seeds', img: 'items/seed_lavender', kind: 'seed', uses: ['sell'] },
  forage_berry:     { name: 'Wild berries', img: 'items/forage_berry', kind: 'forage', uses: ['cook', 'gift', 'sell'] },
  forage_feather:   { name: 'Soft feather', img: 'items/forage_feather', kind: 'forage', uses: ['craft', 'sell'] },
  forage_moonstone: { name: 'Moonstone', img: 'items/forage_moonstone', kind: 'forage', uses: ['craft', 'sell'] },
  forage_rose:      { name: 'Wild rose', img: 'items/forage_rose', kind: 'forage', uses: ['gift', 'craft', 'sell'] },
};
