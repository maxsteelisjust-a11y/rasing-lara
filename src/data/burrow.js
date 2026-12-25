// Mahito's burrow: what he calls through the curtain while it is still shut to her (a tap on his front door in the park, scenes/burrowDoor.js), and what he says when she comes in.
// CURTAIN: unmet = she doesn't know him yet, inside = he is somewhere behind it, night = the same, late, park = he stands on the lawn himself, town = nobody is in. hint = the small line under it, a few times (data/help.js).
// HELLO: the first one is for her very first visit with him at home, the others take turns, one a game day. The things inside: data/homeSpots.js. The voice: docs/CHARACTERS.md section 2.
export const CURTAIN = {
  unmet: ['*somebody giggles behind the curtain*', '*the curtain breathes in, very slowly*', '*a duck squeaks. Then: “Shh.”*'],
  inside: ['No peeking. If you see how I do it, I’ll have to think of something worse.', 'Nobody’s home. Hee hee. Nobody at all.', 'No dogs. No Daddies. No damn salesmen.', 'I’m rearranging the furniture’s feelings. Get lost.', 'What a loud nose. I can hear it thinking.', 'You’re not interesting enough yet. Try again tomorrow.'],
  night: ['It’s night, you hairy little doorbell. Go home.', 'I’m asleep. This is my foot talking.', 'I was counting your dreams. Now I’ve lost my place.'],
  park: ['Oi. Nose off my curtain. It bruises.', 'In there? No. Somebody’s soul is still drying.', 'I’d let you in, but I’m using the inside of the door for something.', 'You want in? Be stranger first, little one.'],
  town: ['*a note: “In town. The curtain bites.”*', '*nobody. The curtain giggles by itself*'],
  hint: 'Mahito asks Lara in once they are at 4 hearts 💗',
};
export const NIGHT = [1140, 420];   // from, to (game minutes): his late lines

export const HELLO = [
  'Come in. Like it? I copied it while you slept. You may watch me finish. Nobody gets to watch.',
  'Back again. Sit. The chair missed your weight.',
  'Wipe your paws. The floor remembers everything.',
  'I moved one thing. Guess which. It’s sulking.',
  'Come in, come in. Mind the strings. They mind you.',
  'You smell of outside, little one. How brave.',
];
