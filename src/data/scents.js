// Scents (docs/REFINE_PLAN.md §6): once a game day, from Track 1 on, little paw prints lie in one of the places outside. Daddy taps them one by one, Lara sniffs along, and something lies at the end.
// Rules: systems/scents.js, played by scenes/scentTrail.js, the lounge's keepsake shelf: ui/keepsakeSheet.js, coins and odds: ECONOMY.scents. On the save: state.scents.
// SCENTS: gate = the skill it takes; zones = where a trail may lie (its spots are worked out, core/layout.js `lying`: a new place needs nothing but its name here);
//   stay = game days a scent waits in one place before it moves on; small = every so many trails one leads to something small, also while keepsakes are left (then all of them do);
//   prints, fade, hint = [at Track 1, at Track 10]: how many prints, how clear they are, ms before a wiggling nose shows the next one; step = how far apart two prints lie, first = how far the first lies from her;
//   rugAt = with this many keepsakes the prize lies beside the last one. SMELLS = what she says at the first print of a trail to something small.
// KEEPSAKES: one from every friend (the Grinch and Max share), in the order they stand on the shelf: who; at = the places it may be found, their own first (each list ends in the park or in town, so it can always be found);
//   smell = what she says at the first print; line = where it came from, in the friend's own voice (docs/VOICES.md; Pierrot mimes); also = what a second one adds.
export const SCENTS = {
  gate: { skill: 'track', level: 1 },
  zones: ['park', 'town', 'circus_gate', 'circus_stage', 'gojo_academy', 'lara_live', 'glitch_studio', 'mahito_burrow', 'grinch_ledge'],
  stay: 2, small: 3, prints: [3, 7], fade: [1, 0.5], hint: [0, 6500], step: [105, 260], first: [90, 280],
  rug: 'carpet_lilac', rugAt: 4,
};
export const SMELLS = ['Snacks?', 'Something was here!', 'Mmm, this way!', 'Sniff sniff… treasure?'];

export const KEEPSAKES = {
  gojo:    { name: 'Empty sweet box', who: 'gojo', img: 'items/keepsake_gojo', at: ['gojo_academy', 'park'], smell: 'Sugar! So much sugar…',
    line: 'I left one for you, kiddo. Then I ate that one too.' },
  mahito:  { name: 'Sock, nearly a duck', who: 'mahito', img: 'items/keepsake_mahito', at: ['mahito_burrow', 'park'], smell: 'Sock. No, duck. No, sock?',
    line: 'Sock on Monday. Duck on Friday. It got stuck on Wednesday, hee hee.' },
  vox:     { name: 'Vox, framed by Vox', who: 'vox', img: 'items/keepsake_vox', at: ['lara_live', 'park'], smell: 'It smells… shiny?',
    line: 'My spare portrait, darling. There are forty. Do dust this one.' },
  jax:     { name: 'Daddy’s missing spoon', who: 'jax', img: 'items/keepsake_jax', at: ['circus_gate', 'town'], smell: 'Hey! That’s OUR kitchen!',
    line: 'Daddy’s spoon? Never seen it. Those aren’t my teeth marks. Probably.' },
  pomni:   { name: 'Drawing of a door', who: 'pomni', img: 'items/keepsake_pomni', at: ['circus_gate', 'town'], smell: 'Crayons! And worry.',
    line: 'I drew an exit. It doesn’t open. I check it, um, daily.' },
  smg4:    { name: 'Tape nobody should watch', who: 'smg4', img: 'items/keepsake_smg4', at: ['glitch_studio', 'park'], smell: 'Old popcorn…',
    line: 'Do not play that tape. I mean it. …You played it, didn’t you?' },
  pierrot: { name: 'Flower from that day', who: 'pierrot', img: 'items/keepsake_pierrot', at: ['circus_stage', 'town'], smell: 'Flowers. And… goose?!',
    line: '*it was in his hat when the goose robbed him. The goose left it* 🪿 🥀 ♥' },
  grinch:  { name: 'Card he didn’t keep', who: 'grinch', img: 'items/keepsake_grinch', at: ['grinch_ledge', 'park'], smell: 'Cinnamon. Grumpy cinnamon.',
    line: 'I didn’t keep it, pup. It just stayed. For eleven damn years.', also: { who: 'max', line: 'Woof! [points at the paw print, very proud]' } },
};

export const SCENT_TEXT = {
  tip: 'Paw prints! Tap them one by one 👃',
  found: (name) => `Lara followed a scent and found: ${name}.`,
  foundSub: (friend) => `It smells of ${friend}. It goes on the little shelf in the lounge.`,
  coins: 'Somebody lost these here. Finders keepers!',
  treat: 'Still good! It’s in the fridge.',
  rug: 'It was rolled up right beside it. Put it out with Decorate.',
  rugOwned: (coins) => `Another moon rug! She has one already · +${coins} 🪙`,
  full: 'The little shelf in the lounge is full: one thing from every friend.',
  cap: (level) => `👃 Her nose got better: Track can grow to level ${level} now!`,
  sheet: { title: '🧦 Keepsakes', empty: '🧦 A little shelf for keepsakes. Lara’s nose will fill it: teach her Track in the park.', none: 'Not found yet. Follow the paw prints.', who: 'From somebody she doesn’t know yet' },
};
