// How a found card turns over (ui/cardReveal.js, docs/CARDS.md §14): the rarer, the longer the wait and the bigger the show. And the Friend Pack's pictures and words.
//   tint = light round the card (it already glows while the card is face down, so the colour gives a hint) · wait = ms face down · flip = ms of the turn · turns = extra whole turns
//   tremble = the card shakes before it turns · rays = slow light rays behind it · shine = how often a gleam runs over it · flash = the screen lights up as it turns
//   bits = bursts of little things: [pictures or signs, how many, 'burst'], one after the other (as in data/cardMoments.js) · fall = things raining over the screen
export const REVEAL = {
  common:    { tint: '#cfe8bf', wait: 350, flip: 550, turns: 0, shine: 0, bits: [[['particles/px_sparkle_1'], 5, 'burst']] },
  rare:      { tint: '#a9d4ff', wait: 550, flip: 700, turns: 0, shine: 1, bits: [[['particles/px_sparkle_1', 'particles/px_sparkle_3'], 9, 'burst']] },
  epic:      { tint: '#cfa6f5', wait: 950, flip: 850, turns: 1, shine: 2, tremble: true, rays: true, flash: true, bits: [[['particles/px_sparkle_3', 'particles/px_moon'], 11, 'burst'], [['particles/px_star'], 7, 'burst']] },
  legendary: { tint: '#ffd766', wait: 1500, flip: 1200, turns: 2, shine: 3, tremble: true, rays: true, flash: true,
    bits: [[['particles/px_star', 'particles/px_sparkle_1'], 13, 'burst'], [['particles/px_hearts_1', 'particles/px_star'], 9, 'burst'], [['particles/px_sparkle_3'], 9, 'burst']],
    fall: [['particles/px_star', '🌹', 'particles/px_moon', '🎀'], 12, 'rain'] },
};

export const PACK = {
  name: 'Friend Pack', closed: 'cards/friend_pack', open: 'cards/friend_pack_open', tearMs: 420, waitMs: 750,
  what: (p) => `${p.cards} different cards. About every second pack holds a Rare, and what Lara doesn’t have yet comes more often.`,
  range: (sold, all) => `${sold} of the ${all} cards are sold here: all 12 Commons and 6 Rares`,
  rest: 'The best ones are won in battles, dug up, or come from friends.',
  buy: (n) => `Open one · ${n} 🪙`, done: 'Done',
  left: (n) => (n ? 'One pack a day' : 'Today’s pack is open. A new one tomorrow!'),
  coins: (have) => `You have ${have} 🪙`, poor: 'Not enough coins yet',
  sold: 'Sold out, for good!', soldNote: 'Lara has every shop card, as many as a deck can use. The shopkeeper is very proud of you two. 🎀',
  ready: 'A Friend Pack!', tap: 'Tap the pack to open it', got: 'Lara’s new cards!',
};
// A card to choose (systems/prizes.js, ui/cardPick.js). title / note by why; {who} = the friend who was beaten, {step} = which step, {rank} = which rank of the Card Cup.
export const PICK = {
  take: 'Take this one', later: 'Decide later', waiting: (n) => (n === 1 ? 'A card to choose!' : `${n} cards to choose!`), tap: 'Tap a card to look at it',
  why: {
    promise: { title: 'An Epic for Lara!', note: 'The old packs promised one. A promise is a promise.' },
    step: { title: '{who}: {step} beaten!', note: 'Choose one card for Lara.' },
    cup: { title: 'Card Cup, {rank} rank!', note: 'Choose any of these for Lara.' },
    shiny: { title: 'Make one shiny!', note: 'One of her Legendaries starts to sparkle. Looks only: it plays as before.' },
    care: { title: 'Seven good care days!', note: 'Fed, washed, played with, petted. For the best Daddy.' },
  },
};
export const SPARE = {
  all: (copies, coins) => `Trade ${copies} spare ${copies === 1 ? 'copy' : 'copies'} for ${coins} 🪙`,
  one: (copies, coins) => `Trade ${copies === 1 ? 'the spare copy' : `${copies} spare copies`} · +${coins} 🪙`,
  hint: 'A spare is a copy no deck can use. Trading one never weakens a deck.',
  found: (coins) => `A spare copy: worth ${coins} 🪙 in the binder`,
  done: (coins) => `+${coins} 🪙 for the spare copies`,
  shiny: 'It sparkles! A shiny card, just for looks ✨',
};
