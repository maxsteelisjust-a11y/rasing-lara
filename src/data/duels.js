// Card duels as data (docs/CARDS.md §4, §6, §7, words §13): a card battle. The RULES numbers, what each word on a card does (WORDS), the hero
// powers, Lara's Hearts by age, how each kind of opponent thinks (LEVELS), and the test duel's decks and opponents. The engine (systems/duel.js)
// and the opponents (systems/duelAI.js) read all of this, so tuning or new cards need no engine work. Changed a number? tools/test_duel.mjs
// plays whole duels and says how long they last and who wins.
// Card effects live on the cards (data/cards.js): { when, kind, target, amount | power + heart, turn }.
//   when: 'onPlay' | 'startTurn' | 'whileInPlay'     kind + target: the KINDS and TARGETS tables in systems/duel.js
//   a Duo card names its partner: duo: '<card id>'
// Everything the player reads in a duel is in TALK. Ids keep their first names: bedtime = Sudden Death, sleepy = Stunned,
// Fluffy = Tough, cuddle = Good Girl!, nap = knocked out. MATS = the table pictures; ICONS + MARKS = the little duel pictures.

export const RULES = {
  lanes: 3, deck: 10, hand: 5,      // lanes per side, cards in a deck, most cards in the hand (extra draws wait in the deck)
  start: [3, 4],                    // cards to begin with: the side that goes first, the other side
  draw: 1,                          // cards drawn at the start of every turn
  firstStars: 2, stars: 6,          // Stars on turn 1, then one more every turn up to this
  lateStar: 1,                      // extra Stars on turn 1 for the side that goes second (without it the first side wins 8 in 10 equal duels)
  overtime: 3,                      // the word Overtime counts the rounds after this one
  bedtime: 6,                       // Sudden Death: from this round on both heroes lose 1 Heart a round, then 2, then 3… so no duel drags on
  tieWinner: 0,                     // both knocked out in the same moment: side 0 = Lara wins
};

// Table mats: the picture under a duel. Looks only, never rules; the choice is saved (settings.duelMat).
// free = always Lara's; win = beating any one of these visitors (the mat's world) wins it. The test duel offers them all; a real battle only the ones won (systems/battles.js).
export const MATS = {
  quilt:   { name: 'Cosy quilt', img: 'mats/quilt', thumb: 'mats/quilt_thumb', free: true },
  blossom: { name: 'Blossom yard', img: 'mats/blossom', thumb: 'mats/blossom_thumb', world: 'Jujutsu Kaisen', win: ['gojo', 'mahito'] },
  hotel:   { name: 'Hotel lounge', img: 'mats/hotel', thumb: 'mats/hotel_thumb', world: 'Hazbin Hotel', win: ['vox'] },
  circus:  { name: 'Big top', img: 'mats/circus', thumb: 'mats/circus_thumb', world: 'Digital Circus', win: ['pomni', 'jax'] },
  studio:  { name: 'Edit studio', img: 'mats/studio', thumb: 'mats/studio_thumb', world: 'SMG4', win: ['smg4'] },
};

export const ICONS = {
  power: 'ui/duel_power', heart: 'ui/duel_heart', star: 'ui/duel_star', starEmpty: 'ui/duel_star_empty', moon: 'ui/duel_moon', hint: 'ui/duel_hint',
  scoot: 'ui/duel_scoot', bedtime: 'ui/duel_bedtime', sleepy: 'ui/duel_sleepy', zoomies: 'ui/duel_zoomies', fluffy: 'ui/duel_fluffy', pop: 'ui/duel_pop',
  duo: 'ui/duel_duo', gift: 'ui/duel_gift',
};
/** A sign written in a duel line or word is drawn with its picture (ICONS key). */
export const MARKS = { '💗': 'heart', '★': 'star', '🌙': 'bedtime', '💤': 'sleepy', '💨': 'zoomies', '☁️': 'fluffy', '🐾': 'power', '💡': 'hint', '🔁': 'scoot', '💞': 'duo', '🎀': 'gift' };

/** name = what Daddy reads, when it differs from the id. dash = hits the hero on arrival, whoever stands across; soften = takes this much less from a hit
 *  (never below 1); duo = extra Power beside its partner; block = the next hit does nothing, then the word is used up; late = extra Power for every round after RULES.overtime. */
export const WORDS = {
  Zoomies: { dash: true, icon: '💨', says: 'on arrival it runs past everyone and hits the hero' },
  Fluffy: { name: 'Tough', soften: 1, icon: '☁️', says: 'takes 1 less when hit' },
  Infinity: { block: 1, icon: '🌀', says: 'the next hit on it does nothing' },
  Duo: { duo: 1, icon: '💞', says: '+1 Power while its partner is in play' },
  Overtime: { late: 1, icon: '⏰', says: '+1 Power for every round after the third' },
};

export const POWERS = {
  cuddle: { name: 'Good Girl!', foeName: 'a pep talk', img: 'ui/icon_cuddle', cost: 1, text: 'Heal 2 to a friend or Lara.', effects: [{ when: 'onPlay', kind: 'heal', amount: 2, target: 'friendOrLara' }] },
  moon: { name: 'Moon Energy', learn: { friend: 'gojo', hearts: 6 }, img: 'ui/duel_moon', cost: 2, text: 'A friend gets +1 Power and +1 Heart.', effects: [{ when: 'onPlay', kind: 'boost', power: 1, heart: 1, target: 'friend' }] },
};

export const LARA_HEARTS = { egg: 15, puppy: 15, young: 16, grown: 18, awakened: 18 };

/** How an opponent thinks (see systems/duelAI.js): deep, wide, slip. BEST = the Hint button's head. */
export const LEVELS = {
  gentle: { label: 'Gentle', deep: 2, wide: 1, slip: 0.6 },
  clever: { label: 'Clever', deep: 4, wide: 1, slip: 0.2 },
  tricky: { label: 'Tricky', deep: 5, wide: 3, slip: 0.1 },
};
export const BEST = { deep: 5, wide: 3, slip: 0 };
/** Bad luck against the same friend on the same step: losses in a row → so many Hearts fewer for them, until Daddy wins. Shown on the page before the battle; prizes stay the same. */
export const EASIER = { 2: 2, 3: 3 };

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
  title: 'Card Battle',
  intro: 'A test: no prizes, and your own cards stay as they are.',
  pickFoe: 'Who do you want to battle?', pickDeck: 'Pick a deck to start',
  how: ['Tap a card, then a glowing lane. End turn = your friends attack across!', 'Empty lane across? They hit the hero. A hero at 0 Hearts is knocked out.',
    'Once a turn a friend may scoot: tap it, then another lane.', 'The number on 🐾 is Power, on 💗 Hearts. Hold a card to see it big.'],
  turn: (name) => `${name}’s turn`,
  endTurn: 'End turn', firstHand: 'Your first hand', firstAsk: 'Swap any?', firstHow: 'Tap the cards you want to swap for others. Only now, once a battle.',
  keepAll: 'Keep all', swapCards: (n) => `Swap ${n}`,
  yourTurn: 'Your turn!', yourTurnHow: 'Your turn! Tap a card, or a friend to scoot.',
  nothing: 'Nothing left to play. Press End turn!',
  foeTurn: (name) => `${name} is thinking…`,
  trick: { steal: 'Steal a card', back: 'Take it back' }, loud: 'The audience picked this lane!', stole: (who, card) => `${who} steals ${card}!`, tookBack: (who) => `${who}: Take two!`,
  foePlays: (name) => `${name} plays`, foePower: (name, power) => `${name} uses ${power}`, foeScoots: (name) => `${name}: scoot!`,
  fight: 'Battle!',
  knockedOut: 'knocked out!', blocked: 'Nope!',
  bedtime: (n) => `Sudden Death! Both heroes lose ${n} 💗`,
  round: (now, late) => (now >= late ? `Round ${now} · Sudden Death! 🌙` : late - now === 1 ? `Round ${now} · Sudden Death next 🌙` : `Round ${now} · Sudden Death in ${late - now} 🌙`),
  roundShort: (now, late) => (now >= late ? `Round ${now} · 🌙!` : `Round ${now} · 🌙 in ${late - now}`),
  pickLane: 'Tap a glowing lane.', pickGlow: 'Tap the glowing one.', tapAgain: 'Tap it again to play it.',
  makeRoom: 'All lanes are full: who leaves to make room?',
  scoot: '🔁 Scoot: tap a glowing lane to move there.', scooted: 'Scooted already this turn.',
  noTarget: 'Nobody needs that right now.',
  used: 'Used already. It comes back next turn.',
  needs: (n) => `Needs ${n} ★.`,
  pick: { heal: 'Who gets the hearts?', boost: 'Which friend gets stronger?', sleepy: 'Which friend gets Stunned?', mimic: 'Whose Power gets copied?', swap: 'Pick two friends to swap.' },
  hintEnd: 'Hint: end your turn now.', hint: 'Hint: try the glowing one!',
  mat: 'Table mat', matFree: 'free', matTest: 'All open in this test. Later you win them from their world.',
  win: 'Lara wins!', lose: 'Knocked out!',
  leave: 'Tap ✕ again to run along home. Nothing is lost.',
};

/** The pages around a battle (ui/duelMenu.js, ui/battlePage.js). */
export const MENU = {
  level: 'How hard?', stepLocked: 'win the step before',
  deck: 'Lara’s deck', deckNote: (n, auto, lent) => (lent ? `${n} cards + ${lent} lent` : auto ? '✨ auto' : `${n} cards`),
  mat: 'Table mat', matHow: (names) => `beat ${names}`,
  care: (n) => `Lara is well looked after: +${n} 💗 to start`, careLow: (need, n) => `${need} is low. Look after her first for +${n} 💗`,
  easier: (n) => `Easier today: ${n} 💗 less`, start: 'Battle!', again: 'Rematch', retry: 'Try again', change: 'Change deck or level', done: 'Done', lesson: 'Start the lesson', skip: 'I know this, skip it',
  coins: (n) => `+${n} 🪙`, friend: (name) => `💗 Closer to ${name}`, step: (label) => `${label} beaten!`, next: (label) => `Next step: ${label}!`,
  firstWin: 'First win here: choose one of these 🃏', pick: '🃏 Choose a card', card: '🃏 a card',
  rule: 'the same for both',
  rematch: (left, won) => (won ? 'Won here today already. Another win gives a few coins.' : left ? 'The first win of the day may bring a card 🃏' : 'No more cards from rematches today. Wins still give coins.'),
  newPrize: 'New cards here! Win again and choose one 🃏',
  matWon: (name) => `New table mat: ${name}!`, useMat: 'Put it on the table', matUsed: 'On the table ✓',
  lessonDone: 'Lesson done! Friends with 2 hearts can be battled now.',
  blocked: {
    meet: 'Not met yet', lesson: 'After Gojo’s lesson', hearts: (now, need) => `Needs ${need} ♥ (now ${now})`,
    lessonDay: (day) => `From day ${day}`, lessonSoon: '(Gojo’s card lesson starts tomorrow.)',
    lessonLine: '(Gojo teaches card battles first. Find him in the park, or in the Journal: Cards, Battle.)', heartsLine: (need) => `(Card battles open at ${need} hearts. Chat, play and bring gifts!)`,
  },
  noGojo: 'Gojo teaches card battles, but Lara hasn’t met him yet. Train her in the park: somebody has opinions about lessons…',
};

// One useful line after a lost battle, from what really happened (systems/duelTip.js).
export const AFTER = {
  lanes: (n) => `${n > 1 ? `${n === 2 ? 'Two' : 'Three'} lanes were` : 'One lane was'} empty at the end. Hits there land on Lara.`,
  stars: (n) => `${n} ★ were left over, with cards in her hand they could have paid for.`,
  heal: (n) => `“${POWERS.cuddle.name}” was ready ${n} times and not used. It heals 2 💗.`,
  bedtime: 'Sudden Death decided it. An empty lane across is the quickest way to win before it.',
};

// Daddy cheers Lara on her big moments: a small bubble that never holds the duel up, at most one a turn.
//   ko = she knocks out an enemy friend · hit = a hit of `bigHit` or more on the other hero · legend = she plays a Legendary card
//   low = her turn starts with `near` Hearts or fewer · brave = her turn starts after a big hit (low + brave: once a battle each)
//   win / lose = on the last page
export const CHEER = {
  who: 'Daddy', bigHit: 3, near: 5, ms: 1700,
  ko: ['Good girl!', 'Look at you go!', 'Best girl!', 'Got ’em! Good girl!'],
  hit: ['Big hit! Good girl!', 'That’s my girl!', 'Wow, Lara!'],
  legend: ['Ooh, clever girl!', 'Great pick, Lara!'],
  low: ['You’ve got this, sweetheart!', 'Don’t give up, my brave girl!', 'I believe in you, Lara!'],
  brave: ['Shake it off, sweetheart!', 'Ignore them. Show them!', 'Chin up, good girl!'],
  win: ['That’s my girl! I’m so proud of you.', 'Good girl! Who’s the best? You are!', 'You did it! What a clever little fighter.'],
  lose: ['Still my good girl. Nothing is lost, sweetheart.', 'You were so brave. Come here, cuddle first.', 'Doesn’t matter one bit. I’m proud of you.'],
};
