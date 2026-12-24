// A card's big moment (docs/CARDS.md §14): what happens on the table when it is played, and what the character says. Data only; drawn by ui/cardMoment.js.
//   enter = how the card lands (an .en-<name> animation in ui/cardMoments.css)     tint = colour of the flash around it
//   sheet = one 8-frame effect picture (assets/fx) over the card                   bits = little things flying: [pictures (particles/…) or signs], how many, move
//   move: burst (outwards) · rise · rain · orbit (round the card) · sweep (straight across)
//   lines = one is said at random, in their own voice (docs/VOICES.md), at most LINE_MAX letters so it fits over the card. Friends only; gifts and moves stay silent.
// Every friend needs an entry of their own (tools/check_content.mjs checks that no two look the same). Keep `bits` at 8 or fewer: the Wave 10 is a simple phone.
export const LINE_MAX = 32;
export const MOMENT_MS = 1700;      // how long a line stays; nothing ever waits for it

export const MOMENTS = {
  // ---- SMG4 ----
  tari:     { enter: 'pop', tint: '#8fdfe4', bits: [['▲', '●', '✖', '■'], 6, 'rise'], lines: ['Um… ready. Player two, I mean.', 'I’ve got this. I think.'] },
  luigi:    { enter: 'peek', tint: '#a9dc98', sheet: 'surprise_bubble', lines: ['Oh no. Me? Oh no.', 'Is it dark over there?'] },
  meggy:    { enter: 'dash', tint: '#ffb27a', bits: [['particles/px_splash_1', 'particles/px_splash_3'], 7, 'burst'], lines: ['Catch me if you can!', 'Race you to the finish!'] },
  smg4:     { enter: 'flicker', tint: '#8fbcff', sheet: 'smg4_flash', bits: [['🎬', '🎞️'], 4, 'rise'], lines: ['And… action!', 'Take two! Nobody saw one.'] },
  smg3:     { enter: 'glitch', tint: '#a673e8', sheet: 'curiosity_bubble', bits: [['💀', '🟪'], 6, 'burst'], lines: ['Mine now. Your trick, I mean.', 'I’m the better one. By one.'] },
  // ---- Hazbin Hotel ----
  niffty:   { enter: 'dash', tint: '#f6a9bf', bits: [['🧹', 'particles/px_dust_3'], 4, 'sweep'], lines: ['Ooh! Dirt! I’ll get it!', 'Tiny, fast, holding a broom!'] },
  charlie:  { enter: 'float', tint: '#ffc4d6', sheet: 'confetti', bits: [['🎵', 'particles/px_hearts_1'], 6, 'rise'], lines: ['Group hug first? No? Okay!', 'Everyone deserves a turn!'] },
  husk:     { enter: 'drop', tint: '#e3ac78', bits: [['♠️', '♥️', '♣️', '♦️'], 7, 'rain'], lines: ['I was napping, damn it.', 'Make it quick. I’m grumpy.'] },
  alastor:  { enter: 'flicker', tint: '#e8707d', sheet: 'dream_swirl', bits: [['🎶', '📻'], 5, 'orbit'], lines: ['Smile! We’re on the air.', 'What a marvellous racket!'] },
  vaggie:   { enter: 'dash', tint: '#c9bff0', sheet: 'tug_streak', bits: [['particles/px_sparkle_5'], 3, 'sweep'], lines: ['Eyes up. I’ve got your flank.', 'Touch her and you’ll meet me.'] },
  vox:      { enter: 'glitch', tint: '#7fdcf0', sheet: 'vox_glitch', bits: [['📺', '⚡'], 5, 'burst'], lines: ['And we’re live, darlings!', 'Don’t touch that dial.'] },
  // ---- The Amazing Digital Circus ----
  gangle:   { enter: 'swing', tint: '#f59aa2', bits: [['🎀'], 5, 'orbit'], lines: ['My good mask’s on. Careful.', 'I’ll try. Sorry in advance.'] },
  ragatha:  { enter: 'float', tint: '#f3a0b0', bits: [['particles/px_hearts_1', '🧵'], 5, 'rise'], lines: ['Chin up, sweetie! I’m here.', 'We can fix this. Probably!'] },
  kinger:   { enter: 'shiver', tint: '#cbb3ec', sheet: 'curiosity_bubble', bits: [['👑'], 1, 'rise'], lines: ['Who said that? Was it me?', 'I brought my pillow fort!'] },
  zooble:   { enter: 'spin', tint: '#ffd07a', bits: [['🔺', '🟦', '🟡', '🔶'], 8, 'burst'], lines: ['Ugh. Which arm is this?', 'New parts, same mood.'] },
  caine:    { enter: 'spin', tint: '#ffdf7d', sheet: 'confetti', bits: [['particles/px_star', '🎩'], 8, 'rain'], lines: ['Ladies and gentlepups!', 'Behold! It’s me again!'] },
  pomni:    { enter: 'shiver', tint: '#ff9db0', sheet: 'dream_bubbles', bits: [['🔔'], 3, 'burst'], lines: ['Um… is it safe here?', 'Okay. Okay. I can do this.'] },
  jax:      { enter: 'spring', tint: '#bba0f0', bits: [['🥕', 'particles/px_burst_1'], 6, 'burst'], lines: ['Miss me? Don’t answer.', 'Heh. Somebody’s tripping today.'] },
  // ---- Jujutsu Kaisen ----
  yuji:     { enter: 'slam', tint: '#ffab96', bits: [['particles/px_star_burst_2'], 5, 'burst'], lines: ['All right! Let’s go!', 'I’ll take the front, Lara!'] },
  megumi:   { enter: 'grow', tint: '#8e86d0', bits: [['particles/px_paws_2', 'particles/px_paws_3'], 6, 'rise'], lines: ['Fine. My dogs like you.', 'Stay behind me. Both of you.'] },
  toge:     { enter: 'pop', tint: '#bdb8e6', sheet: 'pet_glow', bits: [['🍙'], 4, 'burst'], lines: ['Salmon.', 'Tuna mayo!'] },
  panda:    { enter: 'slam', tint: '#b9d6a6', sheet: 'landing_poof', bits: [['🎋'], 3, 'rise'], lines: ['Yes, I’m a panda. Move on.', 'Fluffy hug, coming through!'] },
  gojo_day_off: { enter: 'float', tint: '#d9d2f7', sheet: 'dream_bubbles', bits: [['💤', '🌸'], 5, 'rise'], lines: ['Day off. Ask me tomorrow.', 'I’m winning. Lying down.'] },
  nanami:   { enter: 'slam', tint: '#e8b865', bits: [['🍂', '⏰'], 6, 'rain'], lines: ['It is past six. Overtime.', 'Let’s finish. I have bread.'] },
  gojo:     { enter: 'float', tint: '#8fb8ff', sheet: 'gojo_infinity', bits: [['particles/px_sparkle_3'], 6, 'orbit'], lines: ['Relax. I’m here now.', 'Blink and you’ll miss it.'] },
  mahito:   { enter: 'swing', tint: '#a9cdb6', sheet: 'mahito_smoke', bits: [['🪡', '🧶'], 4, 'rain'], lines: ['Ooh, who shall I rearrange?', 'Hee hee. New dolls.'] },
  // ---- The Freak Circus, the moon, Christmas ----
  jester:   { enter: 'bow', tint: '#b06ad0', sheet: 'confetti', bits: [['🃏', '🔔'], 6, 'rain'], lines: ['Smile. That wasn’t a request.', 'Chins down. All of you.'] },
  ticket_master: { enter: 'pop', tint: '#e6c46a', sheet: 'magic_twinkle', bits: [['🎫'], 6, 'orbit'], lines: ['Ticket, please. Thank you.', 'You’re on the list. Column G.'] },
  cindy_lou: { enter: 'peek', tint: '#f59ab8', sheet: 'landing_poof', bits: [['🎁', '❄️'], 6, 'burst'], lines: ['’Scuse me! Big box coming!', 'Is this yours? It’s heavy.'] },
  pierrot:  { enter: 'bow', tint: '#f08fb0', sheet: 'belly_hearts', bits: [['🌹'], 7, 'rain'], lines: [{ text: '*offers a rose, both hands* 🌹', words: '…For you, little star.' }, '*deep, silent bow*'] },
  moon_sprite: { enter: 'float', tint: '#f5dc8c', sheet: 'hatch_glimmer', bits: [['particles/px_moon', 'particles/px_twinkle_1'], 6, 'orbit'], lines: ['Shh… the moon is listening.', '*soft, silvery giggle*'] },
  grinch:   { enter: 'drop', tint: '#a5d68c', sheet: 'steam', bits: [['🔔'], 5, 'burst'], lines: ['Fine. I’m here. Happy?', 'Keep the damn jingling down.'] },
  max:      { enter: 'spring', tint: '#ecd6ad', sheet: 'pawprint_trail', bits: [['particles/px_paws_1'], 4, 'sweep'], lines: ['Woof!', '*wags whole body*'] },
  // ---- Gifts: on the friend who wears them ----
  cosy_bow:           { tint: '#f7a8c8', bits: [['🎀'], 4, 'burst'] },
  jingle_bell:        { tint: '#ffd98a', bits: [['🔔', '🎵'], 5, 'burst'] },
  goose_attack: { tint: '#f4f0e0', sheet: 'surprise_bubble', bits: [['🪿', '🪶'], 8, 'burst'] },
  golden_collar:      { tint: '#ffd45e', sheet: 'magic_twinkle', bits: [['particles/px_sparkle_1'], 5, 'orbit'] },
  gojo_blindfold:     { tint: '#7d9cf0', sheet: 'gojo_infinity' },
  alastor_microphone: { tint: '#e8707d', sheet: 'door_knock', bits: [['🎤', '⚡'], 5, 'burst'] },
  gangle_comedy_mask: { tint: '#ff9fae', sheet: 'happy_bounce', bits: [['😄', '🎭'], 4, 'rise'] },
  smg4_blue_cap:      { tint: '#6f9ff5', sheet: 'smg4_flash', bits: [['⭐'], 5, 'orbit'] },
};
/** On the friend whose Infinity just swallowed a hit. */
export const BLOCK_MOMENT = { tint: '#8fb8ff', sheet: 'gojo_infinity' };
