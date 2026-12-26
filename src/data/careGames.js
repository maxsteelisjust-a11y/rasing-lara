// The numbers of bath and brushing (docs/CARE_GAMES.md; the moves: src/minigames/care/). Lengths are shares of how tall she sits, places on her are shares of her picture `lara/idle`, times are ms.
// Her pictures only for these games: k = how big next to `idle` so that her head stays as big as it was, face = the middle between her eyes in the picture (it always lies in the same place).
export const CARE_LOOKS = {
  idle: { img: 'lara/idle', k: 1, face: [0.59, 0.4] },
  wet: { img: 'care/lara_wet', k: 0.94, face: [0.519, 0.366] },
  foam: { img: 'care/lara_foam', k: 1.07, face: [0.512, 0.432] },
  towel: { img: 'care/lara_towel', k: 1.02, face: [0.5, 0.34] },
  fluffy: { img: 'care/lara_fluffy', k: 0.93, face: [0.567, 0.35] },
};
// Her face (nothing ever lies on it) and the top of her head (where the foam hat grows, and where water makes her squeeze her eyes shut): ellipses [x, y, half as wide, half as high].
export const ON_HER = { face: [0.6, 0.43, 0.245, 0.16], crown: [0.56, 0.17, 0.27, 0.17] };

export const BATH = {
  room: { day: 'rooms/bathroom_day', night: 'rooms/bathroom_night', from: [320, 176], wide: 560 },      // the piece of the room's picture behind her, brought close
  tub: { wide: 1.15, low: 26, rim: 0.36, sits: 0.28 },                       // tub: share of the window's width, px above its lower edge, where the front rim is, how much of her is under it
  lara: { tub: 0.88, floor: 0.9, low: 60, right: 12 },                       // how tall she sits (share of the window's width) in the tub and on the floor, how high the floor is, and how far right of the middle she sits (so her tail stays off the edge)
  scrub: { cells: 10, reach: 0.15, rub: 0.85, tickle: 0.55, giggle: 1500 },    // spots across her picture; the sponge's reach; how far to rub one spot, and the ticklish one till it tickles
  rinse: { reach: 0.15, ms: 540, under: 0.45, hose: [0.2, -0.36] },          // the water's reach, how long a spot takes, how much of that the water does further down, where the shower is from the finger
  shake: { lead: 150, hush: 420, early: 520, swipe: 60, late: 420, wet: 1000 },    // the best moment is `lead` before the splash; she holds still `hush` before it; a towel lifted earlier than `early` sinks again; px of a swipe; how long after the splash still counts; Daddy is wet for so long
  towel: { wide: 176, cells: 9, reach: 0.15, rub: 0.5, face: 0.62, rolled: 1000, poof: 900 },     // wide = the towel in his hand; face = her face dries when so much of her is dry; how long she is rolled up, and fluffy
};

export const BRUSH = {
  room: { ...BATH.room, from: [250, 90], wide: 660 },
  lara: { tall: 0.88, low: 60, right: 12 },
  dull: 0xd3c5dc,                                                            // her fur before it is brushed
  // Which way her fur lies, the first part of her that fits (shares of her picture): [from u, to u, from v, to v, [across, down]]; 'crown' = away from the top of her head, 'both' = up or down, it is right either way (her tail).
  fur: [[0, 0.27, 0.62, 1, [-0.35, -0.94, 'both']], [0, 0.36, 0.2, 0.66, [-0.12, 1]], [0.82, 1, 0.2, 0.62, [0.12, 1]], [0.2, 1, 0, 0.34, 'crown'], [0, 1, 0, 1, [0, 1]]],
  strokes: { cells: 9, reach: 0.16, rub: 0.54, along: 0.1, slow: 1000, fast: 1900, hasty: 0.4 },     // rub = how far to brush one spot; along = how well the stroke has to follow the fur (-1 to 1); px a second: slower than `slow` she melts, quicker than `fast` she looks at the brush and it does only `hasty` as much
  tangles: { size: 0.17, reach: 0.12, rub: 1, tug: 1300, every: 650 },    // rub = how far to brush one with short strokes; quicker than `tug` pulls her fur (said at most this often)
  places: { tail: [0.12, 0.8], hip: [0.8, 0.87], flank: [0.33, 0.87], left_ear: [0.23, 0.52], right_ear: [0.89, 0.46], chest: [0.56, 0.8], crown: [0.5, 0.15] },     // where a tangle can sit
  fluff: { waits: 4500, big: 1.12, mirror: 850, looks: 1500, last: 900 },    // it goes by itself after `waits`; how big she is; when the mirror comes, how long she looks, and how long she smiles at the end
};

// Cooking (the stage: care/kitchen.js; the moves: mechanics/crack … twirl). Lengths are px in the window (680 wide), places are measured from the middle of the counter, `off` = how far beside the best moment still counts as "good".
export const KITCHEN = {
  room: { day: 'rooms/kitchen_day', night: 'rooms/kitchen_night', from: [220, 395], wide: 640 },
  edge: 0.4, mid: 0.55, front: 74,                                           // the counter's far edge and the middle of what stands on it (shares of the window's height), and its front board
  lara: { tall: 0.66, under: 0.35 },                                         // how tall she is (share of the window's width), and how much of her is behind the counter
  snatch: 7000, sniff: [3800, 7600], taste: 1900,                            // she steals a piece when nothing has happened for so long; how often she sniffs; how long she tastes the dish
  crack: { taps: 2, pull: 84, wild: 2600, slow: [5000, 9000] },              // px to pull the shell apart; quicker than `wild` px a second it splashes; slower than this is only great, good
  pour: { ms: 3000, line: 0.62, off: 0.17, calm: 550 },                      // ms from empty to the brim; where the line is; ms after letting go until it is judged
  whisk: { near: 26, splash: 1.35, late: 350 },                              // the finger has to be so far from the middle; so much quicker than the good speed splashes
  chop: { glide: 90, quick: [380, 620], praise: 3 },                         // ms a tap for perfect, great; how often a word comes per thing
  pan: { cook: 750, fly: 1150, high: 560, drift: 165, reach: 120, swipe: 62 },   // a side cooks so long; the pancake's flight; how far beside it comes down at most; how far beside the pan it can still be caught; px of a swipe
  pot: { heat: 3000, cool: 1500, best: 0.8, off: 0.17, low: 0.45 },          // ms until it boils over, and until it is calm again; the best heat to let go
  oven: { off: 0.2, burnt: 1.34 },                                           // golden is 1
  top: { apart: 62, sauce: 0.8 },                                           // two toppings closer than this lie on top of each other; how much of the dish wants sauce or icing
};
