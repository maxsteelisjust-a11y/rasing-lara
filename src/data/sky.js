// Day/night: darkness + tint keyframes over the 24h game day, the named phases, how quickly day and night go by, and Lara's bedtime.
// m = game minute (0..1440), night = 0 full day .. 1 the whole night picture, tint = colour laid over the room.
// Bright from 07:00 to 19:00, sunset until about 20:30, sunrise from 06:00. Night never goes quite to 1: it stays easy to see in.
export const SKY = [
  { m: 0,    night: 0.8, tint: 0xb4a6ea },
  { m: 345,  night: 0.8, tint: 0xb4a6ea },
  { m: 385,  night: 0.4,  tint: 0xffd9c4 }, // sunrise glow
  { m: 420,  night: 0,    tint: 0xffffff },
  { m: 1140, night: 0,    tint: 0xffffff },
  { m: 1185, night: 0.25, tint: 0xffcfc2 }, // golden, then pink
  { m: 1220, night: 0.45, tint: 0xf7b9d2 },
  { m: 1275, night: 0.8, tint: 0xb4a6ea },
  { m: 1440, night: 0.8, tint: 0xb4a6ea },
];

// Named parts of the day (HUD label + one toast when each begins).
export const PHASES = [
  { id: 'night', from: 0,    label: 'Night',   icon: '☾' },
  { id: 'dawn',  from: 360,  label: 'Sunrise', icon: '🌅', toast: 'The sun is coming up 🌅' },
  { id: 'day',   from: 420,  label: 'Day',     icon: '☀︎', toast: 'Good morning, Daddy! ☀︎' },
  { id: 'dusk',  from: 1140, label: 'Evening', icon: '🌇', toast: 'The sky is turning pink 🌇' },
  { id: 'night', from: 1230, label: 'Night',   icon: '☾', toast: 'The moon is up. Tap the lamp to tuck her in 🌙' },
];

// Night hours pass quicker and day hours slower, so three quarters of the playing time is light; a whole day takes as long as the speed says (core/clock.js).
export const NIGHT = { from: 1230, to: 360 };
export const LIGHT_SHARE = 0.75;

// Lara goes to her den between these game minutes (22:00 → 07:00) and wakes once rested.
export const BEDTIME = { from: 22 * 60, to: 7 * 60 };

// After a long time away (this many game minutes) Daddy comes back to a morning or a daytime: until `dayEnds` the clock simply is where it is, in the evening it has waited at `dayEnds` (unless he left
// after `played`: then he has had an evening, so whoever plays a little every day sees every part of the day), and at night it is the next `morning`. Never more than one day goes by, and no need of hers is lower than `floor` because of it.
export const AWAY = { long: 240, morning: 450, dayEnds: 1050, played: 1140, late: 1260, floor: 30 };

// Letting the time go by while she sleeps (systems/morning.js): `wakeAt` = the next morning ("Sleep until morning" after dark, "Long sleep until tomorrow" at any hour); a nap wakes her at
// `nap.wakeAt` and is offered by day until `nap.until`. She wakes rested, with every need at least `floor`.
export const LONG_SLEEP = { wakeAt: 425, nap: { until: 960, wakeAt: 1020 }, floor: 35 };
// Any other sleep makes the time fly: this many times quicker, until she is rested or Daddy wakes her (core/clock.js).
export const SLEEP_PACE = 20;

// Time speed choices in Settings: game minutes per real minute.
export const SPEEDS = [
  { value: 5,  label: 'Cosy',   note: '1 day ≈ 5 hours' },
  { value: 10, label: 'Normal', note: '1 day ≈ 2.4 hours' },
  { value: 30, label: 'Quick',  note: '1 day ≈ 48 minutes' },
];
export const FAST_FORWARD = 60; // test switch (core/clock.js `fast`): multiplies the speed
