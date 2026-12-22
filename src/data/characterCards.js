// The 17 character cards that will replace the animal friends (docs/CARDS.md section 5, owner decision 22 Dec 2026). DATA ONLY, ALL OFF:
// nothing here shows up in the game (binder, digs, gifts) until its batch is switched on below. Stats and effects are the old animal's, unchanged.
// replaces = the animal card this one takes over from (a save migration moves owned copies when the batch goes live). batch = 1 or 2 (CARDS.md "Batch 1").
// Art (cards/art_<id>) may be missing while the batch is off; switch a batch on only when its art is in AND the owner says go.
// Switching on = set that batch to false in CHARACTER_BATCH_OFF (and add the replaces migration in core/save.js, then switch the visitor gift swaps).
export const CHARACTER_BATCH_OFF = { 1: true, 2: true };

const DIG = 'Dig spots';
const heal = (amount, target) => [{ when: 'onPlay', kind: 'heal', amount, target }];
export const CHARACTER_CARDS = {
  // Common
  tari:     { name: 'Tari', rarity: 'common', type: 'friend', cost: 1, power: 1, heart: 2, text: 'Shy gamer.', wave: 1, source: DIG, batch: 1, replaces: 'meadow_bunny' },
  niffty:   { name: 'Niffty', rarity: 'common', type: 'friend', cost: 1, power: 2, heart: 1, text: 'Tiny and quick.', wave: 1, source: DIG, batch: 1, replaces: 'fluttery_butterfly' },
  gangle:   { name: 'Gangle', rarity: 'common', type: 'friend', cost: 2, power: 1, heart: 3, keywords: ['Fluffy'], text: 'Takes 1 less when pushed.', wave: 1, source: DIG, batch: 1, replaces: 'little_hedgehog' },
  yuji:     { name: 'Yuji Itadori', rarity: 'common', type: 'friend', cost: 2, power: 3, heart: 2, text: 'Never stops moving.', wave: 2, source: DIG, batch: 2 },
  luigi:    { name: 'Luigi', rarity: 'common', type: 'friend', cost: 2, power: 2, heart: 3, text: 'Kind and easily fooled.', wave: 1, source: DIG, batch: 1, replaces: 'pond_duckling' },
  megumi:   { name: 'Megumi Fushiguro', rarity: 'common', type: 'friend', cost: 3, power: 3, heart: 4, text: 'Calls his shadow friends.', wave: 1, source: DIG, batch: 1, replaces: 'garden_mouse' },
  ragatha:  { name: 'Ragatha', rarity: 'common', type: 'friend', cost: 3, power: 2, heart: 3, text: 'When played: heal 2 to Lara.', wave: 2, source: DIG, batch: 2, effects: heal(2, 'lara') },
  kinger:   { name: 'Kinger', rarity: 'common', type: 'friend', cost: 3, power: 1, heart: 6, text: 'Sturdy, nervous, wrapped in blankets.', wave: 2, source: DIG, batch: 2 },
  // Rare
  meggy:    { name: 'Meggy', rarity: 'rare', type: 'friend', cost: 3, power: 3, heart: 3, keywords: ['Zoomies'], text: 'Plays the turn it arrives.', wave: 1, source: DIG, batch: 1, replaces: 'cheeky_fox' },
  toge:     { name: 'Toge Inumaki', rarity: 'rare', type: 'friend', cost: 3, power: 2, heart: 4, text: 'When played: an enemy friend is Sleepy (a whispered word).', wave: 1, source: DIG, batch: 1, replaces: 'wise_owl',
    effects: [{ when: 'onPlay', kind: 'sleepy', target: 'enemy' }] },
  charlie:  { name: 'Charlie Morningstar', rarity: 'rare', type: 'friend', cost: 2, power: 2, heart: 2, text: 'When played: heal 2 to a friend.', wave: 2, source: DIG, batch: 2, effects: heal(2, 'friend') },
  zooble:   { name: 'Zooble', rarity: 'rare', type: 'friend', cost: 3, power: 2, heart: 4, text: 'When played: draw 1 (swaps parts).', wave: 2, source: DIG, batch: 2,
    effects: [{ when: 'onPlay', kind: 'draw', amount: 1 }] },
  husk:     { name: 'Husk', rarity: 'rare', type: 'friend', cost: 4, power: 4, heart: 5, keywords: ['Fluffy'], text: 'All feathers and grumbling.', wave: 2, source: 'Vox’s friendship (2 hearts)', batch: 1 },
  panda:    { name: 'Panda', rarity: 'rare', type: 'friend', cost: 4, power: 3, heart: 4, text: 'When played: heal 2 to every friend you have.', wave: 2, source: 'Gojo’s friendship (2 hearts)', batch: 1, effects: heal(2, 'allFriends') },
  // Epic
  alastor:  { name: 'Alastor', rarity: 'epic', type: 'friend', cost: 4, power: 4, heart: 5, text: 'Start of your turn: heal 1 to every friend you have (a cheery radio tune).', wave: 1, source: DIG, batch: 1, replaces: 'starlight_stag',
    effects: [{ when: 'startTurn', kind: 'heal', amount: 1, target: 'allFriends' }] },
  caine:    { name: 'Caine', rarity: 'epic', type: 'friend', cost: 5, power: 5, heart: 7, keywords: ['Fluffy'], text: 'A huge, bouncy ringmaster.', wave: 2, source: 'Pierrot’s friendship (2 hearts)', batch: 1 },
  vaggie:   { name: 'Vaggie', rarity: 'epic', type: 'friend', cost: 3, power: 2, heart: 3, text: 'Start of your turn: a friend gets +1 Heart.', wave: 2, source: DIG, batch: 2,
    effects: [{ when: 'startTurn', kind: 'boost', heart: 1, target: 'friend' }] },
};
for (const c of Object.values(CHARACTER_CARDS)) c.off = !!CHARACTER_BATCH_OFF[c.batch];
