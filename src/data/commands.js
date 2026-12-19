// What Daddy can say to Lara (the 💬 button). A phrase works when it contains any of a command's `words`
// (checked as whole words, apostrophes and punctuation ignored, so "I'm 'eepy" → "im eepy"). Add phrases
// freely; the action behind each id lives in actors/listen.js. reply = what she says back (one at random).
export const COMMANDS = [
  { id: 'wake', words: ['wake up', 'wakey', 'rise and shine', 'good morning', 'morning sleepyhead'],
    reply: ['*yaaawn* Morning, Daddy!', 'Mmh… I\'m up, I\'m up!'] },
  { id: 'sleep', words: ['nap', 'nappy', 'naptime', 'nap time', 'sleep', 'sleepy', 'eepy', 'eepies', 'bedtime', 'bed time',
    'night night', 'nighty night', 'snooze', 'tired', 'rest', 'tuck in', 'lie down', 'go to bed', 'cuddle up'],
    reply: ['Okay Daddy… *yawn* nappy time…', 'I\'m soooo eepy…', 'Ehehe, five minutes of snuggles~', 'Night night, Daddy… zzz'] },
  { id: 'come', words: ['come', 'come here', 'over here', 'here girl', 'here puppy', 'with me', 'follow me'],
    reply: ['Coming, Daddy!', 'Here I come!', 'Pitter patter~'] },
  { id: 'play', words: ['play', 'playtime', 'play time', 'fetch', 'ball', 'toy', 'toys', 'wanna play', 'lets play'],
    reply: ['Play?! Yes yes yes!', 'Throw it, Daddy!', 'Zoomies time!'] },
  { id: 'sit', words: ['sit', 'stay', 'wait', 'good sit'],
    reply: ['Sitting like a good girl~', '*sits very proudly*'] },
  { id: 'praise', words: ['good girl', 'good puppy', 'good dog', 'love you', 'so cute', 'cutie', 'pretty girl', 'best girl', 'proud of you'],
    reply: ['Hehe! I love you, Daddy!', '*wiggles all over*', 'Best Daddy ever!'] },
];

// Said when nothing matches, and while she is asleep.
export const UNKNOWN = ['Hm? *tilts head*', 'Woof? I don\'t know that one yet…', '*listens very carefully*', 'Say it again, Daddy?'];
export const ASLEEP = ['Zzz…', '*snuffle* zzz…', 'Mmh… zzz…'];

// Tap-to-say suggestions in the talk sheet.
export const SUGGESTIONS = ['It\'s time for a nap', 'Nappy time', 'I\'m \'eepy', 'Come here', 'Let\'s play fetch', 'Good girl'];

/** The command a phrase means (or null). Longer phrases win, so "wake up" beats "up". */
export function understand(text) {
  const t = ` ${text.toLowerCase().replace(/['’`]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim()} `;
  let best = null, len = 0;
  for (const c of COMMANDS) for (const w of c.words) {
    if (w.length > len && t.includes(` ${w.replace(/'/g, '')} `)) { best = c; len = w.length; }
  }
  return best;
}
