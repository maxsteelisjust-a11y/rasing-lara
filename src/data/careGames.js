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
  scrub: { cells: 10, reach: 0.15, rub: 0.38, tickle: 0.3, giggle: 1500 },    // spots across her picture; the sponge's reach; how far to rub one spot, and the ticklish one till it tickles
  rinse: { reach: 0.15, ms: 300, under: 0.45, hose: [0.2, -0.36] },          // the water's reach, how long a spot takes, how much of that the water does further down, where the shower is from the finger
  shake: { lead: 150, hush: 420, early: 520, swipe: 60, late: 420, wet: 1000 },    // the best moment is `lead` before the splash; she holds still `hush` before it; a towel lifted earlier than `early` sinks again; px of a swipe; how long after the splash still counts; Daddy is wet for so long
  towel: { cells: 9, reach: 0.15, rub: 0.36, face: 0.62, rolled: 1000, poof: 900 },     // face = her face dries when so much of her is dry; how long she is rolled up, and fluffy
};
