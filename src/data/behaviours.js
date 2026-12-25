// Lara's idle behaviours: what she does on her own, how long, and when she feels like it.
// pose = pose to show. secs = [min,max] real seconds. weight = how often it is picked.
// walk = trots to a random spot first. when = only if needs are inside these ranges
// (e.g. energy: [0, 40]); mood works the same way; night: true/false limits to dark/light hours.
// say = need whose "low" lines she may say. fx = effect played above her.
// fav = walk to one of the room's favourite spots and do that spot's poses, one after another.
// habit = { kind: extra weight }: how much more often while this is her habit (data/habits.js); weight 0 = only then. talk = lines of data/speech.js she may say with it.
// act = a room activity instead of a pose ('trick' = practises one of her tricks,
// 'toy' = fetch her favourite toy from the basket and play,
// 'cosy' = one of the room's cosy spots, 'door' = ask Daddy for another room, 'food_bowl' / 'water_bowl' = trot to that bowl and eat or drink, if it is full and still does her good).
export const BEHAVIOURS = [
  { id: 'sit',      pose: 'idle',    secs: [5, 9],  weight: 5 },
  { id: 'wander',   pose: 'idle',    secs: [3, 6],  weight: 4, walk: true, when: { energy: [20, 100] } },
  { id: 'favspot',  fav: true,     secs: [4, 7],  weight: 5, when: { energy: [20, 100] } },   // trots to one of the room's `favourites` (data/rooms.js) and rests there
  { id: 'cosy',     act: 'cosy',     weight: 9, when: { energy: [20, 100] } },   // the room's painted pieces: sofa, windows, cookie jar, tub… (data/homeSpots.js)
  { id: 'askdoor',  act: 'door',     weight: 6 },   // at mealtimes, in the evening and when sleepy she asks at the door of the room she would like (RHYTHM in data/homeSpots.js)
  { id: 'look',     pose: 'look',    secs: [2, 4],  weight: 2 },
  { id: 'tilt',     pose: 'tilt',    secs: [2, 3],  weight: 2 },
  { id: 'sniff',    pose: 'sniff',   secs: [2, 4],  weight: 2, walk: true, fx: 'sniff_puff', habit: { dig: 3, cook: 2 } },
  { id: 'happy',    pose: 'happy',   secs: [2, 4],  weight: 3, when: { mood: [65, 100] }, talk: 'happy', habit: { cuddle: 1 } },
  { id: 'paw',      pose: 'paw',     secs: [2, 3],  weight: 1, when: { mood: [50, 100] } },
  { id: 'stretch',  pose: 'stretch', secs: [2, 3],  weight: 1 },
  { id: 'yawn',     pose: 'yawn',    secs: [2, 3],  weight: 4, when: { energy: [0, 40] }, say: 'energy' },
  { id: 'doze',     pose: 'doze',    secs: [6, 12], weight: 6, when: { energy: [0, 25] }, fx: 'sleep_zs' },
  { id: 'beg',      pose: 'paw',     secs: [3, 4],  weight: 5, when: { affection: [0, 30] }, say: 'affection' },
  { id: 'playbow',  pose: 'bow',     secs: [2, 3],  weight: 5, when: { fun: [0, 30] }, say: 'fun' },
  { id: 'grumble',  pose: 'tilt',    secs: [3, 4],  weight: 6, when: { hunger: [0, 25] }, say: 'hunger' },
  { id: 'thirsty',  pose: 'look',    secs: [3, 4],  weight: 5, when: { thirst: [0, 25] }, say: 'thirst' },
  { id: 'eatbowl',  act: 'food_bowl',  weight: 7, when: { hunger: [0, 40] } },
  { id: 'drinkbowl', act: 'water_bowl', weight: 7, when: { thirst: [0, 40] } },
  { id: 'potty',    pose: 'shake',   secs: [2, 3],  weight: 5, when: { bladder: [0, 25] }, say: 'bladder' },
  { id: 'muddy',    pose: 'shake',   secs: [2, 3],  weight: 3, when: { hygiene: [0, 25] }, say: 'hygiene' },
  { id: 'howl',     pose: 'howl',    secs: [2, 3],  weight: 1, night: true },
  { id: 'favtoy',   act: 'toy',      weight: 2, when: { energy: [25, 100] }, habit: { play: 3 } },
  { id: 'practise', act: 'trick',    weight: 2, when: { energy: [25, 100] }, habit: { train: 3 } },
  { id: 'nuzzle',   pose: 'pet',     secs: [2, 4],  weight: 0, habit: { cuddle: 4 }, talk: 'habitCuddle' },
  { id: 'student',  pose: 'idle',    secs: [3, 5],  weight: 0, habit: { train: 2 }, talk: 'habitTrain' },
  { id: 'digger',   pose: 'pounce',  secs: [1, 2],  weight: 0, habit: { dig: 4 }, walk: true, fx: 'landing_poof', talk: 'habitDig' },
  { id: 'pouncer',  pose: 'bow',     secs: [2, 3],  weight: 0, habit: { play: 3 }, talk: 'habitPlay' },
  { id: 'taster',   pose: 'tilt',    secs: [2, 4],  weight: 0, habit: { cook: 4 }, talk: 'habitCook' },
];

// Reactions to a tap and to waking (stroking: data/petting.js).
export const REACTIONS = {
  tap:    { pose: 'celebrate', fx: 'belly_hearts',    gain: { affection: 3, fun: 2 } },
  wake:   { pose: 'wake',      fx: 'surprise_bubble' },
};

// Sleep rules: she naps when energy drops below `napBelow`, wakes from a nap at `napUntil`,
// and in the morning once energy is above `morningMin`. Woken at night = awake this many game minutes.
// A nap Daddy asked for (talk box) lasts at least `minNap` game minutes, even when she is full of energy.
export const SLEEP = { napBelow: 12, napUntil: 80, morningMin: 50, wokenAwake: 90, minNap: 45 };

// Daddy steering (tap the floor = walk there, hold = follow the finger). holdMs = how long a press must
// last to become "follow me"; propHoldMs = a still press on furniture this long opens its Decorate tab instead, bedHoldMs = on her bed: the card for a long sleep.
// resumeMs = idle time after a command before her own ideas come back.
// walk / run = speed in px per second at the front of the room; she runs when the target is further
// than runFrom. near = how close counts as "arrived" while following. comeChance = how often she answers.
export const STEER = { holdMs: 260, propHoldMs: 650, bedHoldMs: 550, resumeMs: 4000, walk: 163, run: 312, runFrom: 230, near: 28, comeChance: 0.25 };
