// Rooms: an empty shell (day + night art) plus furniture slots filled from data/furniture.js.
// All positions are in the 720×720 room. light = the room's own colour laid over Lara (props get the
// day/night light only, like the walls). floor = walkable box. depth = perspective: at y=top she is
// drawn at topScale, at y=bottom at full size. home = where she trots back to (front middle).
// slots: key = slot type (or give `type` for a second slot of the same kind). x, y = middle of the
//   piece's bottom edge on the floor. default = piece used until Daddy picks another in Decorate.
//   tap = what tapping it does ('toys' opens the toy sheet, 'bowl', 'bed', 'lamp', 'fridge' = Market, 'cook' = food menu, 'bath',
//   'cards' = card binder, 'tv' = the TV: a show, or a meeting, data/meetings.js). Carpets: w = width in
//   room pixels, tilt = how flat the floor makes it (height ÷ width), taper = far edge width share.
// meal = where Lara sits to eat a cooked meal (kitchen, in front of the table).
// exits: one per side ('left' / 'right'): to = the room next door (a place not in ROOMS yet says its SOON line). Walking her to
//   that floor edge while Daddy points past it slides the next room in. door = a doorway drawn in the room art
//   ({ x, y, w, h }, middle + size): tapping it sends her through. spot = where she stands to go through the door
//   (and where she arrives when she comes in that way). label = words on the little sign.
// The Home button on the bottom bar brings Daddy back here from anywhere.
// entries (optional): where she appears when she arrives from a place by fade instead of a slide, e.g. the front door
//   ({ park: { start: [x, y], to: [x, y], door: true } }); places outside the house live in data/zones.js.
import { ZONES } from './zones.js';

export const HOME_ROOM = 'bedroom';

// The house from left to right (the Map lists it in this order).
export const HOUSE = ['bedroom', 'lounge', 'kitchen', 'bathroom'];

const HOUSE_ROOMS = {
  bedroom: {
    name: 'Bedroom', icon: '🛏️',
    day: 'rooms/bedroom_shell_day',
    night: 'rooms/bedroom_shell_night',
    light: 0xfff0f5,
    slots: {
      wall_art:   { x: 606, y: 172, default: 'bedroom_art_moon' },
      carpet:     { x: 372, y: 566, w: 430, tilt: 0.36, taper: 0.84, default: 'carpet_rose' },
      bed:        { x: 566, y: 448, default: 'den_rose', tap: 'bed' },
      lamp:       { x: 392, y: 398, default: 'lamp_rose', tap: 'lamp' },
      toy_basket: { x: 120, y: 672, default: 'basket_rose', tap: 'toys' },
      food_bowl:  { x: 528, y: 652, default: 'food_bowl_rose', tap: 'bowl' },
      water_bowl: { x: 610, y: 646, default: 'water_bowl_rose', tap: 'bowl' },
    },
    lanterns: [
      { x: 32, y: 150, r: 72 }, { x: 178, y: 152, r: 64 },
      { x: 664, y: 64, r: 58, soft: true }, { x: 612, y: 96, r: 30, soft: true },
      { x: 702, y: 118, r: 30, soft: true }, { x: 266, y: 42, r: 42, soft: true },
    ],
    floor: { left: 95, right: 645, top: 385, bottom: 680 },
    depth: { top: 340, topScale: 0.55, bottom: 700, bottomScale: 1 },
    home: { x: 360, y: 640 },
    ambient: { day: 'petals', night: 'fireflies' },
    entries: { park: { start: [104, 396], to: [214, 436], door: true } },
    exits: {
      left:  { to: 'park', door: { x: 100, y: 222, w: 104, h: 240 }, spot: [104, 396], label: 'Park' },
      right: { to: 'lounge', label: 'Lounge' },
    },
  },

  // Lounge: the cosy room and the collection area (§4.8): sofa under the curtained window, the TV by the door, the plush
  // dolls display in the right corner and the card binder leaning on the sofa's arm (opens when cards exist, §8).
  lounge: {
    name: 'Lounge', icon: '🛋️',
    day: 'rooms/lounge_shell_day',
    night: 'rooms/lounge_shell_night',
    light: 0xfff2f6,
    slots: {
      tv:          { x: 258, y: 448, default: 'tv_rose', tap: 'tv' },
      sofa:        { x: 438, y: 468, default: 'sofa_lilac' },
      plush_shelf: { x: 612, y: 540, default: 'plush_shelf_rose', tap: 'toys' },
      card_binder: { x: 312, y: 486, default: 'binder_moon', tap: 'cards' },
    },
    lanterns: [{ x: 216, y: 214, r: 58 }, { x: 648, y: 208, r: 58 }],
    floor: { left: 70, right: 660, top: 440, bottom: 685 },
    depth: { top: 400, topScale: 0.6, bottom: 705, bottomScale: 1 },
    home: { x: 360, y: 630 },
    ambient: { night: 'fireflies' },
    exits: {
      left:  { to: 'bedroom', door: { x: 129, y: 282, w: 138, h: 312 }, spot: [132, 452], label: 'Bedroom' },
      right: { to: 'kitchen', label: 'Kitchen' },
    },
  },

  kitchen: {
    name: 'Kitchen', icon: '🍳',
    day: 'rooms/kitchen_shell_day',
    night: 'rooms/kitchen_shell_night',
    light: 0xfff6ea,
    slots: {
      mat:    { x: 350, y: 596, w: 380, tilt: 0.34, taper: 0.86, default: 'mat_butter' },
      fridge: { x: 302, y: 406, default: 'fridge_rose', tap: 'fridge' },
      stove:  { x: 604, y: 406, default: 'stove_cream', tap: 'cook' },
      table:  { x: 340, y: 580, default: 'kitchen_table', tap: 'cook' },
      stool:  { x: 522, y: 616, default: 'stool_sage' },
    },
    meal: [340, 660],
    lanterns: [{ x: 186, y: 178, r: 60 }, { x: 594, y: 178, r: 60 }],
    floor: { left: 92, right: 650, top: 398, bottom: 685 },
    depth: { top: 360, topScale: 0.58, bottom: 705, bottomScale: 1 },
    home: { x: 450, y: 652 },
    ambient: {},
    exits: {
      left:  { to: 'lounge', door: { x: 66, y: 250, w: 96, h: 320 }, spot: [102, 412], label: 'Lounge' },
      right: { to: 'bathroom', label: 'Bathroom' },
    },
  },

  // Bathroom: bath, potty and brushing (§4.8). The tub stands in the middle of the room; Lara walks round it.
  bathroom: {
    name: 'Bathroom', icon: '🛁',
    day: 'rooms/bathroom_shell_day',
    night: 'rooms/bathroom_shell_night',
    light: 0xf6f2ff,
    slots: {
      tub: { x: 404, y: 578, default: 'tub_rose', tap: 'bath' },
    },
    lanterns: [{ x: 40, y: 244, r: 58 }, { x: 270, y: 248, r: 58 }],
    floor: { left: 70, right: 650, top: 470, bottom: 685 },
    depth: { top: 420, topScale: 0.6, bottom: 705, bottomScale: 1 },
    home: { x: 340, y: 620 },
    ambient: {},
    exits: {
      left: { to: 'kitchen', door: { x: 150, y: 306, w: 186, h: 370 }, spot: [156, 496], label: 'Kitchen' },
    },
  },
};

export const ROOMS = { ...HOUSE_ROOMS, ...ZONES };

// The places outside the house the Map lists as cards (in order). Zones with `map: false` (the circus) are reached from a
// Friends' place pin or their own way in.
export const OUTSIDE = Object.keys(ZONES).filter((id) => ZONES[id].map !== false);

// Places that are not built yet: what the way there says.
export const SOON = { town: 'The town opens soon 🛍️', meadow: 'The meadow opens soon 🌼' };
