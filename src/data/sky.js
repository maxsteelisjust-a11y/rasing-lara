// Day/night: darkness + tint keyframes over the 24h game day, the named phases, and Lara's bedtime.
// m = game minute (0..1440), night = 0 full day .. 1 full night, tint = colour laid over the room.
export const SKY = [
  { m: 0,    night: 1,    tint: 0x8f80d6 },
  { m: 300,  night: 1,    tint: 0x8f80d6 },
  { m: 390,  night: 0.45, tint: 0xffd0b5 }, // dawn glow
  { m: 480,  night: 0,    tint: 0xffffff },
  { m: 1050, night: 0,    tint: 0xffffff },
  { m: 1140, night: 0.45, tint: 0xffb3c6 }, // dusk glow
  { m: 1230, night: 1,    tint: 0x8f80d6 },
  { m: 1440, night: 1,    tint: 0x8f80d6 },
];

// Named parts of the day (HUD label + one toast when each begins).
export const PHASES = [
  { id: 'night', from: 0,    label: 'Night',   icon: '☾' },
  { id: 'dawn',  from: 330,  label: 'Dawn',    icon: '🌅', toast: 'The sun is coming up 🌅' },
  { id: 'day',   from: 480,  label: 'Day',     icon: '☀︎', toast: 'Good morning, Daddy! ☀︎' },
  { id: 'dusk',  from: 1080, label: 'Evening', icon: '🌇', toast: 'The lanterns are lighting up 🏮' },
  { id: 'night', from: 1230, label: 'Night',   icon: '☾', toast: 'Moon is up — sleepy time soon 🌙' },
];

// Lara goes to her den between these game minutes (22:00 → 07:00) and wakes once rested.
export const BEDTIME = { from: 22 * 60, to: 7 * 60 };

// Time speed choices in Settings: game minutes per real minute.
export const SPEEDS = [
  { value: 5,  label: 'Cosy',   note: '1 day ≈ 5 hours' },
  { value: 10, label: 'Normal', note: '1 day ≈ 2.4 hours' },
  { value: 30, label: 'Quick',  note: '1 day ≈ 48 minutes' },
];
export const FAST_FORWARD = 60; // test switch (core/clock.js `fast`): multiplies the speed
