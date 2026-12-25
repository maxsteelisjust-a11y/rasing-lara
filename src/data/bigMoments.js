// Big rewards get a short moment of their own, small ones fly to the top bar (docs/STORY_DAYS.md §5; the list of every reward and which it is: docs/REWARDS.md). Shown by ui/bigMoment.js and ui/flyIn.js.
// A moment: pose = Lara's (data/lara.js), tint = the light, bits = what bursts out of it (as in data/reveals.js); title and sub are made where it is called or here.
export const BIG = {
  ms: 2800,                  // how long it stays; a tap ends it sooner
  tap: 350,                  // ms before a tap counts, so the tap before it cannot skip it
  hearts: [4, 6, 8, 10],     // these hearts are big, the others fly by
};
export const BIG_MOMENTS = {
  heart: { pose: 'happy', tint: '#ffb3d1', bits: [['particles/px_hearts_1'], 12, 'burst'], title: (n) => `${n} hearts!`, sub: (name) => `Lara and ${name} are closer than ever` },
  cup: { pose: 'celebrate', tint: '#ffd766', bits: [['particles/px_star', 'particles/px_sparkle_1'], 14, 'burst'], title: () => 'She won!' },
  place: { pose: 'happy', tint: '#cfa6f5', bits: [['particles/px_sparkle_3', 'particles/px_star'], 11, 'burst'], title: () => 'A new place!' },
  star: { pose: 'celebrate', tint: '#ffd766', bits: [['particles/px_star'], 12, 'burst'] },
};
// Which finds need no window (ui/cardReveal.js): kinds, and copies of a card of this rarity she has already.
export const SMALL = { kinds: ['coins', 'find', 'treat'], copies: ['common'] };
export const FLY = { show: 850, fly: 520, gap: 380 };      // ms a small thing is held up over Lara, how long it flies, and between two
