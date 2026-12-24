// The character friend cards (Common, Rare, Epic): friends from the shows we already have (docs/CARDS.md section 5). Same shape
// as data/cards.js, which joins them into CARDS.
const SHOP = { shop: true };
const heal = (amount, target) => [{ when: 'onPlay', kind: 'heal', amount, target }];
export const CHARACTER_CARDS = {
  // Common
  tari:     { name: 'Tari', rarity: 'common', type: 'friend', cost: 1, power: 1, heart: 2, text: 'Shy gamer.', wave: 1, ...SHOP },
  niffty:   { name: 'Niffty', rarity: 'common', type: 'friend', cost: 1, power: 2, heart: 1, text: 'Tiny and quick.', wave: 1, ...SHOP },
  gangle:   { name: 'Gangle', rarity: 'common', type: 'friend', cost: 2, power: 1, heart: 3, keywords: ['Fluffy'], text: 'Takes 1 less when hit.', wave: 1, ...SHOP },
  yuji:     { name: 'Yuji Itadori', rarity: 'common', type: 'friend', cost: 2, power: 3, heart: 2, text: 'Never stops moving.', wave: 1, ...SHOP },
  luigi:    { name: 'Luigi', rarity: 'common', type: 'friend', cost: 2, power: 2, heart: 3, text: 'Kind and easily fooled.', wave: 1, ...SHOP },
  megumi:   { name: 'Megumi Fushiguro', rarity: 'common', type: 'friend', cost: 3, power: 3, heart: 4, text: 'Calls his shadow friends.', wave: 1, ...SHOP },
  ragatha:  { name: 'Ragatha', rarity: 'common', type: 'friend', cost: 3, power: 2, heart: 3, text: 'When played: heal 2 to Lara.', wave: 1, ...SHOP, effects: heal(2, 'lara') },
  kinger:   { name: 'Kinger', rarity: 'common', type: 'friend', cost: 3, power: 1, heart: 6, text: 'Sturdy, but very, very nervous.', wave: 1, ...SHOP },
  gojo_day_off: { name: 'Gojo’s Day Off', rarity: 'common', type: 'friend', cost: 2, power: 1, heart: 4, text: 'The strongest nap in the world. Ask again tomorrow.', wave: 1, ...SHOP },
  // Rare
  meggy:    { name: 'Meggy', rarity: 'rare', type: 'friend', cost: 3, power: 3, heart: 3, keywords: ['Zoomies'], text: 'Dashes right to the hero.', wave: 1, ...SHOP },
  toge:     { name: 'Toge Inumaki', rarity: 'rare', type: 'friend', cost: 3, power: 2, heart: 4, text: 'When played: an enemy friend is Stunned (a whispered word).', wave: 1, ...SHOP,
    effects: [{ when: 'onPlay', kind: 'sleepy', target: 'enemy' }] },
  charlie:  { name: 'Charlie Morningstar', rarity: 'rare', type: 'friend', cost: 2, power: 2, heart: 2, text: 'When played: heal 2 to a friend.', wave: 1, ...SHOP, effects: heal(2, 'friend') },
  zooble:   { name: 'Zooble', rarity: 'rare', type: 'friend', cost: 3, power: 2, heart: 4, text: 'When played: draw 1 (swaps parts).', wave: 1, ...SHOP,
    effects: [{ when: 'onPlay', kind: 'draw', amount: 1 }] },
  husk:     { name: 'Husk', rarity: 'rare', type: 'friend', cost: 4, power: 4, heart: 5, keywords: ['Fluffy'], text: 'All feathers and grumbling.', wave: 2 },
  panda:    { name: 'Panda', rarity: 'rare', type: 'friend', cost: 4, power: 3, heart: 4, text: 'When played: heal 2 to every friend you have.', wave: 2, effects: heal(2, 'allFriends') },
  ticket_master: { name: 'The Ticket Master', rarity: 'rare', type: 'friend', cost: 3, power: 2, heart: 4, text: 'When played: draw 1. He kept it for you. Alphabetically.', wave: 1,
    effects: [{ when: 'onPlay', kind: 'draw', amount: 1 }] },
  cindy_lou: { name: 'Cindy Lou Who', rarity: 'rare', type: 'friend', cost: 3, power: 3, heart: 3, text: 'When played: an enemy friend is Stunned (what a big present!).', wave: 1,
    effects: [{ when: 'onPlay', kind: 'sleepy', target: 'enemy' }] },
  // Epic
  alastor:  { name: 'Alastor', rarity: 'epic', type: 'friend', cost: 4, power: 4, heart: 5, text: 'Start of your turn: heal 1 to every friend you have (a cheery radio tune).', wave: 1,
    effects: [{ when: 'startTurn', kind: 'heal', amount: 1, target: 'allFriends' }] },
  caine:    { name: 'Caine', rarity: 'epic', type: 'friend', cost: 5, power: 5, heart: 7, keywords: ['Fluffy'], text: 'A huge, bouncy ringmaster.', wave: 2 },
  jester:   { name: 'The Jester', rarity: 'epic', type: 'friend', cost: 4, power: 4, heart: 4, text: 'When played: every enemy friend loses 1 Power.', wave: 2,
    effects: [{ when: 'onPlay', kind: 'weaken', amount: 1, target: 'allEnemies' }] },
  nanami:   { name: 'Kento Nanami', rarity: 'epic', type: 'friend', cost: 4, power: 3, heart: 5, keywords: ['Overtime'], text: 'The longer it takes, the harder he hits.', wave: 2 },
  smg3:     { name: 'SMG3', rarity: 'epic', type: 'friend', cost: 4, power: 2, heart: 5, text: 'When played: takes on the Power of an enemy friend.', wave: 2,
    effects: [{ when: 'onPlay', kind: 'mimic', target: 'enemy' }] },
  vaggie:   { name: 'Vaggie', rarity: 'epic', type: 'friend', cost: 3, power: 2, heart: 3, text: 'Start of your turn: a friend gets +1 Heart.', wave: 1,
    effects: [{ when: 'startTurn', kind: 'boost', heart: 1, target: 'friend' }] },
};
