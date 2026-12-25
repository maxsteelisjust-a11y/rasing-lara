// What friends notice about Lara and her house, in the park and at home (systems/notices.js decides when): their own present standing in a room (`placed`) or worn by her (`worn`), a `trick` she got
// better at, a `cup` she won, or a `dirty` Lara. Two lines each, said in turn, so never the same one twice in a row. They must fit in both places. Lines follow docs/VOICES.md (12 words at
// most); a silent friend's line is { text: the mime, words: said alone with her }; Max only barks. The Grinch and Max give no presents, so they have no `placed` / `worn`.
// NOTICE: chance = how often a talk starts with one, trick / cup = game days it stays news (at home the cups on the shelf always count), dirty = hygiene below this.
export const NOTICE = { chance: 0.5, trick: 3, cup: 5, dirty: 35 };

export const NOTICES = {
  gojo: {
    placed: ['My lantern’s up. Now the whole house is my fan club.', 'You put my lantern up? Good. Now everyone who comes in can see who your teacher is. No excuses.'],
    worn: ['Nice blindfold, kiddo. Who wore it better? Me. But close.', 'Look at you. Second strongest. Second coolest. Very close second.'],
    trick: ['New trick? Saw it. Through the blindfold. Not bad, kiddo.', 'You got better. I’d take the credit, but… no, I will.'],
    cup: ['A cup? My student won a cup? I’ve already told everyone it was a bigger one.', 'You won. Of course. Losing’s for people who aren’t us.'],
    dirty: ['What did you roll in? Even Infinity backed up.', 'Mud can’t reach me, kiddo. You, it clearly reached. Bath.'],
  },
  mahito: {
    placed: ['The cushion says you sit very gently. It’s blushing.', 'It kept its shape for you. Most things don’t bother.'],
    worn: ['Those three bows are still friends. I listened at night.', 'It’s holding on so tightly, little one. It likes you.'],
    trick: ['You learned a new shape! I felt it click.', 'Look, little one. You bent, and nothing broke. Beautiful.'],
    cup: ['May I see the cup? I want to know where they put the winning.', 'Shiny. I could make it a duck. …No? Fine.'],
    dirty: ['Mud suits you. You’re nearly a brand new animal.', 'Ooh, you’re half garden now. Which half is thinking?'],
  },
  vox: {
    placed: ['My little studio, still up! Excellent, darling. It watches you too.', 'You gave me a corner! I’d have picked the whole house.'],
    worn: ['The headset, darling! Now you look sponsored. By me.', 'I can hear you through that. You snore beautifully.'],
    trick: ['New trick? Save it for prime time. Now do it again.', 'That was almost professional. I’m almost jealous. Almost, darling.'],
    cup: ['A cup! We’ll say I coached you. I coached you.', 'Award-winning puppy. That goes on the poster, under my face.'],
    dirty: ['Oh, darling. Is that mud or a costume?', 'Nobody film her left side. Or the right. Bath, darling.'],
  },
  pierrot: {
    placed: ['*asks with both hands how his little theatre slept* 🎭 💤', { text: '*straightens an invisible rose. It was already straight* 🌹', words: 'You gave it a corner. …It says you snore.' }],
    worn: ['*tips his hat to your hat* 🎩 🎩 ♥', { text: '*points at your hat, at his, faints happily* 💫', words: 'We still match. …People will talk. Good.' }],
    trick: ['*watches your new trick, throws an invisible bouquet* 💐', { text: '*copies your trick, falls over, bows anyway* 🎪', words: 'I tried it too. All night. …I am better at falling.' }],
    cup: ['*polishes a cup with his sleeve, sees you in it* 🏆 ♥', { text: '*claps until his gloves nearly smoke* 👏 👏', words: 'I clapped all night. …Nobody asked me to stop.' }],
    dirty: ['*dabs one speck of mud, offers the whole sleeve* 🧼', { text: '*draws a heart in the mud on your back* ♥', words: 'Even the mud wanted to hold you.' }],
  },
  smg4: {
    placed: ['You kept the chair! Mario’s dent and all. That’s history.', 'Don’t move that chair a bloody inch. I’ve already shot tomorrow.'],
    worn: ['Cap on. You’re crew now. If the camera catches fire, save the card.', 'That cap’s better on you. I’m cutting that from the tape.'],
    trick: ['Whoa, new trick? Do it again. I wasn’t rolling. Damn.', 'You nailed it in one take. I need eleven to sneeze.'],
    cup: ['You won a cup? I’ve got a sticker. From Mario.', 'An award winner in my frame! My budget just doubled. To eight.'],
    dirty: ['Great mud. Who did your makeup? The puddle? Hire it.', 'You’re dirty in every shot. That’s called continuity, Lara.'],
  },
  pomni: {
    placed: ['You kept my bowl! And nothing’s rolled out. Yet. I said yet.', 'My bowl looks so safe there. I’d like to be a bowl.'],
    worn: ['You’re wearing it! We’re twins. Calm twin, other twin.', 'Does yours jingle at night? No? Good. Just me, then.'],
    trick: ['You did that on command? Careful. That’s how you get booked for evenings.', 'That trick was perfect. I clapped. Quietly. In case.'],
    cup: ['People watched you and you didn’t faint? Teach me.', 'You won! I knew it! I worried the entire time!'],
    dirty: ['Is that mud? Is it good mud? Is it… moving?', 'You’re a bit muddy. It’s okay. I’m a bit everything.'],
  },
  jax: {
    placed: ['You kept my crate? You’ve got taste. Terrible, but taste.', 'Anyone open my crate yet? Don’t tell me. …Tell me.'],
    worn: ['Nice ears. Who gave you those? Genius, whoever he is.', 'Ugh, you look like me. Lucky you, fluffball.'],
    trick: ['New trick? Cute. Teach me one that annoys Pomni.', 'Do that again when Daddy’s holding something expensive.'],
    cup: ['You won a cup. Any money in it? No? Damn.', 'I bet on you. With Daddy’s money. He bet against me. With Daddy’s money.'],
    dirty: ['Wow. You look like I did something. I didn’t. Respect.', 'You stink. Go roll on the clean half of the sofa.'],
  },
  grinch: {
    trick: ['A new trick. Splendid. I clapped. Once. By accident.', 'Do that again, pup. For Max. Max wants to see.'],
    cup: ['A cup. Shiny. I could’ve stolen it. I didn’t. Note that.', 'You won? I felt something. Probably wind. …Well done.'],
    dirty: ['Finally, somebody as grubby as my mood. Sit here.', 'Mud. Burrs. Whiff of swamp. You’ve never looked better, pup.'],
  },
  max: {
    trick: ['[head tilt] …Woof! [wag]', '*tries it too, falls over, looks at the sky as if nothing happened* Woof.'],
    cup: ['*licks the cup* Woof!', 'Woof woof! [wag] [wag]'],
    dirty: ['*sniff sniff* …WOOF! [wag]', '*rolls over to match you* Woof.'],
  },
};
