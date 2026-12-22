// Card duels as data (docs/CARDS.md §4, §6, §7): the RULES numbers, what each word on a card does (WORDS), the hero powers, Lara's
// Hearts by age, and the duels themselves. The engine (systems/duel.js) reads all of this, so tuning or new cards need no engine work.
// Card effects live on the cards (data/cards.js): { when, kind, target, amount | power + heart, turn }.
//   when: 'onPlay' | 'startTurn' | 'whileInPlay'     kind + target: the KINDS and TARGETS tables in systems/duel.js
//   a Duo card names its partner: duo: '<card id>'
// Everything the player reads in a duel is in TALK.

export const RULES = {
  lanes: 3, deck: 10, hand: 5,      // lanes per side, cards in a deck, most cards in the hand (extra draws wait in the deck)
  start: [3, 4],                    // cards to begin with: the side that goes first, the other side
  draw: 1,                          // cards drawn at the start of every turn
  stars: 5,                         // Stars grow by 1 a turn up to this
  turns: 10,                        // turns each; then the side with more Hearts wins
  tieWinner: 0,                     // side 0 = Lara
};

/** ready = pushes on the turn it arrives; soften = takes this much less from a push (never below 1); duo = extra Power beside its partner. */
export const WORDS = {
  Zoomies: { ready: true, icon: '💨', says: 'plays the turn it arrives' },
  Fluffy: { soften: 1, icon: '☁️', says: 'takes 1 less when pushed' },
  Duo: { duo: 1, icon: '💞', says: '+1 Power while its partner is in play' },
};

export const POWERS = {
  cuddle: { name: 'Cuddle', img: 'ui/icon_cuddle', cost: 1, text: 'Heal 2 to a friend or Lara.', effects: [{ when: 'onPlay', kind: 'heal', amount: 2, target: 'friendOrLara' }] },
  moon: { name: 'Moon Energy', img: 'ui/icon_cuddle', cost: 2, text: 'A friend gets +1 Power and +1 Heart.', effects: [{ when: 'onPlay', kind: 'boost', power: 1, heart: 1, target: 'friend' }] },
};

export const LARA_HEARTS = { egg: 15, puppy: 15, young: 18, grown: 20, awakened: 20 };

/** The Settings test: fixed decks (not the player's own cards), no prizes. `decks` = what Daddy may try, `foe` = the stand-in. */
export const TEST_DUEL = {
  decks: {
    friends: { name: 'Friends deck', note: 'Commons and Rares, easy to learn', cards: ['tari', 'niffty', 'luigi', 'charlie', 'ragatha', 'meggy', 'toge', 'alastor', 'happy_hop', 'cosy_bow'] },
    visitors: { name: 'Visitors deck', note: 'Legendary cards with special tricks', cards: ['pomni', 'jax', 'moon_sprite', 'mahito', 'smg4', 'vox', 'pierrot', 'gojo', 'happy_hop', 'daddys_hug'] },
  },
  foe: { name: 'Practice Bear', img: 'items/toy_bear', hearts: 15, power: 'cuddle', cards: ['tari', 'niffty', 'gangle', 'yuji', 'luigi', 'megumi', 'kinger', 'zooble', 'husk', 'cosy_bow'] },
};

export const TALK = {
  title: 'Practice duel',
  intro: 'Pick a deck to try. It is only a test: no prizes, and your own cards stay as they are.',
  how: ['Tap a card, then a glowing lane. Hold a card to see it big.', 'The purple number is Power (how hard it pushes), the pink one is Hearts.', 'Your friends push whoever is across from them when you end your turn.', 'An empty lane? They push the hero! First hero at 0 Hearts gets sleepy.'],
  yourTurn: 'Your turn! Tap a card to play it.',
  nothing: 'Nothing left to play. Press End turn.',
  foeTurn: 'Practice Bear is thinking…',
  playtime: 'Playtime!',
  pickLane: 'Tap a glowing lane.',
  pickGlow: 'Tap the glowing one.',
  tapAgain: 'Tap it again to play it.',
  lanesFull: 'All your lanes are full.',
  noTarget: 'Nobody needs that right now.',
  used: 'Used already. It comes back next turn.',
  pick: { heal: 'Who gets the hearts?', boost: 'Which friend gets stronger?', sleepy: 'Which friend gets Sleepy?', swap: 'Pick two friends to swap.' },
  win: ['Lara wins!', 'What a clever girl!'],
  lose: ['Lara needs a cuddle', 'Good try, sweetheart. Nothing is lost.'],
  long: 'That was the last turn: the most Hearts win.',
};
