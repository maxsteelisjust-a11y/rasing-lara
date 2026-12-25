// Lara's needs, how activities change their drain, mood levels and conditions. All tunable here.

// note = the Diary's line when it runs low, once a day at most (she says it herself once, then the picture by her head stays: actors/brain.js, scenes/needBubble.js).
// drain = points lost per game hour while awake. weight = how much it counts towards mood. help = the button on the needs card (data/careMenu.js).
export const NEEDS = {
  hunger:    { label: 'Hunger', icon: '🍖', note: 'Lara’s tummy rumbled a little.', color: '#f59ab5', start: 80, drain: 4,   weight: 1.3, help: 'meal', comes: 'Food bowl fills her halfway · cook in the kitchen for a full tummy 🍳' },
  thirst:    { label: 'Thirst', icon: '💧', note: 'Lara was thirsty.', color: '#8fc8f2', start: 80, drain: 5,   weight: 1.1, help: 'fridge', comes: 'Water bowl fills her halfway · fresh water in the kitchen fridge 🧊' },
  energy:    { label: 'Energy', icon: '⚡', note: 'Lara was yawning a lot.', color: '#f7cf7a', start: 90, drain: 3,   weight: 1.0, help: 'bed', comes: 'A night in her den, or a nap by day 😴' },
  hygiene:   { label: 'Clean',  icon: '🫧', note: 'Lara got a bit muddy.', color: '#a9e0d4', start: 85, drain: 2,   weight: 0.7, help: 'bath', comes: 'Bath in the bathroom tub 🛁 · brushing helps too' },
  bladder:   { label: 'Potty',  icon: '🚽', note: 'Lara did the potty wiggle.', color: '#c9b3f0', start: 90, drain: 4,   weight: 0.6, help: 'potty', comes: 'A trip to the toilet in the bathroom 🚽' },
  fun:       { label: 'Fun',    icon: '🎾', note: 'Lara wanted to play.', color: '#ffb38a', start: 70, drain: 3,   weight: 1.0, help: 'toys', comes: 'Play in the bedroom, a lesson in the training ring, or a happy hop when you tap her 🎾' },
  affection: { label: 'Love',   icon: '💗', note: 'Lara wanted cuddles.', color: '#ff7aa8', start: 70, drain: 2.5, weight: 1.2, comes: 'Stroke her with your finger to fill it' },
};

export const LOW = 25;       // ring wobbles, Lara starts asking
export const CRITICAL = 10;  // nearly nothing left: the picture by her head stays, nothing else happens

// Activities scale the drain (mult, '*' = every need) and can refill needs (gain per game hour).
export const ACTIVITIES = {
  awake:    { mult: {}, gain: {} },
  sleeping: { mult: { hunger: 0.5, thirst: 0.5, bladder: 0.5, hygiene: 0.5, fun: 0, affection: 0.3, energy: 0 }, gain: { energy: 15 } },
  away:     { mult: { '*': 0.3 }, gain: {} },               // app closed, daytime
  awaySleep:{ mult: { '*': 0.2, energy: 0 }, gain: { energy: 15 } }, // app closed, night
};

// Mood = weighted average of needs. First row whose min she reaches wins.
export const MOODS = [
  { min: 88, label: 'Overjoyed', face: 'celebrate' },
  { min: 65, label: 'Happy',     face: 'happy' },
  { min: 45, label: 'Content',   face: 'idle' },
  { min: 28, label: 'Glum',      face: 'tilt' },
  { min: 0,  label: 'Sad',       face: 'doze' },
];

// Little status chips under her name. need + below, or all needs above `all`.
export const CONDITIONS = [
  { id: 'overjoyed', label: 'Sparkly',   icon: '✨', all: 75 },
  { id: 'exhausted', label: 'Exhausted', icon: '😪', need: 'energy',  below: 8 },
  { id: 'starving',  label: 'Starving',  icon: '🍽️', need: 'hunger',  below: 8 },
  { id: 'dirty',     label: 'Muddy',     icon: '🟤', need: 'hygiene', below: 15 },
  { id: 'lonely',    label: 'Lonely',    icon: '🥺', need: 'affection', below: 15 },
];
