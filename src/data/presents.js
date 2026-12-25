// What each friend says when they give Lara a present (DESIGN §18.3, §18.4): their piece for the house at 4 hearts, their costume at 6. The things themselves:
// `unlock: { visitor, hearts }` in data/furniture.js and data/accessories.js; the rules: systems/presents.js. Lines follow docs/VOICES.md (12 words at most, no other
// friend by name); a silent friend's line is { text: the mime, words: said alone with her }. They must also work a while later: an old save hears them in the next chat.
export const PRESENTS = {
  gojo: {
    4: ['A lantern. So you can find me in the dark.', 'It never goes out. Like me. You’re welcome, kiddo.'],
    6: ['My blindfold. A spare. Forehead, kiddo. Not the eyes.', '[shy] Now you’re the second strongest. Tell the others. They’ll cry.'],
  },
  mahito: {
    4: ['I sewed you a cushion. It’s smiling. It wasn’t at first.', 'Be nice to it. It remembers who sits down. Hee hee.'],
    6: ['A bow. Bits of three others. They’re getting along beautifully.', '[happy] Hold still, little one. …There. Two of them want to see how you look. The third one’s scared of mirrors.'],
  },
  vox: {
    4: ['Your own studio, darling. Smaller than mine. Obviously smaller.', 'It only gets one channel. Guess which. Go on, guess.'],
    6: ['An official Lara Live headset. It glows. So should you.', '[annoyed] It only picks up me. That’s a feature, darling.'],
  },
  pierrot: {
    4: [{ text: '*carries in a tiny theatre, dusts the only seat* 🎭 ♥', words: 'A stage for your house. …So I am always near.' },
      { text: '*adjusts its rose nine times, steps back, adjusts it again* 🌹', words: '*adjusts its rose nine times* 🌹 …Now it can see you.' }],
    6: [{ text: '*lifts his hat: under it, a smaller hat* 🎩 ⭐', words: 'Under my hat was a smaller hat. Yours, little star.' },
      { text: '*puts it on you, claps without a sound* 👏 ♥', words: 'Now we match. …Please never take it off.' }],
  },
  smg4: {
    4: ['Director’s chair. Slightly repaired. Mario sat on it. From the roof.', 'It’s yours now. Stars get chairs. Directors get a bucket.'],
    6: ['Okay, the cap. Everyone on my crew gets one.', '[happy] That makes you head of sound. You fixed an entire park with one bark. My last guy recorded himself asking if we were recording.'],
  },
  pomni: {
    4: ['I made a bowl. For the juggling balls I, um, drop.', 'If they’re in there, they can’t roll at me. Genius, right?'],
    6: ['Um, it’s a hat. Like mine. Yours comes off, though. Lucky.', '[annoyed] Oh, come on. How do you make it look like something you’d wear on purpose?'],
  },
  jax: {
    4: ['Got you a crate. Don’t open it. …You opened it. Heh.', 'A carrot on a spring. Peak comedy. You’re welcome, fluffball.'],
    6: ['Here. Ears. Yours are a disaster, so I brought spares.', '[annoyed] No, we don’t match. I’m the one people are trying to catch. …Put those on and run left.'],
  },
};

export const PRESENT_TEXT = {
  where: { furniture: 'It’s waiting in Decorate: pick a corner 💝', accessories: 'It’s in Dress up, under Head 🎀' },
  told: (p) => `💝 ${p.name}: ${p.bag === 'furniture' ? 'in Decorate' : 'in Dress up'}`,
  // One message for a save whose friends owed her presents already.
  parcel: (names) => `Her friends left ${names.length === 1 ? 'a present' : `${names.length} presents`} by the door: ${names.join(', ')}. House pieces are in Decorate (the corners), costumes in Dress up (Head).`,
  parcelToast: (n) => `💝 ${n === 1 ? 'A present' : `${n} presents`} from her friends! The Diary knows more`,
};
