// What Daddy does for Lara every day, under one name and one picture everywhere: the Care sheet (ui/care.js) shows them all, and the needs card in the top bar offers the one that helps the need he taps (`help` in data/needs.js).
export const CARE_MENU = {
  meal:   { icon: '🍳', label: 'Cook a meal',     need: 'hunger' },
  fridge: { icon: '🧊', label: 'Snacks & drinks', need: 'thirst' },
  bath:   { icon: '🛁', label: 'Bath',            need: 'hygiene' },
  brush:  { icon: '🪮', label: 'Brush her fur',   need: 'hygiene' },
  potty:  { icon: '🚽', label: 'Potty',           need: 'bladder' },
  bed:    { icon: '🌙', label: 'To bed',          need: 'energy' },
};
export const PLAY = { icon: '🧸', label: 'Toys' };   // fun: her toys, on the needs card only
export const BED = { rested: 60, day: 'Lara isn’t sleepy yet. Tap the lamp if she should sleep anyway 💤' };   // by day a tap on her bed only tucks her in with less energy than this
