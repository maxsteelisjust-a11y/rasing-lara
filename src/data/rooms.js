// Rooms: an empty shell (day + night art) plus furniture slots filled from data/furniture.js.
// All positions are in the room's units: the portrait picture (1080x2400 art) is 720 wide x 1600 tall (WORLD in data/camera.js). light = the room's own colour laid over Lara (props get the
// day/night light only, like the walls). floor = walkable box. wider = how much more of the room's width is on screen (added to the Zoom setting). depth = perspective: at y=top she is
// drawn at topScale, at y=bottom at full size. home = where she trots back to (front middle).
// slots: key = slot type (or give `type` for a second slot of the same kind). x, y = middle of the
//   piece's bottom edge on the floor. default = piece used until Daddy picks another in Decorate.
//   tap = what tapping it does ('toys' opens the toy sheet, 'bowl', 'bed', 'lamp').
//   Carpets: w = width in room pixels, tilt = how flat the floor makes it (height ÷ width), taper = far edge width share. label = its own tab name in Decorate.
//   type 'friend' = a Friends' corner: empty until Daddy puts a friend's present there (no default).
// scenery: [{ img, x, y, size, flip }] non-tappable decor that only dresses edges and corners (not in Decorate): x, y = middle of its bottom edge, size = height next to Lara there, unless = a slot: gone while something stands in it.
// painted: { id: { box: [x0, y0, x1, y1] = tap area } } big pieces that are part of the picture (scenes/roomPainted.js), never in Decorate. An id of data/homeSpots.js = a cosy spot of Lara's
//   (scenes/cosySpots.js): stand = where she goes, seat = up on it, beside = { slot, stand }: her place while something stands in that slot, den: true = where she sleeps in a room without a bed.
//   face = which way she looks there (-1 left, 1 right), along = where she walks on to, glass = the window panes, spots = little stars that twinkle, at = where water, a bubble or a cookie appears, over = a piece this one lies in front of, anywhere: true = she goes to the spot Daddy tapped (the rug), brings = pictures of small things that come out of it.
//   tap = an action instead: 'cards' (the binder), 'fridge' (stock + Market), 'cook' (food menu), 'bath' (stand = where she hops out), 'potty' (stand = in front of it, seat = her feet up on it), 'trophies', 'keepsakes', 'photos', 'tv' (a meeting, data/meetings.js, or else a show). The TV: screen = [x, y, width] of the glass, states = pictures for it (a scene's
//   { prop: 'tv', state }). looks = pictures laid over a piece while something happens ({ open: { img, at: [left, top, width], glows } }: open fridge, lit stove, foam in the tub); front = a cut-out of it ({ img, at, y }) for a piece that stands out on the
//   floor at y, so she can walk behind it. Both have a `_day` and a `_night` picture (glows: one picture with its own light).
//   pieces = [{ img, at, y }]: a big thing that is not in the picture but laid over it (y = it stands out there and Lara may be behind it; without: always behind her; the ground it takes: `blocks` in data/zones.js), back: true = friends may stand in front of it. steam = where the stove steams. photos.frames = the inside of each frame, trophies.boards = [x0, x1, y, height of a cup] per board.
// walls: [{ img, x, y, w, season }] decorations hung on the wall (middle + width) while that season is on; part of the picture, never tappable.
// favourites: [{ x, y, poses }] places she likes to trot to and rest at (rug, window, sunbeam, flowers), unless = as in scenery; beams: soft sunbeams by day { x, y, w, h, angle, alpha }.
// meal = where Lara sits to eat a cooked meal (kitchen, in front of the table).
// exits: one per side ('left' / 'right'): to = the room next door. Walking her to
//   that floor edge while Daddy points past it slides the next room in. door = a doorway drawn in the room art (rooms with open archways have no door: the edge slide and a sign do it)
//   ({ x, y, w, h }, middle + size): tapping it sends her through. spot = where she stands to go through the door
//   (and where she arrives when she comes in that way). label = words on the little sign.
//   ask = where she stands when she asks Daddy to go through it (data/homeSpots.js RHYTHM).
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
    name: 'Bedroom', icon: '🛏️', pic: 'ui/place_bedroom',
    day: 'rooms/bedroom_day',
    night: 'rooms/bedroom_night',
    light: 0xfff0f5,
    wider: 0.15,   // both ways out are on screen with the bed between them
    slots: {
      carpet:     { x: 350, y: 1110, w: 500, tilt: 0.36, taper: 0.84, default: 'carpet_rose' },
      bed:        { x: 474, y: 925, default: 'den_rose', tap: 'bed' },
      lamp:       { x: 262, y: 905, default: 'lamp_rose', tap: 'lamp' },
      toy_basket: { x: 150, y: 1325, default: 'basket_rose', tap: 'toys' },
      food_bowl:  { x: 628, y: 1320, default: 'food_bowl_rose', tap: 'bowl' },
      water_bowl: { x: 628, y: 1205, default: 'water_bowl_rose', tap: 'bowl' },
      friend_left:  { type: 'friend', label: 'Left corner', x: 100, y: 1050 },
      friend_right: { type: 'friend', label: 'Right corner', x: 606, y: 1070 },
    },
    painted: {
      bed_window: { box: [390, 385, 528, 640], stand: [400, 965], glass: [446, 400, 556, 560] },
      bed_shelf:  { box: [216, 455, 370, 755], stand: [225, 935], along: [322, 935], face: 1, at: [265, 640], brings: ['items/yarn_ball'] },   // at = the yarn ball
      bed_moons:  { box: [606, 372, 693, 488], stand: [632, 940], beside: { slot: 'friend_right', stand: [520, 962] }, spots: [[655, 412], [617, 458], [635, 482], [684, 480]] },
    },
    lanterns: [
      { x: 43, y: 553, r: 72 }, { x: 197, y: 553, r: 64 },
      { x: 127, y: 413, r: 44, soft: true }, { x: 657, y: 433, r: 48, soft: true },
    ],
    floor: { left: 40, right: 690, top: 885, bottom: 1340 },   // in front of the flower pots and the shelf
    depth: { top: 850, topScale: 0.66, bottom: 1340, bottomScale: 1 },
    home: { x: 350, y: 1180 },
    ambient: { day: 'petals', night: 'fireflies' },
    favourites: [
      { x: 350, y: 1110, poses: ['idle', 'happy'] },        // the rug
      { x: 250, y: 1010, poses: ['stretch', 'idle'] },      // the sunbeam
      { x: 95, y: 905, poses: ['sniff'] },                  // the flowers by the door
    ],
    entries: { park: { start: [120, 895], to: [250, 1010], door: true } },
    exits: {
      left:  { to: 'park', door: { x: 98, y: 650, w: 130, h: 360 }, spot: [120, 895], label: 'Park' },
      right: { to: 'lounge', door: { x: 696, y: 690, w: 44, h: 360 }, spot: [670, 900], sign: [650, 560], label: 'Lounge', ask: [632, 942] },   // the archway at the edge
    },
  },

  // Lounge: the cosy room and the collection area (§4.8). The sofa, fireplace, TV, frames, trophy shelf and keepsake shelf (with the card binder) are part of the
  // picture (`painted`); the tree, rug and Friends' corners are separate. No toy basket here: what she plays with comes out from under the sofa (`toys`). The floor starts in front of the hearth and the sofa; whoever sits up on the sofa keeps the
  // size of someone right in front of it (`depth.top`). Open archways at both sides: left to the bedroom, right to the kitchen.
  lounge: {
    name: 'Lounge', icon: '🛋️', pic: 'ui/place_lounge',
    day: 'rooms/lounge_day',
    night: 'rooms/lounge_night',
    wider: 0.15,   // like the other rooms: the whole width is on screen, so a friend's present in a corner is never cut off when Lara walks to one side
    light: 0xfff2f6,
    slots: {
      carpet:      { x: 372, y: 1128, w: 430, tilt: 0.36, taper: 0.84, default: 'carpet_rose', label: 'Rug' },
      tree:        { x: 192, y: 1215, season: 'christmas' },   // only while the season is on; empty until she has a tree
      friend_left:  { type: 'friend', label: 'Left corner', x: 160, y: 1328 },
      friend_right: { type: 'friend', label: 'Right corner', x: 562, y: 1318 },
    },
    painted: {
      sofa:     { box: [256, 704, 590, 930], stand: [370, 966], seat: [364, 842] },
      window:   { box: [262, 440, 545, 578], stand: [330, 966], seat: [322, 842] },
      tv:       { box: [64, 704, 210, 802], tap: 'tv', stand: [92, 990], screen: [149, 748, 96.67], states: { vox: 'furniture/lounge_tv_vox_screen' } },   // she sits left of it: her `look` goes up to the right
      fire:     { box: [64, 808, 248, 938], stand: [166, 1004], beside: { slot: 'tree', stand: [345, 1006] }, den: true },
      photos:   { box: [82, 345, 232, 432], tap: 'photos', frames: [[91, 365, 144, 421], [169, 365, 221, 421]] },
      trophies: { box: [80, 446, 232, 576], tap: 'trophies', boards: [[93, 223, 495, 29], [93, 223, 550, 35]] },
      keepsakes: { box: [568, 446, 646, 526], tap: 'keepsakes', boards: [[573, 633, 486, 24], [573, 633, 527, 24]] },   // what her nose finds (data/scents.js)
      binder:   { box: [568, 530, 646, 578], tap: 'cards' },
    },
    lanterns: [{ x: 233, y: 318, r: 58 }, { x: 563, y: 329, r: 58 }, { x: 150, y: 884, r: 78, soft: true }],   // the last one is the fire
    walls: [   // fairy lights over the curtain and along the window sill: the top bar would hide anything higher on a phone
      { img: 'scenery/christmas_string_lights', x: 404, y: 412, w: 335, season: 'christmas' },
      { img: 'scenery/christmas_string_lights', x: 404, y: 666, w: 326, season: 'christmas' },
    ],
    floor: { left: 30, right: 690, top: 955, bottom: 1340 },
    depth: { top: 905, topScale: 0.674, bottom: 1340, bottomScale: 1 },
    home: { x: 360, y: 1170 },
    toys: { x: 536, y: 928, stand: [560, 975] },
    ambient: { day: 'motes', night: 'fireflies' },
    favourites: [
      { x: 380, y: 1130, poses: ['idle', 'happy'] },        // the rug
      { x: 310, y: 1050, poses: ['stretch', 'idle'] },      // the light from the window
      { x: 560, y: 1040, poses: ['sniff', 'idle'] },        // the free corner beside the sofa
    ],
    exits: {
      left:  { to: 'bedroom', sign: [70, 644], label: 'Bedroom', ask: [85, 1060] },
      right: { to: 'kitchen', sign: [653, 644], label: 'Kitchen', ask: [640, 1095] },
    },
  },

  // Kitchen: one fitted wall. The fridge, sink, stove, table and cushion are part of the picture (`painted`); the mat, her bowls and the Friends' corner are separate. The whole width is on
  // screen (`wider`), because the fridge and the stove reach the picture's edges. The exit signs hang over the open floor, below the painted pieces.
  kitchen: {
    name: 'Kitchen', icon: '🍳', pic: 'ui/place_kitchen',
    day: 'rooms/kitchen_day',
    night: 'rooms/kitchen_night',
    light: 0xfff6ea,
    wider: 0.15,
    slots: {
      mat:        { x: 375, y: 1000, w: 300, tilt: 0.32, taper: 0.86, default: 'mat_butter' },
      food_bowl:  { x: 300, y: 1298, default: 'food_bowl_rose', tap: 'bowl' },
      water_bowl: { x: 474, y: 1215, default: 'water_bowl_rose', tap: 'bowl' },
      friend_right: { type: 'friend', label: 'Right corner', x: 605, y: 1075 },
    },
    painted: {
      fridge: { box: [18, 490, 206, 886], tap: 'fridge', looks: { open: { img: 'furniture/kitchen_fridge_open', at: [9.3, 646.7, 277.3] } } },
      stove:  { box: [502, 582, 702, 886], tap: 'cook', looks: { lit: { img: 'furniture/kitchen_stove_lit', at: [500, 623.3, 220], glows: true } }, steam: [609, 640], stand: [530, 948], face: 1 },
      table:  { box: [67, 966, 255, 1110], tap: 'cook', front: { img: 'furniture/kitchen_table_front', at: [67.3, 966.7, 187.3], y: 1102 } },
      cushion: { box: [67, 1050, 173, 1110], over: 'table', stand: [150, 1136], seat: [121, 1094] },
      cookie_jar: { box: [218, 604, 286, 684], stand: [250, 945], at: [250, 640], brings: ['items/biscuit'] },
      sink:   { box: [290, 600, 452, 736], stand: [370, 942], at: [380, 680] },
    },
    meal: [300, 1125],
    lanterns: [{ x: 206, y: 246, r: 62 }, { x: 515, y: 246, r: 62 }, { x: 95, y: 408, r: 58 }, { x: 636, y: 408, r: 58 }],
    floor: { left: 40, right: 680, top: 930, bottom: 1300 },
    depth: { top: 905, topScale: 0.674, bottom: 1340, bottomScale: 1 },   // the lounge's scale
    home: { x: 360, y: 1130 },
    ambient: { day: 'motes' },
    favourites: [
      { x: 410, y: 1130, poses: ['stretch', 'idle'] },      // the sunny floor
      { x: 575, y: 1285, poses: ['sniff'] },                // the flowers by the towel basket
    ],
    exits: {
      left:  { to: 'lounge', sign: [70, 1200], label: 'Lounge', ask: [90, 1150] },
      right: { to: 'bathroom', sign: [650, 1200], label: 'Bath' },
    },
  },

  // Bathroom: the tub and the toilet are part of the picture (`painted`). The floor starts in front of both and ends before the painted towels and basket in the front corners.
  bathroom: {
    name: 'Bathroom', icon: '🛁', pic: 'ui/place_bathroom',
    day: 'rooms/bathroom_day',
    night: 'rooms/bathroom_night',
    light: 0xf6f2ff,
    wider: 0.15,   // the whole width is on screen: the toilet's nook reaches the picture's edge
    slots: {
      carpet:       { x: 360, y: 1064, w: 600, tilt: 0.36, taper: 0.84, default: 'carpet_cream', label: 'Rug' },   // ends well before the tub and the corners' footprints
      friend_left:  { type: 'friend', label: 'Left corner', x: 170, y: 1275 },
      friend_right: { type: 'friend', label: 'Right corner', x: 540, y: 1290 },
    },
    painted: {
      tub:    { box: [262, 612, 532, 782], tap: 'bath', stand: [392, 860], along: [300, 905], at: [455, 640], looks: { foam: { img: 'furniture/bathroom_tub_foam', at: [253.33, 590, 280] } } },
      toilet: { box: [572, 582, 686, 764], tap: 'potty', stand: [600, 850], seat: [629, 672] },
      bath_window: { box: [286, 288, 512, 588], stand: [350, 865] },
      towels: { box: [18, 1330, 130, 1432], stand: [190, 1288], face: -1, brings: ['items/towel_lilac'], beside: { slot: 'friend_left', stand: [285, 1288] } },   // the dock hides the towels' lower half, so the tap area is the corner above it
      rug:    { box: [120, 985, 600, 1145], stand: [360, 1080], anywhere: true },
    },
    lanterns: [{ x: 28, y: 507, r: 54 }, { x: 267, y: 507, r: 54 }],
    floor: { left: 40, right: 690, top: 825, bottom: 1290 },
    depth: { top: 780, topScale: 0.64, bottom: 1340, bottomScale: 1 },
    home: { x: 360, y: 1160 },
    ambient: { day: 'motes' },
    beams: [{ x: 260, y: 1080, w: 300, h: 560, angle: -10, alpha: 0.15 }],
    favourites: [
      { x: 260, y: 1060, poses: ['stretch', 'idle'] },      // the sunbeam
      { x: 500, y: 1240, poses: ['idle', 'happy'], unless: 'friend_right' },   // by the towel basket
    ],
    exits: {
      left: { to: 'kitchen', door: { x: 128, y: 580, w: 170, h: 410 }, spot: [150, 850], label: 'Kitchen', ask: [300, 905] },
    },
  },
};

export const ROOMS = { ...HOUSE_ROOMS, ...ZONES };

// The places outside the house the Map lists as cards (in order). Zones with `map: false` (the circus) are reached from a
// Friends' place pin or their own way in.
export const OUTSIDE = liveIds(ZONES).filter((id) => ZONES[id].map !== false);

// Places that are not built yet: what the way there says.
