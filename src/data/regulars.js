// The visitors as regulars at her jobs in town (docs/TOWN_PLAN.md §5): each one's twist at the counter and what they say while pulling it (at most 12 words, docs/VOICES.md).
// Rules: systems/shiftJob.js, screen: ui/shiftTwists.js, their everyday order lines: data/townsfolk.js GUEST_LINES and data/noodleLines.js. Pierrot stays in pantomime: the shop is public.
// twist: mime = orders in symbols · more = "and one more" (`more` times) · shape = orders shapes, the food wriggles · retake = a free second try under `under`
// stars · live = only the cheapest base (`cheapest` of the job), reviewed on air · change = changes the order once to something simpler · swap = two shelf labels lie.
// tip = { stars, x }: from this many stars the tip is multiplied.
export const REGULARS = {
  pierrot: { twist: 'mime', flower: 'forage_rose' },
  gojo: { twist: 'more', more: 2, tip: { stars: 2, x: 2 } },
  mahito: { twist: 'shape' },
  smg4: { twist: 'retake', under: 3 },
  vox: { twist: 'live', cheapest: true, tip: { stars: 3, x: 2 } },
  pomni: { twist: 'change' },
  jax: { twist: 'swap' },
};

// Pierrot's order, mimed: one symbol per piece on the shelf.
export const SYMBOLS = { bun: '🍞', tart: '🥧', mochi: '🍡', pizza: '🍕', mooncake: '🥮', berry: '🍓', cream: '🍦', honey: '🍯', sprinkles: '⭐', pumpkin: '🎃', milk: '🥛',
  ramen: '🍜', spaghetti: '🍝', egg: '🥚', chicken: '🍗', basil: '🌿', mushrooms: '🍄' };

export const TWIST_LINES = {
  more: ['…and one more. I’m worth it.', 'Actually… one more. Teacher’s orders.'],
  change: ['No, wait! Too much. The smaller one. Sorry!', 'Oh *boing*, that’s a lot! Simpler! …Please tell me you didn’t hear that.'],
  swap: ['I fixed your labels, fluffball. You’re welcome.', 'New name tags. Totally accurate. Mostly. No.'],
  retake: ['Again. Same order, same angle. Whoever moved the garnish, I can tell.', 'Again! The kitchen blinked. Take two!'],
  liveGood: ['Viewers, FLAWLESS. Buy the mug, darlings.', 'Live and perfect. Much like me.'],
  liveBad: ['Live on air and THAT? Tragic, darling.', 'Cut to adverts. Quickly. My God.'],
};

export const TWIST_TEXT = {
  live: '● LIVE',
  shapeTouch: { id: 'still', label: '🫳 Hold it still', title: 'Hold it still', tip: 'It’s wriggling! Hold, and let go in the pink zone', step: { mechanic: 'hold', count: 2, fillMs: 1500, zone: [0.6, 0.82], img: 'base', wriggle: true } },
  flower: 'Pierrot also left a rose on the counter 🌹',
  chicken: 'Pierrot guards the door with a rubber chicken. He is no help 🐔',
};
