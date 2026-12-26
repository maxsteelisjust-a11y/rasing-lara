// What Daddy does for Lara every day, under one name and one picture everywhere: the Care sheet (ui/care.js) shows them all, and the needs card in the top bar offers the one that helps the need he taps (`help` in data/needs.js).
export const CARE_MENU = {
  meal:   { icon: '🍳', pic: 'ui/place_kitchen', label: 'Cook a meal',     need: 'hunger' },
  fridge: { icon: '🧊', pic: 'ui/icon_pantry', label: 'Snacks & drinks', need: 'thirst' },
  bath:   { icon: '🛁', pic: 'ui/icon_bath', label: 'Bath',            need: 'hygiene' },
  brush:  { icon: '🪮', pic: 'ui/icon_brush', label: 'Brush her fur',   need: 'hygiene' },
  potty:  { icon: '🚽', label: 'Potty',           need: 'bladder' },   // keeps its sign (owner)
  bed:    { icon: '🌙', pic: 'ui/place_bedroom', label: 'To bed',          need: 'energy' },
};
export const PLAY = { icon: '🧸', pic: 'ui/icon_play', label: 'Toys' };   // fun: her toys, on the needs card only
export const BED = { rested: 60, day: 'Lara isn’t sleepy yet. Hold her bed for a nap or a long sleep 🌙' };   // by day a tap on her bed only tucks her in with less energy than this
