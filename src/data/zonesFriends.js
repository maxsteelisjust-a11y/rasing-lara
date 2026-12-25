// Zones at friends' homes (their own places, and the Grinch's mountain), merged into ZONES by data/zones.js, where every field is explained.

export const FRIEND_ZONES = {
  // ---- Friends' places (docs/FRIENDS_PLAN.md §4): each opens with its friend's 6-heart quest and is reached from the Map only (data/meetings.js HOMES). The friend stands there too (`den` in
  // data/visitors.js). Everything in the pictures is painted scenery, the glowing orb by the academy door as well: the orb Gojo throws is his own (scenes/visitors.js).
  gojo_academy: {
    name: 'Gojo’s academy', icon: '🏯', map: false,
    day: 'rooms/academy_day', night: 'rooms/academy_night',
    light: 0xfffaf2,
    opens: { quest: 'gojo_touch', text: 'he hasn’t invited her yet', appear: 'An invitation from Gojo! His academy is on the Map now.' },
    slots: {},
    lanterns: [{ x: 143, y: 528, r: 40 }, { x: 577, y: 528, r: 40 }, { x: 85, y: 718, r: 46 }, { x: 640, y: 718, r: 46 }],
    floor: { left: 70, right: 650, top: 850, bottom: 1410 },
    depth: { top: 830, topScale: 0.74, bottom: 1410, bottomScale: 1 },
    home: { x: 390, y: 1200 },
    wider: 0.03,
    orbReach: { x: [330, 440], y: [220, 380] },   // a much longer throw than in the park
    ambient: { day: 'petals', night: 'fireflies', seasonal: { christmas: 'snow' } },
    favourites: [
      { x: 360, y: 880, poses: ['look', 'tilt'] },          // before the doors
      { x: 215, y: 1140, poses: ['sniff'] },                // the glowing crack in the path
      { x: 570, y: 1180, poses: ['sniff', 'idle'] },        // the flowers
    ],
    digs: [[215, 1140], [560, 1210], [440, 960]],
    note: { at: [360, 740] },
    exits: { down: { to: 'park', sign: [360, 1350], spot: [360, 1410], label: '⌂ Park' } },
  },
  lara_live: {
    name: 'Lara Live studio', icon: '📺', map: false,
    day: 'rooms/lara_live', night: 'rooms/lara_live',
    sky: { night: 0.4, tint: 0xffffff },
    light: 0xe6dcf6,
    opens: { quest: 'vox_dead_air', text: 'he hasn’t invited her yet', appear: 'An invitation from Vox! The Lara Live studio is on the Map now.' },
    slots: {},
    lanterns: [{ x: 162, y: 290, r: 34, soft: true }, { x: 282, y: 290, r: 34, soft: true }, { x: 438, y: 290, r: 34, soft: true }, { x: 556, y: 290, r: 34, soft: true }],
    floor: { left: 60, right: 660, top: 860, bottom: 1410 },
    depth: { top: 840, topScale: 0.76, bottom: 1410, bottomScale: 1 },
    home: { x: 420, y: 1200 },
    wider: 0.03,
    ambient: {},
    favourites: [
      { x: 360, y: 880, poses: ['look', 'tilt'] },          // the swirl on the big screen
      { x: 580, y: 930, poses: ['look', 'happy'] },         // the mirror
      { x: 330, y: 1150, poses: ['bow', 'idle'] },
    ],
    note: { at: [360, 700] },
    exits: { down: { to: 'park', sign: [360, 1350], spot: [360, 1410], label: '⌂ Park' } },
  },
  glitch_studio: {
    name: 'SMG4’s Edit Bay', icon: '🎬', map: false,
    day: 'rooms/edit_bay', night: 'rooms/edit_bay',
    sky: { night: 0.4, tint: 0xffffff },
    light: 0xdfe0fb,
    opens: { quest: 'smg4_stunt', text: 'he hasn’t invited her yet', appear: 'An invitation from SMG4! His Edit Bay is on the Map now.' },
    slots: {},
    lanterns: [{ x: 126, y: 678, r: 54 }],
    floor: { left: 60, right: 660, top: 880, bottom: 1410 },
    depth: { top: 860, topScale: 0.76, bottom: 1410, bottomScale: 1 },
    home: { x: 330, y: 1200 },
    wider: 0.03,
    ambient: {},
    favourites: [
      { x: 330, y: 900, poses: ['tilt', 'look'] },          // the duck on the screen
      { x: 170, y: 960, poses: ['sniff'] },                 // the lamp's warm spot
      { x: 380, y: 1160, poses: ['idle', 'happy'] },
    ],
    note: { at: [360, 700] },
    exits: { down: { to: 'park', sign: [360, 1350], spot: [360, 1410], label: '⌂ Park' } },
  },

  // Mahito's burrow (docs/REFINE_PLAN.md section 10): behind the front door in the park, or from the Map. Everything inside is painted; the armchair's front, the bent lamp and the bunny's other shelf are laid over it.
  // What Lara does at each thing: data/homeSpots.js, scenes/burrowActs.js. The shut curtain outside and his hello: data/burrow.js, scenes/burrowDoor.js.
  mahito_burrow: {
    name: 'Prank Burrow', icon: '🕳️', map: false,
    day: 'rooms/mahito_burrow_day', night: 'rooms/mahito_burrow_night',
    light: 0xffeef2,
    opens: { friend: { id: 'mahito', hearts: 4 }, text: 'he hasn’t invited her yet', secret: true, appear: 'An invitation from Mahito! “Come in. Leave your shape at the door.” The curtain in the park is open.' },
    slots: {},
    painted: {
      burrow_chair:   { box: [172, 445, 528, 800], stand: [345, 866], seat: [345, 704], front: { img: 'scenery/burrow_chair', at: [146, 596, 394], y: 812 } },
      burrow_lamp:    { box: [212, 310, 318, 432], stand: [232, 866], looks: { bent: { img: 'scenery/burrow_lamp', at: [150, 300, 200] } } },
      burrow_teapot:  { box: [546, 378, 664, 472], stand: [560, 872], face: 1, at: [556, 404], tail: [668, 432], drip: 474 },
      burrow_bunny:   { box: [566, 492, 664, 606], stand: [545, 872], face: 1, looks: { up: { img: 'scenery/burrow_bunny', at: [540, 368, 176] } } },
      burrow_teddy:   { box: [548, 618, 658, 754], stand: [520, 872], face: 1, at: [600, 690] },
      burrow_strings: { box: [330, 190, 606, 340], stand: [440, 872], spots: [[372, 208], [434, 270], [497, 180], [568, 268]] },
    },
    lanterns: [{ x: 274, y: 390, r: 70 }, { x: 128, y: 712, r: 54, soft: true }, { x: 678, y: 780, r: 54, soft: true }, { x: 640, y: 312, r: 44, soft: true }],
    floor: { left: 60, right: 660, top: 850, bottom: 1400 },
    depth: { top: 830, topScale: 0.74, bottom: 1400, bottomScale: 1 },
    home: { x: 360, y: 1180 },
    wider: 0.03,
    ambient: { day: 'motes' },
    favourites: [
      { x: 170, y: 930, poses: ['look', 'idle'] },          // a sunbeam from the hole in the roof
      { x: 420, y: 1200, poses: ['sniff'] },                // the floor knows her paws
      { x: 260, y: 1050, poses: ['tilt', 'look'] },         // under all those strings
    ],
    entries: { park: { start: [96, 868], to: [230, 980] } },
    note: { at: [412, 392], small: true },   // on the wall over the chair
    exits: { out: { to: 'park', door: { x: 62, y: 640, w: 100, h: 250 }, spot: [84, 862], sign: [100, 590], label: '⌂ Park' } },
  },

  // ---- The Grinch's mountain (docs/REFINE_PLAN.md step 1b): a snowy ledge and his den behind the round door. Reached from the Map (data/meetings.js HOMES) once "One guest" is asked for.
  // Snow and a snowy day outside all year; warm lantern light inside. Everything in both pictures is painted scenery. He and Max live in the den (data/visitors.js `den`).
  grinch_ledge: {
    name: 'Snowy ledge', icon: '🏔️', map: false,
    day: 'rooms/mountain_ledge', night: 'rooms/mountain_ledge',
    sky: { night: 0.4, tint: 0xffffff },
    light: 0xeef0ff,
    opens: { asked: 'grinch_guest', text: 'he hasn’t invited her yet', appear: 'An invitation from the Grinch! His mountain is on the Map now.' },
    slots: {},
    lanterns: [{ x: 174, y: 636, r: 46 }, { x: 536, y: 636, r: 46 }, { x: 355, y: 690, r: 80, soft: true }],
    floor: { left: 60, right: 660, top: 840, bottom: 1390 },
    depth: { top: 820, topScale: 0.66, bottom: 1390, bottomScale: 1 },
    home: { x: 360, y: 1140 },
    wider: 0.03,
    ambient: { snow: true },
    favourites: [
      { x: 355, y: 900, poses: ['look', 'tilt'] },          // the open door
      { x: 170, y: 1130, poses: ['sniff'] },                // a snowy bush
      { x: 400, y: 1220, poses: ['happy', 'bow'] },         // fresh snow
    ],
    entries: { grinch_den: { start: [355, 850], to: [360, 960] } },
    note: { at: [566, 660], of: 'grinch_den' },
    exits: {
      den:  { to: 'grinch_den', door: { x: 355, y: 660, w: 200, h: 240 }, spot: [355, 850], sign: [355, 590], label: '🚪 Den' },
      down: { to: 'park', sign: [360, 1330], spot: [360, 1390], label: '⌂ Park' },
    },
  },
  grinch_den: {
    name: 'The Grinch’s den', icon: '🕯️', map: false,
    day: 'rooms/mountain_den', night: 'rooms/mountain_den',
    sky: { night: 0.5, tint: 0xffffff },
    light: 0xffe9d8,
    opens: { place: 'grinch_ledge', secret: true },
    slots: {},
    lanterns: [{ x: 360, y: 186, r: 70 }, { x: 594, y: 710, r: 70, soft: true }],
    floor: { left: 60, right: 660, top: 890, bottom: 1400 },
    depth: { top: 870, topScale: 0.74, bottom: 1400, bottomScale: 1 },
    home: { x: 360, y: 1180 },
    wider: 0.03,
    ambient: {},
    favourites: [
      { x: 420, y: 920, poses: ['look', 'tilt'] },          // by the warm stove
      { x: 190, y: 1100, poses: ['sniff'] },                // his box of odd tools
      { x: 360, y: 1150, poses: ['idle', 'happy'] },        // the round rug
    ],
    entries: { grinch_ledge: { start: [360, 1480], to: [360, 1280] } },
    note: { at: [360, 700] },
    exits: { down: { to: 'grinch_ledge', sign: [360, 1330], spot: [360, 1400], label: '⌂ Outside' } },
  },
};
