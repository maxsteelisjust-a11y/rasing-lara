// Zones outside the house: each one is a room-shaped entry (same fields as data/rooms.js: day/night art, floor, depth,
// home, lanterns, ambient, exits) and rooms.js merges them into ROOMS, so the Room scene plays them like any room.
// Extra fields for outside places:
//   wider = how much more of the scene fits on screen than in the house (added to the Zoom setting, §4.0).
//   entries = where she appears when she arrives from a place that has no side to slide in from (the house doors):
//     { from-place: { start: [x, y], to: [x, y] } }, she fades in at start and walks to `to`.
//   digs = spots on the lawn where a dig crack can appear, [x, y] (scenes/digSpots.js, data/loot.js).
//   exits: left / right as in rooms.js; `down` = a sign at the bottom edge, tap only (sign = where it floats, spot = where
//     she stands). `gate` = { skill, level, later } from data/skills.js: shut until Lara has it ("Lara needs Track 2"; `later` is said instead while that skill cannot be trained yet);
//     a place not built yet uses SOON in rooms.js.
//   opens = a place that is shut until Daddy has earned it: { friend: { id, hearts }, text } (systems/places.js; its way in stays
//     hidden and the Map pin says `text` until then).   map: false = not listed as a card on the Map (a Friends' place pin goes there).
//   sky = { night, tint }: one fixed lighting instead of the day/night clock (the Moonlit Circus art is already lit; night only
//     decides how much the lantern glows show).   exits other than left / right / down are tap-only: sign = where it floats,
//     door = a doorway drawn in the art that can be tapped, spot = where she stands to go through.
// Park art: portrait 1080×2400 shown 720×1600. Town path leaves left (y≈690), meadow path right (y≈690), the open back arch leads to the circus, the home path is at the bottom centre.
export const ZONES = {
  park: {
    name: 'Park', icon: '🌳',
    day: 'rooms/park_day',
    night: 'rooms/park_night',
    light: 0xfffaf2,
    slots: {
      // Training spot (E2): tap the mat = pick a lesson (ui/training.js). Kit pieces swap in Decorate.
      train_mat:  { x: 250, y: 1010, w: 230, tilt: 0.36, taper: 0.94, default: 'train_mat', tap: 'train' },
      training:   { x: 440, y: 930, default: 'train_hurdle' },
      training2:  { type: 'training', x: 590, y: 880, default: 'train_cones' },
      burrow:     { x: 630, y: 770, default: 'burrow_prank' },   // Mahito's Prank Burrow (data/meetings.js HOMES), by the right cherry tree
    },
    lanterns: [],   // no fixed lamp posts in the portrait park; night life is the fireflies
    floor: { left: 24, right: 696, top: 690, bottom: 1430 },
    depth: { top: 640, topScale: 0.5, bottom: 1430, bottomScale: 1.05 },
    home: { x: 360, y: 1200 },
    wider: 0.1,
    ambient: { day: 'petals', night: 'fireflies', seasonal: { christmas: 'snow' } },
    favourites: [
      { x: 130, y: 770, poses: ['look', 'idle'] },          // by the fountain
      { x: 100, y: 1370, poses: ['sniff'] },                // the flowers
      { x: 470, y: 1060, poses: ['stretch', 'idle'] },      // a sunny patch of grass
      { x: 440, y: 740, poses: ['look', 'tilt'] },          // under the open arch
    ],
    entries: { bedroom: { start: [300, 1490], to: [300, 1340] }, circus_gate: { start: [450, 650], to: [450, 790] } },
    digs: [[560, 1180], [480, 800], [320, 860], [620, 1020], [330, 1350]],   // where a sparkle crack can appear (one at a time)
    exits: {
      left:  { to: 'town', spot: [24, 700], sign: [64, 720], label: 'Town' },
      right: { to: 'meadow', spot: [696, 700], sign: [656, 720], label: 'Meadow', gate: { skill: 'track', level: 2, later: 'The meadow opens later 🌼' } },
      down:  { to: 'bedroom', sign: [300, 1360], spot: [300, 1430], label: '⌂ Home' },
      circus: { to: 'circus_gate', sign: [450, 620], spot: [450, 700], label: '🎪 Circus' },   // the open back arch; appears once Pierrot is a friend (circus_gate `opens`)
    },
  },

  // Moonlit Circus, small zone (DESIGN §7.2): the Tent Gate and the Stage. Always warm evening (`sky` is fixed; the day and night pictures
  // both exist, but the clock does not switch them until the director decides). Pierrot's friendship opens it; Pomni + Jax are met here (data/meetings.js) and visit in the evening.
  circus_gate: {
    name: 'Moonlit Circus', icon: '🎪', map: false,
    day: 'rooms/circus_gate_day', night: 'rooms/circus_gate_night',
    sky: { night: 0.6, tint: 0xffffff },
    light: 0xf4dccf,
    opens: { friend: { id: 'pierrot', hearts: 2 }, text: 'Pierrot knows a place… be better friends first (2 💗)' },
    slots: {},
    lanterns: [{ x: 234, y: 470, r: 64 }, { x: 486, y: 470, r: 64 }, { x: 360, y: 560, r: 70, soft: true }],
    floor: { left: 40, right: 680, top: 730, bottom: 1400 },
    depth: { top: 700, topScale: 0.55, bottom: 1400, bottomScale: 1 },
    home: { x: 360, y: 1180 },
    wider: 0.1,
    ambient: { night: 'fireflies' },
    favourites: [
      { x: 370, y: 780, poses: ['look', 'tilt'] },          // the red carpet
      { x: 120, y: 790, poses: ['sniff'] },                 // the flower bed
      { x: 560, y: 1000, poses: ['idle', 'happy'] },
    ],
    entries: {
      park:         { start: [360, 1480], to: [360, 1280] },
      circus_stage: { start: [370, 700], to: [370, 820] },
    },
    exits: {
      stage: { to: 'circus_stage', door: { x: 370, y: 570, w: 130, h: 200 }, spot: [370, 710], label: '🎭 Stage' },
      down:  { to: 'park', sign: [360, 1330], spot: [360, 1400], label: '⌂ Park' },
    },
  },
  circus_stage: {
    name: 'Circus Stage', icon: '🎭', map: false,
    day: 'rooms/circus_stage_day', night: 'rooms/circus_stage_night',
    sky: { night: 0.6, tint: 0xffffff },
    light: 0xf2d6c8,
    slots: {},
    lanterns: [{ x: 160, y: 430, r: 60, soft: true }, { x: 560, y: 430, r: 60, soft: true }],
    floor: { left: 60, right: 660, top: 700, bottom: 1400 },
    depth: { top: 680, topScale: 0.58, bottom: 1400, bottomScale: 1 },
    home: { x: 360, y: 1150 },
    wider: 0.1,
    ambient: {},
    favourites: [
      { x: 360, y: 810, poses: ['bow', 'happy'] },          // the round rug
      { x: 210, y: 1050, poses: ['idle', 'look'] },
    ],
    entries: { circus_gate: { start: [360, 1480], to: [360, 1280] } },
    exits: {
      down: { to: 'circus_gate', sign: [360, 1330], spot: [360, 1400], label: '⌂ Gate' },
    },
  },
};
