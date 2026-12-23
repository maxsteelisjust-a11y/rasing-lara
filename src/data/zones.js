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
//   creek = water across the floor that she cannot walk in (core/walk.js): the banks' edges and the bridge's planks; creek.stones = stepping stones over it
//     behind a skill gate (scenes/creek.js): gate, path (near bank to far bank), tap box, sign spot and words.
//   orbReach = how far an orb is thrown here, { x: [from, to], y: [from, to] } (scenes/visitors.js has the usual one).
//   opens = a place that is shut until Daddy has earned it (systems/places.js): any of place: id (open whenever that place is), quest: id (that quest is done), friend: { id, hearts }, day (from this game
//     day), skill: { skill, level }, meeting: id (that scene has played), stars: bakery stars, hours: [from, to) game minutes; text = what the way there and the Map say while it is shut (early = said instead when only the
//     day or the hour is missing), secret = the way in stays hidden until then, appear = said once, when it first opens (ui/map.js); such a place then stays open (state.unlocked.rooms).
//   finds = where a quest's lost things lie, per item (data/questItems.js): { flyer: [[x, y], ...] } (scenes/questItems.js).
//   scenery = props that fill the sides and middle ground, as in rooms.js (never tappable; keep the middle lane free, docs/ROOM_LAYOUT.md).
//   signs = the bakery's things on the town street, lantern = the noodle lantern there; counter / work / duck = a shop she works in (all explained where they stand).
//   map: false = not listed as a card on the Map (a Friends' place pin goes there).
//   sky = { night, tint }: one fixed lighting instead of the day/night clock (the Moonlit Circus art is already lit; night only
//     decides how much the lantern glows show).   exits other than left / right / down are tap-only: sign = where it floats,
//     door = a doorway drawn in the art that can be tapped, spot = where she stands to go through.
// Park art: portrait 1080×2400 shown 720×1600. Town path leaves left (y≈690), meadow path right (y≈690), the open back arch leads to the circus, the home path is at the bottom centre.
// Town art: bakery left, Bow Shop middle, the shuttered third shop right; the path to the park leaves on the right, under the moon arch.
import { OPENS_AT } from './noodleBar.js';

export const ZONES = {
  park: {
    name: 'Park', icon: '🌳',
    day: 'rooms/park_day',
    night: 'rooms/park_night',
    light: 0xfffaf2,
    slots: {
      // Training spot (E2): tap the mat = pick a lesson (ui/training.js). Kit pieces swap in Decorate.
      train_mat:  { x: 500, y: 850,  w: 230, tilt: 0.36, taper: 0.94, default: 'train_mat', tap: 'train' },
      training:   { x: 485, y: 884, default: 'train_hurdle' },
      training2:  { type: 'training', x: 586, y: 884, default: 'train_cones' },
      burrow:     { x: 568, y: 885, default: 'burrow_prank' },   // Mahito's Prank Burrow (data/meetings.js HOMES), by the right cherry tree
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
    entries: { bedroom: { start: [300, 1490], to: [300, 1340] }, gojo_academy: { start: [300, 1490], to: [300, 1340] }, lara_live: { start: [300, 1490], to: [300, 1340] }, glitch_studio: { start: [300, 1490], to: [300, 1340] }, circus_willow_bridge: { start: [450, 650], to: [450, 790] } },
    digs: [[450, 1350], [313, 816], [272, 934], [332, 760], [286, 1086]],   // where a sparkle crack can appear (one at a time)
    finds: { duck: [[540, 748], [280, 1230], [604, 1372]] },   // Mahito's extra ducks
    exits: {
      left:  { to: 'town', spot: [24, 700], sign: [64, 640], label: 'Town' },
      right: { to: 'meadow', spot: [696, 700], sign: [656, 640], label: 'Meadow', gate: { skill: 'track', level: 2, later: 'The meadow opens later 🌼' } },
      down:  { to: 'bedroom', sign: [300, 1360], spot: [300, 1430], label: '⌂ Home' },
      circus: { to: 'circus_willow_bridge', sign: [442, 614], spot: [442, 694], label: '🎪 Circus' },   // the open back arch; appears once Pierrot is a friend (circus_gate `opens`)
    },
  },

  // The town street (docs/TOWN_PLAN.md). The bakery is open for work (its signs = `signs`, scenes/townSigns.js); the two shops are only
  // painted until T3 (the third one stays shut until the first dig find).
  town: {
    name: 'Town', icon: '🏘️',
    day: 'rooms/town_day',
    night: 'rooms/town_night',
    light: 0xfff4f0,
    opens: { day: 3, skill: { skill: 'manners', level: 1 }, text: 'Town. Dogs must know Sit. Geese banned.', early: 'Town. Geese banned. Come back on day 3.' },
    slots: {},
    lanterns: [{ x: 48, y: 555, r: 46 }, { x: 301, y: 549, r: 46 }, { x: 498, y: 562, r: 40 }, { x: 632, y: 566, r: 34 }, { x: 140, y: 570, r: 60, soft: true }],
    floor: { left: 24, right: 696, top: 770, bottom: 1430 },
    depth: { top: 720, topScale: 0.66, bottom: 1430, bottomScale: 1.05 },
    home: { x: 360, y: 1150 },
    wider: 0.04,
    ambient: { day: 'petals', night: 'fireflies', seasonal: { christmas: 'snow' } },
    scenery: [
      { img: 'scenery/town_lamp_moon', x: 52, y: 1010, size: 1.31 },
      { img: 'scenery/town_flower_tub_rose', x: 668, y: 868, size: 0.52 },
      { img: 'scenery/town_lamp_star', x: 672, y: 1150, size: 1.14 },
      { img: 'scenery/town_flower_tub_lilac', x: 112, y: 1365, size: 0.40 },
    ],
    favourites: [
      { x: 250, y: 790, poses: ['sniff', 'look'] },         // the bakery window
      { x: 420, y: 790, poses: ['look', 'tilt'] },          // the Bow Shop window
      { x: 360, y: 1120, poses: ['idle', 'happy'] },        // the open cobbles
      { x: 205, y: 1360, poses: ['sniff'] },                // the flower tub
    ],
    // on the bakery's front: the Help wanted paper in the window, the open / closed plaque on the door, stars or her name on the blank signboard, her cups in the window
    signs: { paper: { x: 217, y: 590, w: 84, sniff: [217, 785] }, plaque: { x: 105, y: 572, w: 50 }, board: { x: 173, y: 423, star: 30, gap: 36 }, cups: { x: 184, y: 636, w: 36, gap: 34 } },
    // the two shop fronts (scenes/townShops.js): tap box round the window / the third shutter, and where Lara stands to sniff
    shops: { bow: { x: 395, y: 595, w: 116, h: 150, spot: [420, 790] }, curio: { x: 545, y: 562, w: 80, h: 102, spot: [548, 790] } },
    // the noodle lantern, hanging from the cherry tree over the lane (scenes/noodleLantern.js): its middle and size, the Help wanted paper under it, where Lara stands
    lantern: { x: 618, y: 304, w: 104, h: 108, spot: [618, 800], paper: { x: 618, y: 392, w: 70 } },
    entries: { bakery: { start: [128, 762], to: [190, 850] }, noodle_bar: { start: [640, 780], to: [560, 870] } },
    finds: { flyer: [[130, 830], [468, 905], [285, 1235], [505, 1050]] },
    exits: {
      bakery: { to: 'bakery', door: { x: 105, y: 617, w: 66, h: 200 }, spot: [130, 775], sign: [118, 700], label: '🥐 Bakery' },
      right: { to: 'park', door: { x: 668, y: 515, w: 84, h: 130 }, spot: [690, 790], sign: [650, 672], label: 'Park' },   // tap the moon arch or the sign
    },
  },

  // Lara's Bakery (docs/TOWN_PLAN.md §5), seen from behind the counter: she waits on the shop floor, customers come in by the street door and stand at
  // the counter, whose front is drawn over them (`counter`, scenes/shopFloor.js). The way in shows once Pierrot's scene in town has played.
  bakery: {
    name: 'The Bakery', icon: '🥐', map: false,
    day: 'rooms/bakery_day', night: 'rooms/bakery_night',
    light: 0xfff2e6,
    opens: { meeting: 'pierrot', secret: true, text: 'The bakery is shut. Something is honking outside.' },
    slots: {},
    lanterns: [{ x: 127, y: 235, r: 44 }, { x: 363, y: 235, r: 44 }, { x: 597, y: 235, r: 44 }, { x: 141, y: 433, r: 46 }, { x: 595, y: 433, r: 46 }, { x: 683, y: 600, r: 70, soft: true }],
    floor: { left: 130, right: 600, top: 760, bottom: 895 },
    depth: { top: 740, topScale: 0.62, bottom: 935, bottomScale: 0.92 },
    home: { x: 180, y: 880 },
    wider: 0.5,             // always the whole shop on screen
    ambient: { day: 'motes' },
    favourites: [
      { x: 200, y: 800, poses: ['sniff', 'happy'] },        // the little table with the roses
      { x: 560, y: 830, poses: ['look', 'tilt'] },          // the oven
      { x: 300, y: 870, poses: ['idle', 'happy'] },
    ],
    counter: { top: 918, bottom: 1250, trayY: 1000 },       // the counter's picture (drawn over whoever stands behind it) and where the tray lies
    work: { wait: [160, 885], pick: [315, 890], serve: [325, 890], from: [497, 765], at: [540, 935] },   // Lara waits, fetches the tray, hands it over; a customer comes in and stands
    duck: { x: 85, y: 700, h: 46 },                         // the little duck on the shelf
    entries: { town: { start: [497, 750], to: [400, 850] } },
    exits: {
      door: { to: 'town', door: { x: 497, y: 570, w: 110, h: 290 }, spot: [497, 760], sign: [497, 610], label: '⌂ Town' },
    },
  },

  // The Noodle Bar (docs/TOWN_PLAN.md §8): Lara's evening job, laid out like the bakery, so the same shop floor plays it. One evening picture, always the
  // same warm light. The way in is the lantern in town; it opens with the bakery's fourth star, evenings only.
  noodle_bar: {
    name: 'The Noodle Bar', icon: '🍜', map: false,
    day: 'rooms/noodle_bar_evening', night: 'rooms/noodle_bar_evening',
    sky: { night: 0.6, tint: 0xffffff },
    light: 0xfbe2d4,
    opens: { stars: OPENS_AT, hours: [18 * 60, 21 * 60], text: `This lantern waits for somebody with ${OPENS_AT} bakery stars 🍜`, early: 'The Noodle Bar is shut. It opens from 18:00 to 21:00 🍜' },
    slots: {},
    lanterns: [{ x: 138, y: 435, r: 50 }, { x: 578, y: 428, r: 50 }, { x: 655, y: 590, r: 70, soft: true }],
    floor: { left: 130, right: 590, top: 760, bottom: 895 },
    depth: { top: 740, topScale: 0.62, bottom: 935, bottomScale: 0.92 },
    home: { x: 180, y: 880 },
    wider: 0.5,             // always the whole shop on screen
    ambient: {},
    favourites: [
      { x: 200, y: 800, poses: ['look', 'tilt'] },          // the window with the moon
      { x: 565, y: 830, poses: ['sniff', 'happy'] },        // the steaming pots
      { x: 300, y: 870, poses: ['idle', 'happy'] },
    ],
    counter: { top: 916, bottom: 1282, trayY: 1000 },
    work: { wait: [160, 885], pick: [315, 890], serve: [325, 890], from: [487, 765], at: [540, 935] },
    duck: { x: 205, y: 611, h: 44 },                        // on the window sill
    entries: { town: { start: [487, 750], to: [390, 850] } },
    exits: {
      door: { to: 'town', door: { x: 487, y: 565, w: 116, h: 290 }, spot: [487, 760], sign: [487, 610], label: '⌂ Town' },
    },
  },

  // Moonlit Circus (DESIGN §7.2), a chain from the park: Willow Bridge, Lantern Lane, the Tent Gate, the Stage. Always warm evening (`sky` is fixed).
  // The whole chain opens when the Tent Gate does (`opens: { place }`). Art: one evening picture each.
  circus_willow_bridge: {
    name: 'Willow Bridge', icon: '🌉', map: false,
    day: 'rooms/circus_willow_bridge_evening', night: 'rooms/circus_willow_bridge_evening',
    sky: { night: 0.6, tint: 0xffffff },
    light: 0xf4dccf,
    opens: { place: 'circus_gate', secret: true },
    slots: {},
    lanterns: [{ x: 521, y: 510, r: 58 }, { x: 290, y: 520, r: 36, soft: true }, { x: 430, y: 505, r: 36, soft: true }],
    floor: { left: 40, right: 680, top: 600, bottom: 1400 },
    depth: { top: 600, topScale: 0.6, bottom: 1400, bottomScale: 1 },
    home: { x: 360, y: 1150 },
    wider: 0.03,
    ambient: { night: 'fireflies' },
    creek: {
      far: 692, near: 890, farX: [250, 470],     // she stays between the bridge posts, so none is ever drawn under her
      deck: [[692, 330, 395], [826, 265, 455], [890, 248, 472]],
      // The second way over: hop stone to stone (path = near bank, the four stones, far bank). The bridge is always there.
      stones: {
        gate: { skill: 'jump', level: 3 },
        path: [[588, 894], [592, 822], [618, 787], [648, 751], [678, 720], [645, 688]],
        tap: { x: 624, y: 772, w: 88, h: 150 },
        sign: [592, 905],
        text: {
          locked: '🐾 Jump 3', open: '🌟 Hop!',
          hint: '🌟 Skill gate: the stones need Jump 3. Train Jump in the park. The bridge is always open!',
          ready: '🌟 Skill gate: Lara knows Jump 3, so tap the stones to hop across!',
          blocked: 'the bridge is always open 🌉',
          go: ['Watch me!', 'Ready… set…'],
          says: ['I did it!', 'No splash!', 'Wheee!'],
        },
      },
    },
    favourites: [
      { x: 365, y: 770, poses: ['look', 'tilt'] },          // on the bridge, watching the water
      { x: 160, y: 930, poses: ['sniff'] },                 // the flowers on the bank
      { x: 520, y: 950, poses: ['look', 'tilt'] },          // by the stepping stones
      { x: 360, y: 1100, poses: ['idle', 'happy'] },
    ],
    entries: {
      park:                { start: [360, 1480], to: [360, 1280] },
      circus_lantern_lane: { start: [360, 620], to: [360, 665] },
    },
    exits: {
      lane: { to: 'circus_lantern_lane', sign: [360, 505], spot: [360, 625], label: '🏮 Lantern Lane' },
      down: { to: 'park', sign: [360, 1330], spot: [360, 1400], label: '⌂ Park' },
    },
  },
  // Lantern Lane: scenery only (the cart and the lantern are painted; nothing to tap but the ways on and back).
  circus_lantern_lane: {
    name: 'Lantern Lane', icon: '🏮', map: false,
    day: 'rooms/circus_lantern_lane_evening', night: 'rooms/circus_lantern_lane_evening',
    sky: { night: 0.6, tint: 0xffffff },
    light: 0xf4dccf,
    opens: { place: 'circus_gate', secret: true },
    slots: {},
    lanterns: [{ x: 645, y: 488, r: 62 }, { x: 188, y: 555, r: 34, soft: true }, { x: 400, y: 450, r: 70, soft: true }],
    floor: { left: 40, right: 680, top: 720, bottom: 1400 },
    depth: { top: 700, topScale: 0.66, bottom: 1400, bottomScale: 1 },
    home: { x: 360, y: 1150 },
    wider: 0.03,
    ambient: { night: 'fireflies' },
    favourites: [
      { x: 180, y: 780, poses: ['look', 'tilt'] },          // by the painted cart
      { x: 580, y: 790, poses: ['sniff'] },                 // the flowers under the lantern
      { x: 390, y: 760, poses: ['look', 'happy'] },         // looking at the big top
      { x: 360, y: 1080, poses: ['idle', 'happy'] },
    ],
    entries: {
      circus_willow_bridge: { start: [360, 1480], to: [360, 1280] },
      circus_gate:          { start: [390, 720], to: [380, 850] },
    },
    exits: {
      gate: { to: 'circus_gate', sign: [390, 640], spot: [390, 720], label: '🎪 Tent Gate' },
      down: { to: 'circus_willow_bridge', sign: [360, 1330], spot: [360, 1400], label: '⌂ Bridge' },
    },
  },

  // The Tent Gate and the Stage. Both day and night pictures exist, but the clock does not switch them until the director decides.
  // Pierrot's friendship opens the circus; Pomni + Jax are met here (data/meetings.js) and visit in the evening.
  circus_gate: {
    name: 'Moonlit Circus', icon: '🎪', map: false,
    day: 'rooms/circus_gate_day', night: 'rooms/circus_gate_night',
    sky: { night: 0.6, tint: 0xffffff },
    light: 0xf4dccf,
    opens: { friend: { id: 'pierrot', hearts: 2 }, day: 4, secret: true, text: 'Pierrot knows a place… be better friends first (2 💗)',
      early: 'The striped tent isn’t up yet. Come back on day 4 🎪',
      appear: '🎪 A striped tent has appeared past the park’s back arch!' },
    slots: {},
    lanterns: [{ x: 234, y: 470, r: 64 }, { x: 486, y: 470, r: 64 }, { x: 360, y: 560, r: 70, soft: true }],
    floor: { left: 40, right: 680, top: 730, bottom: 1400 },
    depth: { top: 700, topScale: 0.68, bottom: 1400, bottomScale: 1 },
    home: { x: 360, y: 1180 },
    wider: 0.03,
    ambient: { night: 'fireflies' },
    scenery: [
      { img: 'scenery/gate_ticket_booth', x: 115, y: 930, size: 1.16 },
      { img: 'scenery/gate_balloon_stand', x: 615, y: 915, size: 1.25 },
      { img: 'scenery/gate_barrel_short', x: 64, y: 1185, size: 0.47 },
      { img: 'scenery/gate_barrel_tall', x: 115, y: 1300, size: 0.58 },
    ],
    favourites: [
      { x: 370, y: 780, poses: ['look', 'tilt'] },          // the red carpet
      { x: 245, y: 780, poses: ['sniff'] },                 // the flower bed
      { x: 360, y: 1000, poses: ['idle', 'happy'] },
    ],
    entries: {
      circus_lantern_lane: { start: [360, 1480], to: [360, 1280] },
      circus_stage:        { start: [370, 700], to: [370, 820] },
    },
    exits: {
      stage: { to: 'circus_stage', door: { x: 370, y: 570, w: 130, h: 200 }, spot: [370, 710], label: '🎭 Stage' },
      down:  { to: 'circus_lantern_lane', sign: [360, 1330], spot: [360, 1400], label: '⌂ Lane' },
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
    depth: { top: 680, topScale: 0.7, bottom: 1400, bottomScale: 1 },
    home: { x: 360, y: 1150 },
    wider: 0.03,
    ambient: {},
    scenery: [
      { img: 'scenery/stage_juggling_trunk', x: 120, y: 960, size: 0.82 },
      { img: 'scenery/stage_balance_ball', x: 600, y: 990, size: 0.66 },
      { img: 'scenery/stage_spotlight', x: 615, y: 1230, size: 0.90 },
    ],
    favourites: [
      { x: 360, y: 810, poses: ['bow', 'happy'] },          // the round rug
      { x: 210, y: 1050, poses: ['idle', 'look'] },
    ],
    entries: { circus_gate: { start: [360, 1480], to: [360, 1280] } },
    exits: {
      down: { to: 'circus_gate', sign: [360, 1330], spot: [360, 1400], label: '⌂ Gate' },
    },
  },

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
    ambient: { day: 'petals', night: 'fireflies' },
    favourites: [
      { x: 360, y: 880, poses: ['look', 'tilt'] },          // before the doors
      { x: 215, y: 1140, poses: ['sniff'] },                // the glowing crack in the path
      { x: 570, y: 1180, poses: ['sniff', 'idle'] },        // the flowers
    ],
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
    exits: { down: { to: 'park', sign: [360, 1350], spot: [360, 1410], label: '⌂ Park' } },
  },
};
