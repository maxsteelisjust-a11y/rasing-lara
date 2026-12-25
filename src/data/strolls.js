// Friends walking about in the park and in town (systems/strollPlan.js finds the way, scenes/strolls.js plays it): a slow walk, a stop, a look round, now and then a short word.
// STROLL: the numbers. OPINIONS: about a thing they stand by. WORDS: what each one says out loud or to Lara (docs/VOICES.md). CHATS: a few words between friends, [who, line] in turn, only while all of them are there; which one is next: systems/crossover.js
// (a new one goes at the end of its people's: the save counts them per company)
// (the test fails on a chat whose friends never meet: Gojo and Pomni, Vox and Jax). Pierrot only mimes, Max only barks.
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
  gojo: ['Strongest one out here. The ducks agree.', 'Nice weather. I arranged it. You’re welcome, kiddo.', 'There’s my student. See that swagger? Took me minutes to teach her.', 'I’m not lost. Places wait for me.', 'Your tail’s giving away the turn. So cute. So easy to beat.', 'Walking counts as training. For everyone but me.'],
  mahito: ['Hee hee. Everyone walks as if nobody pulls.', 'If I made you a wheel, would Daddy still take you for walks?', 'Where does your shadow go at noon, little one?', 'I followed an ant. It knew.', 'There you are. Your shadow’s been here for ages.', 'I turned left. The path didn’t like it.'],
  vox: ['A stroll! Live! Completely uncut!', 'Lovely reception out here. Who owns that hill?', 'Somebody ought to film this. Me, mostly.', 'Which is my good side? Trick question, darling.', 'Applaud the puppy, folks. We’ll dub it over my entrance.', 'Fresh air. I ordered the premium kind.'],
  smg4: ['Walking shot. Keep rolling. Nobody trip.', 'Great light. Nobody tell Mario.', 'Lara! Walk past me again. You just made a pigeon look like a dickhead.', 'Okay, okay. Five minutes. Then I edit.', 'You walk better than my whole cast.', 'Is that a boom mic? No. A branch.'],
  pomni: ['Um. It’s nice out. That’s allowed, right?', 'Ha! Saw you first. Great. I’m competing with a dog now.', 'No walls. I keep checking. No walls.', 'You sniffed that lamppost already? Damn it. That was my best lead.', 'I’m just walking. Normally. Like people walk.', 'Was that a bell? Please be a bird.'],
  jax: ['Walking. The sport of quitters. Heh.', 'Hey, fluffball. Haven’t tripped today? Shame.', 'I buried something here. Dig till you hit somebody else’s problem.', 'Hey, fluffball. Walk on my left. They’re looking for a rabbit.', 'Who brushed you? I got a hedge that could use the work.', 'If anyone asks, that was already broken.'],
  pierrot: ['*tips his hat* 🎩', '*walks a dog that isn’t there* 🐕', '*holds a flower out to her* 🌹', '*counts the clouds on his fingers* ☁️', '*walks exactly where she walked. Exactly* 🐾', '*bows to a lamp post, waits for its answer* 🙇'],
  grinch: ['A walk. In the open. What the hell.', 'Smell that, pup? Fresh air. Disgusting.', 'Max wanted out. I merely came along.', 'Nobody singing. Acceptable. Barely.', 'Watch your paws, pup. The ground’s cold.', 'You’re tolerable company, pup. Don’t spread it.'],
  max: ['Woof! [wag]', '*sniffs every single stone*', 'Woof woof! [wag]', '*trots in a circle, very pleased, with one of the Grinch’s gloves*'],
};

export const CHATS = [
  [['gojo', 'I’m watching you, stitches.'], ['mahito', 'Hee hee. Which one of me?']],
  [['vox', 'You’re standing in my light.'], ['gojo', 'I am the light. Common mistake.']],
  [['smg4', 'Gojo. You’re in the shot. Again.'], ['gojo', 'Wait till you see the aerial shots. I’m waving up there too.']],
  [['vox', 'My show has the bigger screen.'], ['smg4', 'Yeah. It’s your face, mate.']],
  [['smg4', 'And… action!'], ['pierrot', '*bows at once, very low* 🎩']],
  [['mahito', 'Your camera eats little pictures of people.'], ['smg4', 'Yeah. And if you give it teeth I’m sending you the repair bill.']],
  [['mahito', 'And who holds your strings?'], ['pierrot', '*wiggles ten free fingers* 🖐️']],
  [['pomni', 'Jax, did you move my left shoe?'], ['jax', 'Nah. Moved all the right ones. Yours is the only shoe in the right place.']],
  [['jax', 'You look lost, jester. Suits you.'], ['pomni', 'I’m with you. That’s worse.']],
  [['jax', 'The jam and glue thing. Tomorrow?'], ['mahito', 'Hee hee. I already did it.']],
  [['mahito', 'You’re trembling. So musical!'], ['pomni', 'Great. I’ll be listening to the rest of the concert from over there.']],
  [['jax', 'Nice blindfold. Bump into much?'], ['gojo', 'Only greatness, long-ears.']],
  [['gojo', 'Quiet one! Applause for my entrance?'], ['pierrot', '*claps twice, politely* 👏']],
  [['grinch', 'Stop wagging, Max. They’ll think we’re happy.'], ['max', 'Woof! [wag]']],
  [['grinch', 'Finally. Somebody who shuts up.'], ['pierrot', '*nods, one finger on his lips* 🤫']],
  // Gojo and Mahito
  [['gojo', 'Whatever you’re making, unmake it.'], ['mahito', 'It’s a sandwich.'], ['gojo', 'It’s looking at me.']],
  [['mahito', 'May I touch your face? Just to see where you start.'], ['gojo', 'Sure. Start whenever. I’ll let you know when you’ve started.']],
  [['mahito', 'You sleep with that blindfold on?'], ['gojo', 'You sleep? That’s worse.']],
  [['gojo', 'Stitches. Both hands where I can see them.'], ['mahito', 'Which hands? I’ve several.']],
  [['mahito', 'I made a little you. It talks less.'], ['gojo', 'Then it’s a terrible likeness.']],
  [['mahito', 'How close did I get that time?'], ['gojo', 'To me? Nowhere near.'], ['mahito', 'To the puppy.'], ['gojo', 'I know what you meant.']],
  // Gojo and Vox
  [['gojo', 'What’s your deal, telly?'], ['vox', 'Ratings, darling. What’s yours?'], ['gojo', 'Being gorgeous enough to save yours.']],
  [['vox', 'Nobody can even see your eyes.'], ['gojo', 'The insurance won’t cover it.']],
  [['vox', 'Guest spot. Tonight. Don’t upstage me.'], ['gojo', 'I’d have to stay home for that.']],
  [['gojo', 'Do you get the football?'], ['vox', 'I am prime-time entertainment!'], ['gojo', 'So that’s a no.']],
  [['vox', 'Would you care to explain why my audience is waving at a window?'], ['gojo', 'Hi.'], ['vox', 'That’s the forty-third floor.'], ['gojo', 'I know. You missed a spot.']],
  // Gojo and SMG4
  [['smg4', 'Can you be in the background, maybe?'], ['gojo', 'I don’t have a background setting.']],
  [['smg4', 'My whole stunt budget is four coins.'], ['gojo', 'I’ll do it for three and a cake.']],
  [['gojo', 'Cast me as the hero.'], ['smg4', 'I’ve cast you as a tree.'], ['gojo', 'The strongest tree.']],
  [['smg4', 'How are you in the establishing shot? It’s a map.'], ['gojo', 'See that little dot?'], ['smg4', 'Yeah.'], ['gojo', 'Zoom in. I’m waving.']],
  // Gojo and Pierrot
  [['pierrot', '*builds an invisible wall, very politely* 🧱'], ['gojo', 'Hey. That’s my thing.']],
  [['gojo', 'She likes me best. Nod if you agree.'], ['pierrot', '*shakes his head until his bells ring* 🔔']],
  [['gojo', 'You’re a good listener, quiet one.'], ['pierrot', '*has been asleep standing up* 💤']],
  // Gojo and Jax
  [['jax', 'There’s something on your face.'], ['gojo', 'Yeah. Perfection.'], ['jax', 'I hate that I walked into that.']],
  [['jax', 'Bet I can prank you.'], ['gojo', 'Bet you can’t reach me.'], ['jax', 'Don’t have to. Listen. *HONK*. Gets right through, huh? *HONK*.']],
  [['gojo', 'You’re late.'], ['jax', 'You got here two seconds ago.'], ['gojo', 'I put your bucket back over the door marked “Jax”.'], ['jax', 'Good. Swapped the signs before you got here.']],
  [['jax', 'Bet you can’t tell what I’m holding behind my back.'], ['gojo', 'My wallet. Keep it.'], ['jax', 'It’s empty.'], ['gojo', 'You bought the class dessert. Such a generous boy.']],
  // Vox and SMG4
  [['vox', 'Nine million viewers last night, darling.'], ['smg4', 'Nine million people and you’re here asking what the dog thought.']],
  [['smg4', 'I watched your entire show. You spent an hour selling me the next hour.'], ['vox', 'And you stayed for the pitch.']],
  [['vox', 'Who does your lighting? Fire him.'], ['smg4', 'It’s the sun.'], ['vox', 'Fire it.']],
  [['smg4', 'Do you have an off switch?'], ['vox', 'Do you have a career?'], ['smg4', 'That’s going in the trailer. Thanks for the free voiceover.']],
  [['vox', 'How much for the rights to her first bark?'], ['smg4', 'She yawned halfway through it.'], ['vox', 'I’ll take the yawn too.']],
  [['smg4', 'You put an ad in the middle of her jump.'], ['vox', 'Highest retention we’ve ever had.'], ['smg4', 'She’s been in the air since Tuesday. Let the dog land.']],
  // Vox and Mahito
  [['vox', 'You’re hiding something.'], ['mahito', 'Several someones. Hee hee.'], ['vox', '…Cut that. Sell the uncut version separately.']],
  [['mahito', 'What’s behind the glass?'], ['vox', 'Talent.'], ['mahito', 'It rattles.']],
  [['mahito', 'I could make you a flat screen.'], ['vox', 'Touch me and I’ll sue your stitching.']],
  [['vox', 'Smile for the camera!'], ['mahito', 'I am. It’s the camera that isn’t.']],
  // SMG4 and Mahito
  [['mahito', 'I’ve been experimenting with your actor.'], ['smg4', 'Which actor?'], ['mahito', 'Both of him.']],
  [['smg4', 'Did you eat my prop cheese?'], ['mahito', 'It asked me to.']],
  [['smg4', 'Rule one: no real monsters on set.'], ['mahito', 'Then who does your catering?']],
  [['smg4', 'Why’s my camera breathing?'], ['mahito', 'You said it couldn’t focus.'], ['smg4', 'So?'], ['mahito', 'Try asking it what’s on its mind.']],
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
  [['jax', 'I hid a frog in the post.'], ['mahito', 'I hid the post in a frog.'], ['jax', '…Which frog? The one in my pocket? Hey. Which frog?']],
  [['mahito', 'You laugh before the joke.'], ['jax', 'You are the joke, patches.']],
  [['jax', 'So who’s next?'], ['mahito', 'You. Yesterday.'], ['jax', '…What did you do?']],
  [['jax', 'I got a spare key to every room in the tent.'], ['mahito', 'The one in your left pocket’s trying to get out.'], ['jax', '…How’d you know which pocket?'], ['mahito', 'You think that’s a pocket?']],
  // Pomni and Jax
  [['jax', 'You do anything besides cry?'], ['pomni', 'I scream. I’m very well-rounded.']],
  [['pomni', 'You said the bridge was safe!'], ['jax', 'I said it was a bridge.']],
  [['jax', 'You’re smiling. Gross. Stop it.'], ['pomni', 'No. It’s mine. I found it.']],
  [['jax', 'Hey, Pomni. Your name’s off the list.'], ['pomni', 'Tricky keeping it on a piece of paper that doesn’t exist.'], ['jax', 'You still called the complaints line.'], ['pomni', 'Yeah. They’re calling you back.']],
  // Pierrot, the Grinch and Max
  [['grinch', 'You again. Good. Don’t say anything.'], ['pierrot', '*says nothing, beautifully* 🎩'], ['grinch', 'Best talk I’ve had all year.']],
  [['pierrot', '*offers him a flower* 🌹'], ['grinch', 'What the hell am I supposed to do with that?'], ['max', 'Woof! [wag]']],
  [['grinch', 'You clap without making any noise.'], ['pierrot', '*claps for him, to show how* 👏'], ['grinch', '…Do that again. For the brass band. While they’re looking.']],
  // Three at once
  [['smg4', 'Right. Who moved my tripod?'], ['gojo', 'Him. The tripod’s got his walk.'], ['mahito', 'It moved itself. I only helped.']],
  [['pomni', 'Why is my hat ticking?'], ['jax', 'Mahito.'], ['mahito', 'Jax.'], ['pomni', 'Oh my god.']],
  [['vox', 'Group photo. I’m in the middle.'], ['gojo', 'I am the middle.'], ['mahito', 'I’m behind all of you. Hee hee.']],
];

// Things in a place a friend has an opinion about while they stand by them. at = [x0, y0, x1, y1], where they stand then; often = how often a word is about it; lines = one of theirs each time.
export const OPINIONS = {
  park: {   // the training ring
    at: [40, 860, 500, 1120], often: 0.55,
    lines: {
      gojo: ['That hurdle? I clear it sitting down, kiddo.', 'Nice ring. Needs a statue of me.', 'I’d train here. If I had anything left to learn.'],
      mahito: ['In one end, out the other, same shape? What a waste.', 'The cones hum at night. Lonely little cones.', 'I live next door to a tunnel. We don’t speak.'],
      vox: ['Cute track. Cameras here, here, and on me.', 'I’d jump that. My insurance said no, darling.', 'Bows on a fence! Finally, production value.'],
      smg4: ['Slow-mo over the hurdle. Trust me. Instant classic.', 'Who left cones in my shot? …Keep them. Nice colour.', 'Mario went into that tunnel in widescreen. Came out vertical. Still has the black bars.'],
      pierrot: ['*weaves through the poles, bows to every one* 🎩', '*holds up a tiny card for Lara: ten* 🔟', '*jumps the hurdle in his head, lands badly* 💫'],
      pomni: ['Um. The tunnel has an end, right? Somebody checked?', 'I walked round the cones. All the cones. Nobody clapped. That’s fine.', 'It’s a circle with a way out. I like it.'],
      jax: ['I moved one cone. Guess which. Sleep well.', 'Poles. For weaving. Or for blaming on Pomni.', 'Do the tunnel again, fluffball. You looked like a sock.'],
      grinch: ['Ribbons on a fence. Somebody had time. Horrible.', 'I built a better one once. It was a trap.', 'Jump it again, pup. I wasn’t looking. Damn it.'],
      max: ['*trots through the poles, tail first* [wag]', 'Woof! *sits on the mat like a champion*'],
    },
  },
};
