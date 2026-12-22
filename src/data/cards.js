// The card set (docs/CARDS.md §5, DESIGN §8) as data only: no battle rules yet (those come with B1).
// Each card: name, rarity (RARITY key), type ('friend' | 'move' | 'gift'), cost in Stars, power + heart (friends only),
//   keywords (shown bold on the card), effects (for the duels later: { when, kind, amount, target }), text (one plain line),
//   art (cards/art_<id>), wave (1 = digging + binder now, 2 = arrives with duels/visitors), source = how it is found
//   (shown under a locked card in the binder).
// RARITY: frame + gem pictures, deck limit (copies a deck may hold), spare = coins for a copy above the deck limit
//   (duplicates turn into coins straight away), dig = may come out of a dig spot.
// STARTER = the Starter Deck in the buried chest of the very first dig.
// LAYOUT = where things sit on the frame pictures (all four are aligned on one 487×694 canvas), in % of the card. The
//   picture is drawn over the frame's (cream-painted) window.
import { CHARACTER_CARDS } from './characterCards.js';
import { CHRISTMAS_OFF } from './seasons.js';

export const RARITY = {
  common:    { label: 'Common',    frame: 'cards/frame_common',    gem: 'cards/gem_common',    limit: 2, spare: 3,  dig: true },
  rare:      { label: 'Rare',      frame: 'cards/frame_rare',      gem: 'cards/gem_rare',      limit: 2, spare: 8,  dig: true },
  epic:      { label: 'Epic',      frame: 'cards/frame_epic',      gem: 'cards/gem_epic',      limit: 1, spare: 20, dig: true },
  legendary: { label: 'Legendary', frame: 'cards/frame_legendary', gem: 'cards/gem_legendary', limit: 1, spare: 0,  dig: false },
};

export const TYPES = { friend: 'Friend', move: 'Move', gift: 'Gift' };

export const LAYOUT = {
  art:   { left: 17.8, top: 25.2, width: 62.8, height: 40.6, radius: 6 },   // the picture window
  name:  { top: 15.6 },                                                    // middle of the name ribbon
  text:  { left: 15, top: 68.6, width: 70, height: 13 },                   // the cream text box
  power: { left: 15.3, top: 87.8 },                                        // middle of the left heart
  heart: { left: 84.7, top: 87.8 },                                        // middle of the right heart
  cost:  { left: 11, top: 10 },                                            // star badge (the frames have no cost spot)
};

export const STARTER = ['meadow_bunny', 'meadow_bunny', 'fluttery_butterfly', 'fluttery_butterfly', 'little_hedgehog',
  'little_hedgehog', 'pond_duckling', 'garden_mouse', 'happy_hop', 'cosy_bow'];

const DIG = 'Dig spots';
const ANIMALS_AND_VISITORS = {
  // Common (wave 1)
  meadow_bunny:       { name: 'Meadow Bunny', rarity: 'common', type: 'friend', cost: 1, power: 1, heart: 2, text: 'Soft and shy.', wave: 1, source: DIG },
  fluttery_butterfly: { name: 'Fluttery Butterfly', rarity: 'common', type: 'friend', cost: 1, power: 2, heart: 1, text: 'Quick but delicate.', wave: 1, source: DIG },
  little_hedgehog:    { name: 'Little Hedgehog', rarity: 'common', type: 'friend', cost: 2, power: 1, heart: 3, keywords: ['Fluffy'], text: 'Takes 1 less when pushed.', wave: 1, source: DIG },
  pond_duckling:      { name: 'Pond Duckling', rarity: 'common', type: 'friend', cost: 2, power: 2, heart: 3, text: 'Paddles in.', wave: 1, source: DIG },
  garden_mouse:       { name: 'Garden Mouse', rarity: 'common', type: 'friend', cost: 3, power: 3, heart: 4, text: 'Nibbles through the day.', wave: 1, source: DIG },
  happy_hop:          { name: 'Happy Hop', rarity: 'common', type: 'move', cost: 1, text: 'Give a friend +2 Power this turn.', wave: 1, source: DIG,
    effects: [{ when: 'onPlay', kind: 'boost', power: 2, turn: true, target: 'friend' }] },
  cosy_bow:           { name: 'Cosy Bow', rarity: 'common', type: 'gift', cost: 1, text: 'Friend gets +1 Power, +2 Heart.', wave: 1, source: DIG,
    effects: [{ when: 'onPlay', kind: 'boost', power: 1, heart: 2, target: 'friend' }] },
  // Rare (wave 1)
  cheeky_fox:         { name: 'Cheeky Fox', rarity: 'rare', type: 'friend', cost: 3, power: 3, heart: 3, keywords: ['Zoomies'], text: 'Plays the turn it arrives.', wave: 1, source: DIG },
  wise_owl:           { name: 'Wise Owl', rarity: 'rare', type: 'friend', cost: 3, power: 2, heart: 4, text: 'When played: an enemy friend is Sleepy.', wave: 1, source: DIG,
    effects: [{ when: 'onPlay', kind: 'sleepy', target: 'enemy' }] },
  // Epic (wave 1)
  starlight_stag:     { name: 'Starlight Stag', rarity: 'epic', type: 'friend', cost: 4, power: 4, heart: 5, text: 'Start of your turn: heal 1 to every friend you have.', wave: 1, source: DIG,
    effects: [{ when: 'startTurn', kind: 'heal', amount: 1, target: 'allFriends' }] },
  // Legendary: never from digs or packs.
  gojo:               { name: 'Gojo', rarity: 'legendary', type: 'friend', cost: 5, power: 6, heart: 6, keywords: ['Zoomies'], text: 'Throws a sparkly orb right away.', wave: 1, source: 'Gojo’s friendship (4 hearts)' },
  moon_sprite:        { name: 'Moon Sprite', rarity: 'legendary', type: 'friend', cost: 3, power: 3, heart: 4, text: 'While in play, Lara’s hero power costs 1 less.', wave: 1, source: 'Win the Moon Cup' },
  mahito:             { name: 'Mahito', rarity: 'legendary', type: 'friend', cost: 3, power: 3, heart: 4, text: 'When played: swap two enemy friends’ lanes (a prank!).', wave: 2, source: 'Mahito’s friendship (4 hearts)',
    effects: [{ when: 'onPlay', kind: 'swap', target: 'enemy' }] },
  vox:                { name: 'Vox', rarity: 'legendary', type: 'friend', cost: 4, power: 3, heart: 5, text: 'When played: draw 2. “Lara Live!”', wave: 2, source: 'Vox’s friendship (4 hearts)',
    effects: [{ when: 'onPlay', kind: 'draw', amount: 2 }] },
  pomni:              { name: 'Pomni', rarity: 'legendary', type: 'friend', cost: 2, power: 1, heart: 4, keywords: ['Duo'], text: 'When played: heal 3 to a friend.', wave: 2, source: 'Pomni’s friendship (4 hearts)',
    effects: [{ when: 'onPlay', kind: 'heal', amount: 3, target: 'friend' }] },
  jax:                { name: 'Jax', rarity: 'legendary', type: 'friend', cost: 3, power: 4, heart: 3, keywords: ['Duo'], text: 'When played: an enemy friend is Sleepy.', wave: 2, source: 'Jax’s friendship (4 hearts)',
    effects: [{ when: 'onPlay', kind: 'sleepy', target: 'enemy' }] },
  smg4:               { name: 'SMG4', rarity: 'legendary', type: 'friend', cost: 3, power: 2, heart: 4, text: 'When played: draw 1. A friend gets +2 Power this turn. “Take two!”', wave: 2, source: 'SMG4’s friendship (4 hearts)',
    effects: [{ when: 'onPlay', kind: 'draw', amount: 1 }, { when: 'onPlay', kind: 'boost', power: 2, turn: true, target: 'friend' }] },
  pierrot:            { name: 'Pierrot', rarity: 'legendary', type: 'friend', cost: 4, power: 4, heart: 5, text: 'Start of your turn: a friend gets +1 Heart.', wave: 2, source: 'Pierrot’s friendship (4 hearts)',
    effects: [{ when: 'startTurn', kind: 'boost', heart: 1, target: 'friend' }] },
  grinch:             { name: 'The Grinch', rarity: 'legendary', type: 'friend', cost: 4, power: 4, heart: 4, keywords: ['Duo'], text: 'When played: an enemy friend is Sleepy, and draw 1. “Not in the mood.”', wave: 2, source: 'The Grinch’s friendship (4 hearts)', off: CHRISTMAS_OFF,
    effects: [{ when: 'onPlay', kind: 'sleepy', target: 'enemy' }, { when: 'onPlay', kind: 'draw', amount: 1 }] },
  max:                { name: 'Max', rarity: 'legendary', type: 'friend', cost: 2, power: 2, heart: 3, keywords: ['Zoomies', 'Fluffy', 'Duo'], text: 'Barks, never talks.', wave: 2, source: 'Max’s friendship (4 hearts)', off: CHRISTMAS_OFF },
  daddys_hug:         { name: 'Daddy’s Warm Hug', rarity: 'legendary', type: 'move', cost: 5, text: 'Heal 4 to Lara and every friend you have.', wave: 2, source: 'Care for Lara 7 days in a row', pending: 'the 7-day care streak quest is not built yet',
    effects: [{ when: 'onPlay', kind: 'heal', amount: 4, target: 'laraAndFriends' }] },
};
// The 17 character cards wait in data/characterCards.js, all `off` (invisible everywhere) until the owner says go.
export const CARDS = { ...ANIMALS_AND_VISITORS, ...CHARACTER_CARDS };
for (const [id, c] of Object.entries(CARDS)) c.art ||= `cards/art_${id}`;
