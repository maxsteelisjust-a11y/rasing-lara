// Dress-up: accessory slots and every accessory (name, slot, image, how it sits on its anchor, price).
// fit    = width as a share of the anchor width (neck or head width in the pose table).
// ox, oy = which point of the picture sits on the anchor (0..1). dx, dy = extra offset in anchor widths.
// cut    = share of the picture's top to hide (collars: hides the back of the band behind her chin).
// layer  = draw order on Lara (higher = in front). price = coins in the Town shop (later).
// withCollar = different fit used while a collar is worn (charms hang from the collar).
// Only pastel pieces that match Light Lara belong here (the dark collars were removed from assets).

import { CHRISTMAS_OFF } from './seasons.js';

export const SLOTS = {
  neck:  { label: 'Collars', icon: '🎀', anchor: 'neck', layer: 2 },
  charm: { label: 'Charms',  icon: '💎', anchor: 'neck', layer: 3 },
  head:  { label: 'Head',    icon: '👑', anchor: 'head', layer: 4 },
  fur:   { label: 'Fur',     icon: '☁️', anchor: 'neck', layer: 1 },
};

const collar = (n, name, price, extra = {}) =>
  ({ name, slot: 'neck', img: `accessories/collar${n}`, fit: 1.05, oy: 0.3, cut: 0.27, price, ...extra });

export const ACCESSORIES = {
  collar12: collar(12, 'Sweet Pink Bow', 30),
  collar14: collar(14, 'Pink Bell Bow', 35),
  collar17: collar(17, 'Cloud Moon', 40),
  collar20: collar(20, 'Golden Heart', 45),
  collar13: collar(13, 'Little Star', 40),
  collar15: collar(15, 'Lace & Pearls', 45),
  collar16: collar(16, 'Angel Heart', 55),
  collar18: collar(18, 'Blossom Ring', 45),
  collar19: collar(19, 'Little Crown', 70),
  collar21: collar(21, 'Puffy Bow', 40),
  collar22: collar(22, 'Halo Bow', 75, { cut: 0.05, oy: 0.42 }),
  collar23: collar(23, 'Pearl Drop', 60),

  // Charms: a necklace on their own; with a collar on, they hang from the collar's front ring instead.
  roseQuartz: { name: 'Rose Quartz Heart', slot: 'charm', img: 'accessories/roseQuartz', fit: 0.6, oy: 0.08, cut: 0.1, price: 90,
    withCollar: { fit: 0.42, cut: 0.3, oy: 0.3, dy: 0.2 } },
  skyFeather: { name: 'Sky Feather Gem',   slot: 'charm', img: 'accessories/skyFeather', fit: 0.66, oy: 0.08, cut: 0.1, price: 90,
    withCollar: { fit: 0.48, cut: 0.3, oy: 0.3, dy: 0.2 } },
  starlight:  { name: 'Starlight Pendant', slot: 'charm', img: 'accessories/starlight',  fit: 0.56, oy: 0.06, price: 110,
    withCollar: { fit: 0.4, cut: 0.1, oy: 0.12, dy: 0.18 } },

  ribbon:        { name: 'Heart Ribbon',    slot: 'head', img: 'accessories/ribbon',        fit: 0.44, oy: 0.72, price: 30 },
  blossomClip:   { name: 'Blossom Clip',    slot: 'head', img: 'accessories/blossomClip',   fit: 0.42, dx: 0.3, dy: 0.12, r: 16, price: 35 },
  royalTiara:    { name: 'Royal Tiara',     slot: 'head', img: 'accessories/royalTiara',    fit: 0.6,  oy: 0.82, price: 120 },
  celestialHalo: { name: 'Celestial Halo',  slot: 'head', img: 'accessories/celestialHalo', fit: 0.72, dy: -0.18, price: 150 },

  // Christmas (data/seasons.js, off with the whole batch). PLACEHOLDER pictures: other pieces' art until the Santa hat, scarf and antlers exist.
  santa_hat:     { name: 'Santa Hat',       slot: 'head', img: 'accessories/ribbon',        fit: 0.5,  oy: 0.72, price: 0, off: CHRISTMAS_OFF },
  winter_scarf:  { name: 'Winter Scarf',    slot: 'neck', img: 'accessories/collar13',      fit: 1.05, oy: 0.3, cut: 0.27, price: 0, off: CHRISTMAS_OFF },
  reindeer_antlers: { name: 'Reindeer Antlers', slot: 'head', img: 'accessories/blossomClip', fit: 0.6, oy: 0.8, price: 0, off: CHRISTMAS_OFF },

  fur_front: { name: 'Fluffy Ruff',     slot: 'fur', img: 'accessories/fur_front', fit: 1.5, oy: 0.18, price: 60 },
  fur_side:  { name: 'Swept Ruff',      slot: 'fur', img: 'accessories/fur_side',  fit: 1.5, oy: 0.18, price: 60 },
};

// What Daddy owns in a brand-new game (the rest arrive with the Town shop).
export const STARTER_ACCESSORIES = ['collar12', 'collar17', 'collar20', 'ribbon', 'blossomClip', 'roseQuartz', 'fur_front'];
