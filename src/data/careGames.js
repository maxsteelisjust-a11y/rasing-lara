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
  lara: { tub: 0.88, floor: 0.96, low: 60 },                                 // how tall she sits (share of the window's width) in the tub and on the floor, and how high the floor is
  scrub: { cells: 10, reach: 0.15, rub: 0.85, tickle: 0.55, giggle: 1500 },    // spots across her picture; the sponge's reach; how far to rub one spot, and the ticklish one till it tickles
  rinse: { reach: 0.15, ms: 540, under: 0.45, hose: [0.2, -0.36] },          // the water's reach, how long a spot takes, how much of that the water does further down, where the shower is from the finger
  shake: { lead: 150, hush: 420, early: 520, swipe: 60, late: 420, wet: 1000 },    // the best moment is `lead` before the splash; she holds still `hush` before it; a towel lifted earlier than `early` sinks again; px of a swipe; how long after the splash still counts; Daddy is wet for so long
  towel: { cells: 9, reach: 0.15, rub: 0.5, face: 0.62, rolled: 1000, poof: 900 },     // face = her face dries when so much of her is dry; how long she is rolled up, and fluffy
};

export const BRUSH = {
  room: { ...BATH.room, from: [250, 90], wide: 660 },
  lara: { tall: 0.94, low: 60 },
  dull: 0xd3c5dc,                                                            // her fur before it is brushed
  // Which way her fur lies, the first part of her that fits (shares of her picture): [from u, to u, from v, to v, [across, down]]; 'crown' = away from the top of her head.
  fur: [[0, 0.27, 0.62, 1, [-0.35, -0.94]], [0, 0.36, 0.2, 0.66, [-0.12, 1]], [0.82, 1, 0.2, 0.62, [0.12, 1]], [0.2, 1, 0, 0.34, 'crown'], [0, 1, 0, 1, [0, 1]]],
  strokes: { cells: 9, reach: 0.16, rub: 0.54, along: 0.1, slow: 1000, fast: 1900, hasty: 0.4 },     // rub = how far to brush one spot; along = how well the stroke has to follow the fur (-1 to 1); px a second: slower than `slow` she melts, quicker than `fast` she looks at the brush and it does only `hasty` as much
  tangles: { size: 0.17, reach: 0.12, rub: 1, tug: 1300, every: 650 },    // rub = how far to brush one with short strokes; quicker than `tug` pulls her fur (said at most this often)
  places: { tail: [0.12, 0.8], hip: [0.8, 0.87], flank: [0.33, 0.87], left_ear: [0.23, 0.52], right_ear: [0.89, 0.46], chest: [0.56, 0.8], crown: [0.5, 0.15] },     // where a tangle can sit
  fluff: { waits: 4500, big: 1.12, mirror: 850, looks: 1500, last: 900 },    // it goes by itself after `waits`; how big she is; when the mirror comes, how long she looks, and how long she smiles at the end
};
