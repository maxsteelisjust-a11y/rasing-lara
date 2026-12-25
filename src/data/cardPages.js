// The binder's pages, one per world (ui/binderPage.js, systems/cardPages.js): name, short (its button), cards in the order they lie there. Every live card is on exactly one page (the checker looks).
// A full page pays ECONOMY.cardPage coins per card on it, once. WAYS = how a card can be got, in a few words under a missing card (short) and in a line when it is tapped (long); which of them are true
// for a card is worked out from the data itself (systems/cardWays.js), so nothing has to be written with a new card.
export const CARD_PAGES = {
  jujutsu: { name: 'Jujutsu Kaisen', short: 'Jujutsu', cards: ['gojo_day_off', 'yuji', 'megumi', 'toge', 'panda', 'gojo_blindfold', 'nanami', 'gojo', 'mahito'] },
  hazbin:  { name: 'Hazbin Hotel', short: 'Hazbin', cards: ['niffty', 'charlie', 'husk', 'alastor_microphone', 'alastor', 'vaggie', 'vox'] },
  digital: { name: 'The Amazing Digital Circus', short: 'Digital Circus', cards: ['gangle', 'ragatha', 'kinger', 'zooble', 'gangle_comedy_mask', 'caine', 'pomni', 'jax'] },
  smg4:    { name: 'SMG4', short: 'SMG4', cards: ['tari', 'luigi', 'meggy', 'smg4_blue_cap', 'smg3', 'smg4'] },
  circus:  { name: 'The Moonlit Circus', short: 'Moonlit Circus', cards: ['ticket_master', 'golden_ticket', 'jester', 'pierrot'] },
  grinch:  { name: 'The Grinch', short: 'The Grinch', cards: ['stolen_sack', 'cindy_lou', 'grinch', 'max'] },
  lara:    { name: 'Lara’s own', short: 'Lara’s own', cards: ['happy_hop', 'cosy_bow', 'warm_cuddle', 'jingle_bell', 'tickle_time', 'golden_collar', 'wishing_star', 'moon_sprite', 'goose_attack', 'daddys_hug'] },
};

export const WAYS = {
  care:    { short: (n) => `${n} good care days`, long: (n) => `Give her ${n} good care days. The list is on her page in the Journal.` },
  cup:     { short: (cup) => `Win the ${cup}`, long: (cup) => `Win the ${cup} at the dog show, with any skill.` },
  hearts:  { short: (who, n) => `${who}, ${n} ♥`, long: (who, n) => `A present from ${who} at ${n} hearts.` },
  quest:   { short: (who) => `A quest of ${who}`, long: (who, title) => `${who}’s quest “${title}”.` },
  unmet:   { short: (n) => `A new friend${n ? `, ${n} ♥` : ''}`, long: (hint) => `From a friend Lara hasn’t met yet. ${hint}` },
  story:   { short: () => 'The circus story', long: () => 'At the end of the story of the Moonlit Circus, on its stage.' },
  shop:    { short: () => 'Friend Packs', long: () => 'In Friend Packs, one a day.' },
  battle:  { short: (who, step) => `Beat ${who}: ${step}`, long: (first, again) => [first && `Choose it for beating ${first} for the first time.`, again && `Beat ${again} once more and choose it: that prize has new cards.`].filter(Boolean).join(' ') },
  cardCup: { short: (rank) => `Card Cup: ${rank}`, long: (rank) => `Choose it for winning the ${rank} rank of the Card Cup.` },
  rematch: { short: (who) => `Beat ${who} again`, long: (list) => `Now and then for the first win of the day against ${list}.` },
  dig:     { short: () => 'Dig spots', long: () => 'With luck in a dig spot in the park.' },
  how: 'How to get it', more: 'More copies',
};

export const BINDER = {
  full: (coins) => `This page is full! Take ${coins} 🪙`, got: (coins) => `+${coins} 🪙 for a full page!`, done: 'Full page ✓',
  copies: (n) => `Lara has ${n === 1 ? 'one copy' : `${n} copies`}.`, third: 'The third copy makes it shiny ✨', shiny: 'Shiny ✨ Just for looks: it plays as before.',
  empty: 'No cards yet! Teach Lara to Dig in the training ring, then dig up the sparkly cracks in the park. The first one hides a chest…',
};
