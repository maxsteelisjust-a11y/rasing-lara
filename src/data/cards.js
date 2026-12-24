// The card set (docs/CARDS.md §5, DESIGN §8) as data only; the duel rules that read it are in systems/duel.js.
// Each card: name, rarity (RARITY key), type ('friend' | 'move' | 'gift'), cost in Stars, power + heart (friends only),
//   keywords (shown bold on the card), effects (what it does in a duel: { when, kind, amount, target }, see data/duels.js), duo (its partner's id), text (one plain line),
//   art (cards/art_<id>), wave (1 = dig spots can give it, 2 = only once she has it: a friend's present or won in a battle; or when it can't be won any more, systems/cards.js), shop = in the Friend Packs (14 Commons and 6 Rares, never an Epic or a world's item).
//   How a card is found is worked out from the data (systems/cardWays.js); which page of the binder it is on: data/cardPages.js.
// RARITY: frame + gem pictures, deck limit (copies a deck may hold), spare = coins for a copy above SHINY_COPIES
//   (traded in the binder, systems/cards.js), dig = may come out of a dig spot, nameTop = its ribbon sits lower than LAYOUT.name.
// STARTER = the Starter Deck in the buried chest of the very first dig.
// LAYOUT = where things sit on the frame pictures (all four are aligned on one 487×694 canvas), in % of the card. The
//   picture is drawn over the frame's (cream-painted) window.
import { CHARACTER_CARDS } from './characterCards.js';

export const RARITY = {
  common:    { label: 'Common',    frame: 'cards/frame_common',    gem: 'cards/gem_common',    limit: 2, spare: 3,  dig: true, nameTop: 18.4 },
  rare:      { label: 'Rare',      frame: 'cards/frame_rare',      gem: 'cards/gem_rare',      limit: 2, spare: 8,  dig: true },
  epic:      { label: 'Epic',      frame: 'cards/frame_epic',      gem: 'cards/gem_epic',      limit: 1, spare: 20, dig: true },
  legendary: { label: 'Legendary', frame: 'cards/frame_legendary', gem: 'cards/gem_legendary', limit: 1, spare: 0,  dig: false },
};

/** So many copies of a Common, Rare or Epic make it shiny (looks only); copies above that are spares. A Legendary is only ever one copy and turns shiny in the Card Cup. */
export const SHINY_COPIES = 3;

export const TYPES = { friend: 'Friend', move: 'Move', gift: 'Gift' };

export const LAYOUT = {
  art:   { left: 17.8, top: 25.2, width: 62.8, height: 40.6, radius: 6 },   // the picture window
  name:  { top: 15.6 },                                                    // middle of the name ribbon
  text:  { left: 15, top: 68.6, width: 70, height: 13 },                   // the cream text box
  power: { left: 15.3, top: 87.8 },                                        // middle of the left heart
  heart: { left: 84.7, top: 87.8 },                                        // middle of the right heart
  cost:  { left: 11, top: 10 },                                            // star badge (the frames have no cost spot)
};

export const STARTER = ['tari', 'tari', 'niffty', 'niffty', 'gangle', 'gangle', 'luigi', 'megumi', 'happy_hop', 'cosy_bow'];

const SHOP = { shop: true };
const MOVES_GIFTS_AND_VISITORS = {
  // Moves + gifts (wave 1)
  happy_hop:          { name: 'Happy Hop', rarity: 'common', type: 'move', cost: 1, text: 'Give a friend +2 Power this turn.', wave: 1, ...SHOP,
    effects: [{ when: 'onPlay', kind: 'boost', power: 2, turn: true, target: 'friend' }] },
  cosy_bow:           { name: 'Cosy Bow', rarity: 'common', type: 'gift', cost: 1, text: 'Friend gets +1 Power, +2 Heart.', wave: 1, ...SHOP,
    effects: [{ when: 'onPlay', kind: 'boost', power: 1, heart: 2, target: 'friend' }] },
  warm_cuddle:        { name: 'That’s My Girl!', rarity: 'common', type: 'move', cost: 1, text: 'Heal 3 to a friend or Lara.', wave: 1, ...SHOP,
    effects: [{ when: 'onPlay', kind: 'heal', amount: 3, target: 'friendOrLara' }] },
  jingle_bell:        { name: 'Jingle Bell', rarity: 'common', type: 'gift', cost: 2, text: 'Friend gets +2 Power, +2 Heart.', wave: 1, ...SHOP,
    effects: [{ when: 'onPlay', kind: 'boost', power: 2, heart: 2, target: 'friend' }] },
  tickle_time:        { name: 'Tickle Time', rarity: 'rare', type: 'move', cost: 2, text: 'An enemy friend is Stunned, and draw 1.', wave: 1, ...SHOP,
    effects: [{ when: 'onPlay', kind: 'sleepy', target: 'enemy' }, { when: 'onPlay', kind: 'draw', amount: 1 }] },
  golden_collar:      { name: 'Golden Collar', rarity: 'rare', type: 'gift', cost: 3, text: 'Friend gets +3 Power, +3 Heart and Tough.', wave: 1, ...SHOP,
    effects: [{ when: 'onPlay', kind: 'boost', power: 3, heart: 3, word: 'Fluffy', target: 'friend' }] },
  wishing_star:       { name: 'Wishing Star', rarity: 'epic', type: 'move', cost: 4, text: 'Draw 3.', wave: 1,
    effects: [{ when: 'onPlay', kind: 'draw', amount: 3 }] },
  stolen_sack:        { name: 'Stolen Sack', rarity: 'common', type: 'move', cost: 1, text: 'Draw 1, and heal 1 to Lara. It fell off a sleigh. Honest.', wave: 1, ...SHOP,
    effects: [{ when: 'onPlay', kind: 'draw', amount: 1 }, { when: 'onPlay', kind: 'heal', amount: 1, target: 'lara' }] },
  // World items (docs/CARDS.md §14): one famous thing from each show, with its own small power. A new world brings its item too.
  gojo_blindfold:     { name: 'Gojo’s Blindfold', rarity: 'rare', type: 'gift', cost: 2, text: 'Friend gets +1 Power and Infinity: the next hit on it does nothing.', wave: 1,
    effects: [{ when: 'onPlay', kind: 'boost', power: 1, word: 'Infinity', target: 'friend' }] },
  alastor_microphone: { name: 'Alastor’s Microphone', rarity: 'rare', type: 'gift', cost: 2, text: 'Friend gets +1 Power, +1 Heart. An enemy friend is Stunned.', wave: 1,
    effects: [{ when: 'onPlay', kind: 'boost', power: 1, heart: 1, target: 'friend' }, { when: 'onPlay', kind: 'sleepy', target: 'enemy' }] },
  gangle_comedy_mask: { name: 'Gangle’s Comedy Mask', rarity: 'rare', type: 'gift', cost: 2, text: 'Friend gets +1 Power, +2 Heart. Laughing heals Lara 2.', wave: 1,
    effects: [{ when: 'onPlay', kind: 'boost', power: 1, heart: 2, target: 'friend' }, { when: 'onPlay', kind: 'heal', amount: 2, target: 'lara' }] },
  smg4_blue_cap:      { name: 'SMG4’s Blue Cap', rarity: 'rare', type: 'gift', cost: 2, text: 'Friend gets +2 Power, +1 Heart, and draw 1. “Take two!”', wave: 1,
    effects: [{ when: 'onPlay', kind: 'boost', power: 2, heart: 1, target: 'friend' }, { when: 'onPlay', kind: 'draw', amount: 1 }] },
  golden_ticket:      { name: 'Golden Ticket', rarity: 'rare', type: 'move', cost: 1, text: 'The next friend you play costs 3 less.', wave: 1,
    effects: [{ when: 'onPlay', kind: 'ticket', amount: 3 }] },
  // Legendary: never from digs or the shop.
  gojo:               { name: 'Gojo', rarity: 'legendary', type: 'friend', cost: 5, power: 6, heart: 6, keywords: ['Zoomies'], text: 'Throws a sparkly orb right away.', wave: 1 },
  moon_sprite:        { name: 'Moon Sprite', rarity: 'legendary', type: 'friend', cost: 3, power: 3, heart: 4, text: 'While in play, Lara’s hero power costs 1 less.', wave: 1,
    effects: [{ when: 'whileInPlay', kind: 'heroCost', amount: -1 }] },
  mahito:             { name: 'Mahito', rarity: 'legendary', type: 'friend', cost: 3, power: 3, heart: 4, text: 'When played: swap two enemy friends’ lanes (a prank!).', wave: 2,
    effects: [{ when: 'onPlay', kind: 'swap', target: 'enemy' }] },
  vox:                { name: 'Vox', rarity: 'legendary', type: 'friend', cost: 4, power: 3, heart: 5, text: 'When played: draw 2. “Lara Live!”', wave: 2,
    effects: [{ when: 'onPlay', kind: 'draw', amount: 2 }] },
  pomni:              { name: 'Pomni', rarity: 'legendary', type: 'friend', cost: 2, power: 1, heart: 4, keywords: ['Duo'], duo: 'jax', text: 'When played: heal 3 to a friend.', wave: 2,
    effects: [{ when: 'onPlay', kind: 'heal', amount: 3, target: 'friend' }] },
  jax:                { name: 'Jax', rarity: 'legendary', type: 'friend', cost: 3, power: 4, heart: 3, keywords: ['Duo'], duo: 'pomni', text: 'When played: an enemy friend is Stunned.', wave: 2,
    effects: [{ when: 'onPlay', kind: 'sleepy', target: 'enemy' }] },
  smg4:               { name: 'SMG4', rarity: 'legendary', type: 'friend', cost: 3, power: 2, heart: 4, text: 'When played: draw 1. A friend gets +2 Power this turn. “Take two!”', wave: 2,
    effects: [{ when: 'onPlay', kind: 'draw', amount: 1 }, { when: 'onPlay', kind: 'boost', power: 2, turn: true, target: 'friend' }] },
  pierrot:            { name: 'Pierrot', rarity: 'legendary', type: 'friend', cost: 4, power: 4, heart: 5, text: 'Start of your turn: a friend gets +1 Heart.', wave: 2,
    effects: [{ when: 'startTurn', kind: 'boost', heart: 1, target: 'friend' }] },
  grinch:             { name: 'The Grinch', rarity: 'legendary', type: 'friend', cost: 4, power: 4, heart: 4, keywords: ['Duo'], duo: 'max', text: 'When played: an enemy friend is Stunned, and draw 1. “Not in the mood.”', wave: 2,
    effects: [{ when: 'onPlay', kind: 'sleepy', target: 'enemy' }, { when: 'onPlay', kind: 'draw', amount: 1 }] },
  max:                { name: 'Max', rarity: 'legendary', type: 'friend', cost: 2, power: 2, heart: 3, keywords: ['Zoomies', 'Fluffy', 'Duo'], duo: 'grinch', text: 'Barks, never talks.', wave: 2 },
  goose_attack:       { name: 'Goose Attack', rarity: 'legendary', type: 'move', cost: 4, text: 'HONK. Every enemy friend is Stunned, and draw 1.', wave: 1,
    effects: [{ when: 'onPlay', kind: 'sleepy', target: 'allEnemies' }, { when: 'onPlay', kind: 'draw', amount: 1 }] },
  daddys_hug:         { name: 'Daddy’s Got You', rarity: 'legendary', type: 'move', cost: 5, text: 'Heal 4 to Lara and every friend you have.', wave: 2,
    effects: [{ when: 'onPlay', kind: 'heal', amount: 4, target: 'laraAndFriends' }] },
};
export const CARDS = { ...CHARACTER_CARDS, ...MOVES_GIFTS_AND_VISITORS };
for (const [id, c] of Object.entries(CARDS)) c.art ||= `cards/art_${id}`;
