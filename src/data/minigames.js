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
// What the food does meanwhile (looks only, src/minigames/food.js): ring act 'hop' | 'serve' | 'toss', again, onto · stir mix · hold raw, tin, boil, pours · trace cuts, chips, ink, raw ; each is explained at the top of its mechanic. dish (a whole game) = the finished dish that appears at the end.
// flow: true = a lesson: it starts at once and ends quickly. tall: true = it plays in a world of its own in the tall window (src/minigames/lessons/); its one step only names the mechanic, all numbers are in data/lessons.js.
// fun = which small surprises may happen now and then (data/surprises.js); such a game also varies a little every time (minigames/vary.js): swap = the steps that may change places.
// quick = the one step of the short way (a dish he can cook in his sleep, systems/cooking.js); without it the last one.
// Any step: pose = the stage Lara's pose during that step; onLara: true = Lara stays centre stage for it.
// level: 1 = gentle windows; higher levels tighten them (RATING.tighten). Training plays at the skill's level.
// grow (any step): { field: change per level above 1 }, e.g. { count: 0.5, ms: -60 } = one more ring every 2 levels, each 60 ms
//        quicker (the circus acts).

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
// runs into the next, care = in bath, brushing and cooking; end = ms after a step's last hit, endFlow = in a lesson. The windows for Perfect, Great and Good (RATING) are real time and stay.
export const PACE = { ring: 0.8, ringFirst: 350, ringLeast: 850, hold: 0.85, between: 800, flow: 300, care: 350, end: 470, endFlow: 300 };

// How much a care game changes from one time to the next (minigames/vary.js): the ring's place [across, down] and the pink zone, each at most this far either way (shares of the area, of the gauge).
export const VARY = { line: 0.12, heat: 0.18 };

// Cooking games and the bakery's one touch share one stage: Lara watches from the corner, begging with her paw.
export const COOK_STAGE = { lara: { pose: 'paw', at: [0.5, 0.97], h: 0.62 }, back: 'ui/mg_bg_kitchen' };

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
    title: 'Puppy pancakes', icon: '🥞', level: 1, set: 'kitchen', tall: true, fun: 'cook', swap: [0, 1], plate: 'items/dish_pancakes',
    steps: [
      { mechanic: 'crack', title: 'Crack the eggs', tip: 'Tap twice, then pull it apart', count: 2 },
      { mechanic: 'pour', title: 'Pour the milk', tip: 'Hold, let go at the golden line', img: 'items/food_milk', line: 0.62 },
      { mechanic: 'whisk', title: 'Mix the batter', tip: 'Calm circles in the bowl', turns: 4, speed: [0.45, 1.5], colour: 0xfffaf0, to: 0xf3d08c, lumps: [0xfff1d6, 0xffffff, 0xf6e2b6, 0xffffff, 0xfff1d6] },
      { mechanic: 'pan', title: 'Flip!', tip: 'Swipe up, then catch it with the pan', count: 3, drift: [0.5, -0.8, 0.9] },
    ],
  },
  cook_porridge: {
    title: 'Berry milk porridge', icon: '🥣', level: 1, set: 'kitchen', tall: true, fun: 'cook',
    steps: [
      { mechanic: 'pour', title: 'Pour the milk', tip: 'Hold, let go at the golden line', img: 'items/food_milk', line: 0.62 },
      { mechanic: 'whisk', title: 'Stir the rice', tip: 'Calm circles in the bowl', turns: 5, speed: [0.45, 1.4], colour: 0xffffff, to: 0xf9e0dc, lumps: [0xf1e2c4, 0xffffff, 0xf1e2c4, 0xfaf0dc, 0xf1e2c4, 0xffffff] },
      { mechanic: 'pot', title: 'Let it simmer', tip: 'Hold the flame, let go before it boils over', count: 2, drops: ['items/food_rice'], broth: 0xfbe9e2 },
      { mechanic: 'top', title: 'Berries on top', tip: 'Put them wherever you like', dish: 'porridge', count: 8, size: 104, things: ['items/food_berries', 'items/bake_berry'] },
    ],
  },
  cook_stew: {
    title: 'Chicken carrot stew', icon: '🍲', level: 2, set: 'kitchen', tall: true, fun: 'cook', plate: 'items/dish_stew',
    steps: [
      { mechanic: 'chop', title: 'Chop chop!', tip: 'Quick taps, slice by slice', things: ['items/food_carrot', 'items/food_carrot', 'items/food_chicken'], cuts: 6 },
      { mechanic: 'whisk', title: 'Stir it all up', tip: 'Calm circles in the bowl', turns: 4, speed: [0.5, 1.4], colour: 0xfbeed0, to: 0xe3a552, lumps: ['items/food_carrot', 'items/food_chicken', 'items/food_carrot'], stay: true },
      { mechanic: 'pot', title: 'Let it simmer', tip: 'Hold the flame, let go before it boils over', count: 3, drops: ['items/food_carrot', 'items/food_chicken'], broth: 0xe3a552 },
    ],
  },
  cook_cake: {
    title: 'Pumpkin moon cake', icon: '🎂', level: 3, set: 'kitchen', tall: true, fun: 'cook',
    steps: [
      { mechanic: 'crack', title: 'Crack the eggs', tip: 'Tap twice, then pull it apart', count: 3 },
      { mechanic: 'whisk', title: 'Whisk the batter', tip: 'Calm circles in the bowl', turns: 5, speed: [0.55, 1.35], colour: 0xffe9b8, to: 0xf2a94f, lumps: [0xf08a2c, 0xffffff, 0xf08a2c, 0xfff1d6] },
      { mechanic: 'oven', title: 'Bake it', tip: 'Tap when it is golden', bakes: 'cake', ms: 6200 },
      { mechanic: 'top', title: 'Icing and moons', tip: 'Rub the icing on, then decorate', dish: 'cake', sauce: 0xfff3e6, count: 7, size: 84, things: ['items/bake_berry', 'items/bake_mooncake', 'items/bake_sprinkles'] },
    ],
  },
  cook_pizza: {
    title: 'Moon pizza', icon: '🍕', level: 2, set: 'kitchen', tall: true, fun: 'cook', quick: 1, bakes: true,
    steps: [
      { mechanic: 'whisk', title: 'Knead the dough', tip: 'Calm circles in the bowl', turns: 5, speed: [0.5, 1.4], colour: 0xffffff, to: 0xf3d9a4, lumps: [0xffffff, 0xefdcb4, 0xffffff, 0xefdcb4] },
      { mechanic: 'top', title: 'Everything on it', tip: 'Rub the sauce on, then the toppings', dish: 'pizza', sauce: 0xd9452f, count: 9, size: 96, things: ['items/food_cheese', 'items/food_tomato', 'items/food_cheese', 'items/noodle_topping_basil', 'items/noodle_topping_mushrooms'] },
      { mechanic: 'oven', title: 'Bake it', tip: 'Tap when it is golden', bakes: 'dish', ms: 5600 },
    ],
  },
  cook_spaghetti: {
    title: 'Spaghetti', icon: '🍝', level: 2, set: 'kitchen', tall: true, fun: 'cook', swap: [0, 1], plate: 'items/dish_spaghetti',
    steps: [
      { mechanic: 'pot', title: 'Boil the noodles', tip: 'Hold the flame, let go before it boils over', count: 3, drops: ['items/food_noodles'], broth: 0xf7e3a8 },
      { mechanic: 'chop', title: 'Chop the tomatoes', tip: 'Quick taps, slice by slice', things: ['items/food_tomato', 'items/food_tomato', 'items/food_tomato'], cuts: 6 },
      { mechanic: 'twirl', title: 'Twirl it up', tip: 'Turn the fork in calm circles', turns: 5, speed: [0.5, 1.4] },
    ],
  },
  cook_ramen: {
    title: 'Cosy ramen', icon: '🍜', level: 3, set: 'kitchen', tall: true, fun: 'cook', swap: [0, 1],
    steps: [
      { mechanic: 'chop', title: 'Slice the chicken', tip: 'Quick taps, slice by slice', things: ['items/food_chicken', 'items/food_chicken'], cuts: 7 },
      { mechanic: 'pot', title: 'Noodles in', tip: 'Hold the flame, let go before it boils over', count: 3, drops: ['items/food_noodles'], broth: 0xdf9738 },
      { mechanic: 'top', title: 'Lay the bowl', tip: 'Put it all wherever you like', dish: 'ramen', count: 8, size: 112, things: ['items/noodle_topping_egg', 'items/noodle_topping_chicken', 'items/noodle_topping_mushrooms', 'items/noodle_topping_basil'] },
    ],
  },

  // Care (bathroom tub, Care button; data/care.js).
  bath: {
    title: 'Bath time', icon: '🛁', level: 1, set: 'tub', tall: true, fun: 'bath',
    steps: [
      { mechanic: 'scrub', title: 'Scrub', tip: 'Rub her all over with the sponge', goal: 0.86, secs: 18, tickle: 0.5 },
      { mechanic: 'rinse', title: 'Rinse', tip: 'Hold the shower over her and move it', goal: 0.95, secs: 17 },
      { mechanic: 'shake', title: 'Here it comes!', tip: 'She holds still… swipe up with the towel!', waits: [1900, 1500] },
      { mechanic: 'towel', title: 'Towel dry', tip: 'Rub her gently till she is fluffy', goal: 0.88, secs: 18 },
    ],
  },
  brush: {
    title: 'Brushing', icon: '🪮', level: 1, set: 'salon', tall: true, fun: 'brush',
    steps: [
      { mechanic: 'groom', title: 'Brush her fur', tip: 'Long slow strokes, short ones on a tangle', goal: 0.9, secs: 32, tangles: ['tail', 'left_ear', 'hip'] },
      { mechanic: 'fluff', title: 'The big fluff!', tip: 'One tap…', free: true },
    ],
  },

  // Training (training ring, data/skills.js). Never a game over; stars give bonus XP.
  train_manners: {
    title: 'Daddy says', icon: '🐾', tall: true, flow: true,
    steps: [{ mechanic: 'says', title: 'Daddy says', tip: 'Tap what the bubble says' }],
  },
  train_come: {
    title: 'Run to Daddy', icon: '📣', tall: true, flow: true,
    steps: [{ mechanic: 'dash', title: 'Run to Daddy', tip: 'Tap or swipe left and right' }],
  },
  train_jump: {
    title: 'The course', icon: '🌟', tall: true, flow: true,
    steps: [{ mechanic: 'course', title: 'The course', tip: 'Tap: hop · Hold: big jump' }],
  },
  train_dig: {
    title: 'Where is it?', icon: '⛏️', tall: true, flow: true,
    steps: [{ mechanic: 'search', title: 'Where is it?', tip: 'Tap a patch to dig, watch her nose' }],
  },
  train_track: {
    title: 'Who was here?', icon: '👃', tall: true, flow: true,
    steps: [{ mechanic: 'trail', title: 'Who was here?', tip: 'Watch the prints, then tap along' }],
  },
};
