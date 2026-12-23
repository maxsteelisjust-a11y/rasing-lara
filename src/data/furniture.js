// Every piece of furniture that can stand in a room slot (rooms.js lists each room's slots).
// Adding a new carpet = one picture + one line here, no code.
// slot   = which kind of slot it fits (SLOT_TYPES; flat = laid on the floor like a carpet; fills = the need a bowl
//          tops up, see systems/bowls.js). img = picture. empty = picture when used up (bowls).
// states = other pictures for the same piece ({ on: '…' } lamp lit, { open: '…' } fridge door open); they keep
//          the piece's size. origin = { state: x } where the piece's middle is in that picture (0..1), for
//          pictures that grow to one side (the open fridge door). wall = hangs on the wall (no floor shadow).
// size   = how tall it is next to Lara standing at the same spot (2.5 = two and a half Laras tall).
//          Carpets use the slot's width instead (they are flattened to the floor, never resized by hand).
// sleep  = (beds) where she curls up: [x, y] as a share of the bed's width / height, measured from
//          the middle of its bottom edge (y goes up). shadow = soft shadow width as a share of the picture.
// unlock = how Daddy gets it: { start: true } | { shop: coins } | { friend: 'Gojo', level: 2 } | { cup: true } (a dog-show prize, data/cups.js) |
//          { quest: 'id' } | { explore: 'meadow' } | { visitor: id, hearts } (that friend's present, systems/presents.js). For testing, every piece starts owned (state.js), except
//          { shop } (the town's Bow Shop sells those) and { visitor }.
// stock  = 'bow': new with the town (no older save is given it for free).
// SLOT_TYPES once = one piece stands in one slot at a time (choosing it here takes it away there) and the slot may stay empty.
import { CHRISTMAS_OFF } from './seasons.js';
import { VISITORS } from './visitors.js';

export const SLOT_TYPES = {
  bed:        { label: 'Bed',        icon: '🛏️' },
  carpet:     { label: 'Carpet',     icon: '🧶', flat: true },
  food_bowl:  { label: 'Food bowl',  icon: '🍖', fills: 'hunger' },
  water_bowl: { label: 'Water bowl', icon: '💧', fills: 'thirst' },
  toy_basket: { label: 'Toy basket', icon: '🧺' },
  plush_shelf: { label: 'Plush display', icon: '🎀' },
  card_binder: { label: 'Card binder', icon: '🃏' },
  sofa:       { label: 'Sofa',       icon: '🛋️' },
  tv:         { label: 'TV',         icon: '📺' },
  lamp:       { label: 'Lamp',       icon: '💡' },
  wall_art:   { label: 'Wall art',   icon: '🖼️' },
  fridge:     { label: 'Fridge',     icon: '🧊' },
  stove:      { label: 'Stove',      icon: '🍳' },
  table:      { label: 'Table',      icon: '🍽️' },
  stool:      { label: 'Stool',      icon: '🪑' },
  mat:        { label: 'Floor mat',  icon: '🌼', flat: true },
  tub:        { label: 'Bathtub',    icon: '🛁' },
  toilet:     { label: 'Toilet',     icon: '🚽' },
  tree:       { label: 'Christmas tree', icon: '🎄' },
  train_mat:  { label: 'Training mat', icon: '🏅', flat: true },
  training:   { label: 'Training kit', icon: '🚧' },
  burrow:     { label: 'Prank Burrow', icon: '🕳️' },
  friend:     { label: 'Friends’ corner', icon: '💝', once: true },
};

export const FURNITURE = {
  // Beds. Angled dens are about 1.5× Lara tall; the soft round beds are low (size = height next to Lara).
  den_rose:     { name: 'Rose cage',          slot: 'bed', img: 'furniture/den_rose',      size: 1.55,  sleep: [-0.05, 0.12], unlock: { start: true } },
  den_cream:    { name: 'Cream canopy',       slot: 'bed', img: 'furniture/den_cream',     size: 1.55, sleep: [0, 0.14],     unlock: { shop: 120 } },
  den_lilac:    { name: 'Moon nest',          slot: 'bed', img: 'furniture/den_lilac',     size: 1.45, sleep: [0.02, 0.14],  unlock: { friend: 'Gojo', level: 2 } },
  den_crate:    { name: 'Fairy floral crate', slot: 'bed', img: 'furniture/den_crate',     size: 1.15,  sleep: [-0.08, 0.16], unlock: { shop: 200 } },
  bed_rosebud:  { name: 'Rosebud nest',       slot: 'bed', img: 'furniture/bed_rosebud',   size: 0.95, sleep: [0, 0.3],      unlock: { shop: 90 } },
  bed_cloud:    { name: 'Sweet dreams cloud', slot: 'bed', img: 'furniture/bed_cloud',     size: 1.0,  sleep: [0, 0.3],      unlock: { shop: 110 } },
  bed_bunny:    { name: 'Bunny cuddle bed',   slot: 'bed', img: 'furniture/bed_bunny',     size: 1.0,  sleep: [0, 0.3],      unlock: { friend: 'Pomni', level: 2 } },
  bed_strawberry: { name: 'Strawberry shortcake', slot: 'bed', img: 'furniture/bed_strawberry', size: 1.0, sleep: [0, 0.3],   unlock: { shop: 140 } },
  bed_seashell: { name: 'Pearl seashell',     slot: 'bed', img: 'furniture/bed_seashell',  size: 1.0,  sleep: [0, 0.3],      unlock: { explore: 'lake' } },
  bed_teddy:    { name: 'Teddy cuddle bed',   slot: 'bed', img: 'furniture/bed_teddy',     size: 1.0,  sleep: [0, 0.3],      unlock: { cup: true } },
  bed_bread_loaf: { name: 'Bread-loaf bed',   slot: 'bed', img: 'furniture/bed_bread_loaf', size: 1.0, sleep: [0, 0.3],      unlock: { shop: 380 }, stock: 'bow' },

  carpet_rose:  { name: 'Rose paw rug',   slot: 'carpet', img: 'furniture/carpet_rose',  unlock: { start: true } },
  carpet_cream: { name: 'Cream bow rug',  slot: 'carpet', img: 'furniture/carpet_cream', unlock: { shop: 60 } },
  carpet_lilac: { name: 'Lilac moon rug', slot: 'carpet', img: 'furniture/carpet_lilac', unlock: { explore: 'meadow' } },

  food_bowl_rose:  { name: 'Rose paw bowl',  slot: 'food_bowl', img: 'furniture/food_bowl_rose',  empty: 'furniture/food_bowl_rose_empty',  size: 0.25, unlock: { start: true } },
  food_bowl_cream: { name: 'Cream rose bowl', slot: 'food_bowl', img: 'furniture/food_bowl_cream', empty: 'furniture/food_bowl_cream_empty', size: 0.25, unlock: { shop: 30 } },
  food_bowl_lilac: { name: 'Moon bowl',       slot: 'food_bowl', img: 'furniture/food_bowl_lilac', empty: 'furniture/food_bowl_lilac_empty', size: 0.25, unlock: { cup: true } },
  food_bowl_noodle: { name: 'Noodle bowl',    slot: 'food_bowl', img: 'furniture/food_bowl_noodle', empty: 'furniture/food_bowl_noodle_empty', size: 0.27, unlock: { shop: 140 }, stock: 'bow' },

  water_bowl_rose:  { name: 'Rose paw water',  slot: 'water_bowl', img: 'furniture/water_bowl_rose',  empty: 'furniture/water_bowl_rose_empty',  size: 0.25, unlock: { start: true } },
  water_bowl_cream: { name: 'Cream rose water', slot: 'water_bowl', img: 'furniture/water_bowl_cream', empty: 'furniture/water_bowl_cream_empty', size: 0.25, unlock: { shop: 30 } },
  water_bowl_lilac: { name: 'Moon water',       slot: 'water_bowl', img: 'furniture/water_bowl_lilac', empty: 'furniture/water_bowl_lilac_empty', size: 0.25, unlock: { cup: true } },

  basket_rose:  { name: 'Rose basket',  slot: 'toy_basket', img: 'furniture/basket_rose',  size: 0.8, unlock: { start: true } },
  basket_cream: { name: 'Cream basket', slot: 'toy_basket', img: 'furniture/basket_cream', size: 0.8, unlock: { shop: 80 } },
  basket_lilac: { name: 'Moon basket',  slot: 'toy_basket', img: 'furniture/basket_lilac', size: 0.8, unlock: { friend: 'Pomni', level: 1 } },

  // Plush display (lounge, the collection area): pads = where each plush sits, as [x, y] shares of the picture
  // (from its top-left). Plush n (toys.js `spot`) sits on pad n; the shelf is drawn behind them.
  plush_shelf_rose:  { name: 'Rose plush shelf', slot: 'plush_shelf', img: 'furniture/plush_shelf', size: 0.95, unlock: { start: true },
    pads: [[0.284, 0.46], [0.546, 0.467], [0.808, 0.47], [0.33, 0.715], [0.707, 0.706]] },
  // Tall pink-lilac rose bookcase: one plush per board, two on the bottom one.
  plush_shelf_lilac: { name: 'Rose bookcase', slot: 'plush_shelf', img: 'furniture/plush_shelf_lilac', size: 1.7, unlock: { shop: 150 },
    pads: [[0.5, 0.35], [0.5, 0.53], [0.5, 0.715], [0.36, 0.9], [0.64, 0.9]] },

  // Lounge sofa and TV (just for looks for now).
  sofa_lilac: { name: 'Paw cushion sofa', slot: 'sofa', img: 'furniture/lounge_sofa', size: 1.0, unlock: { start: true } },
  tv_rose:    { name: 'Bow TV',           slot: 'tv',   img: 'furniture/lounge_tv',   states: { vox: 'furniture/lounge_tv_vox' }, size: 0.95, unlock: { start: true } },   // vox = Vox on screen (his meeting)
  burrow_prank: { name: 'Prank Burrow', slot: 'burrow', img: 'furniture/prank_burrow', size: 0.85, unlock: { start: true } },   // Mahito's home in the park

  // Card binder (leans on the sofa): opens when the card game exists (§8).
  binder_moon: { name: 'Moon card binder', slot: 'card_binder', img: 'furniture/card_binder', size: 0.5, unlock: { start: true } },

  // Bedside lamps: lit at night by themselves, tap to switch. glow = where the light sits ([x, y] of the picture).
  lamp_rose:  { name: 'Rose petal lamp', slot: 'lamp', img: 'furniture/lamp_rose_off',  states: { on: 'furniture/lamp_rose_on' },  size: 0.95, glow: [0.5, 0.28], unlock: { start: true } },
  lamp_cream: { name: 'Cream lace lamp', slot: 'lamp', img: 'furniture/lamp_cream_off', states: { on: 'furniture/lamp_cream_on' }, size: 0.95, glow: [0.5, 0.3],  unlock: { shop: 90 } },
  lamp_moon:  { name: 'Crescent lamp',   slot: 'lamp', img: 'furniture/lamp_moon_off',  states: { on: 'furniture/lamp_moon_on' },  size: 0.95, glow: [0.55, 0.3], unlock: { explore: 'woods' } },

  // Bedroom wall art (hangs on the wall; size = height next to Lara at the back of the room).
  bedroom_art_moon:  { name: 'Moon frame',  slot: 'wall_art', img: 'furniture/bedroom_art_moon',  size: 0.52, wall: true, unlock: { start: true } },
  bedroom_art_roses: { name: 'Rose cloud',  slot: 'wall_art', img: 'furniture/bedroom_art_roses', size: 0.5, wall: true, unlock: { shop: 70 } },
  bedroom_art_paw:   { name: 'Paw hoop',    slot: 'wall_art', img: 'furniture/bedroom_art_paw',   size: 0.55, wall: true, unlock: { friend: 'Pomni', level: 1 } },
  bakery_wall_art:   { name: 'Bakery picture', slot: 'wall_art', img: 'furniture/bakery_wall_art', size: 0.5, wall: true, unlock: { shop: 160 }, stock: 'bow' },

  // Kitchen (DESIGN §4.8): tap the fridge for the Market, the stove or table for the food menu.
  fridge_rose: { name: 'Rose fridge', slot: 'fridge', img: 'furniture/fridge_closed', states: { open: 'furniture/fridge_open' },
    origin: { open: 0.31 }, size: 1.75, unlock: { start: true } },
  stove_cream: { name: 'Cream stove', slot: 'stove', img: 'furniture/stove_off', states: { lit: 'furniture/stove_lit' }, size: 1.3, unlock: { start: true } },
  kitchen_table: { name: 'Lace table', slot: 'table', img: 'furniture/kitchen_table', size: 0.8, unlock: { start: true } },
  stool_sage:  { name: 'Sage stool', slot: 'stool', img: 'furniture/kitchen_stool_sage', size: 0.5, unlock: { start: true } },
  stool_rose:  { name: 'Rose bow stool', slot: 'stool', img: 'furniture/kitchen_stool', size: 0.5, unlock: { shop: 40 } },
  mat_butter:  { name: 'Butter moon mat', slot: 'mat', img: 'furniture/kitchen_mat_butter', unlock: { start: true } },
  mat_cream:   { name: 'Cream rose mat',  slot: 'mat', img: 'furniture/kitchen_mat_cream',  unlock: { shop: 40 } },
  mat_sage:    { name: 'Sage bow mat',    slot: 'mat', img: 'furniture/kitchen_mat_sage',   unlock: { shop: 40 } },

  // Bathroom: tap the tub for a bath. It shows its foam while a bath runs (and a little after).
  tub_rose: { name: 'Bubble tub', slot: 'tub', img: 'furniture/tub_empty', states: { foam: 'furniture/tub_foam' }, size: 1.05, unlock: { start: true } },

  // Christmas (data/seasons.js): the lounge tree + gift pile, only there while the season is on. PLACEHOLDER picture (a planter) until Christmas art exists.
  tree_christmas: { name: 'Christmas tree', slot: 'tree', img: 'furniture/planter67_light2', size: 1.5, unlock: { start: true }, off: CHRISTMAS_OFF },

  // Bathroom: tap the toilet for a potty trip (systems/potty.js). Lara sits on its seat.
  toilet_rose: { name: 'Rose toilet', slot: 'toilet', img: 'furniture/toilet', size: 0.9, unlock: { start: true } },

  // Park training spot (Stage E2). The mat is painted already foreshortened, so it is laid flat with little taper.
  train_mat:      { name: 'Paw training mat', slot: 'train_mat', img: 'furniture/train_mat', unlock: { start: true } },
  train_hurdle:   { name: 'Bow hurdle',       slot: 'training', img: 'furniture/train_hurdle',   size: 1.0, unlock: { start: true } },
  train_poles:    { name: 'Weave poles',      slot: 'training', img: 'furniture/train_poles',    size: 0.95, unlock: { start: true } },
  train_tunnel:   { name: 'Lilac tunnel',     slot: 'training', img: 'furniture/train_tunnel',   size: 0.85, unlock: { start: true } },
  train_cones:    { name: 'Paw cones',        slot: 'training', img: 'furniture/train_cones',    size: 0.45, unlock: { start: true } },
  train_signpost: { name: 'Moon signpost',    slot: 'training', img: 'furniture/train_signpost', size: 1.3, unlock: { start: true } },

  // The friends' presents for the house (DESIGN §18.3): one each at 4 hearts, for any Friends' corner. Their words: data/presents.js.
  star_lantern:      { name: 'Gojo’s star lantern',        slot: 'friend', img: 'furniture/star_lantern',      size: 0.8,  unlock: { visitor: 'gojo', hearts: 4 } },
  patchwork_cushion: { name: 'Mahito’s patchwork cushion', slot: 'friend', img: 'furniture/patchwork_cushion', size: 0.5,  unlock: { visitor: 'mahito', hearts: 4 } },
  mini_tv_studio:    { name: 'Vox’s mini TV studio',       slot: 'friend', img: 'furniture/mini_tv_studio',    size: 0.86, unlock: { visitor: 'vox', hearts: 4 } },
  circus_corner:     { name: 'Pierrot’s circus corner',    slot: 'friend', img: 'furniture/circus_corner',     size: 0.92, unlock: { visitor: 'pierrot', hearts: 4 } },
  directors_chair:   { name: 'SMG4’s director’s chair',    slot: 'friend', img: 'furniture/directors_chair',   size: 0.88, unlock: { visitor: 'smg4', hearts: 4 } },
  juggling_bowl:     { name: 'Pomni’s juggling-ball bowl', slot: 'friend', img: 'furniture/juggling_bowl',     size: 0.5,  unlock: { visitor: 'pomni', hearts: 4 } },
  prank_crate:       { name: 'Jax’s prank crate',          slot: 'friend', img: 'furniture/prank_crate',       size: 0.8,  unlock: { visitor: 'jax', hearts: 4 } },
};

/** Words for the Decorate screen: how a locked piece is unlocked. */
export function unlockText(u = {}) {
  if (u.start) return 'Starter';
  if (u.shop) return `Bow Shop · ${u.shop} 🪙`;
  if (u.friend) return `${u.friend} · friend ${u.level}`;
  if (u.visitor) return `${VISITORS[u.visitor].name} · ${u.hearts} ♥`;
  if (u.cup) return 'Cup prize';
  if (u.quest) return 'Quest reward';
  if (u.explore) return `Found in the ${u.explore}`;
  return '';
}
