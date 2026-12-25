# Crossover: the friends and each other (owner, 24 Dec 2026)
Friends from different shows know each other: they like, tease, compete with and annoy one another, crude and funny, each fully in character (CHARACTERS.md, VOICES.md). Built as step 5 of the list on `docs/BOARD.md`.
**Built 24 Dec 2026 (Claude):** all of it but five chats: Gojo with Pomni (3) and Vox with Jax (2) are never in the same place on a walk, and the timetable stays as it is. They stand below, ready for the day these two pairs meet.

## The rules that keep it safe
- **Everybody's own quest line comes first.** Nothing here is a quest, and no quest, heart, card, coin, item, place or unlock depends on it. Missing any of it costs nothing.
- **Don't touch the 34 quests**, their order, gates, tasks or rewards. (Some tasks repeat, like "dig two spots". That stays; the friends joke about it.)
- A chat or scene only happens when everybody in it has been met, is free and is there. Never while a "!" or 💗 waits, during a talk, shift, battle, get-together, big scene, or a move between rooms.
- Swearing is fine as a punchline, in character, never at Lara. Nothing sexual, no slurs, no blood. They dislike each other for fun; nobody is really cruel.
- If a part of this would need a change to how quests, hearts or the timetable work, leave that part out and say so in the LOG.

## 1. Chats while they walk (add to `CHATS` in `src/data/strolls.js`)
Data only: the system exists. Only pairs that really meet. A chat is not repeated until the others for the same people have been heard (small change in `scenes/strolls.js`). Keep the 15 that are there.
```js
  // Gojo and Mahito
  [['gojo', 'Whatever you’re making, unmake it.'], ['mahito', 'It’s a sandwich.'], ['gojo', 'It’s looking at me.']],
  [['mahito', 'Can I touch your face? For science.'], ['gojo', 'You can touch the air near it.']],
  [['mahito', 'You sleep with that blindfold on?'], ['gojo', 'You sleep? That’s worse.']],
  [['gojo', 'Stitches. Hands where I can’t be bothered to see them.'], ['mahito', 'Which hands? I’ve several.']],
  [['mahito', 'I made a little you. It talks less.'], ['gojo', 'Then it’s a terrible likeness.']],
  // Gojo and Vox
  [['gojo', 'What’s your deal, telly?'], ['vox', 'Ratings, darling. What’s yours?'], ['gojo', 'Being fucking gorgeous.']],
  [['vox', 'Nobody can even see your eyes.'], ['gojo', 'The insurance won’t cover it.']],
  [['vox', 'Guest spot. Tonight. Don’t upstage me.'], ['gojo', 'I’d have to stay home for that.']],
  [['gojo', 'Do you get the football?'], ['vox', 'I am prime-time entertainment!'], ['gojo', 'So that’s a no.']],
  // Gojo and SMG4
  [['smg4', 'Can you be in the background, maybe?'], ['gojo', 'I don’t have a background setting.']],
  [['smg4', 'My whole stunt budget is four coins.'], ['gojo', 'I’ll do it for three and a cake.']],
  [['gojo', 'Cast me as the hero.'], ['smg4', 'I’ve cast you as a tree.'], ['gojo', 'The strongest tree.']],
  // Gojo and Pierrot
  [['pierrot', '*builds an invisible wall, very politely* 🧱'], ['gojo', 'Hey. That’s my thing.']],
  [['gojo', 'She likes me best. Nod if you agree.'], ['pierrot', '*shakes his head until his bells ring* 🔔']],
  [['gojo', 'You’re a good listener, quiet one.'], ['pierrot', '*has been asleep standing up* 💤']],
  // Gojo and Pomni
  [['gojo', 'Relax. Nothing bad happens near me.'], ['pomni', 'That’s what people say right before.']],
  [['pomni', 'Um, how are you never scared?'], ['gojo', 'I’m blindfolded. What’s there to see?']],
  [['pomni', 'Did you make her dig two holes too?'], ['gojo', 'I started that trend.']],
  // Gojo and Jax
  [['jax', 'There’s something on your face.'], ['gojo', 'Yeah. Perfection.'], ['jax', 'I hate that I walked into that.']],
  [['jax', 'Bet I can prank you.'], ['gojo', 'Bet you can’t reach me.'], ['jax', '…Shit.']],
  // Vox and SMG4
  [['vox', 'Nine million viewers last night, darling.'], ['smg4', 'I had nine. One was Mario.']],
  [['smg4', 'Your show’s just you, talking.'], ['vox', 'And yet it never disappoints.']],
  [['vox', 'Who does your lighting? Fire him.'], ['smg4', 'It’s the sun.'], ['vox', 'Fire it.']],
  [['smg4', 'Do you have an off switch?'], ['vox', 'Do you have a career?'], ['smg4', 'Okay. Ow.']],
  // Vox and Mahito
  [['vox', 'You’re hiding something.'], ['mahito', 'Several someones. Hee hee.'], ['vox', '…We’ll cut that.']],
  [['mahito', 'What’s behind the glass?'], ['vox', 'Talent.'], ['mahito', 'It rattles.']],
  [['mahito', 'I could make you a flat screen.'], ['vox', 'Touch me and I’ll sue your stitching.']],
  [['vox', 'Smile for the camera!'], ['mahito', 'I am. It’s the camera that isn’t.']],
  // Vox and Jax
  [['jax', 'Can I change your channel?'], ['vox', 'Touch my dial and lose a glove.']],
  [['vox', 'What do you actually do here?'], ['jax', 'Lower the tone.'], ['vox', 'You’re hired.']],
  // SMG4 and Mahito
  [['mahito', 'I fixed your actor.'], ['smg4', 'Which actor?'], ['mahito', 'Both of him.']],
  [['smg4', 'Did you eat my prop cheese?'], ['mahito', 'It asked me to.']],
  [['smg4', 'Rule one: no real monsters on set.'], ['mahito', 'Then who does your catering?']],
  // SMG4 and Pierrot
  [['smg4', 'You’re the only one who hits his mark.'], ['pierrot', '*checks his mark, moves one inch, bows* 🎩']],
  [['smg4', 'Say your line.'], ['pierrot', '*opens his mouth, closes it* 🤐'], ['smg4', 'Perfect. God, you’re good.']],
  [['pierrot', '*mimes being trapped in a box* 📦'], ['smg4', 'That’s my whole career, man.']],
  // Mahito and Pierrot
  [['mahito', 'Your face never moves. I like it.'], ['pierrot', '*smiles exactly as much as before* 🙂']],
  [['mahito', 'I could give you a voice.'], ['pierrot', '*covers his mouth, takes two steps back* 🤐']],
  [['pierrot', '*tucks a flower into one of his stitches* 🌸'], ['mahito', 'Oh. How disgusting. Leave it there.']],
  // Mahito and Pomni
  [['pomni', 'Um, are you blinking on purpose?'], ['mahito', 'One of them is.']],
  [['mahito', 'What are you scared of?'], ['pomni', 'Do you want the list?'], ['mahito', 'Oh, yes please.']],
  // Mahito and Jax
  [['jax', 'I hid a frog in the post.'], ['mahito', 'I hid the post in a frog.'], ['jax', 'Damn. Respect.']],
  [['mahito', 'You laugh before the joke.'], ['jax', 'You are the joke, patches.']],
  [['jax', 'So who’s next?'], ['mahito', 'You. Yesterday.'], ['jax', '…What did you do?']],
  // Pomni and Jax
  [['jax', 'You do anything besides cry?'], ['pomni', 'I scream. I’m very well-rounded.']],
  [['pomni', 'You said the bridge was safe!'], ['jax', 'I said it was a bridge.']],
  [['jax', 'You’re smiling. Gross. Stop it.'], ['pomni', 'No. It’s mine. I found it.']],
  // Pierrot, the Grinch and Max
  [['grinch', 'You again. Good. Don’t say anything.'], ['pierrot', '*says nothing, beautifully* 🎩'], ['grinch', 'Best talk I’ve had all year.']],
  [['pierrot', '*offers him a flower* 🌹'], ['grinch', 'What the hell am I supposed to do with that?'], ['max', 'Woof! [wag]']],
  // Three at once
  [['smg4', 'Right. Who moved my tripod?'], ['gojo', 'Him.'], ['mahito', 'It moved itself. I only helped.']],
  [['pomni', 'Why is my hat ticking?'], ['jax', 'Mahito.'], ['mahito', 'Jax.'], ['pomni', 'Oh my god.']],
  [['vox', 'Group photo. I’m in the middle.'], ['gojo', 'I am the middle.'], ['mahito', 'I’m behind all of you. Hee hee.']],
```

## 2. Talking about each other (add to `CLOSER` in `src/data/closeFriends.js`)
For friends who never meet on a walk. Same shape as the lines there: `needs` = that friend has been met.
```js
  gojo:    { text: 'I told the Grinch a joke. He aged. Worth it.', from, needs: 'grinch' },
  vox:     { text: 'That jester girl screamed on my show. Ratings doubled, darling.', from, needs: 'pomni' },
  vox:     { text: 'The Grinch asked me to whisper. Whisper! Me!', from, needs: 'grinch' },
  smg4:    { text: 'Jax offered to do my stunts. On me.', from, needs: 'jax' },
  smg4:    { text: 'Pomni and I compared worries. She won. Now I’m worried.', from, needs: 'pomni' },
  pomni:   { text: 'Pierrot practises being stuck in a box. I gave him tips.', from, needs: 'pierrot' },
  pomni:   { text: 'Vox says I have a face for radio. Is that… good?', from, needs: 'vox' },
  jax:     { text: 'I swapped SMG4’s script for a pizza menu. Better film.', from, needs: 'smg4' },
  jax:     { text: 'The Grinch called me a nuisance. Nicest thing all week.', from, needs: 'grinch' },
  grinch:  { text: 'That television said hello. I said no.', from, needs: 'vox' },
  grinch:  { text: 'The nervous one apologised to my chair. I like her.', from, needs: 'pomni' },
  grinch:  { text: 'The tall one waved. Blindfolded. At a tree.', from, needs: 'gojo' },
  pierrot: { text: '*holds up one sock, points at the circus gate* 🧦 😠', words: 'Jax took one sock. Only one. Who does that.', from, needs: 'jax' },
```

## 3. Five little scenes
Each plays once, 20 to 40 seconds, by itself when Lara is there and nothing else is waiting; one a game day at most, from day 10, and it can come later if it was missed. A page in the diary, nothing else. Actors, poses and props we have; new scenes are data for `scenes/meetingScene.js`. A friend who has to come over arrives and leaves in the scene (Vox by glitch), and the Map and door notes agree while it plays. Everybody needs 4 hearts with Lara, unless it says more. *Italics are acted.* Give Lara something to do in each (a tap, a bark, a sniff).

**1. "Eyes on you" (Gojo and Mahito, the park), two parts on different days**
*Part 1: after "Nobody touches me" and "One duck too many".*
- Gojo: "Secret mission, kiddo. Watch stitches for me. Both eyes." / "I’d do it myself, but, you know." *taps the blindfold*
- Mahito: "He’s watching me? Nobody ever looks that long."
- Gojo: "You weren’t supposed to hear that." Mahito: "I’m standing next to you."
- Mahito: "I made him a present." *a Gojo plush, a little rearranged*
- Gojo: "Why’s my good side on the wrong side?" Mahito: "You have a good side?"
- Gojo: "I’m keeping this. As evidence." *keeps it*

*Part 2: after Mahito's 8-heart scene.*
- *Mahito reaches out. His hand stops in the air.* Mahito: "So close. What’s in there?" Gojo: "Me. Sold out."
- *Lara trots straight through and licks Gojo’s hand.* Mahito: "She gets in." Gojo: "She knocks."
- Gojo, not joking: "One hair on her, stitches."
- Mahito: "I looked. There’s nothing to fix. I checked twice. It was awful."
- Gojo: "…First sensible thing you’ve ever said." Mahito: "How disgusting. We agree."
- Gojo: "Tell anyone and I’ll deny you exist." Mahito: "Hee hee. Which one of me?"

**2. "Two directors" (Vox and SMG4, the park, early afternoon)**
- SMG4: "Okay, Lara. Walk in, look left, be brave." Vox: "Look right, darling. At me."
- SMG4: "Left." Vox: "Right." *Lara looks from one to the other and sits down.*
- SMG4: "She’s improvising. I love it." Vox: "She’s on strike. I’ve seen this before. It was ugly."
- Vox: "Who’s the star here?" SMG4: "The dog!" Vox: "Wrong. But go on."
- *A duck walks through the picture. Lara walks out after it.*
- SMG4: "…Did we get that?" Vox: "My show got it. Live." SMG4: "Your camera’s pointing at you." Vox: "Shit."
- SMG4: "Noodles?" Vox: "God, yes. You’re paying."

**3. "The perfect prank" (Jax, Mahito, Pomni and Gojo, the park, morning)**
- Jax: "Bowl’s up. He walks under, splash. Genius." Mahito: "I improved the water." Jax: "How?" Mahito: "It’s shy now."
- *Gojo strolls in. The bowl tips. The water stops above his head.* Gojo: "Morning. Is it raining? Couldn’t tell."
- *He steps aside. Pomni steps in.* Pomni: "Hi! What are we all look—" *Splash.*
- Jax: "…In my defence, that was funnier." Pomni: "You have until I can feel my hat." *Jax is already running.*
- Mahito: "The water liked her."
- *Lara puts one wet paw on Gojo’s very clean shoe.* Gojo: "…Damn it, kiddo."

**4. "One bow" (Vox and Pierrot, the circus Stage, afternoon)**
- *Vox glitches in.* Vox: "An empty stage! How sad for it. I’ve arrived."
- *He performs. The clock on the wall jumps an hour.* Vox: "…and that, darlings, is why I’m me." *Silence.*
- *Pierrot, passing by with a flower, stops and gives one small bow.* *Huge applause from behind the curtain.*
- Vox: "He didn’t do anything!" Jax, from behind the curtain: "Yeah. Best bit."
- Vox: "Teach me." Pierrot: "*one bow. Small. From the heart* 🙇"
- *Vox bows. He plays a jingle by accident.* Vox: "Was that it?" Pierrot: "*wobbles his hand: so-so* 🫱"
- Vox: "You’re a cruel man. Same time tomorrow?" Pierrot: "*closes the curtain on him* 🎭"
- *Only if the residents are built:* Jester: "Who let the television in?" Ticket Master: "He had no ticket, sir. I’ve invoiced him."

**5. "The meanest" (the Grinch, Max and Jax, the park, evening)**
- Jax: "So you’re the big bad. I expected bigger." Grinch: "So you’re the rabbit. I expected gravy."
- Jax: "I sold a man his own hat." Grinch: "I told a choir they were flat. During the solo."
- Jax: "I put Pomni’s name on a list. There’s no list." Grinch: "I returned a gift. Unopened. With notes."
- Jax: "…Damn. That’s cold." Grinch: "Thank you."
- *Max walks up, takes the biscuit out of the Grinch’s hand and eats it, slowly, looking right at him.*
- Jax: "Holy shit. He didn’t even blink." Grinch: "That was my supper."
- Jax: "We’ve got a winner." Max: "Woof! [wag]" Grinch: "I’ve never been so proud. Or hungry."
- *Max gives Lara the other half.* Jax: "Oh, come on. He ruined it."

## 4. When it is built
Run every quest test before and after: the results must be the same. Add to the tests: each chat's people do meet, each scene plays once, never blocks a "!" or 💗, survives closing the game, and never shows somebody in two places. Read every line aloud in order. If a joke doesn't land, make it better or cut it.
