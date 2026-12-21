// Zones outside the house: each one is a room-shaped entry (same fields as data/rooms.js: day/night art, floor, depth,
// home, lanterns, ambient, exits) and rooms.js merges them into ROOMS, so the Room scene plays them like any room.
// Extra fields for outside places:
//   wider = how much more of the scene fits on screen than in the house (added to the Zoom setting, §4.0).
//   entries = where she appears when she arrives from a place that has no side to slide in from (the house doors):
//     { from-place: { start: [x, y], to: [x, y] } }, she fades in at start and walks to `to`.
//   digs = spots on the lawn where a dig crack can appear, [x, y] (scenes/digSpots.js, data/loot.js).
//   exits: left / right as in rooms.js; `down` = a sign at the bottom edge, tap only (sign = where it floats, spot = where
//     she stands). `gate` = { skill, level } from data/skills.js: shut until Lara has it ("Lara needs Track 2");
//     a place not built yet uses SOON in rooms.js.
//   opens = a place that is shut until Daddy has earned it: { friend: { id, hearts }, text } (systems/places.js; its way in stays
//     hidden and the Map pin says `text` until then).   map: false = not listed as a card on the Map (a Friends' place pin goes there).
//   sky = { night, tint }: one fixed lighting instead of the day/night clock (the Moonlit Circus art is already lit; night only
//     decides how much the lantern glows show).   exits other than left / right / down are tap-only: sign = where it floats,
//     door = a doorway drawn in the art that can be tapped, spot = where she stands to go through.
// Park art: 1024×1024 shown in the 720×720 room. Town path leaves left (y≈280), meadow path leaves right (y≈290).
export const ZONES = {
  park: {
    name: 'Park', icon: '🌳',
    day: 'rooms/park_day',
    night: 'rooms/park_night',
    light: 0xfffaf2,
    slots: {
      // Training spot (E2): tap the mat = pick a lesson (ui/training.js). Kit pieces swap in Decorate.
      train_mat:  { x: 258, y: 498, w: 230, tilt: 0.36, taper: 0.94, default: 'train_mat', tap: 'train' },
      training:   { x: 420, y: 452, default: 'train_hurdle' },
      training2:  { type: 'training', x: 572, y: 420, default: 'train_cones' },
      burrow:     { x: 628, y: 336, default: 'burrow_prank' },   // Mahito's Prank Burrow (data/meetings.js HOMES), under the right cherry tree
    },
    lanterns: [{ x: 78, y: 120, r: 70 }, { x: 636, y: 120, r: 70 }],
    floor: { left: 24, right: 696, top: 305, bottom: 690 },
    depth: { top: 270, topScale: 0.6, bottom: 710, bottomScale: 1 },
    home: { x: 360, y: 560 },
    wider: 0.1,
    ambient: { day: 'petals', night: 'fireflies' },
    entries: { bedroom: { start: [360, 680], to: [360, 600] }, circus_gate: { start: [212, 346], to: [240, 420] } },
    digs: [[560, 600], [470, 360], [320, 380], [620, 540], [330, 640]],   // where a sparkle crack can appear (one at a time)
    exits: {
      left:  { to: 'town', spot: [24, 330], label: 'Town' },
      right: { to: 'meadow', spot: [696, 335], label: 'Meadow', gate: { skill: 'track', level: 2 } },
      down:  { to: 'bedroom', sign: [360, 662], spot: [360, 690], label: '⌂ Home' },
      circus: { to: 'circus_gate', sign: [212, 322], spot: [212, 352], label: '🎪 Circus' },   // appears once Pierrot is a friend (circus_gate `opens`)
    },
  },

  // Moonlit Circus, small zone (DESIGN §7.2): the Tent Gate and the Stage. Always warm evening (one picture each, no day/night
  // pair, so `sky` is fixed). Pierrot's friendship opens it; Pomni + Jax are met here (data/meetings.js) and visit in the evening.
  circus_gate: {
    name: 'Moonlit Circus', icon: '🎪', map: false,
    day: 'rooms/circus_tent_gate', night: 'rooms/circus_tent_gate',
    sky: { night: 0.6, tint: 0xffffff },
    light: 0xf4dccf,
    opens: { friend: { id: 'pierrot', hearts: 2 }, text: 'Pierrot knows a place… be better friends first (2 💗)' },
    slots: {},
    lanterns: [{ x: 241, y: 312, r: 64 }, { x: 480, y: 312, r: 64 }, { x: 360, y: 360, r: 70, soft: true }],
    floor: { left: 40, right: 680, top: 446, bottom: 690 },
    depth: { top: 410, topScale: 0.6, bottom: 710, bottomScale: 1 },
    home: { x: 360, y: 580 },
    wider: 0.1,
    ambient: { night: 'fireflies' },
    entries: {
      park:         { start: [360, 700], to: [360, 600] },
      circus_stage: { start: [360, 452], to: [360, 520] },
    },
    exits: {
      stage: { to: 'circus_stage', door: { x: 360, y: 350, w: 150, h: 120 }, spot: [360, 452], label: '🎭 Stage' },
      down:  { to: 'park', sign: [360, 666], spot: [360, 690], label: '⌂ Park' },
    },
  },
  circus_stage: {
    name: 'Circus Stage', icon: '🎭', map: false,
    day: 'rooms/circus_stage', night: 'rooms/circus_stage',
    sky: { night: 0.6, tint: 0xffffff },
    light: 0xf2d6c8,
    slots: {},
    lanterns: [{ x: 155, y: 132, r: 54, soft: true }, { x: 562, y: 132, r: 54, soft: true }],
    floor: { left: 60, right: 660, top: 440, bottom: 690 },
    depth: { top: 420, topScale: 0.62, bottom: 710, bottomScale: 1 },
    home: { x: 360, y: 560 },
    wider: 0.1,
    ambient: {},
    entries: { circus_gate: { start: [360, 700], to: [360, 600] } },
    exits: {
      down: { to: 'circus_gate', sign: [360, 666], spot: [360, 690], label: '⌂ Gate' },
    },
  },
};

