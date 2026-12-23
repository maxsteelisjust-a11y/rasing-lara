// Toys in the toy basket: picture, which games each is good for, and how play changes Lara.
// size  = share of Lara's height when she carries it or it lies on the floor.
// play  = games offered in the toy sheet ('fetch' = Daddy throws, she brings it back; 'tug' = swipe to pull).
// pending = a reward that has no source yet (the quest is not written): the checker lists it as waiting instead of failing; remove it when the source exists.
// earn  = not in a new game's basket: it comes with its quest (saves from before keep what they had).
// plush = lives on a plush pad instead of in the basket; spot = which pad; quest = the quest reward that unlocks it.
// uses  = 'play' (basket games) and 'place' (a plush on its shelf pad). off: true = finished but invisible (docs/CONTENT_RULES.md).
// stock = 'bow': sold at the town's Bow Shop for `price` coins (not owned in a new game).
// love  = how fond she is of it at the start; her favourite is the toy she loves most, and it changes
//         slowly as she plays (PLAY.*.love is added each game). squeak = squeaks when she pounces on it.
import { CHRISTMAS_OFF } from './seasons.js';

export const TOYS = {
  ball:  { name: 'Moon ball',    img: 'items/toy_ball',  size: 0.2,  uses: ['play'], play: ['fetch'],        love: 6 },
  rope:  { name: 'Rope',         img: 'items/toy_rope',  size: 0.34, uses: ['play'], play: ['tug', 'fetch'], love: 4 },
  bunny: { name: 'Bunny',        img: 'items/toy_bunny', size: 0.27, uses: ['play'], play: ['fetch', 'tug'], love: 5 },
  duck:  { name: 'Squeaky duck', img: 'items/toy_duck',  size: 0.24, uses: ['play'], play: ['fetch'],        love: 3, squeak: true },
  star:  { name: 'Star pillow',  img: 'items/toy_star',  size: 0.26, uses: ['play'], play: ['fetch', 'tug'], love: 2 },
  bear:  { name: 'Teddy',        img: 'items/toy_bear',  size: 0.28, uses: ['play'], play: ['tug'],          love: 2 },

  // The Bow Shop's toys (docs/TOWN_PLAN.md §6).
  toy_croissant: { name: 'Croissant squeaker', img: 'items/toy_croissant_squeaker', size: 0.24, uses: ['play'], play: ['fetch'],        love: 3, squeak: true, price: 90,  stock: 'bow' },
  toy_ramen:     { name: 'Ramen tug-noodle',   img: 'items/toy_ramen_tug_noodle',   size: 0.32, uses: ['play'], play: ['tug', 'fetch'], love: 3,               price: 110, stock: 'bow' },
  toy_pizza:     { name: 'Pizza frisbee',      img: 'items/toy_pizza_frisbee',      size: 0.3,  uses: ['play'], play: ['fetch'],        love: 3,               price: 120, stock: 'bow' },
  toy_goose:     { name: 'Honking goose',      img: 'items/toy_honking_goose',      size: 0.28, uses: ['play'], play: ['fetch', 'tug'], love: 3, squeak: true, price: 160, stock: 'bow' },

  // Plushies sit on their pads of the lounge plush display (furniture.js pads[spot]) and are quest rewards:
  // `quest` = the quest that gives it; earn = not owned in a new game (state.js).
  plush_gojo:    { name: 'Gojo plush',    img: 'visitors/gojoPlush',    size: 0.3,  uses: ['play', 'place'], play: ['fetch', 'tug'], love: 5, plush: true, spot: 0, quest: 'gojo_friend', earn: true },
  plush_duo:     { name: 'Pomni & Jax',   img: 'visitors/duoPlush',     size: 0.3,  uses: ['play', 'place'], play: ['fetch', 'tug'], love: 4, plush: true, spot: 1, quest: 'jax_snack', earn: true },
  plush_mahito:  { name: 'Mahito plush',  img: 'visitors/mahitoPlush',  size: 0.3,  uses: ['play', 'place'], play: ['fetch', 'tug'], love: 3, plush: true, spot: 2, quest: 'mahito_friend', earn: true },
  plush_pierrot: { name: 'Pierrot plush', img: 'visitors/pierrotPlush', size: 0.32, uses: ['play', 'place'], play: ['fetch', 'tug'], love: 3, plush: true, spot: 3, quest: 'pierrot_friend', earn: true },
  // SMG4's plush has no pad yet (the shelf has five): it lives in the basket until the shelf gets a sixth pad.
  plush_smg4:    { name: 'SMG4 plush',    img: 'visitors/smg4Plush',    size: 0.3,  uses: ['play'], play: ['fetch', 'tug'], love: 3, quest: 'smg4_props', earn: true },
  // The Grinch + Max plush (reward of the quest "Max's treat"). PLACEHOLDER picture: no plush art yet; lives in the basket like SMG4's.
  plush_grinch:  { name: 'Grinch & Max plush', img: 'visitors/grinchMaxPlush', size: 0.3, uses: ['play'], play: ['fetch', 'tug'], love: 3, quest: 'grinch_treat', off: CHRISTMAS_OFF },
  plush_vox:     { name: 'Vox plush',     img: 'visitors/voxPlush',     size: 0.3,  uses: ['play', 'place'], play: ['fetch', 'tug'], love: 2, plush: true, spot: 4, quest: 'vox_friend', earn: true },
};

// Needs gained per game and how much fonder she gets of the toy. pulls = swipes to win a tug.
// energyMin = too tired to play below this. returnMs = a toy left on the floor hops back into the basket.
export const PLAY = {
  solo:  { gain: { fun: 6 }, love: 1 },
  fetch: { gain: { fun: 12, affection: 4 }, love: 3 },
  tug:   { gain: { fun: 14, affection: 5 }, love: 3, pulls: 8 },
  energyMin: 15,
  returnMs: 9000,
  // Fetch aiming: she waits holding the toy; Daddy holds the floor to aim and lets go to throw.
  // waitMs = how long before she nags while waiting, holdMs = how long a held aim before she nags,
  // giveUpMs = how long she waits before putting the toy down.
  aim: { waitMs: 8000, holdMs: 3500, giveUpMs: 30000 },
};
