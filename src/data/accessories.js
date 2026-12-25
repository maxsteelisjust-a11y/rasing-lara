// Dress-up: accessory slots and every accessory (name, slot, image, how it sits on its anchor, price).
// fit    = width as a share of the anchor width (`bib` or `hat` of the pose table, data/lara.js).
// ox, oy = which point of the picture sits on the anchor (0..1). dx, dy = extra offset in anchor widths.
// front  = the near half of a ring collar (tools/make_bare.py): the whole ring lies behind her, this part in front. cut = share of the top to hide (a charm's chain under a collar).
// layer  = draw order on Lara (higher = in front). price = coins (at the Bow Shop when `stock`).
// stock  = sold in town: 'bow' = the Bow Shop's daily stock, 'vox' = Vox's Premium rack there. No stock = a gift, prize or starter piece.
// made   = not sold: Mahito reshapes it from finds (data/shops.js CRAFTS). earned = given by the game (the baker's cap, data/bakery.js).
// unlock = { visitor: id, hearts }: that friend's present (systems/presents.js, their words: data/presents.js).
// job    = given by The Present Job at Christmas: when (data/presentJob.js REWARDS).
// withCollar = different fit used while a collar is worn (charms hang from the collar).
// Only pastel pieces that match Light Lara belong here (the dark collars were removed from assets).


export const SLOTS = {
  neck:  { label: 'Collars', icon: '🎀', anchor: 'bib', layer: 2 },
  charm: { label: 'Charms',  icon: '💎', anchor: 'bib', layer: 3 },
  head:  { label: 'Head',    icon: '👑', anchor: 'hat', layer: 4 },
  fur:   { label: 'Fur',     icon: '☁️', anchor: 'bib', layer: 1 },
};

const collar = (n, name, price, extra = {}) =>
  ({ name, slot: 'neck', img: `accessories/collar${n}`, front: `accessories/collar${n}_front`, fit: 1.3, oy: 0.58, price, ...extra });

// The town's clothes. Sizes were fitted on every pose (tools/check_fit.py): re-run it after changing one.
const piece = (slot, id, name, price, fit, oy, extra = {}) =>
  ({ name, slot, img: `accessories/${id}`, fit, oy, price, stock: 'bow', ...extra });
const neck = (...a) => piece('neck', ...a);
const hat = (...a) => piece('head', ...a);
const gift = (id, name, visitor, fit, oy, extra = {}) => ({ name, slot: 'head', img: `accessories/${id}`, fit, oy, unlock: { visitor, hearts: 6 }, ...extra });

export const ACCESSORIES = {
  collar12: collar(12, 'Sweet Pink Bow', 30),
  collar14: collar(14, 'Pink Bell Bow', 35),
  collar17: collar(17, 'Cloud Moon', 40),
  collar20: collar(20, 'Golden Heart', 45),
  collar13: collar(13, 'Little Star', 40),
  collar15: collar(15, 'Lace & Pearls', 45),
  collar16: collar(16, 'Angel Heart', 55),
  collar18: collar(18, 'Blossom Ring', 45),
  collar19: collar(19, 'Little Crown', 70, { front: undefined, oy: 0.5 }),
  collar21: collar(21, 'Puffy Bow', 40),
  collar22: collar(22, 'Halo Bow', 75, { oy: 0.62 }),
  collar23: collar(23, 'Pearl Drop', 60),

  // Charms: a necklace on their own; with a collar on, they hang from the collar's front ring instead.
  roseQuartz: { name: 'Rose Quartz Heart', slot: 'charm', img: 'accessories/roseQuartz', fit: 0.7, oy: 0.34, price: 90,
    withCollar: { fit: 0.5, cut: 0.3, oy: 0.3, dy: 0.12 } },
  skyFeather: { name: 'Sky Feather Gem',   slot: 'charm', img: 'accessories/skyFeather', fit: 0.76, oy: 0.34, price: 90,
    withCollar: { fit: 0.56, cut: 0.3, oy: 0.3, dy: 0.12 } },
  starlight:  { name: 'Starlight Pendant', slot: 'charm', img: 'accessories/starlight',  fit: 0.66, oy: 0.32, price: 110,
    withCollar: { fit: 0.48, cut: 0.1, oy: 0.12, dy: 0.1 } },

  ribbon:        { name: 'Heart Ribbon',    slot: 'head', img: 'accessories/ribbon',        fit: 0.52, oy: 0.95, price: 30 },
  blossomClip:   { name: 'Blossom Clip',    slot: 'head', img: 'accessories/blossomClip',   fit: 0.35, oy: 0.9, dx: 0.23, r: 16, price: 35 },
  royalTiara:    { name: 'Royal Tiara',     slot: 'head', img: 'accessories/royalTiara',    fit: 0.69, oy: 1.15, price: 120 },
  celestialHalo: { name: 'Celestial Halo',  slot: 'head', img: 'accessories/celestialHalo', fit: 0.82, oy: 1.95, price: 150 },

  // The Bow Shop (docs/TOWN_PLAN.md §6): small, medium, dream.
  berry_clip:           hat('berry_clip',           'Berry Clip',            70, 0.42, 1,    { dx: 0.26 }),
  cream_bandana:        neck('cream_bandana',       'Cream Bandana',         80, 1.3, 0.3),
  bell_ribbon:          neck('bell_ribbon',         'Bell Ribbon',           80, 1.3,  0.2),
  daisy_crown:          hat('daisy_crown',          'Daisy Crown',           90, 0.88, 1.15),
  moon_beret:           hat('moon_beret',           'Moon Beret',           150, 0.86, 1.2,  { dx: -0.04 }),
  star_scarf:           neck('star_scarf',          'Star Scarf',           170, 1.3, 0.25),
  heart_glasses:        hat('heart_glasses',        'Heart Glasses',        180, 0.78, 1.05),
  rain_hood:            hat('rain_hood',            'Rain Hood',            200, 0.84, 0.98),
  lace_flower_headband: hat('lace_flower_headband', 'Lace Flower Headband', 220, 0.86, 1.05),
  pearl_collar:         neck('pearl_collar',        'Pearl Collar',         240, 1.3,  0.3),
  moonlight_veil:       hat('moonlight_veil',       'Moonlight Veil',       380, 0.88, 1.05),
  aurora_bow:           neck('aurora_bow',          'Aurora Bow',           450, 1.3, 0.25),
  golden_bell_crown:    hat('golden_bell_crown',    'Golden Bell Crown',    600, 0.86, 1.2),
  // Vox's Premium rack: "the Cream bow with his logo on it. He insists it is different."
  premium_bow:          neck('premium_bow',         'Premium Bow',          777, 1.3,  0.25, { stock: 'vox' }),
  // Hers for free at two bakery stars.
  bakers_cap:           hat('bakers_cap',           'Baker’s Cap',            0, 0.82, 1.3,  { stock: undefined, earned: true }),

  // The friends' costumes (DESIGN §18.4): one each at 6 hearts.
  blindfold_ribbon: gift('blindfold_ribbon', 'Gojo’s Blindfold Ribbon', 'gojo',    0.84, 1.12),
  patch_bow:        gift('patch_bow',        'Mahito’s Patch Bow',      'mahito',  0.62, 1.12),
  tv_headset:       gift('tv_headset',       'Vox’s TV Headset',        'vox',     0.86, 1.08),
  star_hat:         gift('star_hat',         'Pierrot’s Star Hat',      'pierrot', 0.86, 1.2),
  blue_cap:         gift('blue_cap',         'SMG4’s Blue Cap',         'smg4',    0.86, 1.16),
  jester_hat:       gift('jester_hat',       'Pomni’s Jester Hat',      'pomni',   0.88, 1.25),
  bunny_ears:       gift('bunny_ears',       'Jax’s Bunny Ears',        'jax',     0.72, 1.14),

  // Reshaped finds (charms).
  charm_feather: { name: 'Feather Charm', slot: 'charm', img: 'accessories/charm_feather', fit: 0.34, oy: 0.35, price: 15, made: true },
  charm_rose:    { name: 'Rose Charm',    slot: 'charm', img: 'accessories/charm_rose',    fit: 0.36, oy: 0.35, price: 15, made: true },
  charm_moon:    { name: 'Moon Charm',    slot: 'charm', img: 'accessories/charm_moon',    fit: 0.4,  oy: 0.35, price: 15, made: true },
  charm_locket:  { name: 'Locket',        slot: 'charm', img: 'accessories/charm_locket',  fit: 0.55, oy: 0.4,  price: 15, made: true },

  // Christmas: given by The Present Job (data/presentJob.js), each with its day in the story.
  santa_hat:        { name: 'Santa Hat',         slot: 'head', img: 'accessories/santa_hat',        fit: 0.86, oy: 1.05, price: 0, job: 'hired' },
  winter_scarf:     { name: 'Winter Scarf',      slot: 'neck', img: 'accessories/winter_scarf',     fit: 1.2, oy: 0.36, price: 0, job: 'third' },
  reindeer_antlers: { name: 'Reindeer Antlers',  slot: 'head', img: 'accessories/reindeer_antlers', fit: 1.02, oy: 1.0, price: 0, job: 'end' },

  fur_front: { name: 'Fluffy Ruff',     slot: 'fur', img: 'accessories/fur_front', fit: 1.75, oy: 0.26, price: 60 },
  fur_side:  { name: 'Swept Ruff',      slot: 'fur', img: 'accessories/fur_side',  fit: 1.75, oy: 0.26, price: 60 },
};

// What Daddy owns in a brand-new game.
export const STARTER_ACCESSORIES = ['collar12', 'collar17', 'collar20', 'ribbon', 'blossomClip', 'roseQuartz', 'fur_front'];
