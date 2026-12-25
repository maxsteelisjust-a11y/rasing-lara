// What a friend says when Lara comes, when Daddy taps Chat and when she goes, by how well they know each other (docs/CHARACTERS.md "How the friendship grows"): three lists each, from 0, 4 and 8 hearts.
// One line at a time, the one heard longest ago (systems/talks.js). A line is a text or { text, words, needs }: words = what Pierrot says instead when alone with her, needs = only once Lara has met that friend.
// Lines come in by docs/voices/README.md. More chat for close friends: CLOSER in data/closeFriends.js. Real conversations: data/talks.js. visitors.js puts all of it in its place.
export const STAGES = [0, 4, 8];

/** The three lists as one: every line knows from and to how many hearts it is said. */
export const byHearts = (lists) => lists.flatMap((list, n) => list.map((l) => ({ ...(typeof l === 'string' ? { text: l } : l), from: STAGES[n], ...(STAGES[n + 1] ? { to: STAGES[n + 1] - 1 } : {}) })));

export const FRIEND_LINES = {
  gojo: {
    greet: [[
      'The strongest has arrived. You may wag now.', 'There you are. I’m only thirty minutes late. What are you doing here so early?', 'Yo, kiddo. Did you start without me? How was it? Wrong?',
    ], [
      'Yo, Lara! Miss me? Don’t answer. I can tell.', 'Lara! Hold that pose. I’m trying to decide if that’s a new technique or you’ve sat in something.',
      'Hey, kiddo. I sent a substitute. White hair, handsome, about this tall. …Oh, right. That was me. How late was I?',
    ], [
      'There’s my favourite student. Shortest, fluffiest, no homework.', 'You’re late, kiddo. I’ve been here nearly six seconds and I’ve already won twice.',
      'Oh good, you’re here. I was just explaining to these guys how you beat them. They’d like a demonstration. I’d like popcorn.',
    ]],
    chat: [[
      'I see everything, kiddo. Yes, the biscuit you hid too.', 'Daddy’s pancakes are getting better. I bent a fork on the last one. This time it was just the little fork.',
      'I could teach you my best trick, but then where would we put the park?', 'I’m a brilliant teacher. My students disagree. They’re wrong.',
      'They asked me to name three people who could beat me. I had a lovely nap. Are they still waiting?', 'Rate my teaching out of ten. One bark for ten, two for eleven. Take your time.',
      'You know how Daddy throws the ball and hides it behind his back? Mine’s behind yours.', 'A race? Sure. I’ll give you the inside lane, both my shoes and the rest of today.',
    ], [
      'That ball’s still coming towards you. Yep. Still coming. Want to do something about it or are we spending the whole afternoon learning fractions?',
      'Lie down, kiddo. We’re practising patience. Wake me when you’re good at it.', 'I put a sweet on each end of the bench to see which you’d go for. Interesting result. I ate both.',
      'If I tell Daddy you need to practise catching cake, how long do you think we’ve got before he asks to see the syllabus?',
      'Watch the duck’s feet. Everybody looks at the wings. That’s why everybody’s got wet socks and I’m standing here eating ice cream.',
      'I can see the exact moment you decide to ignore me. It’s getting earlier. That’s progress.',
      'Your first move was perfect. Unfortunately you did it three times while you were thinking about it.', 'Put a paw on my shoe. Go on. …Oh, you wiped it first. You can teach the afternoon class.',
    ], [
      'Those ears got bigger. You hear that? That’s the sound of absolutely nobody catching up to us.',
      'Remember when you had to look up to see if I was impressed? You still have to look up. I’m very tall.',
      'You can stop pretending you don’t know that trick. I saw you doing it in your sleep. Sloppy landing, by the way.',
      'I told the class you had a question. I did your bark, the little head tilt, everything. Three of them changed their answers.',
      'Come sit on this side. You can see the whole park from here. Also, I put my feet on the other side.',
      'I’ve started counting the number of times you make me turn my head in a lesson. You’re up to two. Don’t look so smug. Okay, look a little smug.',
      'Know why I don’t let you win? I want to see my students’ faces when I tell them I couldn’t stop you.',
      'You know, if we started charging Daddy for all these private lessons, we could buy that whole bakery. …You’re thinking about the little paper bags, aren’t you?',
    ]],
    bye: [[
      'Later, kiddo. Try not to miss me too hard.', 'See you at nine. If I’m not there by ten, wow, you’re patient.',
    ], [
      'Run along. I’ll give you a head start. Let’s say a week.', 'Lesson over. There’s a quiz tomorrow. Question one’s “Where’s Gojo?” Nobody ever gets it.',
    ], [
      'Stay out of trouble. Or call me first. Then enjoy it.', 'Race you home. I’ll wait at the corner. I like to wave as you go past and then do it again at the next one.',
    ]],
  },
  mahito: {
    greet: [[
      'Little one! Come closer. I only want to look.', 'Hello, little one. Which of you noticed me first? You or your nose?',
      'Hello again. I’ve been trying out that walk of yours. How do you keep track of the back two?',
    ], [
      'Hee hee. There you are. I felt your soul coming.', 'Quick, come and feel this hat breathe. It stops when there’s a human about.',
      'Hello, little one. I’ve got something to show you. Would you mind looking surprised even if it’s escaped?',
    ], [
      'My favourite little puppet. Sit. …Oh, you listened!', 'Lara! I’ve been practising your bark. Daddy said “no” from two rooms away.',
      'Oh, good. It’s Lara. Go on, pick a hand. I’ll add more if you like.',
    ]],
    chat: [[
      'If you weren’t that shape, what would you be? A lamp, maybe. You’d make a lovely lamp. Do you think you’d still be afraid of the dark?',
      'I stepped on your shadow. You shivered. Hee hee. I’ve been doing it to people all day.', 'People are just clay that talks too much.',
      'Everyone has strings, little one. Shall I find who holds yours?', 'I made the burrow beetles dance. They never asked to.', 'I’m so damn bored. Do something interesting. Slowly.',
      'If I put your bark in a much bigger dog, would you do as you’re told when you heard it?', 'Humans say “shake hands” and then get terribly upset if you don’t let go when they’re finished.',
    ], [
      'Why does your soul curl around your Daddy? Show me.', { text: 'Gojo watches me very closely. So rude. So clever.', needs: 'gojo' }, 'I saved you a smooth stone. It’s nearly your shape.',
      'Put your ear to this shoe. …Well? It’s got an opinion about everyone who’s been inside it.', 'Shall we play fetch the other way round? You throw it. I’ll make it fetch you.',
      'Here, you can have the other end of my string. When I say “please don’t”, pull as hard as you like.',
      'I made a man’s hat a little tighter every time he lied. He took it off to tell his wife how much he liked it.',
      'Will you sit with me a minute? There’s a little dent in the grass where you were. I want to see if you still fit.',
    ], [
      'You bark and your soul hops. I could watch all day.', 'You know that look you give me when I’ve done something? I tried it on a stranger. He told me everything.',
      'I’ve hidden your bowl. …What gave it away? People wear hats shaped like this all the time.', 'Shall we sit here a bit longer? Your soul’s doing something very slowly.',
      'You can have the first go today. What would you turn me into? …Take your time. I’m enjoying the awful possibilities.',
      'I made a little clay Lara to play with. She found the ball, brought it back and sat down. You’d have made me chase you for it.',
      'Oh, very clever. You’ve been pretending to sleep so I’d come close enough to lick.',
      'I do like it when you get an idea. There’s a second when we both know you’ve had it and only you know what it is.',
    ]],
    bye: [[
      'Bye bye, little one. Your strings go home with you.', 'Off you go. I want to see how far away you get before the ears turn round.',
    ], [
      'Bye bye. If anything tugs back, let go first this time.', 'I’ll go first. Tell me afterwards what the back of my head was doing.',
    ], [
      'Come back soon. I can make the dolls say anything I like. You can imagine how dull that gets.', 'Bye bye, Lara. Same game tomorrow? You hide the ball. I’ll hide the place you hid it.',
    ]],
  },
  vox: {
    greet: [[
      'There’s my ratings gold. Sit. Sparkle. Say nothing.', 'Well, look who’s up. We’ve been selling the nation your sleeping habits since six.',
      'There she is. Turn a little to the left, darling. I want the competition to see exactly what they can’t afford.',
    ], [
      'Lara Live starts in five! Smile, darling. Look expensive.', 'Welcome back, darling. I’ve had a chair made with your name on it. Turn it round. There’s the name that paid for it.',
      'Ah, my co-star. Don’t repeat that. Payroll still thinks you’re a prop.',
    ], [
      'Darling! My favourite guest star. Late, but I’ll allow it.', 'There you are, darling. Front row, dead centre. I had the mayor moved.',
      'Lara! Did you catch the opening? …Run it again. The audience just got here.',
    ]],
    chat: [[
      'Exclusive tip: find your light. Then never, ever share it.', 'That voice on the r-r-radio? A relic. Nobody listens to that smug little prick. …Why, what did he say about me?',
      'Other shows? Adorable. Like a puppy reading the news.', 'I own three hundred screens. You’re on two. Be grateful.', 'You have real star quality. Don’t get an agent. Ever.',
      'Daddy’s shirt is making the picture jump. No, the set’s fine. That was my professional opinion of the shirt.',
      'The people have spoken, darling. They want a puppy. I gave them a choice between you and a live feed of a car park.', 'Oh, you’re free to walk away. Just walk towards camera three.',
    ], [
      '[annoyed] My picture’s breaking up. Who the fuck is running the booth? …Darling, get off the remote.',
      'The audience voted you their favourite. Congratulations, darling. We’ll be airing the results of a slightly different question.',
      '[annoyed] That’s my old face on that billboard. I paid to have it taken down. I paid to have the whole fucking building taken down.',
      'Let me teach you something about live television. See that man holding the applause sign? His job depends on how happy I am.',
      'Pick a tie. Red says “trust me”. Blue says “trust me” to the people who didn’t buy it in red.',
      'I played your howl backwards and a sponsor pulled out. Do it again. I’ve been trying to get rid of him for years.',
      'I can get Daddy a better seat. All he has to do is stop reading on page three.',
      'Somebody put a r-r-radio in my dressing room. BZZT. I want the name of the hilarious son of a bitch who plugged it in.',
    ], [
      'You fell asleep during my interview. At precisely what point, darling? I’m deciding how much of the senator to cut.',
      'Sit where I can see you. The man who tells me I’m brilliant is on salary.',
      'You liked the blue tie. I wore it. Now would you kindly explain to me why you’re chewing the red one like you miss it?',
      'The network wants to know why I leave six seconds of dead air after I say goodnight. That’s how long it takes you to bark back.',
      'Your chair squeaks. I know. I had it replaced, then I couldn’t tell when you’d come in. I fired the man who fixed it.',
      'You’re on every screen in the shop window, darling. Except the one you keep looking at. That one’s a mirror. I understand completely.',
      'You slept through the whole show and woke up for the credits. Was it the music or the sound of me telling everyone to get the fuck out?',
      'R-r-rad— BZZZZT. …Turn that fucking thing OFF. …Now, darling. Where were we?',
    ]],
    bye: [[
      'Off you go. Don’t you dare appear on another channel.', 'Off you go. Try to look tragic for the first few steps. I’ve got a reunion special to sell.',
    ], [
      'That’s our show, darling. Feel free to change channels. I bought the other one this morning.', 'See you at the taping. Bring Daddy. I need one adult who can sign things.',
    ], [
      'Stay tuned, my dear. Same time tomorrow. Don’t be late.', 'Goodnight, darling. Tomorrow you pick the guests. No squirrels. I’m still paying one of them residuals.',
    ]],
  },
  pierrot: {
    greet: [[
      { text: '*appears behind you without a sound, tips his hat* 🎩 ⭐', words: '*tips his hat, very close* …Little star.' }, '*bows very low, never once looking away* 🌸 ♥',
      '*is already on the bench you were going to sit on. Pats the place beside him. It is warm* 🪑',
    ], [
      { text: '*counts your paws, relieved all four came back* ✨', words: '*counts your paws, relieved* …Good. ✨' },
      { text: '*was already facing the way you would come from* 👀 ⭐', words: 'Four hundred and twelve steps. You walk faster when it rains.' },
      { text: '*holds up nine fingers: the minutes. Then a tenth* ⏳', words: 'You are late. …I forgave you at minute three.' },
    ], [
      { text: '*opens a second umbrella, exactly your size* ☂️', words: 'Little star. I kept the rain off your place.' },
      { text: '*waves. Looks at his hand. Waves with the other one too* 👋 👋', words: 'Both hands. …It is a special day. You are here.' },
      { text: '*holds a door open for you. There is no door. He has been holding it for a while* 🚪', words: 'Come in. I closed it for everyone else.' },
    ]],
    chat: [[
      '*juggles three balls, then four, watching only you* 🎈🎈🎈', '*mimes a dog chasing its tail, then points at you* 🐶 ♥',
      { text: '*offers a pretend flower, then a real one* 🌸', words: '*offers a flower, then a real one* 🌸 …Only yours.' }, '*winds an invisible music box, gives you the handle* 🎵',
      '*measures you with his hands, then the space beside him. It fits* 📏 ♥', '*takes your picture with no camera, waits until it is dry, keeps it in his hat* 📷 🎩',
      '*walks like you. Exactly like you. Even the left ear* 🐾', '*a leaf fell on you. The smile stays. He is looking at the tree* 🍃 👀',
    ], [
      { text: '*pats the ground beside him* 🌙', words: '…Stay. *pats the ground beside him* 🌙' },
      { text: '*steps between you and the others, smiling* 💢 ❓', words: '*steps between you and the rest of the world* …Only me? 💢' }, '*draws your picture in the air, then guards it* ✨',
      { text: '*you sneezed. He bows to everyone who did not say anything. Slowly* 🤧 🎩', words: 'Nobody said “bless you”. …I looked at each of them.' },
      { text: '*holds one of your hairs to the light, puts it back in its envelope* ✉️', words: 'From the day with the puddle. You were very happy.' },
      { text: '*draws two chairs in the air, sits on one, and will not let a pigeon have the other* 🪑 🕊️', words: 'It is taken. I told him nicely. Twice.' },
      { text: '*does your Daddy’s walk: two bags, a key in his teeth, one egg gone* 🥚', words: 'Your Daddy walks loudly. I always know when to stand up.' },
      { text: '*points at your friends, one by one, then makes them very small between two fingers* 🤏', words: 'They are nice. …They are all so nice.' },
    ], [
      { text: '*folds a paper star, puts it with the others. The others need a wheelbarrow* ⭐', words: 'One for each time you looked round.' },
      { text: '*steps aside so somebody else can say hello to you. Counts. Steps back* 🔢', words: 'Eight seconds. I gave him eight whole seconds.' },
      { text: '*unrolls a map of the park. Every tree you like has a small hat* 🗺️ 🎩', words: 'They did not mind. I asked them at night.' },
      { text: '*sits beside you and does nothing. He is doing it with his whole face* 🌙', words: 'This is my best act. …Nobody else has seen it.' },
      { text: '*hands your ball to somebody else. His fingers follow a little later* 🎾', words: 'I shared you today. It took both hands.' },
      { text: '*a full house, clapping. He looks at one empty chair* 👏 🪑', words: 'Three hundred people came. You had a nap. …So nobody came.' },
      { text: '*gives you one glove, keeps the other on, waves with it so that yours knows* 🧤', words: 'When you are cold, that one is mine. When I am cold, this one is yours.' },
      { text: '*offers you half his cake, then the plate, then the table* 🍽️', words: 'I am not hungry. I was watching you chew.' },
    ]],
    bye: [[
      '*a long, slow bow, watching until you’re gone* 🌙 ✨', '*waves until you are gone. Waves at where you were* 👋',
    ], [
      { text: '*still waving long after you turn around* 👋 ❓', words: '*still waving after you turn around* 👋 …Soon?' },
      { text: '*gives you a flower for the way home, and one for the way back* 🌹 🌹', words: 'The second one is for tomorrow. It is not a hint. …It is a hint.' },
    ], [
      { text: '*tucks an invisible blanket, then sits to wait* 🌙 ⭐', words: 'Goodnight, little star. …I will be right here.' },
      { text: '*turns his back first, for once. Peeks through his fingers* 🙈', words: 'Go. I am not looking. …You have a leaf on your ear.' },
    ]],
  },
  smg4: {
    greet: [[
      'Lara! Don’t move. Perfect lighting. Aaand… you moved.', 'Oh, hey! You’re in the shot. Stay in the shot.', 'Oh, good. A dog. Can you walk from here to there without starting a subplot?',
    ], [
      'Rolling! Act natural, legend. No, not that natural.', 'Lara! Great. Look down the lens and bark. The mic’s being a dick and it’s apparently scared of you.',
      'Hey, legend. I’ve marked out a nice big area where you can improvise. You’re already outside it.',
    ], [
      'Hey, Lara. Mario directed yesterday. He yelled “cut” and the whole park split down the middle.',
      'There’s my lead. Same deal as usual. I show you the script, you sit on it, we shoot whatever the hell happens next.',
      'Lara, thank god. I need a second opinion and everyone else in the room’s a copy of me from a transition that won’t end.',
    ]],
    chat: [[
      'I put a dog in the thumbnail once. Now every time I upload without one, some dickhead puts a timestamp for when the dog doesn’t show up.',
      'See that little X on the ground? That’s where you stand. You dug it up and brought it to me. Technically correct. Pisses me off.',
      'I asked Mario to move a chair out of frame. He cropped the video. It’s nine pixels wide and I can still see the fucking chair.', 'Mario’s my best friend. Also an idiot. Mostly the second.',
      'Sit on the X. The X, Lara. The X. …Why the fuck is the X running away?', 'I need ten seconds of birdsong. Whatever’s up that tree just said “skip ad”.',
      'Your Daddy’s in the reflection on your nose. That’s fine. He’s in the credits now. Tell him there’s no money.',
      'I asked for a wide shot of the park. Someone set the camera to panorama and now the same duck’s in it fifteen times. Three of them are fighting.',
    ], [
      'Six hours lining up one stupid sound effect and you sneezed exactly one frame earlier. I’ve moved the whole video.',
      { text: 'Vox calls himself a producer. He’s a TV with opinions.', needs: 'vox' }, 'Damn it, my hard drive’s full again. It’s all you.',
      'I named a file FINAL and the computer laughed. Out loud. Through the speakers I unplugged yesterday.',
      'Pick a colour for the captions. White or yellow? …Right. Brown. Get your paw off the monitor.',
      'You can’t have a blooper reel if you don’t have a single usable take. At that point it’s just the fucking video.',
      'The editor asked if you could fall off the sofa a little slower. That’s me. I’m asking. My laptop can’t handle slow motion.',
      'Mario’s been standing perfectly still for an hour. He thinks I can’t use the footage if he doesn’t move. He’s the pause screen now.',
    ], [
      'You’re my easiest actor to direct. I tell you exactly what I need, you do something else and I rewrite the first half so it looks intentional.',
      'Some arsehole said your acting was wooden. I replied with the full cast list. He was watching the stunt log.',
      'I’ve got two endings. Wag for the first one, bark for the second. …You know what, screw it. Split screen.',
      'Yesterday I caught myself leaving gaps in the edit for you to bark in. It’s a cooking video. You’re not in it.',
      'You were right about cutting the car chase. We get to the bit where you scratch your ear forty seconds sooner. Apparently that’s what the public wants.',
      'I’ve put your name on the back of my chair. Now when you steal it I can at least pretend I planned the shot.',
      'Can I get one of those big tragic looks you do when Daddy leaves the room? I need something for the bit where the Wi-Fi goes down.',
      'Sit here a sec. I need to watch this with someone who hasn’t seen it eight hundred times. …Shit. You were here yesterday too.',
    ]],
    bye: [[
      'Cut! Print it! …Okay, actually bye!', 'Cut. Go home. I’m gonna be here all night painting your tail out of a shot you weren’t even in.',
    ], [
      'That’s a wrap. Same time tomorrow. If the sun’s in the wrong spot again I’m moving the park.', 'Go get some sleep. I’ll send you the rough cut as soon as the progress bar stops going left.',
    ], [
      'See ya, legend. I’ve got to cut nine hours of footage down to the bit where you miss the sofa.',
      'See ya, legend. If you dream up a better ending, wake up and do it again in front of a bloody camera.',
    ]],
  },
  pomni: {
    greet: [[
      'Hi, Lara. Before I turn round, is there anything behind me worth screaming at?', 'Oh! Hi. Are you supposed to be here? Because if you got in by accident I need you to remember exactly how.',
      'Hi, Lara. Quick question. Did you pass that same bush twice or is this just happening to me?',
    ], [
      'Oh, good, it’s you. I heard panting and thought, great, now the walls are breathing.', 'Lara! Watch your step. I’ve got my ear to the floor and I’d like to keep it.',
      'Oh, thank god. Someone with a sense of smell. Is that paint or am I about to spend an hour trying to open a drawing?',
    ], [
      'Hi, Lara! Only one panic today. Started at breakfast. I’ll let you know when it stops.',
      'Lara! There you are. I found us a bench that faces away from the circus. It’s hideous. You’ll love it.', 'Hi. You want the long version or the one where I don’t have to do the noise?',
    ]],
    chat: [[
      'Oh my god, I can’t do this. Okay. Doing it.', 'The tent’s bigger inside. I measured. Then it got bigger.', 'Have you seen an exit? Just asking. Very casually.',
      'Jax says I worry too much. I’d love to worry less. He could try going five damn minutes without giving me a reason.',
      'You just ate a leaf off the ground and somehow you’re the one of us who’s got her life together.', 'That balloon is looking at me. It is. It absolutely is.',
      'I found a door marked “PUSH”. Pulled it, just in case. Yeah, well, the obvious thing hasn’t exactly been working.',
      'Why does your Daddy say “Who’s a good girl?” like he’s going to take questions from the floor?',
    ], [
      'Can we just sit? Sitting is safe. Probably.', 'I saved you the window seat in the getaway car. Small problem. So far we have a window.',
      'I need a second opinion. When I say “no”, does it sound anything like “sure, that sounds fun, what time”?',
      'If you find a way out, bark twice. …That’s a terrible system. You barked twice at your own foot.',
      'You know you can just walk off in the middle of a trick, right? What are they gonna do, fire you? God, imagine.',
      'I tried following your paw prints backwards. They end at a puddle. You spent a really disturbing amount of time in that puddle.',
      'Can I borrow your ball? I’m going to roll it down that hall and if it comes back from behind us we’re done for today.',
      'I found a loose bit of wallpaper. Hold this end. If there’s more wallpaper underneath I’m going to need a minute.',
    ], [
      'I can actually hear myself think when you’re here. Wow. I disagree with a lot of it.',
      'Can we do that walk where you stop to sniff every fence post? I like watching the guy behind us realise you’re going to do the whole street.',
      'Move over. I want to sit on the side where I can see the door. You can have the side with the suspicious stain. …Lara, don’t lick it.',
      'You know how you kick in your sleep? Yesterday you got me right in the shin. Whatever you were chasing, I hope you got the little *HONK*. …Oh, come on.',
      'I can tell which bark means you need help now. It’s exactly the same as the one for “my ball’s under the chair”. Apparently those are the same emergency.',
      'I’ve started saying “we” when I ask for directions. Then I have to explain that the other one’s outside eating grass.',
      'You can put your head back on my knee. My leg’s been asleep for ten minutes. At least one part of me’s getting some rest.',
      'Some days I get all the way to the tent before I remember I’m scared of it. Then I have to do it all at once.',
    ]],
    bye: [[
      'Watch the third tent pole. It moves. Bye!', 'Bye. If that path brings you straight back here, I’m going to scream. Just so you know.',
    ], [
      'Bye, Lara. If you hear me yelling “I’m fine”, check.', 'Bye, Lara. I’ll check the walls, you check the ground. If the ground checks back, run.',
    ], [
      'See you tomorrow, Lara. Get home before dark. I don’t trust the streetlights. One of them blinked sideways.',
      'See you tomorrow. Bring that stick you like. I’ve got a door that needs propping open and I’m done using my foot.',
    ]],
  },
  jax: {
    greet: [[
      'Look what crawled in. Hey, fluffball.', 'Perfect, a witness. You saw nothing. Obviously.', 'Hey, fluffball. How much trouble can you get in before they start asking who put you up to it?',
    ], [
      'Fluffball! Hold this. Don’t ask what’s inside.', 'Fluffball. Good. Which one of us looks more like he’d steal a ladder? …Yeah. That’s why you’re carrying it.',
      'There’s my alibi. You got a real lousy face for it, by the way.',
    ], [
      'Oh. You. I wasn’t waiting. I was standing. Nearby.', 'Took you long enough. I had to start the argument over so you could see the good part.',
      'Fluffball. Roof or front row? Never mind. You drool on people from both.',
    ]],
    chat: [[
      'Heh. Nice fur. Did it come with instructions?', 'I’d trade you for a sandwich, fluffball. Tell Daddy to cut it in triangles.', 'I glued a coin to the floor. Pomni’s on minute eight.',
      'I swapped the treat jars. Don’t look at the carrot one.', 'Pranked the ringmaster. He loved it. Ruined my whole day.',
      'I threw a stick for a dog yesterday. Didn’t have a stick. You’re looking for it too, huh?',
      'Your Daddy ever do that thing where he hides behind a blanket and goes “Where’d I go?” Next time, leave.', 'I put a little sign on the stairs that says “Out of order”. There’s a line.',
    ], [
      'Pierrot stares at me. Constantly. Come get your mime.', 'The roof’s the best seat. Nobody looks up. Idiots.',
      'When I say “fetch”, bring me the guy’s shoe. When he says “fetch”, bring me the other one.',
      'I taught the doorbell to go *HONK*. Nah, I’m kidding. I sit behind the door and say *HONK* every time somebody presses it.',
      'See that guy on the bench? I told him you can smell a liar. Go sit next to him. I wanna see what he tells his wife.',
      'You take the blame, I take the snacks. Look at that. We both get to take something.',
      'I put a bell on the lost property box. Somebody found it. Put it back in the box. We’ve been at this since lunch.',
      'Pick a number between one and ten. That’s how many more times I’m gonna ask before I let you pick the right one.',
    ], [
      'If anybody asks, you’ve been with me since breakfast. If Daddy asks, you’ve been with him. Try to keep up.', 'I didn’t save you a seat. It’s just empty. Shut up.',
      'I got us banned from the good seats. So I took the good seats. Where do you want yours?',
      'That thing you do where you tilt your head and wait? Works great. Some idiot just explained the whole trick to you. …Shut up.',
      'Here’s the key. It opens every locker except mine. Mine’s the one with your name on it.', 'They put up a picture of the two of us with a big red line through it. I got you a copy.',
      'Quit wagging. You’re giving away the punchline.', 'I put your name on my lunch so nobody’d steal it. You stole it. Kinda walked into that one.',
    ]],
    bye: [[
      'Off you go. Check your tail later. No reason.', 'See ya. If anybody asks, I was trying to stop you.',
    ], [
      'Close the flap on your way out. Slowly. There’s a guy on the other side holding a cake.', 'Later. Walk backwards for a bit. I told ’em you were coming.',
    ], [
      'Later, fluffball. Don’t miss me. Or do.', 'Same time tomorrow. Bring a snack. I got somebody to trade you to.',
    ]],
  },
  grinch: {
    greet: [[
      'Oh. It’s you. The sniffing one. Wonderful.', 'Pup. You’re early. I’m not ready. Ever.', 'Stop wagging. Some of us are committed to misery.',
    ], [
      'There you are. Sit down. I’ve been saving up. We’re starting with the postman.', 'Pup. Good. Stand right there. You’re blocking a birthday party.',
      'You’re late. I had to hate the sunset on my own. It went on for ages.',
    ], [
      'Pup! Exactly on time. I had a whole speech ready about lateness. Fine. I’ll do it anyway.', 'Sit. I wasn’t keeping that seat. It was empty and I growled at people. That’s different.',
      'Come here and help me shut the day out. It’s been grinning at me since six.',
    ]],
    chat: [[
      'Too bright. Too jingly. Who approved all this joy?', 'I’m not smiling. My face is cramping.', 'Max likes you. He also likes drains. I’m only telling you what company you’re in.',
      'Who the hell hung bells here? Show me.', 'Fine. Sit. Quietly. Like a furry paperweight.', 'Rain. Finally, weather that understands me.',
      'A child offered me half an ice cream today. Half! The cheek of it. I took the other half.',
      'They’ve hung flowers on the lamp posts. On the LAMP POSTS. What did the lamp posts ever do to them?',
    ], [
      'I saved you the dry spot. Don’t read into it.',
      'I’m building something. It’s got a crank, eleven springs and a bucket, and by Sunday noon nobody in that town will be able to find their tambourine.',
      'Somebody knitted a jumper for a tree. With buttons. I stood next to it for ten minutes, being cold in protest.', 'I’m not smiling. Somebody’s kite got stuck in a tree. …Fine. A bit.',
      'My neighbour says “good morning”. Every morning. So I moved my morning to three in the afternoon. He’s found out.',
      'I wrote to the mayor about the birds. He wrote back. With a little drawing of a bird. This means war.',
      'Listen to that. Nothing. Not one flute. Do you know what it takes to get a street this quiet? Eleven signs and a goat.',
      'Max brought you that ball? I threw it down a ravine. He thought it was the best throw he’d ever seen.',
    ], [
      'I had an entire afternoon of silence planned. Then I spent it listening for you. Do you have any idea how loud that is?',
      'I’ve taught you everything I know. The scowl, the sulk, the slow sigh. And you still wag at people. …Not at THAT one, pup, he owns a flute.',
      'Somebody called us “adorable” today. You and me. I’ve found out where he parks.', 'I hate that you’re happy, I hate that it’s catching, and I hate that I’ve run out of fingers. Lend me a paw.',
      'They’ve invited me to a party. I said I’d rather lick a bell. They said there’d be a quiet room. Damn it. That’s a good party.',
      'I’ve put you in the schedule. Between “brooding” and “brooding, continued”. It’s underlined. The pen slipped.',
      'You fell asleep on my foot yesterday. I stood there till dark. A robin sat on me. A ROBIN, pup. I’ve never been so humiliated. Same foot tomorrow?',
      'When I’m old I’m going to be unbearable. I’ve started a list of who gets to watch. It’s you and Max.',
    ]],
    bye: [[
      'Bye, pup. Avoid cheerful people. It’s catching.', 'Off you go. Slam nothing. Hum nothing. If somebody waves, don’t.',
    ], [
      'Go. Shoo. …Come back, though. Quietly.', 'Leave. Max is getting attached. Only Max.',
    ], [
      'Go home, pup. Take the long way. It’s uglier.', 'Same time tomorrow. You’re in the schedule, in ink. I’ve never used the ink.',
    ]],
  },
  max: {
    greet: [[
      'Woof! [wag]', '*trots over, tail going round and round*',
    ], [
      '*drags the Grinch over by one sleeve* Woof!', '*is hiding behind a bush to surprise you. His tail isn’t* [wag]',
    ], [
      '*heard you three streets ago. Is sitting very still and shaking all over* WOOF!', '*brings you the good half of his stick* Woof.',
    ]],
    chat: [[
      '[head tilt]', '*sniff sniff* …Woof!', '*brings the Grinch his hat. Two seconds later it rains* Woof.', '*sits down on the only bell for miles, so nobody can ring it* …Woof.',
    ], [
      '[roll eyes at the Grinch]', '*brings you one of the Grinch’s socks* Woof.', '*the Grinch grumbles. Max leans on his boot. The grumbling gets shorter* [looks at you]',
      '*unties the Grinch’s left boot. Now he has to sit down. Next to you* Woof.',
    ], [
      '[sigh] …Woof.', '*shows you where he buries things. It is mostly the Grinch’s spoons* [wag]', '*rolls over for a belly rub. Lies on your tail while he’s at it, so you’re staying* [wag]',
      '*has hidden the Grinch’s calendar, so that it is still today* [wag]',
    ]],
    bye: [[
      'Woof! [wag]',
    ], [
      '*one last tail wag*',
    ], [
      '*sniffs you once from ear to tail, to have something till tomorrow* Woof.',
    ]],
  },
};
