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
    entries: { bedroom: { start: [360, 680], to: [360, 600] } },
    digs: [[560, 600], [470, 360], [320, 380], [620, 540], [330, 640]],   // where a sparkle crack can appear (one at a time)
    exits: {
      left:  { to: 'town', spot: [24, 330], label: 'Town' },
      right: { to: 'meadow', spot: [696, 335], label: 'Meadow', gate: { skill: 'track', level: 2 } },
      down:  { to: 'bedroom', sign: [360, 662], spot: [360, 690], label: 'Home' },
    },
  },
};

// Places planned but not built (data only, not in ROOMS): the Map lists them as "soon".
// Moonlit Circus (DESIGN §7.2): always warm evening, grows in sizes: small = tent gate + stage, medium adds Lantern Lane,
// full adds the Willow Bridge (gate: Jump 3). Opens when Pomni + Jax's meeting is built (data/meetings.js pomni_jax).
export const LATER_ZONES = {
  circus: { name: 'Moonlit Circus', icon: '🎪', scenes: ['willow_bridge', 'lantern_lane', 'tent_gate', 'stage'], build: { small: ['tent_gate', 'stage'], medium: ['lantern_lane', 'tent_gate', 'stage'], full: ['willow_bridge', 'lantern_lane', 'tent_gate', 'stage'] },
    gates: { willow_bridge: { skill: 'jump', level: 3 } }, light: 'evening' },
};
