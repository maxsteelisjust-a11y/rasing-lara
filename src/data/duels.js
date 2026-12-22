// Card duels as data (docs/CARDS.md §4, §6, §7): a moonlit pillow fight. The RULES numbers, what each word on a card does (WORDS), the hero
// powers, Lara's Hearts by age, how each kind of opponent thinks (LEVELS), and the test duel's decks and opponents. The engine (systems/duel.js)
// and the opponents (systems/duelAI.js) read all of this, so tuning or new cards need no engine work. Changed a number? tools/test_duel.mjs
// plays whole duels and says how long they last and who wins.
// Card effects live on the cards (data/cards.js): { when, kind, target, amount | power + heart, turn }.
//   when: 'onPlay' | 'startTurn' | 'whileInPlay'     kind + target: the KINDS and TARGETS tables in systems/duel.js
//   a Duo card names its partner: duo: '<card id>'
// Everything the player reads in a duel is in TALK.

export const RULES = {
  lanes: 3, deck: 10, hand: 5,      // lanes per side, cards in a deck, most cards in the hand (extra draws wait in the deck)
  start: [3, 4],                    // cards to begin with: the side that goes first, the other side
  draw: 1,                          // cards drawn at the start of every turn
  firstStars: 2, stars: 6,          // Stars on turn 1, then one more every turn up to this
  lateStar: 1,                      // extra Stars on turn 1 for the side that goes second (without it the first side wins 8 in 10 equal duels)
  bedtime: 6,                       // from this round on both heroes lose 1 Heart a round, then 2, then 3… so no duel drags on
  tieWinner: 0,                     // both asleep in the same moment: side 0 = Lara wins
};

/** dash = bops the hero on arrival, whoever stands across; soften = takes this much less from a bop (never below 1); duo = extra Power beside its partner. */
export const WORDS = {
  Zoomies: { dash: true, icon: '💨', says: 'on arrival it runs past everyone and bops the hero' },
  Fluffy: { soften: 1, icon: '☁️', says: 'takes 1 less when bopped' },
  Duo: { duo: 1, icon: '💞', says: '+1 Power while its partner is in play' },
};

export const POWERS = {
  cuddle: { name: 'Cuddle', img: 'ui/icon_cuddle', cost: 1, text: 'Heal 2 to a friend or Lara.', effects: [{ when: 'onPlay', kind: 'heal', amount: 2, target: 'friendOrLara' }] },
  moon: { name: 'Moon Energy', img: 'ui/icon_cuddle', cost: 2, text: 'A friend gets +1 Power and +1 Heart.', effects: [{ when: 'onPlay', kind: 'boost', power: 1, heart: 1, target: 'friend' }] },
};

export const LARA_HEARTS = { egg: 15, puppy: 15, young: 16, grown: 18, awakened: 18 };

/** How an opponent thinks (see systems/duelAI.js): deep, wide, slip. */
export const LEVELS = {
  gentle: { label: 'Gentle', deep: 2, wide: 1, slip: 0.6 },
  clever: { label: 'Clever', deep: 4, wide: 1, slip: 0.2 },
  tricky: { label: 'Tricky', deep: 5, wide: 3, slip: 0 },
};

/** The Settings test: fixed decks (not the player's own cards), no prizes. */
export const TEST_DUEL = {
  decks: {
    friends: { name: 'Friends deck', note: 'Commons and Rares, steady', cards: ['tari', 'niffty', 'luigi', 'yuji', 'megumi', 'meggy', 'toge', 'alastor', 'happy_hop', 'cosy_bow'] },
    visitors: { name: 'Visitors deck', note: 'Legendary, full of tricks', cards: ['tari', 'tari', 'gangle', 'ragatha', 'pomni', 'mahito', 'smg4', 'gojo', 'happy_hop', 'daddys_hug'] },
  },
  foes: {
    bear: { name: 'Practice Bear', img: 'items/toy_bear', level: 'gentle', hearts: 15, power: 'cuddle', cards: ['tari', 'niffty', 'gangle', 'gangle', 'yuji', 'luigi', 'luigi', 'megumi', 'kinger', 'cosy_bow'] },
    vox: { name: 'Vox', img: 'visitors/head_vox_neutral', level: 'clever', hearts: 15, power: 'cuddle', cards: ['niffty', 'niffty', 'charlie', 'vaggie', 'husk', 'husk', 'alastor', 'vox', 'cosy_bow', 'cosy_bow'] },
    mahito: { name: 'Mahito', img: 'visitors/head_mahito_neutral', level: 'tricky', hearts: 14, power: 'cuddle', cards: ['yuji', 'yuji', 'megumi', 'megumi', 'toge', 'toge', 'panda', 'mahito', 'happy_hop', 'cosy_bow'] },
  },
};

export const TALK = {
  title: 'Moonlight Pillow Fight',
  intro: 'A test: no prizes, and your own cards stay as they are.',
  pickFoe: 'Who is at the sleepover?', pickDeck: 'Pick a deck to start',
  how: ['Tap a card, then a glowing lane. End turn = your friends bop whoever is across!', 'Empty lane across? They bop the hero. First hero at 0 Hearts falls asleep.',
    'Once a turn a friend may scoot: tap it, then another lane.', 'Purple number = Power, pink = Hearts. Hold a card to see it big.'],
  yourTurn: 'Your turn! Tap a card, or a friend to scoot.',
  nothing: 'Nothing left to play. Press End turn!',
  foeTurn: (name) => `${name} is thinking…`,
  foePlays: (name) => `${name} plays`, foePower: (name, power) => `${name} uses ${power}`, foeScoots: (name) => `${name}: scoot!`,
  fight: 'Pillow fight!',
  bedtime: (n) => `So late! Both heroes get sleepier: -${n} 💗`,
  round: (now, bed) => (now >= bed ? `Round ${now} · bedtime! 🌙` : bed - now === 1 ? `Round ${now} · bedtime next round 🌙` : `Round ${now} · bedtime in ${bed - now} 🌙`),
  pickLane: 'Tap a glowing lane.', pickGlow: 'Tap the glowing one.', tapAgain: 'Tap it again to play it.',
  makeRoom: 'All lanes are full: who goes to bed to make room?',
  scoot: 'Scoot: tap a glowing lane to move there.', scooted: 'Scooted already this turn.',
  noTarget: 'Nobody needs that right now.',
  used: 'Used already. It comes back next turn.',
  needs: (n) => `Needs ${n} ★.`,
  pick: { heal: 'Who gets the hearts?', boost: 'Which friend gets stronger?', sleepy: 'Which friend gets Sleepy?', swap: 'Pick two friends to swap.' },
  hintEnd: 'Hint: end your turn now.', hint: 'Hint: try the glowing one!',
  win: ['Lara wins!', 'Still wide awake. What a clever girl!'],
  lose: ['Lara needs a cuddle', 'She fell asleep first. Good try, sweetheart, nothing is lost.'],
};
