// Little moments at the circus: 5 to 10 seconds in bubbles, one a game day at most, when Lara walks in (rules: systems/residents.js, played by scenes/residents.js). Nothing is held still: Daddy can do what he likes meanwhile.
// MOMENTS: { place, cast (the two residents and Pierrot: whoever is next door steps in for it and goes back after), needs (friends who have to be standing here), after (true = only once the story is over), steps }.
// Steps: { by, say, look }  a bubble over somebody, with that picture of theirs meanwhile ('[mood] …' tags as everywhere) · { by, look, ms }  only the picture · { lara: pose, near: who, ms }  she goes to them and does that
//        { by, off: true }  walks a few steps away, quickly · { bows: [a, b] }  the two bow at each other, lower and lower, until one of them falls over.
const J = 'jester', T = 'ticket_master', P = 'pierrot', GATE = 'circus_gate', STAGE = 'circus_stage';
export const MOMENTS = {
  tickets: { place: GATE, cast: [J, T], steps: [
    { by: J, say: 'How many tickets tonight?' }, { by: T, say: 'Forty-one, sir. And one paw.' }, { by: J, say: 'Which seat?' }, { by: T, say: '[happy] The good one.', look: 'offer' },
  ] },
  let_in: { place: GATE, cast: [J, T], steps: [
    { by: J, say: '[annoyed] Who let the dog in?', look: 'annoyed' }, { by: T, say: 'You did, sir. In writing.' }, { by: T, say: '*holds up a very small form*', look: 'offer' }, { by: J, look: 'surprised', ms: 900 },
  ] },
  smiling: { place: GATE, cast: [J, T], steps: [
    { by: J, look: 'clap', ms: 700 }, { by: T, say: 'You’re smiling, sir.', look: 'hush' }, { by: J, say: 'I’m always smiling.' }, { by: T, say: 'This one reached your eyes. Shall I note it down?', look: 'offer' }, { by: J, say: '[annoyed] I’ll end you.', look: 'annoyed' },
  ] },
  nine_pats: { place: STAGE, cast: [J, T], steps: [
    { lara: 'paw', near: J, ms: 900 }, { by: T, say: 'Shall I remove her, sir?' }, { by: J, say: '…In a minute.', look: 'surprised' }, { by: T, say: '[happy] It’s been nine.', look: 'laugh' },
  ] },
  birthday: { place: STAGE, cast: [J], steps: [
    { by: J, say: '[staff] He asked what dogs like for their birthday.', look: 'surprised' }, { by: J, say: '[annoyed] I ask about everyone’s birthday. It’s when they’re careless.', look: 'annoyed' }, { lara: 'tilt', near: J, ms: 900 },
  ] },
  scheduled: { place: GATE, cast: [T], needs: ['pomni'], steps: [
    { by: 'pomni', say: 'The Jester… is he… mad at me?', look: 'shy' }, { by: T, say: 'No, miss. That’s Thursday. It’s scheduled.', look: 'hush' }, { by: 'pomni', look: 'panic', ms: 900 },
  ] },
  stick: { place: GATE, cast: [J], needs: ['jax'], steps: [
    { by: 'jax', say: 'Nice stick.', look: 'laugh' }, { by: J, say: 'Nice ears. I’d keep them out of my show.' }, { by: 'jax', off: true },
  ] },
  name: { place: GATE, cast: [T], needs: ['jax'], steps: [
    { by: T, say: 'Name?' }, { by: 'jax', say: 'You know my name.', look: 'talk' }, { by: T, say: '[happy] Then you know the answer.', look: 'hush' }, { by: 'jax', look: 'sulk', ms: 900 },
  ] },
  payday: { place: STAGE, cast: [J, T, P], steps: [
    { by: J, say: '[happy] My clown is jealous.' }, { by: P, say: '*shakes his head for far too long* 🙅', look: 'disliked' }, { by: J, say: '[laugh] Adorable. Dock his pay.', look: 'laugh' },
    { by: T, say: 'He isn’t paid, sir.' }, { by: J, say: 'Then pay him. Then dock it.' },
  ] },
  own_ticket: { place: GATE, cast: [T, P], steps: [
    { by: P, say: '*holds up a home-made ticket: a star and a clown* 🎫 ♥', look: 'gift' }, { by: T, say: '[annoyed] He coloured outside the lines.', look: 'annoyed' }, { by: T, say: '[happy] …I’ll allow it.', look: 'offer' }, { by: P, look: 'celebrate', ms: 1000 },
  ] },
  box_with_a_lid: { place: STAGE, cast: [P], needs: ['pomni'], steps: [
    { by: 'pomni', say: 'You’re in the box again? How’s the box?' }, { by: P, say: '*shows her the lid. It has a lid now* 📦' }, { by: 'pomni', say: 'Oh my god. Does it open from the inside?' }, { by: P, say: '*had not thought about that*' },
  ] },
  two_socks: { place: STAGE, cast: [P], needs: ['jax'], steps: [
    { by: 'jax', say: 'Hey, clown. Found your sock.' }, { by: P, say: '*holds out his hand* 🧦' }, { by: 'jax', say: 'Didn’t say I was giving it back.' }, { by: P, say: '*holds up Jax’s sock. The one he is wearing. Smiles*' },
  ] },
  // ---- after the story
  bows: { place: STAGE, cast: [J, P], after: true, steps: [{ bows: [J, P] }, { by: J, say: '[laugh] I won. Get up. …Again?', look: 'laugh' }] },
  two_seats: { place: GATE, cast: [J, T], after: true, steps: [
    { by: J, say: 'Who are the two empty seats for?' }, { by: T, say: 'One small nobody, sir. And one tall one.', look: 'hush' }, { by: J, say: '[happy] …Move them closer.' },
  ] },
  notes: { place: STAGE, cast: [J, P], after: true, steps: [
    { by: J, say: 'Louder tomorrow, clown.' }, { by: P, say: '*mimes shouting. Very quietly* 🗣️ 🤫', look: 'wave' }, { by: J, say: '[laugh] Too loud.', look: 'laugh' },
  ] },
};

// JEALOUS: Lara spent time with one of the two and Pierrot is about: now and then he minds. Silent, dramatic, never at her; one tap on him and he is happy again (scenes/residents.js). with = only next to that one.
export const JEALOUS = [
  { say: '*claps louder. Then even louder. His gloves come off* 👏 🧤', with: J }, { say: '*sits down between you. There was no room. There is now* ♥', with: T },
  { say: '*one step to the left. Now nobody sees the Jester* 🎭', with: J }, { say: '*counts how long you talked to him. On his fingers. Twice* ⏳' },
  { say: '*claps for you, louder than the Jester claps* 👏 👏', with: J }, { say: '*holds up a home-made ticket: a star and a clown* 🎫 ♥', with: T },
  { say: '*bows lower than the Jester. Stays there. Peeks* 👀', with: J }, { say: '*stands behind him with a much bigger ticket* 🎫', with: T },
];
export const SOOTHED = ['*both hands on his heart. All is forgiven. All of it* ♥', '*was never jealous. Offers a flower as proof* 🌸', '*one happy spin. The bells ring* 🔔 ♥'];
// Once the story is over he only teases (the two residents answer).
export const TEASING = {
  jester: [[{ by: P, say: '*bows to the Jester. A little too low* 🎩', look: 'wave' }, { by: J, say: '[happy] Show-off.', look: 'bow' }], [{ by: P, say: '*copies the Jester’s smile. Perfectly* 🎭', look: 'shy' }, { by: J, say: '[laugh] I don’t look like that.', look: 'laugh' }]],
  ticket_master: [[{ by: P, say: '*hands over a ticket: “admit one clown, always”* 🎫', look: 'gift' }, { by: T, say: '[happy] Filed, sir. Under ‘always’.', look: 'offer' }], [{ by: P, say: '*turns one pen the wrong way round. Waits* 🖊️', look: 'shy' }, { by: T, say: '[annoyed] I saw that. I’m noting it.', look: 'annoyed' }]],
};

// WORK: what the Ticket Master does between two visitors: a picture of his, a little sign over his head; now and then he says something about it (his `work` lines).
export const WORK = [{ look: 'offer', sign: '🖍️ 🎟️' }, { look: 'idle', sign: '🎟️ 🔢' }, { look: 'hush', sign: '🖊️ ⬅️' }, { look: 'idle', sign: '🧽 ✨' }, { look: 'laugh', sign: '☕ 🧁' }];
