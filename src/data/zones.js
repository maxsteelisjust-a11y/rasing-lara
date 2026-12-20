// Zones outside the house: each one is a room-shaped entry (same fields as data/rooms.js: day/night art, floor, depth,
// home, lanterns, ambient, exits) and rooms.js merges them into ROOMS, so the Room scene plays them like any room.
// Extra fields for outside places:
//   wider = how much more of the scene fits on screen than in the house (added to the Zoom setting, §4.0).
//   entries = where she appears when she arrives from a place that has no side to slide in from (the house doors):
//     { from-place: { start: [x, y], to: [x, y] } }, she fades in at start and walks to `to`.
//   exits: left / right as in rooms.js; `down` = a sign at the bottom edge, tap only (sign = where it floats, spot = where
//     she stands). `locked` = the words shown when the way is shut (a skill gate); a place not built yet uses SOON in rooms.js.
//   spots = named places on the lawn later stages use (training mat, dig spots...). Position only, nothing reads them yet.
// Park art: 1024×1024 shown in the 720×720 room. Town path leaves left (y≈280), meadow path leaves right (y≈290).
export const ZONES = {
  park: {
    name: 'Park', icon: '🌳',
    day: 'rooms/park_day',
    night: 'rooms/park_night',
    light: 0xfffaf2,
    slots: {
      toy_basket: { x: 110, y: 610, default: 'basket_rose', tap: 'toys' },   // the picnic basket: where fetch toys come from
    },
    lanterns: [{ x: 78, y: 120, r: 70 }, { x: 636, y: 120, r: 70 }],
    floor: { left: 24, right: 696, top: 305, bottom: 690 },
    depth: { top: 270, topScale: 0.6, bottom: 710, bottomScale: 1 },
    home: { x: 360, y: 560 },
    wider: 0.1,
    ambient: { day: 'petals', night: 'fireflies' },
    entries: { bedroom: { start: [360, 680], to: [360, 600] } },
    spots: { training_mat: [190, 470] },
    exits: {
      left:  { to: 'town', spot: [24, 330], label: 'Town' },
      right: { to: 'meadow', spot: [696, 335], label: 'Meadow', locked: 'Lara needs Track 2 first 🐾' },
      down:  { to: 'bedroom', sign: [360, 662], spot: [360, 690], label: 'Home' },
    },
  },
};
