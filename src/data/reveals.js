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
  what: (p) => `${p.cards} different cards, at least one Rare or better.`,
  odds: (p) => `Each card: ${Object.entries(p.odds).map(([r, n]) => `${r[0].toUpperCase()}${r.slice(1)} ${n}%`).join(' · ')}. Legendary friends never come from packs.`,
  epic: (n) => (n === 1 ? 'The next pack has a sure Epic!' : `A sure Epic in ${n} packs`),
  buy: (n) => `Open one · ${n} 🪙`, more: (n) => `Another pack · ${n} 🪙`, done: 'Done',
  left: (n) => (n ? `${n} left today` : 'No packs left today. More tomorrow!'),
  coins: (have) => `You have ${have} 🪙`, poor: 'Not enough coins yet',
  ready: 'A Friend Pack!', tap: 'Tap the pack to open it', got: 'Lara’s new cards!',
};
export const SPARE = {
  all: (copies, coins) => `Trade ${copies} spare ${copies === 1 ? 'copy' : 'copies'} for ${coins} 🪙`,
  one: (copies, coins) => `Trade ${copies === 1 ? 'the spare copy' : `${copies} spare copies`} · +${coins} 🪙`,
  hint: 'A spare is a copy no deck can use. Trading one never weakens a deck.',
  found: (coins) => `A spare copy: worth ${coins} 🪙 in the binder`,
  done: (coins) => `+${coins} 🪙 for the spare copies`,
};
