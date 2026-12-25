# Mahito: every line, in the order Daddy meets them
_Made by `node tools/voice_script.mjs make`. Don’t edit this file: new lines go into docs/voices/new/ (see docs/voices/README.md). 🔒 = only to understand it, can’t be changed._

### First meeting (mahito) _(trigger: {zone:park,day:7,digs:1})_
- _(Lara: sniff, “Hm? Where did my toy go?”)_
- _(🔒 what Daddy must do: Follow the paw prints! Tap each one 🐾)_
- _(Mahito appears: wave)_
- `MAH001` **Mahito:** [surprised] Oh! You found me. What a clever little doll.
- `MAH002` **Mahito:** I only borrowed your toy. Borrowed its shape, too.
- `MAH003` **Mahito:** It bounces now. Things are better once I’ve played with them.
- `MAH004` **Mahito:** I’m Mahito. Hold still. I want to see your shape.
- _(Mahito: gift)_
- _(Lara: happy, “My toy!”)_
- `MAH005` **Mahito:** Come play again. I’m in the burrow, pulling strings. Hee hee.
- `MAH006` **Diary:** Lara followed a trail of paw prints and met Mahito. He gave her toy back (bouncier).

## Every day

### Hello
- `MAH007` Hee hee. There you are. I felt your soul coming.
- `MAH008` Little one! Come closer. I only want to look.
- `MAH009` My favourite little puppet. Sit. …Oh, you listened!

### Chat (Daddy taps Chat; one at random)
- `MAH010` I wonder what shape your soul is. Fluffy, probably.
- `MAH011` I stepped on your shadow. You shivered. Hee hee.
- `MAH012` People are just clay that talks too much.
- `MAH013` Everyone has strings, little one. Shall I find who holds yours?
- `MAH014` Why does your soul curl around your Daddy? Show me.
- `MAH015` I made the burrow beetles dance. They never asked to.
- `MAH016` Gojo watches me very closely. So rude. So clever. _(needs: gojo)_
- `MAH017` I’m so damn bored. Do something interesting. Slowly.
- `MAH018` I saved you a smooth stone. It’s nearly your shape.
- `MAH019` You bark and your soul hops. I could watch all day.

### Lara is hungry
- `MAH020` Your soul goes all droopy when you’re hungry. Eat something.

### Lara is sleepy
- `MAH021` Sleepy souls go soft, like warm clay. Nap. I’m watching.

### Enough chat for today
- `MAH022` I’ve seen today’s shape. Bring me a new one tomorrow.

### Gets a present they like
- `MAH023` Ooh! Perfect. You know what I like. How unsettling.
- `MAH024` For me? Hee hee… my soul did a little flip.
- `MAH025` I love it. I might even keep it in one piece.

### Gets an ordinary present
- `MAH026` Hm. Plain. I’ll twist it into something fun.
- `MAH027` A present. What a strange habit. Thank you, little one.

### Gets a present they don’t like
- `MAH028` Dull shape. Did your Daddy pick it? Hee hee.
- `MAH029` Ew. Even I can’t squish that into something fun.

### Second present on one day
- `MAH030` Only one a day? Rules are such ugly shapes. Boo.

### A game together starts
- `MAH031` Everyone has strings, little one. Pull that one.
- `MAH032` I tied one to somebody. Sniff out who. Hee hee.

### Already played today
- `MAH033` The strings are resting. So are their owners. Tomorrow.

### Goodbye
- `MAH034` Bye bye, little one. Your strings go home with you.
- `MAH035` Run along. I’ll be tugging on something. Hee hee.
- `MAH036` Come back soon. My dolls here are so quiet.

### Gets the treat from the bakery made just for them
- `MAH037` No shape at all! Hee hee. You get me.
- `MAH038` It could be anything. Like you, little one.

### More chat, once they know each other better (from = hearts, needs = only if she has met them)
- `MAH039` I practised being nice. It itches. _(from 6 hearts)_
- `MAH040` Jax and I have a plan. You’re excused from it. _(needs: jax)_ _(from 6 hearts)_
- `MAH041` Gojo smiled at me. I counted my fingers. Twice. _(needs: gojo)_ _(from 6 hearts)_

## Quests

### Quest: What is it really? _(gate: {earned:true} · need: {craft:2})_
- 🔒 hint for Daddy: Reshape 2 finds at Mahito’s bench in the Curio Shop (he works 10:00–12:00).
- 🔒 she gets: {points:10,coins:25}
- _asks:_
- `MAH042` Show me what things could be, little one.
- `MAH043` Reshape two finds at my bench. Hee hee.
- _at the end:_
- `MAH044` Two little transformations. You’re learning. How dreadful.
- `MAH045` Coins. Go and shape yourself something nice.

### Quest: It moved _(gate: {earned:true,hearts:3} · need: {serve:1,right:true})_
- 🔒 hint for Daddy: Serve Mahito the right shape at the bakery (10:00–12:00).
- 🔒 she gets: {points:10,coins:30}
- _asks:_
- `MAH046` I want a cake that squirms. Make it for me.
- `MAH047` At your bakery. And hold it still, little one.
- _at the end:_
- `MAH048` It wriggled the whole way down. Delicious.
- `MAH049` You held it still. Poor thing. Good puppet.

### Quest: Better this way _(gate: {hearts:4} · need: {give:pumpkin})_
- 🔒 hint for Daddy: Bring Mahito a Pumpkin (buy one at the fridge Market).
- 🔒 she gets: {points:10,toy:plush_mahito}
- _asks:_
- `MAH050` Bring me a pumpkin. I’ll make it better.
- `MAH051` Trust me. Nothing is best the way it started.
- _at the end:_
- `MAH052` Better this way. See? Now it smiles back.
- `MAH053` A little me. Hee hee. It blinks once.

### Quest: One duck too many _(gate: {hearts:6} · need: {find:duck,count:3})_
- 🔒 hint for Daddy: Find 3 ducks in the park.
- 🔒 she gets: {points:10,coins:40}
- _asks:_
- `MAH054` I made your duck into three ducks. Hee hee.
- `MAH055` Then they wandered off. Find them, little one.
- `MAH056` I may have miscounted. How exciting.
- _then this scene plays:_
- _(duck appears)_
- _(duck appears)_
- _(duck appears)_
- _(Mahito appears: wave)_
- `MAH057` **Mahito:** One, two, three. All my ducks. Such lovely little lies.
- `MAH058` **Mahito:** Wait. Let me step back and admire them.
- _(Mahito: idle)_
- _(duck appears)_
- _(“SQUEAK.” [duck number four])_
- _(Mahito: surprised)_
- _(Lara: tilt, “?”)_
- _(duck1 leaves)_
- _(duck2 leaves)_
- _(duck3 leaves)_
- _(Lara: happy, “My duck!”)_
- _at the end:_
- `MAH059` [surprised] Oh! So THAT’S what it feels like!
- `MAH060` [happy] Being the toy. Awful. Do it again.

## Hearts: the friendship

### 2 hearts
- 🔒 she gets: {card:toge}
- `MAH061` I hid your ball. You found it. Your soul sparkled!
- `MAH062` He only says rice-ball words. Hee hee. Keep him.

### 4 hearts
- 🔒 she gets: {card:mahito}
- `MAH063` Little one… what’s a heart for, anyway?
- `MAH064` Yours makes your tail go. Mine just… sits there.
- `MAH065` Maybe it’s for this. A card of me. Hee hee.

### 8 hearts, scene “Nothing to fix”
- _(Mahito appears: sit)_
- `MAH066` **Mahito:** I could change you, you know. One little squeeze.
- `MAH067` **Mahito:** I looked for the bit to fix.
- _(Lara: tilt, “?”)_
- _(Mahito: sulk)_
- `MAH068` **Mahito:** [annoyed] There isn’t one. It’s very irritating.
- _(Lara: happy)_
- `MAH069` **Diary:** Mahito looked for the bit of Lara to fix. There isn’t one. He is very annoyed.

### 10 hearts, scene “Just Lara”
- _(Mahito appears: idle)_
- _(Mahito: wave)_
- _(Mahito shows 🫳 🐶)_
- _(Mahito: surprised)_
- _(Mahito shows …)_
- _(Mahito: idle)_
- `MAH070` **Mahito:** I decided not to reshape you.
- `MAH071` **Mahito:** Do you know how rare that is?
- `MAH072` **Mahito:** [shy] Everyone else is clay. You’re just… Lara.
- _(Lara: pet, “♥”)_
- _(Mahito: sulk)_
- `MAH073` **Mahito:** Ugh. Horrible feeling. Come back tomorrow.
- `MAH074` **Diary:** Mahito decided not to reshape Lara. Everyone else is clay. She is just Lara.

### 4 hearts: gives a present (a piece for the house)
- `MAH075` I sewed you a cushion. It’s smiling. It wasn’t at first.
- `MAH076` Be nice to it. It remembers who sits down. Hee hee.

### 6 hearts: gives a present (something to wear)
- `MAH077` A bow. Bits of three others. They’re getting along beautifully.
- `MAH078` [shy] Hold still, little one. …There. My best work has fur.

## Out and about

### Through the curtain of his burrow (before 4 hearts), and his hello inside
- _unmet:_
- `MAH079` *somebody giggles behind the curtain*
- `MAH080` *the curtain breathes in, very slowly*
- `MAH081` *a duck squeaks. Then: “Shh.”*
- _inside:_
- `MAH082` Shut means shut, little one. Go lick a tree.
- `MAH083` Nobody’s home. Hee hee. Nobody at all.
- `MAH084` No dogs. No Daddies. No damn salesmen.
- `MAH085` I’m rearranging the furniture’s feelings. Get lost.
- `MAH086` What a loud nose. I can hear it thinking.
- `MAH087` You’re not interesting enough yet. Try again tomorrow.
- _night:_
- `MAH088` It’s night, you hairy little doorbell. Go home.
- `MAH089` I’m asleep. This is my foot talking.
- `MAH090` I was counting your dreams. Now I’ve lost my damn place.
- _park:_
- `MAH091` Oi. Nose off my curtain. It bruises.
- `MAH092` In there? No. Somebody’s soul is still drying.
- `MAH093` It’s a mess in there. I’m a mess in there.
- `MAH094` You want in? Be stranger first, little one.
- _town:_
- `MAH095` *a note: “In town. The curtain bites.”*
- `MAH096` *nobody. The curtain giggles by itself*
- 🔒 hint: Mahito asks Lara in once they are at 4 hearts 💗
- `MAH097` Like it? It’s yours. I copied it while you slept.
- `MAH098` Back again. Sit. The chair missed your weight.
- `MAH099` Wipe your paws. The floor remembers everything.
- `MAH100` I moved one thing. Guess which. It’s sulking.
- `MAH101` Come in, come in. Mind the strings. They mind you.
- `MAH102` You smell of outside, little one. How brave.

### On a walk (a small bubble, passing by)
- `MAH103` Hee hee. Everyone walks as if nobody pulls.
- `MAH104` Such a lovely shape, little one. Don’t change it.
- `MAH105` Where does your shadow go at noon, little one?
- `MAH106` I followed an ant. It knew.
- `MAH107` Oh good, it’s you, little one.
- `MAH108` I turned left. The path didn’t like it.

### About the training ring (small bubble)
- `MAH109` In one end, out the other, same shape? What a waste.
- `MAH110` The cones hum at night. Lonely little cones.
- `MAH111` I live next door to a tunnel. We don’t speak.

### What they notice about her
- _placed:_
- `MAH112` The cushion says you sit very gently. It’s blushing.
- `MAH113` It kept its shape for you. Most things don’t bother.
- _worn:_
- `MAH114` Those three bows are still friends. I listened. Hee hee.
- `MAH115` It’s holding on so tightly, little one. It likes you.
- _trick:_
- `MAH116` You learned a new shape! I felt it click.
- `MAH117` Look, little one. You bent, and nothing broke. Beautiful.
- _cup:_
- `MAH118` They gave you a cup for being you? Finally.
- `MAH119` Shiny. I could make it a duck. …No? Fine.
- _dirty:_
- `MAH120` Mud suits you. You’re nearly a brand new animal.
- `MAH121` Ooh, you’re half garden now. Which half is thinking?

### Teaches her a trick (show, she gets it wrong, she can do it)
- _show:_
- `MAH122` Shall I show you puppet, little one? Think of string.
- `MAH123` One paw goes up. You didn’t lift it. Somebody did.
- _oops:_
- `MAH124` No, no. If you wag, everyone can see you’re alive.
- _done:_
- `MAH125` [happy] Oh, that’s lovely. I nearly looked for the hand. Hee hee.

### Sees her do a trick (mine = the one they taught; others = by trick)
- _mine:_
- `MAH126` Hee hee. Whose hand was that, little one?
- _others:_
- _untouchable:_
- `MAH127` I touched the air near you. Does that count?
- _breath:_
- `MAH128` You got bigger. And then you didn’t. Marvellous.
- _bow:_
- `MAH129` You folded! Beautifully! Right in the middle!
- _any:_
- `MAH130` Such a good shape. Do it backwards next.

### She finds a keepsake of theirs: Sock, nearly a duck
- 🔒 name: Sock, nearly a duck
- 🔒 smell: Sock. No, duck. No, sock?
- _line:_
- `MAH131` Sock on Monday. Duck on Friday. It got stuck on Wednesday, hee hee.

### Their own game: Follow the string
- _lines:_
- _good:_
- `MAH132` Ooh. Good nose. Closer. Closer…
- `MAH133` Yes. Pull. Somebody just twitched.
- `MAH134` You feel it too? How delightful.
- _miss:_
- `MAH135` Careful. That was somebody’s Tuesday.
- `MAH136` You dropped it. Now they’re limping. Hee hee.
- _ends:_
- `MAH137` **Mahito:** [happy] Your Daddy’s sock. Such a loud little soul.
- _(Mahito appears: idle)_
- _(Lara: sniff, “Sniff… sniff!”)_
- _(Mahito shows 🧵 ➡️ 🧦)_
- _(Mahito: wave)_
- _(Lara: happy, “Daddy’s sock!”)_
- `MAH138` **Mahito:** [happy] Hee hee. The goose. I would NOT pull that again.
- _(Mahito appears: idle)_
- _(goose appears: honk)_
- _(“HONK.” [it was holding the other end])_
- _(Mahito: surprised)_
- _(goose: waddle)_
- _(goose leaves)_
- `MAH139` **Mahito:** [surprised] It’s tied to ME? Who did that? …Don’t look at it.
- _(Mahito appears: idle)_
- _(Lara: sniff, “Sniff?”)_
- _(Mahito shows 🧵 ➡️ ❓)_
- _(Mahito: surprised)_
- _(Lara: happy, “Found you!”)_

### In his burrow: chair
- _(Lara: happy)_
- _(Lara: idle, one of: Daddy? Where did the rest of me go? / It’s eating me. It’s SO comfy. / I live here now. Tell the others.)_
- _(Lara: idle)_
- _(Lara: idle)_
- `MAH140` **Mahito:** That chair keeps what it likes. It likes you.
- `MAH141` **Mahito:** Only the ears left. Such a tidy shape.
- `MAH142` **Mahito:** Everyone sinks in it. Most come back.
- _(Lara: happy)_

### In his burrow: teapot
- _(Lara: tilt, one of: Is it a duck? Is it tea? / It looked at me first. / Hello, teapot. Quack?)_
- _(Lara: startled)_
- _(Lara: tilt, one of: That’s the wrong end! / Oh no. Don’t look, Daddy.)_
- _(Lara: happy)_
- `MAH143` **Mahito:** It was a duck. Then a teapot. Ask neither.
- `MAH144` **Mahito:** Wrong end? It only ever had the one.
- `MAH145` **Mahito:** Drink up. It blinks less when it’s empty.

### In his burrow: bunny
- _(Lara: sniff, one of: Hello, sock. / It has button eyes. Mine are real. / Did it just smell me back?)_
- _(Lara: look)_
- _(Lara: idle)_
- _(Lara: startled, one of: It was THERE. Now it’s THERE! / I saw you not move! / Daddy. The sock walks.)_
- _(Lara: tilt)_
- `MAH146` **Mahito:** It only moves when nobody looks. Shy little sole.
- `MAH147` **Mahito:** I never touched it. It had an idea.
- `MAH148` **Mahito:** A sock with a soul. It goes heel first.

### In his burrow: teddy
- _(Lara: tilt, one of: What time is it, teddy? / Teddy says now. Right now, Daddy. / It’s always cuddle time. I checked.)_
- _(Lara: happy)_
- `MAH149` **Mahito:** It’s always that time. I broke it until it smiled.
- `MAH150` **Mahito:** I asked it for noon once. It hugged me. Dreadful.
- `MAH151` **Mahito:** Tick, tock, squeeze. Such a simple little soul.

### In his burrow: lamp
- _(Lara: look, one of: It’s looking at me! / It bowed. I’m a princess. / Hello, flower. Do you see me too?)_
- _(Lara: happy)_
- _(Lara: tilt)_
- `MAH152` **Mahito:** It leans to whoever’s warmest. Never once to me.
- `MAH153` **Mahito:** Don’t pet it. It follows people home.
- `MAH154` **Mahito:** Crooked? No. Everyone else stands wrong.

### In his burrow: strings
- _(Lara: look)_
- _(Lara: paw, one of: I didn’t do that! / That’s my other paw. Who’s driving? / I was using that one!)_
- _(Lara: tilt)_
- _(Lara: paw)_
- _(Lara: happy)_
- `MAH155` **Mahito:** Moon is left. Star is right. Bunny is sneezing.
- `MAH156` **Mahito:** I tied one. The others tied themselves.
- `MAH157` **Mahito:** Wrong paw? No, little one. Wrong string.

## A visit at Lara’s house

### At the door _(room: bedroom)_
- `MAH158` Knock, knock. That’s what people do at doors. Isn’t it?
- `MAH159` Later, then. I’m very good at waiting. Hee hee.

### Visit 1 (mahito_duck)
- _hello:_
- `MAH160` **Mahito:** I improved it. You’re welcome. It has feelings.
- _(Lara: startled, “That was my ball!”)_
- `MAH161` **Mahito:** Was. Such a sad little word. Listen, it squeaks.
- _(Lara: liked)_
- _join:_
- _(Lara: tilt)_
- _(Lara: look)_
- _idle:_
- `MAH162` It asked me its name. I said “ball”. It cried.
- `MAH163` Don’t bounce it. It remembers.
- `MAH164` Your whole basket is so quiet. So much potential.
- _thing:_
- _taps:_
- _(Lara: paw)_
- `MAH165` **Mahito:** You tapped it. Now it’s nervous. Nervous things grow ears.
- `MAH166` **Mahito:** Ooh. Pointy. That’s its holiday shape.
- _(Lara: surprised)_
- _(Lara: tilt, “Ball, please?”)_
- _(Lara: pounce, “My ball!”)_
- `MAH167` **Mahito:** Fine. Round again. Happy? You are. How warm.
- _bye:_
- `MAH168` **Mahito:** I put its soul back. Mostly the right way round.
- _(Lara: wave)_
- `MAH169` **Diary:** Mahito turned Lara’s ball into a duck. It is a ball again. Probably.

### Visit 2 (mahito_bunny)
- _hello:_
- `MAH170` **Mahito:** I gave your bunny legs. Small ones. On the inside.
- _(Lara: startled, “It looked at me!”)_
- `MAH171` **Mahito:** It looks at everyone, little one. It’s new.
- _(Lara: liked)_
- _join:_
- _(Lara: bow)_
- _(Lara: look)_
- _idle:_
- `MAH172` Shh. It’s deciding who it wants to be.
- `MAH173` Running is just falling with ideas, little one.
- `MAH174` It likes you best. I asked. It nodded.
- _thing:_
- _taps:_
- `MAH175` **Mahito:** There it goes! Freedom. It has no idea what that is.
- _(Lara: bow, “Come back!”)_
- _(Lara: pounce)_
- `MAH176` **Mahito:** Faster, little one! Its soul is mostly legs now.
- _(Lara: wave)_
- _(Lara: happy)_
- `MAH177` **Mahito:** Oh. It picked you. Hold it gently. It’s only young.
- _bye:_
- `MAH178` **Mahito:** Legs off. It says thank you. It can’t, but still.
- _(Lara: wave)_
- `MAH179` **Diary:** Mahito taught the bunny to run. It ran straight to Lara.

### About Odin, the small, calm French bulldog who lives with Lara and never changes his face
- `MAH180` Nothing to change there. That one is already finished. Hee hee.
- `MAH181` His soul is a perfect cube. I’d only spoil it.
- `MAH182` I asked his soul a question. It yawned.

### Odin begs from them
- 🔒 he gets nothing
- `MAH183` He wants my biscuit. He wants it with his whole soul.

## At Lara’s work

### Customer in the bakery (order, right, wrong, a joke; small bubble)
- _order:_
- `MAH184` Make it this shape, little one. I want it to wobble.
- `MAH185` Bread is just dough that gave up. Give me one!
- _happy:_
- `MAH186` Hee hee. You didn’t flinch once. Do it again.
- `MAH187` It had a nicer shape inside. I looked.
- _wrong:_
- `MAH188` Wrong! Ooh, look at your face. What a shape.
- `MAH189` I asked for one thing and got another. How human.
- _joke:_
- `MAH190` *squishes a bun* It had a better one inside.

### Customer in the Noodle Bar (order, right, wrong, a joke; small bubble)
- _order:_
- `MAH191` Long, soft and no bones. Just how I like it.
- `MAH192` Tie mine in a knot, little one. Surprise me.
- _happy:_
- `MAH193` Hee hee. It wriggled all the way down.
- `MAH194` So that’s comfort food. I feel… nothing! Delicious!
- _wrong:_
- `MAH195` Not mine! Ooh, let’s see what it turns into.
- `MAH196` You mixed it up. And humans cry over that? Fascinating.
- _joke:_
- `MAH197` *builds a tiny noodle man* He has your eyes.

## Card battles (short: the game goes on)

### Banter (start, they hit, they knock a card out, they are hit, lose a card, win, lose …)
- _start:_
- `MAH198` Ooh, let’s see which of your friends bends first.
- `MAH199` You brought me dolls! I’ll put them back differently.
- `MAH200` Hee hee. Your soul’s already shaking. Shall we?
- _hit:_
- `MAH201` There! I felt your soul crease.
- `MAH202` Your Daddy flinched. I love that part.
- `MAH203` Hee hee. You make such a nice sound.
- `MAH204` Hold still, little one. I’m shaping.
- _ko:_
- `MAH205` Folded! Like a napkin. Hee hee.
- `MAH206` Snip. No more strings on that one.
- `MAH207` Aww. Your doll stopped dancing.
- `MAH208` So brave. So squishy. So gone.
- _ouch:_
- `MAH209` Ooh! Do that again. Slower.
- `MAH210` Hee hee, it tickles where I’d keep feelings.
- `MAH211` You dented me. I’ll just wear it differently.
- `MAH212` So there’s a bite in that fluff.
- _lost:_
- `MAH213` Oh well. I’ll make another one.
- `MAH214` You broke my toy. Now I’m interested.
- `MAH215` Only clay with a name.
- `MAH216` Rude little paws. I was playing with that.
- _low:_
- `MAH217` I’m coming apart. How exciting. Don’t stop.
- `MAH218` Is this losing? What an ugly little shape.
- _ahead:_
- `MAH219` One more tug and you’ll come undone.
- `MAH220` Shh. Your strings are almost out, little one.
- _self:_
- `MAH221` Now I’ll play with them myself.
- `MAH222` Make room. The puppeteer wants a turn.
- _mirror:_
- `MAH223` You put strings on me? Oh, I adore you.
- `MAH224` A little me, on your side. Traitor. Hee hee.
- _win:_
- `MAH225` All your dolls, all in a heap. Pretty.
- `MAH226` You lost so nicely. I’ll remember the shape.
- `MAH227` Don’t pout. Broken is just a new shape.
- _lose:_
- `MAH228` You won. My soul went “pop”. What was that?
- `MAH229` Boo. You bent me, little one. Nobody bends me.
- `MAH230` Hee hee… no, really, how? Let me see that soul again.

### Their own rule
- 🔒 the rule: At the start of a turn, two friends of that side trade lanes.
- `MAH231` I’ll keep rearranging your friends. Mine too. Fair’s fair. Hee hee.

### Their card is played (32 letters at most)
- `MAH232` Ooh, who shall I rearrange?
- `MAH233` Hee hee. New dolls.
