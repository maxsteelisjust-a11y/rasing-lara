// The little guide's numbers and words (ui/guide.js, ui/guidePaw.js, ui/goThere.js). The hints themselves: data/nextSteps.js.
export const GUIDE = {
  glowMs: 15000, pickMs: 25000,   // how long the thing glows, and the button inside the page it opens
  openMs: 5000, tapMs: 9000,      // how long the 🧭 stays open by itself, and after a tap
  idleMs: 40000,                  // nothing was tapped for so long: it opens once
  settleMs: 3000,                 // Lara has been in a place this long before it opens by itself
  lookMs: 1000, thinkMs: 10000,   // how often it looks whether it may show, and how often it works out the hints anew
  napFrom: 30,                    // game minutes: a shorter wait needs no nap
};
export const GUIDE_TEXT = {
  go: 'Go', open: 'What next?', done: ['🌙', 'All done for today'],
  notNow: 'Nothing is waiting there any more.',
  later: (who) => (who ? `🕐 ${who} comes later` : '🕐 Not just yet'),
  when: (place, wait) => `${place}: ${wait}.`,
  nap: (at, who) => `☀️ Nap until ${at}<small>${who ? `she wakes up when ${who} comes` : 'she wakes up just in time'}</small>`,
  night: '🌙 Long sleep until tomorrow<small>she wakes at about 7:00</small>', no: 'Not now',
  awake: (who, place) => (who ? `Good nap! ${who} is there now: ${place}.` : `Good nap! It is time: ${place}.`),
};
