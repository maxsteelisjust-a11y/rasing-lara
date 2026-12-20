// Rooms: an empty shell (day + night art) plus furniture slots filled from data/furniture.js.
// All positions are in the 720×720 room. light = the room's own colour laid over Lara (props get the
// day/night light only, like the walls). floor = walkable box. depth = perspective: at y=top she is
// drawn at topScale, at y=bottom at full size. home = where she trots back to (front middle).
// slots: key = slot type (or give `type` for a second slot of the same kind). x, y = middle of the
//   piece's bottom edge on the floor. default = piece used until Daddy picks another in Decorate.
//   tap = what tapping it does ('toys' opens the toy sheet, 'bowl', 'bed', 'lamp', 'fridge' = Market, 'cook' = food menu, 'bath'). Carpets: w = width in
//   room pixels, tilt = how flat the floor makes it (height ÷ width), taper = far edge width share.
// meal = where Lara sits to eat a cooked meal (kitchen, in front of the table).
// exits: one per side ('left' / 'right'): to = the room next door ('park' = outside, not open yet). Walking her to
//   that floor edge while Daddy points past it slides the next room in. door = a doorway drawn in the room art
//   ({ x, y, w, h }, middle + size): tapping it sends her through. spot = where she stands to go through the door
//   (and where she arrives when she comes in that way). label = words on the little sign.
// The Home button on the bottom bar brings Daddy back here from anywhere.
export const HOME_ROOM = 'bedroom';

// The house from left to right (the Map lists it in this order).
export const HOUSE = ['bedroom', 'lounge', 'kitchen', 'bathroom'];

export const ROOMS = {
  bedroom: {
    name: 'Bedroom', icon: '🛏️',
    day: 'rooms/bedroom_shell_day',
    night: 'rooms/bedroom_shell_night',
    light: 0xfff0f5,
    slots: {
      wall_art:   { x: 376, y: 314, default: 'bedroom_art_moon' },
      carpet:     { x: 372, y: 560, w: 440, tilt: 0.36, taper: 0.84, default: 'carpet_rose' },
      lamp:       { x: 182, y: 552, default: 'lamp_rose', tap: 'lamp' },
      bed:        { x: 560, y: 436, default: 'den_rose', tap: 'bed' },
      plush_shelf: { x: 318, y: 478, default: 'plush_shelf_rose', tap: 'toys' },
      toy_basket: { x: 150, y: 640, default: 'basket_rose', tap: 'toys' },
      food_bowl:  { x: 505, y: 642, default: 'food_bowl_rose', tap: 'bowl' },
      water_bowl: { x: 592, y: 630, default: 'water_bowl_rose', tap: 'bowl' },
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
    exits: {
      left:  { to: 'park', door: { x: 100, y: 222, w: 104, h: 240 }, spot: [104, 396], label: 'Park' },
      right: { to: 'lounge', label: 'Lounge' },
    },
  },

  // Lounge: the cosy room (sofa, TV and egg incubator come later, §4.8). Painted room for now, no slots yet.
  lounge: {
    name: 'Lounge', icon: '🛋️',
    day: 'rooms/living_day',
    night: 'rooms/living_night',
    light: 0xfff2f6,
    slots: {},
    lanterns: [{ x: 128, y: 165, r: 60 }, { x: 610, y: 130, r: 70, soft: true }],
    floor: { left: 70, right: 660, top: 432, bottom: 685 },
    depth: { top: 400, topScale: 0.6, bottom: 705, bottomScale: 1 },
    home: { x: 360, y: 600 },
    ambient: { night: 'fireflies' },
    exits: {
      left:  { to: 'bedroom', door: { x: 66, y: 262, w: 92, h: 350 }, spot: [96, 448], label: 'Bedroom' },
      right: { to: 'kitchen', door: { x: 610, y: 238, w: 170, h: 330 }, spot: [610, 440], label: 'Kitchen' },
    },
  },

  kitchen: {
    name: 'Kitchen', icon: '🍳',
    day: 'rooms/kitchen_shell_day',
    night: 'rooms/kitchen_shell_night',
    light: 0xfff6ea,
    slots: {
      mat:    { x: 372, y: 566, w: 360, tilt: 0.34, taper: 0.86, default: 'mat_butter' },
      fridge: { x: 180, y: 402, default: 'fridge_rose', tap: 'fridge' },
      stove:  { x: 612, y: 402, default: 'stove_cream', tap: 'cook' },
      table:  { x: 372, y: 548, default: 'kitchen_table', tap: 'cook' },
      stool:  { x: 528, y: 566, default: 'stool_sage' },
    },
    meal: [372, 640],
    lanterns: [{ x: 186, y: 178, r: 60 }, { x: 594, y: 178, r: 60 }],
    floor: { left: 92, right: 650, top: 398, bottom: 685 },
    depth: { top: 360, topScale: 0.58, bottom: 705, bottomScale: 1 },
    home: { x: 380, y: 610 },
    ambient: {},
    exits: {
      left:  { to: 'lounge', door: { x: 66, y: 250, w: 96, h: 320 }, spot: [102, 412], label: 'Lounge' },
      right: { to: 'bathroom', label: 'Bathroom' },
    },
  },

  // Bathroom: bath, potty and brushing (§4.8). Painted room for now.
  bathroom: {
    name: 'Bathroom', icon: '🛁',
    day: 'rooms/bathroom_day',
    night: 'rooms/bathroom_night',
    light: 0xf6f2ff,
    slots: {
      tub: { x: 615, y: 424, default: 'tub_rose', tap: 'bath' },
    },
    lanterns: [{ x: 128, y: 165, r: 60 }],
    floor: { left: 70, right: 660, top: 425, bottom: 685 },
    depth: { top: 400, topScale: 0.6, bottom: 705, bottomScale: 1 },
    home: { x: 360, y: 600 },
    ambient: {},
    exits: {
      left: { to: 'kitchen', door: { x: 66, y: 262, w: 92, h: 350 }, spot: [96, 442], label: 'Kitchen' },
    },
  },
};

// Places outside the house that are not built yet: what the door says.
export const SOON = { park: 'The park opens soon 🌳' };
