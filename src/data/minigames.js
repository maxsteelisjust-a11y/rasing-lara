// Every minigame as data (docs/MINIGAMES.md): a title, a stage and a few steps; each step picks a mechanic
// (src/minigames/mechanics/) and gives its numbers. New minigame = a new entry here, no code.
// Positions are shares of the square play area: [0, 0] top-left, [1, 1] bottom-right.
//
// Step fields every mechanic understands: mechanic, title, tip (one short line), icon (picture on the tip card).
// ring:  count rings, ms = how long a ring takes to close, img = thing in the middle, at = its spot.
// stir:  turns = full circles to stir, speed = [slow, fast] good speed in turns per second, img = the bowl.
// rub:   mode 'add' (rubbing paints `look` on) or 'clear' (it starts covered, rubbing wipes it off);
//        look = 'foam' | 'drops' | 'dirt' | 'crumbs'; on = 'lara' (her picture) or an img; goal = share to cover;
//        secs = time before it ends by itself (it never fails, the cover decides the rating); brush = finger size.
// hold:  count tries, fillMs = time for the gauge to fill, zone = [from, to] share of the gauge to let go in;
//        img = thing being filled or sprayed; spray = 'water' | 'milk' shows a stream while holding.
// trace: paths = lines to follow, each a list of [x, y] points; along = 'lara' draws them over her (brushing);
//        img = thing under the lines (a carrot to chop).
// stage: what stands in the play area: lara = { pose, at: [x, y], h: share of the area's height }, bg = colour.
// level: 1 = gentle windows; higher levels tighten them (RATING.tighten).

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
  heroChance: 0.3,     // a Perfect sometimes shows a fully lettered hero bubble instead of a written one
  comboFrom: 2,        // combo badge shows from this many good-or-better hits in a row
};

export const MINIGAMES = {
  // Opened from Settings → Test helpers: one step of every mechanic.
  practice: {
    title: 'Practice time', icon: '🎀', ribbon: 'blank',
    stage: { lara: { pose: 'idle', at: [0.5, 0.97], h: 0.62 } },
    steps: [
      { mechanic: 'ring', title: 'Tap on the ring', tip: 'Tap when the closing ring meets the middle', count: 4, ms: 1500, img: 'items/biscuit', at: [0.5, 0.36] },
      { mechanic: 'stir', title: 'Stir', tip: 'Draw circles round the bowl, not too fast', turns: 4, speed: [0.45, 1.5], img: 'ui/cook_stir' },
      { mechanic: 'rub', title: 'Bubbles', tip: 'Rub Lara all over to make foam', mode: 'add', look: 'foam', on: 'lara', goal: 0.85, secs: 18 },
      { mechanic: 'hold', title: 'Hold and let go', tip: 'Hold to fill, let go in the pink zone', count: 3, fillMs: 1600, zone: [0.62, 0.84], img: 'furniture/water_bowl_rose', spray: 'water', from: [0.75, 0.15] },
      { mechanic: 'trace', title: 'Follow the dots', tip: 'Drag along the dotted line', paths: [[[0.15, 0.3], [0.85, 0.3]], [[0.15, 0.55], [0.5, 0.42], [0.85, 0.55]]] },
    ],
  },
};
