// Friends walking about in the park and in town (systems/strollPlan.js finds the way, scenes/strolls.js plays it): a slow walk, a stop, a look round, now and then a short word.
// STROLL: the numbers. WORDS: what each one says out loud or to Lara (docs/VOICES.md). CHATS: a few words between friends, [who, line] in turn, only while all of them are there
// (the test fails on a chat whose friends never meet). Pierrot only mimes, Max only barks.
export const STROLL = {
  grid: 30, tries: 24, arrange: 150, deep: 56,   // room units between two possible stops, how often it looks for a way and for room for everybody, how deep furniture stands on the floor
  far: [90, 330],                  // how far one walk goes (room units)
  walk: 10.5,                      // ms per room unit: slow
  aside: 5,                        // ms per room unit when they step out of Lara's way
  rest: [3000, 7000],              // between two walks (one friend walks at a time)
  look: [1400, 2600],              // the look round at a stop
  word: [9000, 17000],             // between two words
  chat: 0.45,                      // how often it is a chat, when there is one
};

export const WORDS = {
  gojo: ['Strongest one out here. The ducks agree.', 'Nice weather. I arranged it. You’re welcome, kiddo.', 'There she is. The view just got better.', 'I’m not lost. Places wait for me.', 'Keep that tail up, kiddo. Looks great.', 'Walking counts as training. For everyone but me.'],
  mahito: ['Hee hee. Everyone walks as if nobody pulls.', 'Such a lovely shape, little one. Don’t change it.', 'Where does your shadow go at noon, little one?', 'I followed an ant. It knew.', 'Oh good, it’s you, little one.', 'I turned left. The path didn’t like it.'],
  vox: ['A stroll! Live! Completely uncut!', 'The signal’s lovely out here. So are you, darling.', 'Somebody ought to film this. Me, mostly.', 'Which is my good side? Trick question, darling.', 'Applause for the puppy, please. Thank you, trees.', 'Fresh air. I ordered the premium kind.'],
  smg4: ['Walking shot. Keep rolling. Nobody trip.', 'Great light. Nobody tell Mario.', 'Hey, legend. Best part of my day.', 'Okay, okay. Five minutes. Then I edit.', 'You walk better than my whole cast.', 'Is that a boom mic? No. A branch.'],
  pomni: ['Um. It’s nice out. That’s allowed, right?', 'Hi, Lara! I saw you first. Yay.', 'No walls. I keep checking. No walls.', 'It’s calmer when you’re around, Lara.', 'I’m just walking. Normally. Like people walk.', 'Was that a bell? Please be a bird.'],
  jax: ['Walking. The sport of quitters. Heh.', 'Hey, fluffball. Haven’t tripped today? Shame.', 'I hid something here. Or didn’t. Relax.', 'You again. Fine. Good. Whatever.', 'Nice fur, fluffball. Don’t make it weird.', 'If anyone asks, that was already broken.'],
  pierrot: ['*tips his hat* 🎩', '*walks a dog that isn’t there* 🐕', '*holds a flower out to her* 🌹', '*counts the clouds on his fingers* ☁️', '*one hand on his heart, looking at her* 💗', '*bows to a lamp post, waits for its answer* 🙇'],
  grinch: ['A walk. In the open. What the hell.', 'Smell that, pup? Fresh air. Disgusting.', 'Max wanted out. I merely came along.', 'Nobody singing. Acceptable. Barely.', 'Watch your paws, pup. The ground’s cold.', 'You’re tolerable company, pup. Don’t spread it.'],
  max: ['Woof! [wag]', '*sniffs every single stone*', 'Woof woof! [wag]', '*trots in a circle, very pleased*'],
};

export const CHATS = [
  [['gojo', 'I’m watching you, stitches.'], ['mahito', 'Hee hee. Which one of me?']],
  [['vox', 'You’re standing in my light.'], ['gojo', 'I am the light. Common mistake.']],
  [['smg4', 'Gojo. You’re in the shot. Again.'], ['gojo', 'You’re welcome, director.']],
  [['vox', 'My show has the bigger screen.'], ['smg4', 'Yeah. It’s your face, mate.']],
  [['smg4', 'And… action!'], ['pierrot', '*bows at once, very low* 🎩']],
  [['mahito', 'Your camera eats little pictures of people.'], ['smg4', 'That’s… actually what it does. Huh.']],
  [['mahito', 'And who holds your strings?'], ['pierrot', '*wiggles ten free fingers* 🖐️']],
  [['pomni', 'Jax, did you move my left shoe?'], ['jax', 'Heh. Ask the geese.']],
  [['jax', 'You look lost, jester. Suits you.'], ['pomni', 'I’m with you. That’s worse.']],
  [['jax', 'The jam and glue thing. Tomorrow?'], ['mahito', 'Hee hee. I already did it.']],
  [['mahito', 'You’re trembling. So musical!'], ['pomni', 'Um. I’ll go stand over there.']],
  [['jax', 'Nice blindfold. Bump into much?'], ['gojo', 'Only greatness, long-ears.']],
  [['gojo', 'Quiet one! Applause for my entrance?'], ['pierrot', '*claps twice, politely* 👏']],
  [['grinch', 'Stop wagging, Max. They’ll think we’re happy.'], ['max', 'Woof! [wag]']],
  [['grinch', 'Finally. Somebody who shuts up.'], ['pierrot', '*nods, one finger on his lips* 🤫']],
];
