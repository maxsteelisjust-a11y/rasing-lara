// Petting Lara (DESIGN §3.4, §4.7): where her head, ears, chin, belly and tail are on each pose picture, what each spot does, and Daddy's
// praise and the sleeping cuddle. Spot = [u, v, ru, rv]: an ellipse on the picture (0..1, as drawn facing its own way; mirroring is
// handled by the game). The first spot that holds the finger wins (order: ZONE_ORDER); a touch that misses them all = head (upper part)
// or belly (lower part). Read by actors/petting.js.
export const ZONE_ORDER = ['tail', 'chin', 'ears', 'head', 'belly'];

const spots = (tail, chin, ears, head, belly) => ({ tail: [tail], chin: [chin], ears, head: [head], belly: [belly] });

const FRONT = spots([0.11, 0.84, 0.13, 0.17], [0.58, 0.60, 0.16, 0.07], [[0.21, 0.44, 0.13, 0.22], [0.88, 0.42, 0.13, 0.2]], [0.54, 0.22, 0.25, 0.2], [0.6, 0.82, 0.25, 0.19]);
const SIDE = spots([0.11, 0.36, 0.14, 0.24], [0.8, 0.52, 0.13, 0.1], [[0.53, 0.38, 0.12, 0.2], [0.93, 0.35, 0.09, 0.2]], [0.72, 0.18, 0.18, 0.17], [0.45, 0.64, 0.28, 0.2]);
const LOW = spots([0.2, 0.18, 0.2, 0.22], [0.72, 0.8, 0.15, 0.1], [[0.46, 0.58, 0.12, 0.2], [0.9, 0.5, 0.1, 0.18]], [0.66, 0.4, 0.2, 0.18], [0.2, 0.66, 0.2, 0.2]);
const LYING = spots([0.1, 0.3, 0.13, 0.22], [0.66, 0.57, 0.14, 0.09], [[0.35, 0.34, 0.12, 0.2], [0.85, 0.32, 0.12, 0.18]], [0.58, 0.18, 0.2, 0.17], [0.45, 0.75, 0.3, 0.2]);

const CURLED = spots([0.8, 0.68, 0.2, 0.28], [0.34, 0.84, 0.16, 0.12], [[0.14, 0.66, 0.13, 0.22], [0.66, 0.24, 0.12, 0.18]], [0.4, 0.28, 0.24, 0.22], [0.55, 0.6, 0.14, 0.2]);

export const ZONE_SHAPES = {
  idle: FRONT, happy: FRONT, tilt: FRONT, paw: FRONT,
  yawn: spots([0.14, 0.82, 0.15, 0.17], [0.5, 0.6, 0.17, 0.07], [[0.18, 0.45, 0.13, 0.2], [0.84, 0.45, 0.13, 0.2]], [0.5, 0.24, 0.24, 0.2], [0.55, 0.8, 0.25, 0.18]),
  doze: spots([0.14, 0.82, 0.15, 0.17], [0.5, 0.6, 0.17, 0.07], [[0.18, 0.45, 0.13, 0.2], [0.84, 0.45, 0.13, 0.2]], [0.5, 0.24, 0.24, 0.2], [0.55, 0.8, 0.25, 0.18]),
  pet: spots([0.11, 0.85, 0.13, 0.16], [0.68, 0.58, 0.16, 0.08], [[0.28, 0.46, 0.12, 0.2], [0.86, 0.4, 0.13, 0.2]], [0.54, 0.26, 0.28, 0.2], [0.58, 0.82, 0.24, 0.18]),
  look: spots([0.2, 0.7, 0.2, 0.25], [0.6, 0.54, 0.15, 0.07], [[0.15, 0.36, 0.12, 0.2], [0.87, 0.3, 0.12, 0.2]], [0.5, 0.18, 0.24, 0.17], [0.68, 0.8, 0.22, 0.18]),
  howl: spots([0.15, 0.82, 0.15, 0.18], [0.72, 0.4, 0.17, 0.1], [[0.33, 0.37, 0.12, 0.2], [0.86, 0.38, 0.12, 0.18]], [0.6, 0.14, 0.2, 0.15], [0.62, 0.78, 0.23, 0.2]),
  celebrate: spots([0.15, 0.82, 0.15, 0.16], [0.55, 0.47, 0.17, 0.07], [[0.14, 0.38, 0.13, 0.18], [0.67, 0.22, 0.1, 0.14]], [0.45, 0.17, 0.22, 0.16], [0.45, 0.68, 0.28, 0.18]),
  belly: spots([0.18, 0.82, 0.18, 0.17], [0.53, 0.37, 0.17, 0.07], [[0.16, 0.38, 0.12, 0.18], [0.74, 0.16, 0.1, 0.14]], [0.45, 0.14, 0.2, 0.13], [0.55, 0.65, 0.34, 0.27]),
  shake: spots([0.09, 0.45, 0.12, 0.22], [0.66, 0.57, 0.14, 0.09], [[0.3, 0.45, 0.14, 0.2], [0.9, 0.45, 0.11, 0.18]], [0.56, 0.18, 0.2, 0.17], [0.45, 0.76, 0.28, 0.2]),
  walk: SIDE, trot: SIDE, run: SIDE, tug: SIDE, carry: SIDE,
  sniff: LOW, stretch: LOW, bow: LOW, lap: LOW,
  wake: LYING, pounce: LYING, eat: FRONT,
  settle: spots([0.78, 0.7, 0.2, 0.28], [0.42, 0.82, 0.16, 0.12], [[0.17, 0.6, 0.14, 0.25], [0.68, 0.25, 0.12, 0.2]], [0.44, 0.26, 0.24, 0.22], [0.6, 0.6, 0.18, 0.2]),
  sleep: CURLED, sleep_smile: CURLED,
  startled: spots([0.2, 0.68, 0.2, 0.22], [0.61, 0.54, 0.17, 0.07], [[0.27, 0.32, 0.13, 0.2], [0.87, 0.33, 0.13, 0.2]], [0.53, 0.18, 0.24, 0.17], [0.55, 0.72, 0.2, 0.15]),
  ear_scratch: spots([0.13, 0.8, 0.13, 0.17], [0.6, 0.58, 0.18, 0.07], [[0.23, 0.42, 0.13, 0.2], [0.88, 0.36, 0.12, 0.2]], [0.54, 0.19, 0.24, 0.18], [0.66, 0.81, 0.22, 0.18]),
};

// What each spot does while Daddy strokes it. amount = love per stroke; also = other needs per stroke; pose = how she answers;
// holdMs = how long she stays in it after the last stroke; say = her lines (data/speech.js SPEECH.zone[id]); lean = a little
// tilt of her whole body (degrees), roll = she flops over onto her back.
export const ZONE_REACTIONS = {
  head:  { pose: 'pet',   fx: 'affection_heart', amount: 2,   holdMs: 800 },
  ears:  { pose: 'ear_scratch', fx: 'affection_heart', amount: 2, holdMs: 900, lean: 3 },
  chin:  { pose: 'howl',  fx: 'pet_glow',        amount: 2,   holdMs: 900,  lean: -3 },
  belly: { pose: 'belly', fx: 'belly_hearts',    amount: 2.5, holdMs: 1900, also: { fun: 0.5 }, lean: 5, roll: true },
  tail:  { pose: 'startled', fx: 'surprise_bubble', amount: 0,   holdMs: 1300, also: { fun: 1 }, startle: true },
};

// A startled tail: she cannot be startled again for this long (ms).
export const STARTLE_MS = 2400;

// Daddy's praise. After a petting session (min strokes, then quietMs without one) Daddy praises her by himself, at most once per
// autoEveryMs. The Praise button (data/ring.js) and "good girl" in the talk box do it any time; the love gain has its own cooldown.
export const PRAISE = { strokes: 4, quietMs: 1100, autoEveryMs: 20000, gainEveryMs: 15000, gain: { affection: 5, fun: 2 } };

// Holding a finger on her while she sleeps: after startMs it counts as a cuddle, hearts every beatMs; after bonusMs the cuddle
// bonus lands (once per sleep). She smiles in her sleep while held, and for smileMs after a bonus.
export const SLEEP_CUDDLE = { startMs: 380, beatMs: 650, beat: { affection: 1 }, bonusMs: 2600, bonus: { affection: 10, fun: 3 }, smileMs: 4000 };
