// Lara's tricks (docs/REFINE_PLAN.md §5). Rules: systems/tricks.js, played by actors/tricks.js, asked for in the talk box (ui/talk.js) or typed. On the save: state.tricks.
// TRICKS: name, icon, words = what Daddy can say (whole words, data/commands.js), skill = the lesson it comes from (data/skills.js) or who = the friend who teaches it (LESSONS below).
//   steps = how it looks when she can do it; wrong = sweet tries while she can't (one of them each time); proud = what she says when she shows off.
//   A step: pose, ms, say, fx, hop (height), lean (degrees), face (-1 / 1), roll, puff (how big she breathes in), go ('home' = to Daddy, 'near' = a few steps, run: true), dodge = ms she waits for a tap to jump away from.
// How well she does it (STAGES): a skill's trick by the skill's level, a friend's by how often she has done it. Nothing is ever forgotten.
// PRACTICE: she practises by herself: how often at most (ms), and only in a good mood. UNSURE / DONE / PROUD = what a wobbly and a showy trick begin and end with.
export const STAGES = [
  { id: 'wrong', from: 0, label: 'not yet' }, { id: 'wobbly', from: 1, label: 'wobbly' }, { id: 'neat', from: 3, label: 'neat' }, { id: 'show', from: 6, label: 'showing off' },
];
export const TIMES = [1, 3, 8];                       // a friend's trick is wobbly, neat, showy after this many times (learning it is the first)
export const PRACTICE = { every: 150000, mood: 50, glad: 75 };   // glad = above this mood twice as often
export const UNSURE = ['Umm… like this?', 'Wait, I know this one…', 'One paw… other paw…'];
export const DONE = ['Did I do it? I did it!', 'Was that right, Daddy?', 'Nearly!'];
export const PROUD = ['Did you see? DID YOU SEE?', 'And now with sparkles!', 'I’m basically famous.'];

export const TRICKS = {
  sit: { name: 'Sit', icon: '🐾', skill: 'manners', words: ['sit', 'stay', 'wait', 'sit down'],
    steps: [{ pose: 'happy', ms: 260 }, { pose: 'idle', ms: 2600, squish: true, say: 'Sitting like a good girl~' }],
    wrong: [[{ pose: 'belly', ms: 1900, roll: true, say: 'This is sitting. Lying-sitting.' }], [{ pose: 'bow', ms: 1700, say: 'My front is sitting. Does that count?' }]],
    proud: ['I could sit for a whole minute. Maybe.'] },
  paw: { name: 'Paw', icon: '🤝', skill: 'manners', words: ['paw', 'give paw', 'give me your paw', 'shake hands', 'high five'],
    steps: [{ pose: 'paw', ms: 2000, say: 'Paw!' }],
    wrong: [[{ pose: 'tilt', ms: 900 }, { pose: 'happy', ms: 1200, hop: 18, say: 'You can have my nose. Boop!' }], [{ pose: 'look', ms: 1500, say: 'All four are busy standing.' }]],
    proud: ['Now the other one. They’re both excellent.'] },
  come: { name: 'Come', icon: '📣', skill: 'come', words: ['come', 'come here', 'over here', 'here girl', 'here puppy', 'with me', 'follow me'],
    steps: [{ go: 'home', say: 'Coming, Daddy!' }, { pose: 'happy', ms: 1300 }],
    wrong: [[{ go: 'near', say: 'Coming!' }, { pose: 'tilt', ms: 1000, say: 'Oh. THAT way!' }, { go: 'home', run: true }, { pose: 'happy', ms: 1200 }]],
    proud: ['Fastest puppy in the room!'] },
  jump: { name: 'Jump', icon: '🌟', skill: 'jump', words: ['jump', 'hop', 'hup'],
    steps: [{ pose: 'bow', ms: 420 }, { pose: 'celebrate', ms: 950, hop: 74, say: 'Hup!', fx: 'landing_poof' }],
    wrong: [[{ pose: 'bow', ms: 1100, say: 'Ready… steady…' }, { pose: 'happy', ms: 1300, hop: 6, say: 'Did I fly?' }], [{ pose: 'startled', ms: 700, hop: 14 }, { pose: 'idle', ms: 1300, say: 'The floor is so nice, though.' }]],
    proud: ['I touched the sky. A bit of it.'] },
  dig: { name: 'Dig', icon: '⛏️', skill: 'dig', words: ['dig', 'dig dig'],
    steps: [{ pose: 'sniff', ms: 650 }, { pose: 'pounce', ms: 520, hop: 12, fx: 'landing_poof', say: 'Dig dig dig!' }, { pose: 'pounce', ms: 760, hop: 16, fx: 'landing_poof' }],
    wrong: [[{ pose: 'pounce', ms: 1500, hop: 8, say: 'I dug the air. It’s very deep.' }], [{ pose: 'sniff', ms: 1500, say: 'Dig where? It’s all so flat.' }]],
    proud: ['If there’s treasure, it’s nervous now.'] },
  find: { name: 'Find it', icon: '👃', skill: 'track', words: ['find it', 'sniff', 'track', 'search', 'seek'],
    steps: [{ pose: 'sniff', ms: 800, fx: 'sniff_puff' }, { go: 'near' }, { pose: 'sniff', ms: 900, fx: 'sniff_puff', say: 'I smell… Daddy! Found him!' }],
    wrong: [[{ pose: 'sniff', ms: 1300, fx: 'sniff_puff' }, { pose: 'look', ms: 1500, say: 'Found it! …It was me.' }]],
    proud: ['You had toast. On Tuesday.'] },

  untouchable: { name: 'Untouchable', icon: '♾️', who: 'gojo', words: ['untouchable', 'cant touch me', 'dodge'],
    steps: [{ pose: 'bow', ms: 300, say: 'Try to tap me, Daddy!' }, { pose: 'bow', dodge: 4200, fx: 'gojo_infinity' }, { pose: 'paw', ms: 1500, say: 'Boop! Got you instead.' }],
    wrong: [[{ pose: 'look', ms: 1100, say: 'You can’t touch m—' }, { pose: 'belly', ms: 1500, roll: true, say: 'You touched me. More!' }]],
    proud: ['Nobody boops the strongest.'] },
  puppet: { name: 'Puppet', icon: '🧵', who: 'mahito', words: ['puppet', 'be a puppet', 'marionette'],
    steps: [{ pose: 'idle', ms: 420, lean: 7 }, { pose: 'paw', ms: 420, lean: -7 }, { pose: 'idle', ms: 380, lean: 7 }, { pose: 'paw', ms: 1700, say: '*creak* Hel-lo. Da-ddy.' }],
    wrong: [[{ pose: 'tilt', ms: 1600, say: 'Where are my strings? Do I pull them?' }]],
    proud: ['Look, Daddy. No strings!'] },
  star: { name: 'Star pose', icon: '⭐', who: 'vox', words: ['star pose', 'be a star', 'pose'],
    steps: [{ pose: 'look', ms: 420 }, { pose: 'celebrate', ms: 2100, hop: 20, fx: 'magic_twinkle', say: 'Ta-daaa! *holds it*' }],
    wrong: [[{ pose: 'stretch', ms: 1700, say: 'Star! …Flat star.' }]],
    proud: ['Did you get my good side? They all are.'] },
  bow: { name: 'The bow', icon: '🎩', who: 'pierrot', words: ['take a bow', 'bow'],
    steps: [{ pose: 'idle', ms: 380 }, { pose: 'bow', ms: 2100, fx: 'affection_heart', say: '*bows, very low* 🌹' }],
    wrong: [[{ pose: 'bow', ms: 900 }, { pose: 'doze', ms: 1700, say: 'It’s comfy down here…' }]],
    proud: ['*waits for a rose* …Any rose.'] },
  breath: { name: 'Big breath', icon: '🎈', who: 'pomni', words: ['big breath', 'breathe', 'deep breath', 'calm down'],
    steps: [{ pose: 'idle', ms: 1700, puff: 1.09, say: 'Hhhhhh…' }, { pose: 'settle', ms: 1900, puff: 1, say: '…fwoooo. Better.' }],
    wrong: [[{ pose: 'idle', ms: 1200, puff: 1.12, say: 'Hhhhh—' }, { pose: 'startled', ms: 1200, puff: 1, hop: 16, say: '*hic!*' }]],
    proud: ['I’m so calm. The calmest! AAAH, so calm!'] },
  innocent: { name: 'Wasn’t me', icon: '😇', who: 'jax', words: ['wasnt me', 'it wasnt me', 'who did this', 'innocent'],
    steps: [{ pose: 'look', ms: 1000 }, { pose: 'tilt', ms: 2100, say: 'Wasn’t me.' }],
    wrong: [[{ pose: 'tilt', ms: 1700, say: 'It was me! …Oh. Other way round.' }]],
    proud: ['It was the lamp, Daddy. I saw it.'] },
  taketwo: { name: 'Take two', icon: '🎬', who: 'smg4', words: ['take two', 'again again', 'sneeze'],
    steps: [{ pose: 'shake', ms: 760, hop: 8, say: 'Ah-choo!' }, { pose: 'look', ms: 900, say: 'And… take two!' }, { pose: 'shake', ms: 1000, hop: 8, say: 'Ah-choo!' }],
    wrong: [[{ pose: 'shake', ms: 700, say: 'Ah… ah…' }, { pose: 'tilt', ms: 1500, say: '…It’s gone. The sneeze left.' }]],
    proud: ['Same sneeze. Same angle. Professional.'] },
  grumble: { name: 'Grumble', icon: '💢', who: 'grinch', words: ['grumble', 'grumpy', 'be grumpy'],
    steps: [{ pose: 'settle', ms: 1700, lean: -4, say: 'Grrrmpf. Bah. Hmph.' }, { pose: 'happy', ms: 1100, say: 'Hehe.' }],
    wrong: [[{ pose: 'tilt', ms: 1000, say: 'Grrr… ehehe.' }, { pose: 'happy', ms: 1300, say: 'I can’t! I’m too happy!' }]],
    proud: ['I hate everything. Except everything.'] },
};

// TEACH, LESSONS: a friend teaches their trick at `hearts` hearts, in the middle of a talk, wherever they stand (ui/visitorTalk.js). show = before she tries, oops = after her first try, done = when she has it.
// Pierrot is silent: { text: the mime, words: said alone with her }.
export const TEACH = { hearts: 4, label: '🎓 Learn a trick', learned: (name) => `🎓 New trick: ${name}! Ask for it with Talk.`, note: (who, name) => `${who} taught Lara a trick: “${name}”.` };
export const LESSONS = {
  gojo: { show: ['Watch closely. I’ll teach you how to be untouchable. The good looks take longer.', 'They tap. You’re gone. Then you boop them. That’s the art.'], oops: ['You rolled over. For a belly rub. In the middle of it.'], done: ['[happy] There it is! Second most untouchable thing alive.'] },
  mahito: { show: ['Shall I show you puppet, little one? Think of string.', 'One paw goes up. You didn’t lift it. Somebody did.'], oops: ['No, no. If you wag, everyone can see you’re alive.'], done: ['[happy] Oh, that’s lovely. I nearly looked for the hand. Hee hee.'] },
  vox: { show: ['Darling. Every star needs one pose. Just one. Mine’s taken.', 'Up! Sparkle! And hold it until they beg.'], oops: ['That’s… a rug, darling. A gorgeous rug. Again.'], done: ['[happy] THERE she is! Somebody bring me a poster!'] },
  pierrot: { show: ['*puts one hand on his heart, the other behind his back* 🎩', { text: '*bows so low his hat falls off* 🎩 ⬇️', words: 'You bow with the heart. …The hat just follows.' }], oops: ['*gently lifts her sleepy chin with one finger* 💤 ☝️'], done: [{ text: '*throws her every rose he has. It’s one* 🌹', words: 'That was better than mine. …I will not bow again today.' }] },
  pomni: { show: ['I can teach you how to breathe. Apparently there’s a wrong way. Guess who found it.', 'In… and out. It works even when nothing else does.'], oops: ['That’s okay! I hiccup too. Mostly at doors.'], done: ['[happy] You got it. …Hang on, I’ve been holding my breath the entire time.'] },
  jax: { show: ['Okay, fluffball. Most useful trick there is. Watch my face.', 'See that? Nothing. Pure nothing. A vase could be falling.'], oops: ['No. Never confess. What the hell are they teaching you?'], done: ['[happy] Perfect. I’d believe you. I’d blame me.'] },
  smg4: { show: ['You sneezed yesterday. Perfect sneeze. Camera was off. Of course.', 'So! Real pros do the same sneeze twice. Same angle.'], oops: ['You lost it? I lose whole episodes. We go again!'], done: ['[happy] CUT! That’s the one! Both of them are the one!'] },
  grinch: { show: ['You’re too cheerful, pup. It’s exhausting. Copy me.', 'Shoulders down. Lip out. Now hate a nice thing.'], oops: ['You’re wagging. You can’t grumble with a wag, damn it.'], done: ['[happy] Hmph. That was dreadful. …Do it again.'] },
};

// REACT: what a friend says who is there when Daddy asks for a trick: mine = their own, others = other friends' tricks (by trick), any = anything else. At most one friend, not every time (`chance`), never the same line twice in a row.
export const REACT_CHANCE = 0.7;
export const REACT = {
  gojo: { mine: ['Mine. She got that from me. Everyone heard?'], others: { star: ['Vox’s pose. Mine doesn’t need sparkles.'], puppet: ['Who taught you that? …Of course he did.'], grumble: ['Now smile, kiddo. You’re scaring the ducks.'] }, any: ['Not bad. I’d give it a nine. I’m the ten.'] },
  mahito: { mine: ['Hee hee. Whose hand was that, little one?'], others: { untouchable: ['I touched the air near you. Does that count?'], breath: ['You got bigger. And then you didn’t. Marvellous.'], bow: ['You folded! Beautifully! Right in the middle!'] }, any: ['Such a good shape. Do it backwards next.'] },
  vox: { mine: ['That pose is a registered trademark. Do it again. I get paid twice.'], others: { taketwo: ['Two takes? I’d have it in one, darling.'], innocent: ['She’s lying. Superbly. Put her on the news.'], puppet: ['No strings visible. Good production value, darling.'] }, any: ['Applause! Louder! That was adequate, darling!'] },
  pierrot: { mine: ['*bows back. Neither of them will get up first* 🎩 🎩'], others: { untouchable: ['*applauds the empty air where she was* 👏'], star: ['*shades his eyes, she is so bright* ⭐'], breath: ['*breathes in with her, turns a little pink* 🎈'] }, any: ['*throws an invisible rose, just missing Jax* 🌹'] },
  pomni: { mine: ['Oh! We’re breathing! Okay. In… and… yes.'], others: { innocent: ['I believe you. Should I not believe you?'], puppet: ['Um. Please don’t creak. Please.'], untouchable: ['I wish I could do that. Every day.'] }, any: ['Yay! …Sorry. That was loud. Yay.'] },
  jax: { mine: ['Ha. Nobody taught her that. Nobody. Look at my face.'], others: { breath: ['Aw, Pomni’s panic trick. Cute. Heh.'], star: ['Great pose. Shame about the TV who invented it.'], bow: ['Careful, fluffball. Bow that low, somebody pushes.'] }, any: ['Seen better. From the other end of the dog.'] },
  smg4: { mine: ['Nobody move! That’s take two! …Is this on?'], others: { star: ['Hold it. Hold it! Lens cap. Damn. Again?'], grumble: ['That’s my face when the render fails.'], innocent: ['That’s exactly what Mario says. Every single time.'] }, any: ['And that’s a wrap! Give the puppy a snack!'] },
  grinch: { mine: ['Now that’s a proper face. Makes me almost… no.'], others: { star: ['Too much sparkle. Turn it down, pup.'], bow: ['Bowing. To them? Hmph. Bow to snacks.'], breath: ['Breathing. Big deal. I do it all winter.'] }, any: ['Hmph. I’ve seen worse. I’ve been worse.'] },
  max: { mine: [], others: {}, any: ['Woof! [wag]', '*tries it too, falls over, very pleased*'] },
};

// Said by Lara when Daddy asks for a trick while she can't just now.
export const NOT_NOW = 'In a minute, Daddy!';
