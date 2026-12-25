// Every minigame as data (docs/MINIGAMES.md): a title, a stage and a few steps; each step picks a mechanic
// (src/minigames/mechanics/) and gives its numbers. New minigame = a new entry here, no code.
// Positions are shares of the square play area: [0, 0] top-left, [1, 1] bottom-right.
//
// Step fields every mechanic understands: mechanic, title, tip (one short line), icon (picture on the tip card).
// ring:  count rings, ms = how long a ring takes to close, img = thing inside the ring, imgSize = its size (share of the area; the ring always fits round
//        it), imgDone = what it turns into after a good tap, at = its place, or on the stage Lara: spot = a name in SPOTS (data/lara.js), spots = a list,
//        one ring on each in turn; size = ring size when there is no img.
// stir:  turns = full circles to stir, speed = [slow, fast] good speed in turns per second, img = the bowl (ui/cook_bowl).
// rub:   mode 'add' (rubbing paints `look` on) or 'clear' (it starts covered, rubbing wipes it off); tool = picture
//        under the finger (sponge, towel);
//        look = 'foam' | 'drops' | 'dirt' | 'crumbs'; on = 'lara' (her picture) or an img; goal = share to cover;
//        secs = time before it ends by itself (it never fails, the cover decides the rating); brush = finger size.
// hold:  count tries, fillMs = time for the gauge to fill, zone = [from, to] share of the gauge to let go in, gauge = the
//        gauge's height in the area (0 top .. 1 bottom); washes = each try rinses kept foam away;
//        img = thing being filled or sprayed; spray = 'water' | 'milk' | 'batter' shows a stream while holding, from = where it
//        starts, tool = what it comes out of (shower nozzle); steam: true = steam rises from img while holding.
// trace: paths = lines to follow, each a list of [x, y] points; along = 'lara' draws them over her (brushing);
//        img = thing under the lines (a carrot to chop).
// stage: what stands in the play area: lara = { pose, at: [x, y], h: share of the area's height }, back = painted
//        background (ui/mg_bg_*), or bg = a plain colour.
// What the food does meanwhile (looks only, src/minigames/food.js): ring act 'hop' | 'serve' | 'toss' | 'leap', again, onto · stir mix · hold raw, tin, boil, pours (comes, waits = what Lara
//        does) · trace cuts, chips, ink, raw (rider = Lara) ; each is explained at the top of its mechanic. dish (a whole game) = the finished dish that appears at the end.
// flow: true = a lesson: its steps run into each other without a stop.
// fun = which small surprises may happen now and then (data/surprises.js).
// Any step: pose = the stage Lara's pose during that step; onLara: true = Lara stays centre stage for it.
// level: 1 = gentle windows; higher levels tighten them (RATING.tighten). Training plays at the skill's level.
// grow (any step): { field: change per level above 1 }, e.g. { count: 0.5, ms: -60 } = one more ring every 2 levels, each 60 ms
//        quicker. Used by training so higher skill levels are harder.

// Rating, the same for every minigame. score = what a hit is worth (a step = average of its hits, a game = average
// of its steps). Windows are forgiving: timing in ms either side of the perfect moment; share = how far off as a
// share of the allowed zone (0 = dead centre, 1 = edge of the zone). stars = score needed for 2 and 3 stars.
export const RATING = {
  tiers: {
    perfect: { score: 1,    label: 'Perfect' },
    great:   { score: 0.8,  label: 'Great' },
    good:    { score: 0.6,  label: 'Good' },
    almost:  { score: 0.35, label: 'Almost' },
  },
  timing: { perfect: 120, great: 220, good: 360 },
  share: { perfect: 0.3, great: 0.6, good: 1 },
  stars: { two: 0.6, three: 0.84 },
  overall: { perfect: 0.92, great: 0.74, good: 0.52 },  // game score → result word
  tighten: 0.07,       // windows shrink by this share per level above 1 …
  tightest: 0.6,       // … but never below this share of the level-1 window
  comboFrom: 2,        // combo badge shows from this many good-or-better hits in a row
};

// How quick everything goes, one number each (the steps' own numbers below stay as they were tuned): ring = share of a ring's closing time and of the pause between two; ringFirst = ms before the
// first ring of a step; ringLeast = no ring closes quicker than this; hold = share of a gauge's filling time; between = ms between two steps, flow = the same in a lesson (`flow: true`), where one step
// runs into the next; end = ms after a step's last hit, endFlow = in a lesson. The windows for Perfect, Great and Good (RATING) are real time and stay.
export const PACE = { ring: 0.8, ringFirst: 350, ringLeast: 850, hold: 0.85, between: 800, flow: 300, end: 470, endFlow: 300 };

// Cooking games and the bakery's one touch share one stage: Lara watches from the corner, begging with her paw.
export const COOK_STAGE = { lara: { pose: 'paw', at: [0.5, 0.97], h: 0.62 }, back: 'ui/mg_bg_kitchen' };
// Training games (training ring, data/skills.js): Lara on the lawn.
const TRAIN_STAGE = { lara: { pose: 'idle', at: [0.5, 0.97], h: 0.62 }, back: 'ui/mg_bg_park' };
const HURDLE = 'furniture/train_hurdle';

export const MINIGAMES = {
  // Opened from Settings → Test helpers: one step of every mechanic.
  practice: {
    title: 'Practice time', icon: '🎀', ribbon: 'blank',
    stage: { lara: { pose: 'idle', at: [0.5, 0.97], h: 0.62 }, back: 'ui/mg_bg_brushing' },
    steps: [
      { mechanic: 'ring', title: 'Tap on the ring', tip: 'Tap when the closing ring meets the middle', count: 4, ms: 1500, img: 'items/biscuit', imgSize: 0.26, at: [0.5, 0.44] },
      { mechanic: 'stir', title: 'Stir', tip: 'Draw circles round the bowl, not too fast', turns: 4, speed: [0.45, 1.5], img: 'ui/cook_bowl' },
      { mechanic: 'rub', title: 'Bubbles', tip: 'Rub Lara all over to make foam', mode: 'add', look: 'foam', on: 'lara', goal: 0.85, secs: 18 },
      { mechanic: 'hold', title: 'Hold and let go', tip: 'Hold to fill, let go in the pink zone', count: 3, fillMs: 1600, zone: [0.62, 0.84], img: 'furniture/water_bowl_rose', spray: 'water', from: [0.75, 0.15] },
      { mechanic: 'trace', title: 'Follow the dots', tip: 'Drag from the arrow to the star', paths: [[[0.15, 0.3], [0.85, 0.3]], [[0.15, 0.55], [0.5, 0.42], [0.85, 0.55]]] },
    ],
  },

  // Cooking (kitchen stove, data/recipes.js).
  cook_pancakes: {
    title: 'Puppy pancakes', icon: '🥞', level: 1, stage: COOK_STAGE, fun: 'cook', dish: 'items/dish_pancakes',
    steps: [
      { mechanic: 'ring', title: 'Crack the egg', tip: 'Tap when the ring meets the egg', count: 2, ms: 1500, img: 'items/food_egg', imgDone: 'ui/cook_crack_egg', again: true, imgSize: 0.42, at: [0.5, 0.46] },
      { mechanic: 'hold', title: 'Pour the milk', tip: 'Hold to pour, let go in the pink zone', count: 2, fillMs: 1600, zone: [0.6, 0.84], img: 'ui/cook_pour', size: 0.42, pours: [0.27, 0.58] },
      { mechanic: 'stir', title: 'Mix the batter', tip: 'Stir round and round, not too fast', turns: 3, speed: [0.45, 1.5], img: 'ui/cook_bowl',
        mix: { from: 0xfffaf0, to: 0xf3d08c, lumps: [0xffb52e, 0xffffff, 0xffc23d, 0xfff1d6, 0xffffff] } },
      { mechanic: 'ring', title: 'Flip!', tip: 'Tap to flip when the ring closes', count: 3, ms: 1400, img: 'ui/cook_flip', imgSize: 0.42, at: [0.5, 0.46], act: 'toss' },
    ],
  },
  cook_porridge: {
    title: 'Berry milk porridge', icon: '🥣', level: 1, stage: COOK_STAGE, fun: 'cook',
    steps: [
      { mechanic: 'hold', title: 'Pour the milk', tip: 'Hold to pour, let go in the pink zone', count: 2, fillMs: 1600, zone: [0.6, 0.84], img: 'ui/cook_pour', size: 0.42, pours: [0.27, 0.58] },
      { mechanic: 'stir', title: 'Stir the rice', tip: 'Stir slowly so nothing splashes', turns: 4, speed: [0.45, 1.4], img: 'ui/cook_bowl',
        mix: { from: 0xffffff, to: 0xf9e6e2, lumps: [0xf1e2c4, 0xffffff, 0xf1e2c4, 0xfaf0dc, 0xf1e2c4, 0xffffff] } },
      { mechanic: 'ring', title: 'Berries on top', tip: 'Tap as each ring closes to drop a berry', count: 3, ms: 1400, img: 'items/food_berries', imgSize: 0.3, at: [0.5, 0.42],
        onto: { img: 'ui/cook_bowl', done: 'items/dish_porridge', at: [0.66, 0.82], size: 0.32, lies: [0.5, 0.2, 0.3, 0.06] } },
    ],
  },
  cook_stew: {
    title: 'Chicken carrot stew', icon: '🍲', level: 2, stage: COOK_STAGE, fun: 'cook',
    steps: [
      { mechanic: 'trace', title: 'Chop the carrots', tip: 'Slice along each dotted line', img: 'ui/cook_chop', size: 0.72, chips: [0xffa24a, 0xe8792b],
        paths: [[[0.4, 0.46], [0.4, 0.74]], [[0.49, 0.46], [0.49, 0.74]], [[0.58, 0.46], [0.58, 0.74]]] },
      { mechanic: 'stir', title: 'Stir the pot', tip: 'Keep a steady circle', turns: 4, speed: [0.5, 1.4], img: 'ui/cook_bowl',
        mix: { from: 0xfbeed0, to: 0xe3a552, lumps: ['items/food_carrot', 'items/food_chicken', 'items/food_carrot'], stay: true } },
      { mechanic: 'hold', title: 'Simmer', tip: 'Hold to heat, let go before it bubbles over', count: 2, fillMs: 1500, zone: [0.58, 0.78], img: 'items/cooking_pot', size: 0.36, steam: true, boil: true },
      { mechanic: 'ring', title: 'Serve it up', tip: 'Tap when the ring meets the bowl', count: 2, ms: 1300, img: 'items/dish_stew', imgSize: 0.42, at: [0.5, 0.46], act: 'serve' },
    ],
  },
  cook_cake: {
    title: 'Pumpkin moon cake', icon: '🎂', level: 3, stage: COOK_STAGE, fun: 'cook',
    steps: [
      { mechanic: 'ring', title: 'Crack the eggs', tip: 'Tap when the ring meets the egg', count: 3, ms: 1300, img: 'items/food_egg', imgDone: 'ui/cook_crack_egg', again: true, imgSize: 0.42, at: [0.5, 0.46] },
      { mechanic: 'stir', title: 'Whisk the batter', tip: 'Fast but smooth, no splashes', turns: 5, speed: [0.55, 1.35], img: 'ui/cook_bowl',
        mix: { from: 0xffe9b8, to: 0xf2a94f, lumps: [0xffb52e, 0xf08a2c, 0xffffff, 0xffb52e, 0xf08a2c] } },
      { mechanic: 'hold', title: 'Fill the tin', tip: 'Hold to pour, let go in the pink zone', count: 2, fillMs: 1400, zone: [0.62, 0.8], img: 'items/cake_tin', size: 0.42, spray: 'batter', from: [0.62, 0.08], tin: { fill: [0, 0.92], colour: [0xf2a94f, 0xf2a94f] } },
      { mechanic: 'hold', title: 'Bake', tip: 'Hold to bake, let go before it burns', count: 2, fillMs: 1400, zone: [0.6, 0.76], img: 'items/cake_tin', size: 0.42, steam: true, tin: { fill: [0.92, 1], puff: [0, 1], colour: [0xf2a94f, 0xd98430] } },
      { mechanic: 'trace', title: 'Decorate', tip: 'Draw the icing along the dots', img: 'items/dish_cake', size: 0.62, ink: [0xffb6d3, 0xffffff],
        paths: [[[0.2, 0.5], [0.35, 0.4], [0.5, 0.5], [0.65, 0.4], [0.8, 0.5]]] },
    ],
  },

  // The quests' recipes (docs/TOWN_PLAN.md §8): her favourites.
  cook_pizza: {
    title: 'Moon pizza', icon: '🍕', level: 2, stage: COOK_STAGE, fun: 'cook',
    steps: [
      { mechanic: 'stir', title: 'Knead the dough', tip: 'Round and round, nice and even', turns: 3, speed: [0.5, 1.4], img: 'ui/cook_bowl',
        mix: { from: 0xffffff, to: 0xf3d9a4, lumps: [0xffffff, 0xefdcb4, 0xffffff, 0xefdcb4] } },
      { mechanic: 'trace', title: 'Spread the sauce', tip: 'Follow the dots across the base', img: 'items/dish_pizza', size: 0.62, raw: [0.94, 0.8], ink: [0xd9452f, 0xf0745a],
        paths: [[[0.25, 0.46], [0.5, 0.38], [0.75, 0.46]], [[0.25, 0.58], [0.5, 0.66], [0.75, 0.58]]] },
      { mechanic: 'ring', title: 'Cheese!', tip: 'Tap as each ring closes to drop cheese', count: 3, ms: 1300, img: 'items/food_cheese', imgSize: 0.3, at: [0.5, 0.42],
        onto: { img: 'items/dish_pizza', at: [0.66, 0.82], size: 0.36, lies: [0.5, 0.45, 0.3, 0.24], raw: [0.8, 0.5] } },
      { mechanic: 'hold', title: 'Bake', tip: 'Hold to bake, let go before it burns', count: 2, fillMs: 1500, zone: [0.6, 0.78], img: 'items/dish_pizza', size: 0.42, steam: true, raw: [0.5, 0] },
    ],
  },
  cook_spaghetti: {
    title: 'Spaghetti', icon: '🍝', level: 2, stage: COOK_STAGE, fun: 'cook',
    steps: [
      { mechanic: 'hold', title: 'Boil the noodles', tip: 'Hold to heat, let go before it bubbles over', count: 2, fillMs: 1500, zone: [0.6, 0.8], img: 'items/cooking_pot', size: 0.36, steam: true, boil: true },
      { mechanic: 'trace', title: 'Chop the tomatoes', tip: 'Slice along each dotted line', img: 'items/food_tomato', size: 0.62, cuts: true,
        paths: [[[0.4, 0.44], [0.4, 0.72]], [[0.5, 0.44], [0.5, 0.72]], [[0.6, 0.44], [0.6, 0.72]]] },
      { mechanic: 'stir', title: 'Toss it in sauce', tip: 'Keep a steady circle', turns: 4, speed: [0.5, 1.35], img: 'ui/cook_bowl',
        mix: { from: 0xf7dd97, to: 0xe0623a, lumps: ['items/food_tomato', 0xd9452f, 0xd9452f, 0xd9452f] } },
      { mechanic: 'ring', title: 'Twirl it up', tip: 'Tap when the ring meets the plate', count: 2, ms: 1300, img: 'items/dish_spaghetti', imgSize: 0.42, at: [0.5, 0.46], act: 'serve' },
    ],
  },
  cook_ramen: {
    title: 'Cosy ramen', icon: '🍜', level: 3, stage: COOK_STAGE, fun: 'cook',
    steps: [
      { mechanic: 'stir', title: 'Simmer the broth', tip: 'Slow and smooth', turns: 4, speed: [0.5, 1.3], img: 'ui/cook_bowl',
        mix: { from: 0xfdf0cf, to: 0xdf9738, lumps: [0xffd9a0, 0xffffff, 0xffd9a0] } },
      { mechanic: 'hold', title: 'Noodles in', tip: 'Hold to boil, let go in the pink zone', count: 2, fillMs: 1400, zone: [0.62, 0.8], img: 'items/cooking_pot', size: 0.36, steam: true, boil: true },
      { mechanic: 'ring', title: 'Crack the egg', tip: 'Tap when the ring meets the egg', count: 3, ms: 1300, img: 'items/food_egg', imgDone: 'ui/cook_crack_egg', again: true, imgSize: 0.42, at: [0.5, 0.46] },
      { mechanic: 'trace', title: 'Slice the chicken', tip: 'Slice along each dotted line', img: 'items/food_chicken', size: 0.62, cuts: true,
        paths: [[[0.42, 0.44], [0.36, 0.7]], [[0.53, 0.44], [0.47, 0.7]], [[0.64, 0.44], [0.58, 0.7]]] },
      { mechanic: 'ring', title: 'Serve it up', tip: 'Tap when the ring meets the bowl', count: 2, ms: 1200, img: 'items/dish_ramen', imgSize: 0.42, at: [0.5, 0.46], act: 'serve' },
    ],
  },

  // Care (bathroom tub, Care button; data/care.js).
  bath: {
    title: 'Bath time', icon: '🛁', level: 1, stage: { lara: { pose: 'idle', at: [0.5, 0.97], h: 0.62 }, back: 'ui/mg_bg_bathroom' }, fun: 'bath',
    steps: [
      { mechanic: 'rub', title: 'Scrub', tip: 'Rub Lara all over to make bubbles', mode: 'add', look: 'foam', on: 'lara', goal: 0.85, secs: 18,
        keep: true, tool: 'items/bath_sponge' },
      { mechanic: 'hold', title: 'Rinse', tip: 'Hold to spray, let go in the pink zone', count: 3, fillMs: 1500, zone: [0.6, 0.84],
        spray: 'water', from: [0.76, 0.42], tool: 'items/shower_nozzle', washes: true, onLara: true, gauge: 0.1 },
      { mechanic: 'rub', title: 'Towel dry', tip: 'Rub the drops away with the towel', mode: 'clear', look: 'drops', on: 'lara', goal: 0.85, secs: 16,
        tool: 'items/towel_rose' },
      { mechanic: 'ring', title: 'Shake!', tip: 'Tap when the ring closes and she shakes', count: 2, ms: 1400, spot: 'back', size: 0.075,
        onLara: true, pose: 'shake', fx: 'rinse_shake' },
    ],
  },
  brush: {
    title: 'Brushing', icon: '🪮', level: 1, stage: { lara: { pose: 'idle', at: [0.5, 0.97], h: 0.62 }, back: 'ui/mg_bg_brushing' }, fun: 'brush',
    steps: [
      { mechanic: 'trace', title: 'Brush her fur', tip: 'Brush down along each dotted line', onLara: true, tool: 'items/brush_rose', glint: 'brush_glint',
        paths: [[[0.315, 0.55], [0.275, 0.7]], [[0.725, 0.54], [0.755, 0.71]], [[0.33, 0.75], [0.25, 0.9]], [[0.5, 0.78], [0.52, 0.93]]] },
      { mechanic: 'ring', title: 'Tangles', tip: 'Tap the tangle when the ring closes', count: 3, ms: 1300, spots: ['hip', 'tail', 'flank'], img: 'ui/mg_tangle', imgDone: 'ui/mg_tangle_smooth', imgSize: 0.1,
        onLara: true, stand: [0.5, 0.92], fx: 'brush_glint' },
      { mechanic: 'trace', title: 'Shiny finish', tip: 'One long stroke with the comb', onLara: true, tool: 'items/comb_cream', glint: 'brush_glint',
        paths: [[[0.37, 0.47], [0.44, 0.41], [0.54, 0.41], [0.65, 0.47]]] },
    ],
  },

  // Training (training ring, data/skills.js). Never a game over; stars give bonus XP.
  train_manners: {
    title: 'Sit, wait, paw', icon: '🐾', stage: TRAIN_STAGE, fun: 'train', flow: true,
    steps: [
      { mechanic: 'ring', title: 'Sit!', tip: 'Tap when the ring closes and she sits', count: 3, ms: 1500, spot: 'seat', size: 0.088,
        onLara: true, pose: 'look', grow: { count: 0.5, ms: -60 } },
      { mechanic: 'hold', title: 'Wait…', tip: 'Hold while she waits, let go in the pink zone', count: 2, fillMs: 1800, zone: [0.62, 0.84],
        onLara: true, pose: 'look', gauge: 0.1, waits: true, grow: { count: 0.34, fillMs: -80 } },
      { mechanic: 'ring', title: 'Paw!', tip: 'Tap when the ring meets the biscuit', count: 3, ms: 1400, img: 'items/biscuit', imgSize: 0.13, at: [0.8, 0.6], act: 'hop',
        onLara: true, pose: 'paw', stand: [0.38, 0.97], grow: { count: 0.5, ms: -60 } },
    ],
  },
  train_come: {
    title: 'Come here!', icon: '📣', stage: TRAIN_STAGE, fun: 'train', flow: true,
    steps: [
      { mechanic: 'hold', title: 'Call her', tip: 'Hold to call, let go when she is close', count: 3, fillMs: 1500, zone: [0.6, 0.82],
        pose: 'run', comes: true, grow: { count: 0.34, fillMs: -70 } },
      { mechanic: 'ring', title: 'Catch her', tip: 'Tap as she reaches you', count: 3, ms: 1300, spot: 'tummy', size: 0.075,
        onLara: true, pose: 'happy', stand: [0.5, 0.92], fx: 'happy_bounce', grow: { count: 0.5, ms: -50 } },
    ],
  },
  train_jump: {
    title: 'Hop the hurdles', icon: '🌟', stage: TRAIN_STAGE, fun: 'train', flow: true,
    steps: [
      { mechanic: 'trace', title: 'Over she goes', tip: 'Swipe over the hurdle, left to right', img: HURDLE, size: 0.5, pose: 'pounce', rider: true,
        paths: [[[0.12, 0.62], [0.3, 0.38], [0.5, 0.3], [0.7, 0.38], [0.88, 0.62]], [[0.12, 0.7], [0.32, 0.44], [0.5, 0.36], [0.68, 0.44], [0.88, 0.7]]] },
      { mechanic: 'ring', title: 'Jump!', tip: 'Tap when the ring closes on the hurdle', count: 3, ms: 1400, img: HURDLE, imgSize: 0.4,
        at: [0.5, 0.46], act: 'leap', pose: 'celebrate', fx: 'landing_poof', grow: { count: 0.5, ms: -60 } },
    ],
  },
  train_dig: {
    title: 'Dig, dig, dig!', icon: '⛏️', stage: TRAIN_STAGE, fun: 'train', flow: true,
    steps: [
      { mechanic: 'rub', title: 'Dig', tip: 'Rub the soil away with quick strokes', mode: 'clear', look: 'dirt', on: 'items/soil_mound', goal: 0.8, secs: 14,
        size: 0.6, pose: 'pounce' },
      { mechanic: 'ring', title: 'Mind the stone', tip: 'Tap when the ring closes, before the paw hits a stone', count: 3, ms: 1400,
        img: 'items/soil_mound', imgSize: 0.36, at: [0.5, 0.48], act: 'hop', pose: 'sniff', fx: 'landing_poof', grow: { count: 0.5, ms: -60 } },
    ],
  },
  train_track: {
    title: 'Follow that smell', icon: '👃', stage: TRAIN_STAGE, fun: 'train', flow: true,
    steps: [
      { mechanic: 'ring', title: 'Sniff…', tip: 'Tap when the ring closes on the paw print', count: 3, ms: 1500, img: 'particles/px_paws_1', imgSize: 0.24, at: [0.5, 0.44],
        act: 'hop', pose: 'sniff', fx: 'sniff_puff', grow: { count: 0.5, ms: -60 } },
      { mechanic: 'trace', title: 'Nose down', tip: 'Follow the trail with your finger', pose: 'sniff', rider: true,
        paths: [[[0.14, 0.42], [0.32, 0.34], [0.5, 0.44], [0.68, 0.34], [0.86, 0.42]], [[0.86, 0.62], [0.68, 0.54], [0.5, 0.64], [0.32, 0.54], [0.14, 0.62]], [[0.14, 0.68], [0.34, 0.42], [0.54, 0.62], [0.7, 0.38], [0.86, 0.5]]] },
      { mechanic: 'ring', title: 'Found it!', tip: 'Tap when the ring closes on the spot', count: 2, ms: 1400, img: 'items/soil_mound', imgSize: 0.36, at: [0.5, 0.48],
        act: 'hop', pose: 'happy', fx: 'happy_bounce', grow: { count: 0.34, ms: -50 } },
    ],
  },
};
