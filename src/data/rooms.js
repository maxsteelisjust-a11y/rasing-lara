// Rooms: an empty shell (day + night art) plus furniture slots filled from data/furniture.js.
// All positions are in the room's units: the portrait picture (1080x2400 art) is 720 wide x 1600 tall (WORLD in data/camera.js). light = the room's own colour laid over Lara (props get the
// day/night light only, like the walls). floor = walkable box. depth = perspective: at y=top she is
// drawn at topScale, at y=bottom at full size. home = where she trots back to (front middle).
// slots: key = slot type (or give `type` for a second slot of the same kind). x, y = middle of the
//   piece's bottom edge on the floor. default = piece used until Daddy picks another in Decorate.
//   tap = what tapping it does ('toys' opens the toy sheet, 'bowl', 'bed', 'lamp', 'fridge' = Market, 'cook' = food menu, 'bath',
//   'cards' = card binder, 'tv' = the TV: a show, or a meeting, data/meetings.js). Carpets: w = width in
//   room pixels, tilt = how flat the floor makes it (height ÷ width), taper = far edge width share. label = its own tab name in Decorate.
//   type 'friend' = a Friends' corner: empty until Daddy puts a friend's present there (no default).
// scenery: [{ img, x, y, size, flip }] non-tappable decor that only dresses edges and corners (not in Decorate): x, y = middle of its bottom edge, size = height next to Lara there, unless = a slot: gone while something stands in it.
// walls: [{ img, x, y, w, season }] decorations hung on the wall (middle + width) while that season is on; part of the picture, never tappable.
// favourites: [{ x, y, poses }] places she likes to trot to and rest at (rug, window, sunbeam, flowers), unless = as in scenery; beams: soft sunbeams by day { x, y, w, h, angle, alpha }.
// meal = where Lara sits to eat a cooked meal (kitchen, in front of the table).
// (a door with `mark: true` also draws a glowing arch outline, for an archway the art barely shows)
// exits: one per side ('left' / 'right'): to = the room next door (a place not in ROOMS yet says its SOON line). Walking her to
//   that floor edge while Daddy points past it slides the next room in. door = a doorway drawn in the room art (rooms with open archways have no door: the edge slide and a sign do it)
//   ({ x, y, w, h }, middle + size): tapping it sends her through. spot = where she stands to go through the door
//   (and where she arrives when she comes in that way). label = words on the little sign.
// The Home button on the bottom bar brings Daddy back here from anywhere.
// entries (optional): where she appears when she arrives from a place by fade instead of a slide, e.g. the front door
//   ({ park: { start: [x, y], to: [x, y], door: true } }); places outside the house live in data/zones.js.
import { ZONES } from './zones.js';
import { liveIds } from '../core/content.js';

export const HOME_ROOM = 'bedroom';

// The house from left to right (the Map lists it in this order).
export const HOUSE = ['bedroom', 'lounge', 'kitchen', 'bathroom'];

const HOUSE_ROOMS = {
  bedroom: {
    name: 'Bedroom', icon: '🛏️',
    day: 'rooms/bedroom_day',
    night: 'rooms/bedroom_night',
    light: 0xfff0f5,
    slots: {
      wall_art:   { x: 330, y: 262, default: 'bedroom_art_moon' },
      carpet:     { x: 360, y: 1080, w: 470, tilt: 0.36, taper: 0.84, default: 'carpet_rose' },
      bed:        { x: 520, y: 908, default: 'den_rose', tap: 'bed' },
      lamp:       { x: 315, y: 810, default: 'lamp_rose', tap: 'lamp' },
      toy_basket: { x: 170, y: 1270, default: 'basket_rose', tap: 'toys' },
      food_bowl:  { x: 500, y: 1250, default: 'food_bowl_rose', tap: 'bowl' },
      water_bowl: { x: 590, y: 1246, default: 'water_bowl_rose', tap: 'bowl' },
      friend_left:  { type: 'friend', label: 'Left corner', x: 136, y: 1000 },
      friend_right: { type: 'friend', label: 'Right corner', x: 580, y: 1098 },
    },
    lanterns: [
      { x: 40, y: 452, r: 72 }, { x: 194, y: 454, r: 64 },
      { x: 62, y: 352, r: 44, soft: true }, { x: 656, y: 346, r: 44, soft: true },
    ],
    floor: { left: 40, right: 690, top: 760, bottom: 1340 },
    depth: { top: 700, topScale: 0.55, bottom: 1340, bottomScale: 1 },
    home: { x: 360, y: 1180 },
    ambient: { day: 'petals', night: 'fireflies' },
    favourites: [
      { x: 360, y: 1070, poses: ['idle', 'happy'] },        // the rug
      { x: 470, y: 800, poses: ['look', 'tilt'] },          // under the window
      { x: 215, y: 960, poses: ['stretch', 'idle'] },       // the sunbeam
      { x: 100, y: 800, poses: ['sniff'] },                 // the flowers by the door
    ],
    entries: { park: { start: [120, 780], to: [250, 920], door: true } },
    exits: {
      left:  { to: 'park', door: { x: 115, y: 540, w: 150, h: 250 }, spot: [120, 780], label: 'Park' },
      right: { to: 'lounge', door: { x: 664, y: 545, w: 84, h: 210, mark: true }, spot: [655, 780], sign: [650, 590], label: 'Lounge' },   // the glow marks the archway at the edge
    },
  },

  // Lounge: the cosy room and the collection area (§4.8): sofa under the gingham window, the TV on the left, the plush
  // dolls display on the right and the card binder leaning on the sofa's arm (opens when cards exist, §8). Open archways at both
  // sides (no doors): left to the bedroom, right to the kitchen.
  lounge: {
    name: 'Lounge', icon: '🛋️',
    day: 'rooms/lounge_day',
    night: 'rooms/lounge_night',
    light: 0xfff2f6,
    slots: {
      tv:          { x: 150, y: 940, default: 'tv_rose', tap: 'tv' },
      sofa:        { x: 420, y: 910, default: 'sofa_lilac' },
      plush_shelf: { x: 545, y: 1010, default: 'plush_shelf_rose', tap: 'toys' },
      card_binder: { x: 290, y: 985, default: 'binder_moon', tap: 'cards' },
      tree:        { x: 192, y: 1215, season: 'christmas' },   // only while the season is on; empty until she has a tree
      friend_left:  { type: 'friend', label: 'Left corner', x: 160, y: 1328 },
      friend_right: { type: 'friend', label: 'Right corner', x: 562, y: 1318 },
    },
    lanterns: [{ x: 114, y: 530, r: 58 }, { x: 600, y: 530, r: 58 }],
    walls: [{ img: 'scenery/christmas_string_lights', x: 360, y: 462, w: 576, season: 'christmas' }],   // fairy lights across the top of the window (any higher and the top bar hides them on a phone)
    floor: { left: 30, right: 690, top: 840, bottom: 1340 },
    depth: { top: 780, topScale: 0.58, bottom: 1340, bottomScale: 1 },
    home: { x: 360, y: 1170 },
    ambient: { day: 'motes', night: 'fireflies' },
    beams: [{ x: 340, y: 1050, w: 340, h: 560, angle: -14, alpha: 0.16 }],
    scenery: [
      { img: 'furniture/planter67_light1', x: 262, y: 850, size: 0.75 },
      { img: 'furniture/planter67_light2', x: 548, y: 850, size: 0.8 },
      { img: 'furniture/art67_light_chest', x: 70, y: 1300, size: 0.5, unless: 'friend_left' },
      { img: 'furniture/planter58_light2', x: 655, y: 1300, size: 0.9, unless: 'friend_right' },
    ],
    favourites: [
      { x: 262, y: 915, poses: ['look', 'tilt'] },          // by the big window
      { x: 300, y: 1070, poses: ['stretch', 'idle'] },      // the sunbeam
      { x: 545, y: 905, poses: ['sniff'] },                 // the plant
    ],
    exits: {
      left:  { to: 'bedroom', sign: [70, 640], label: 'Bedroom' },
      right: { to: 'kitchen', sign: [650, 640], label: 'Kitchen' },
    },
  },

  kitchen: {
    name: 'Kitchen', icon: '🍳',
    day: 'rooms/kitchen_day',
    night: 'rooms/kitchen_night',
    light: 0xfff6ea,
    slots: {
      mat:    { x: 350, y: 1100, w: 380, tilt: 0.34, taper: 0.86, default: 'mat_butter' },
      fridge: { x: 275, y: 840, default: 'fridge_rose', tap: 'fridge' },
      stove:  { x: 570, y: 840, default: 'stove_cream', tap: 'cook' },
      table:  { x: 350, y: 1030, default: 'kitchen_table', tap: 'cook' },
      stool:  { x: 535, y: 1090, default: 'stool_sage' },
      friend_right: { type: 'friend', label: 'Right corner', x: 562, y: 1318 },
    },
    meal: [350, 1210],
    lanterns: [{ x: 172, y: 462, r: 60 }, { x: 596, y: 470, r: 60 }],
    floor: { left: 30, right: 690, top: 780, bottom: 1340 },
    depth: { top: 720, topScale: 0.58, bottom: 1340, bottomScale: 1 },
    home: { x: 450, y: 1180 },
    ambient: { day: 'motes' },
    beams: [{ x: 350, y: 1000, w: 320, h: 520, angle: 12, alpha: 0.15 }],
    scenery: [
      { img: 'furniture/kitchen_basket', x: 62, y: 1300, size: 0.42, flip: true },
      { img: 'furniture/planter67_lightberry', x: 652, y: 1300, size: 0.85, unless: 'friend_right' },
      { img: 'furniture/kitchen_treat_jar', x: 440, y: 835, size: 0.4 },
    ],
    favourites: [
      { x: 350, y: 880, poses: ['look', 'tilt'] },          // under the window
      { x: 330, y: 1180, poses: ['stretch', 'idle'] },      // the sunbeam
      { x: 540, y: 1235, poses: ['sniff'], unless: 'friend_right' },   // the plant
    ],
    exits: {
      left:  { to: 'lounge', sign: [70, 520], label: 'Lounge' },
      right: { to: 'bathroom', sign: [650, 520], label: 'Bathroom' },
    },
  },

  // Bathroom: bath, potty and brushing (§4.8). The tub stands in the right alcove area; Lara walks round it. The alcove is not an exit.
  bathroom: {
    name: 'Bathroom', icon: '🛁',
    day: 'rooms/bathroom_day',
    night: 'rooms/bathroom_night',
    light: 0xf6f2ff,
    slots: {
      tub: { x: 495, y: 960, default: 'tub_rose', tap: 'bath' },
      toilet: { x: 118, y: 1150, default: 'toilet_rose', tap: 'potty' },
      friend_left:  { type: 'friend', label: 'Left corner', x: 160, y: 1335 },
      friend_right: { type: 'friend', label: 'Right corner', x: 530, y: 1318 },
    },
    lanterns: [{ x: 34, y: 520, r: 50 }, { x: 270, y: 520, r: 50 }],
    floor: { left: 40, right: 690, top: 820, bottom: 1340 },
    depth: { top: 760, topScale: 0.6, bottom: 1340, bottomScale: 1 },
    home: { x: 330, y: 1180 },
    ambient: { day: 'motes' },
    beams: [{ x: 260, y: 1080, w: 300, h: 560, angle: -10, alpha: 0.15 }],
    scenery: [
      { img: 'furniture/planter58_lightberry', x: 62, y: 1300, size: 0.85, unless: 'friend_left' },
      { img: 'furniture/planter58_light2', x: 652, y: 1300, size: 0.95, unless: 'friend_right' },
    ],
    favourites: [
      { x: 360, y: 860, poses: ['look', 'tilt'] },          // by the window
      { x: 260, y: 1100, poses: ['stretch', 'idle'] },      // the sunbeam
      { x: 205, y: 1240, poses: ['sniff'], unless: 'friend_left' },   // the plant
    ],
    exits: {
      left: { to: 'kitchen', door: { x: 155, y: 590, w: 190, h: 340 }, spot: [170, 830], label: 'Kitchen' },
    },
  },
};

export const ROOMS = { ...HOUSE_ROOMS, ...ZONES };

// The places outside the house the Map lists as cards (in order). Zones with `map: false` (the circus) are reached from a
// Friends' place pin or their own way in.
export const OUTSIDE = liveIds(ZONES).filter((id) => ZONES[id].map !== false);

// Places that are not built yet: what the way there says.
export const SOON = { meadow: 'The meadow opens soon 🌼' };
