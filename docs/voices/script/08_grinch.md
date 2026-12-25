# The Grinch: every line, in the order Daddy meets them
_Made by `node tools/voice_script.mjs make`. Don’t edit this file: new lines go into docs/voices/new/ (see docs/voices/README.md). 🔒 = only to understand it, can’t be changed._

### First meeting (grinch_job) _(trigger: {zone:park,season:christmas})_
- _(Lara: sniff, “Sniff… dog?”)_
- _(The Grinch appears: sneak)_
- _(Max appears: antlers)_
- _(Lara: tilt, “?!”)_
- `GRI001` **The Grinch:** You. Small. Quiet. Nobody suspects a cushion.
- _(The Grinch: santa)_
- `GRI002` **The Grinch:** I’m the Grinch. Criminal mastermind. That’s Max. He’s the muscle.
- _(Max: sulk)_
- `GRI003` **Max:** [sigh] …Woof.
- `GRI004` **The Grinch:** We’re taking their presents. All of them. It’s a statement.
- `GRI005` **The Grinch:** [neutral] One from each friend. Three a day. I need naps.
- `GRI006` **The Grinch:** Your disguise. You’re hired. Tell no one. Wag less.
- _(Max: celebrate)_
- _(Lara: happy, “Woof!”)_
- `GRI007` **Max:** [wag] Woof!
- 🔒 **Diary:** The Grinch hired Lara to steal every present in town. She got a Santa hat for it. Nobody will ever know. Everybody knows.

### First meeting (grinch_bench) _(trigger: {zone:park,offSeason:christmas,day:11})_
- _(The Grinch appears: sulk)_
- _(Max appears: sleepy)_
- _(Lara: sniff, “Sniff sniff… who's that?”)_
- `GRI008` **The Grinch:** Don’t look in the sack. Those are borrowed. Very borrowed.
- `GRI009` **The Grinch:** I’ll give them back. Eventually. Damn it.
- _(Max: celebrate)_
- `GRI007` **Max:** [wag] Woof!
- _(The Grinch: talk)_
- `GRI010` **The Grinch:** Max likes you. Max has terrible taste. Fine.
- `GRI011` **The Grinch:** I'm the Grinch, pup. Come by in the evening. Quietly.
- `GRI012` **Diary:** Lara found a grumpy sulker with a sack of borrowed decorations, and his dog Max picked her side.

## Every day

### Hello
- `GRI013` Oh. It’s you. The sniffing one. Wonderful.
- `GRI014` Pup. You’re early. I’m not ready. Ever.
- `GRI015` Stop wagging. Some of us are committed to misery.

### Chat (Daddy taps Chat; one at random)
- `GRI016` Too bright. Too jingly. Who approved all this joy?
- `GRI017` I’m not smiling. My face is cramping.
- `GRI018` Max likes you. Max has terrible taste. Stay anyway.
- `GRI019` Who the hell hung bells here? Show me.
- `GRI020` Fine. Sit. Quietly. Like a furry paperweight.
- `GRI021` Rain. Finally, weather that understands me.
- `GRI022` I saved you the dry spot. Don’t read into it.

### Lara is hungry
- `GRI023` Your tummy’s louder than carol singers. Feed it, pup.

### Lara is sleepy
- `GRI024` You’re drooping. Nap. I’ll growl at anyone cheerful.

### Enough chat for today
- `GRI025` That was a year’s worth of chatting. Tomorrow.

### A game together starts
- `GRI026` Nap time. Nobody jingles. Nobody even breathes festively.
- `GRI027` I’m closing my eyes. If it honks, it’s your fault.

### The game is over
- `GRI028` Hmph. That was nearly quiet.

### Already played today
- `GRI029` One nap a day. I’m not a cat.

### Gets a present they like
- `GRI030` Fine. This sits next to my pancakes. High honour.
- `GRI031` Hmph. Not terrible. Max wants half. Typical.
- `GRI032` …It’s good. Stop looking at me like that.

### Gets an ordinary present
- `GRI033` Food. I’ll allow it. No speech.
- `GRI034` Thanks. Tell anyone and I’ll deny everything.

### Gets a present they don’t like
- `GRI035` Hell no. Too sweet. Take it away.
- `GRI036` Ugh. That tastes like a damn greeting card.

### Second present on one day
- `GRI037` One gift a day, pup. I need time to be suspicious.

### Goodbye
- `GRI038` Go. Shoo. …Come back, though. Quietly.
- `GRI039` Bye, pup. Avoid cheerful people. It’s catching.
- `GRI040` Leave. Max is getting attached. Only Max.

### More chat, once they know each other better (from = hearts, needs = only if she has met them)
- `GRI041` I don’t miss you. I counted. Eleven times today. _(from 6 hearts)_
- `GRI042` Pierrot sat with me. We said nothing. Best talk ever. _(needs: pierrot)_ _(from 6 hearts)_
- `GRI043` Vox asked for an interview. I gave him a door. _(needs: vox)_ _(from 6 hearts)_
- `GRI044` That television said hello. I said no. _(needs: vox)_ _(from 6 hearts)_
- `GRI045` The nervous one apologised to my chair. I like her. _(needs: pomni)_ _(from 6 hearts)_
- `GRI046` The tall one waved. Blindfolded. At a tree. _(needs: gojo)_ _(from 6 hearts)_

## Quests

### Quest: Quiet, please _(need: {skill:manners,level:2})_
- 🔒 hint for Daddy: Train Sit / Wait / Paw on the park mat to level 2, then talk to the Grinch.
- 🔒 she gets: {points:10,coins:30}
- _asks:_
- `GRI047` Pup. I’m napping. Nobody breathes loudly. Especially you.
- `GRI048` Learn Sit / Wait / Paw to level 2. Stay still.
- _at the end:_
- `GRI049` Not a peep. Suspicious. …Well done, pup.
- `GRI050` Take this. Don’t spend it on bells.

### Quest: Something shiny _(need: {dig:2})_
- 🔒 hint for Daddy: Dig up 2 sparkly cracks in the park, then talk to the Grinch.
- 🔒 she gets: {points:10,coins:30}
- _asks:_
- `GRI051` Max’s collar is dull. A tragedy. Fix it.
- `GRI052` Dig up two sparkly spots, pup. Chop chop.
- _at the end:_
- `GRI053` Shiny. Max will pretend not to love it.
- `GRI054` Here. Don’t tell anyone I’m generous.

### Quest: Max's treat _(need: {give:biscuit})_
- 🔒 hint for Daddy: Bring the Grinch a bone biscuit (buy one at the fridge Market).
- 🔒 she gets: {points:10,toy:chewed_sock}
- _asks:_
- `GRI055` Max deserves a treat. Not me. Max. Obviously.
- `GRI056` Bring a bone biscuit. The fridge Market sells them.
- _at the end:_
- `GRI057` A biscuit! Max, look. …I never said “look”.
- `GRI058` He’s giving you his sock. It was my sock. I’m furious.

### Quest: One guest _(gate: {hearts:6} · need: {visit:grinch_ledge})_
- 🔒 hint for Daddy: Visit the Grinch on his mountain (Map).
- 🔒 she gets: {points:10,coins:40}
- _asks:_
- `GRI059` I allow one guest a year. Congratulations. It’s exhausting.
- `GRI060` My mountain. Wipe your paws. And no singing.
- _then this scene plays:_
- _(The Grinch appears: sneak)_
- _(The Grinch: annoyed)_
- _(Max appears: celebrate)_
- `GRI061` **The Grinch:** You came. Up the whole mountain. On purpose?
- _(Lara: happy, “WOOF!”)_
- `GRI062` **Max:** WOOF! [wag]
- `GRI063` **The Grinch:** I was not waiting by the door. Get in.
- _(The Grinch: sulk)_
- _(Lara: settle, “♥”)_
- _at the end:_
- `GRI064` You came. You sat. You left hair. Fine.
- `GRI065` [shy] Same guest next year. I hate paperwork.

## Hearts: the friendship

### 2 hearts
- 🔒 she gets: nothing
- `GRI066` Fine. I’m interested. A little. Don’t touch the sack.
- `GRI067` …What sack? There is no sack.

### 4 hearts
- 🔒 she gets: {card:grinch}
- `GRI068` Max likes you more than me. Disgusting. Understandable.
- `GRI069` Here. A card. Me, looking grumpy. Museum quality.

### 8 hearts, scene “It’s a hat. Or a bowl.” _(place: grinch_den)_
- _(The Grinch appears: gift)_
- _(Max appears: talk)_
- `GRI070` **The Grinch:** I made a thing. With my hands. Don’t make a face.
- _(The Grinch: annoyed)_
- `GRI071` **The Grinch:** It’s a hat. Or a bowl. It has a hole. Shut up.
- _(Lara: happy, “WOOF! ♥”)_
- _(Max: celebrate)_
- `GRI072` **The Grinch:** …You like it.
- `GRI073` **The Grinch:** [shy] What’s wrong with you?
- `GRI074` **Diary:** The Grinch made Lara a present. By hand. It is a hat, or a bowl, and it is terrible. She loves it.

### 10 hearts, scene “Two hours of cosiness” _(place: lounge)_
- _(The Grinch appears: talk)_
- _(Max appears: celebrate)_
- `GRI075` **The Grinch:** I was passing. Your house is on the way to nothing.
- _(Max: sleepy)_
- _(The Grinch: sulk)_
- _(Lara: settle, “♥”)_
- _(on the screen: “Two hours later”, Nobody has moved.)_
- `GRI076` **The Grinch:** Two hours of cosiness. I counted. I survived.
- `GRI077` **The Grinch:** [shy] Same time tomorrow. For research.
- `GRI078` **Max:** [happy sigh]
- `GRI079` **Diary:** The Grinch spent a whole evening on the sofa with Lara. On purpose. For research, he says.

## Out and about

### On a walk (a small bubble, passing by)
- `GRI080` A walk. In the open. What the hell.
- `GRI081` Smell that, pup? Fresh air. Disgusting.
- `GRI082` Max wanted out. I merely came along.
- `GRI083` Nobody singing. Acceptable. Barely.
- `GRI084` Watch your paws, pup. The ground’s cold.
- `GRI085` You’re tolerable company, pup. Don’t spread it.

### About the training ring (small bubble)
- `GRI086` Ribbons on a fence. Somebody had time. Horrible.
- `GRI087` I built a better one once. It was a trap.
- `GRI088` Jump it again, pup. I wasn’t looking. Damn it.

### What they notice about her
- _trick:_
- `GRI089` A new trick. Splendid. I clapped. Once. By accident.
- `GRI090` Do that again, pup. For Max. Max wants to see.
- _cup:_
- `GRI091` A cup. Shiny. I could’ve stolen it. I didn’t. Note that.
- `GRI092` You won? I felt something. Probably wind. …Well done.
- _dirty:_
- `GRI093` Finally, somebody as grubby as my mood. Sit here.
- `GRI094` Mud. Burrs. Whiff of swamp. You’ve never looked better, pup.

### Teaches her a trick (show, she gets it wrong, she can do it)
- _show:_
- `GRI095` You’re too cheerful, pup. It’s exhausting. Copy me.
- `GRI096` Shoulders down. Lip out. Now hate a nice thing.
- _oops:_
- `GRI097` You’re wagging. You can’t grumble with a wag, damn it.
- _done:_
- `GRI098` [happy] Hmph. That was dreadful. …Do it again.

### Sees her do a trick (mine = the one they taught; others = by trick)
- _mine:_
- `GRI099` Now that’s a proper face. Makes me almost… no.
- _others:_
- _star:_
- `GRI100` Too much sparkle. Turn it down, pup.
- _bow:_
- `GRI101` Bowing. To them? Hmph. Bow to snacks.
- _breath:_
- `GRI102` Breathing. Big deal. I do it all winter.
- _any:_
- `GRI103` Hmph. I’ve seen worse. I’ve been worse.

### She finds a keepsake of theirs: Card he didn’t keep
- 🔒 name: Card he didn’t keep
- 🔒 smell: Cinnamon. Grumpy cinnamon.
- _line:_
- `GRI104` I didn’t keep it, pup. It just stayed. For eleven damn years.
- _also:_
- _line:_
- `GRI105` Woof! [points at the paw print, very proud]

### Their own game: Absolute silence
- _lines:_
- _good:_
- `GRI106` Zzz… good… nobody… zzz.
- `GRI107` Mmh. Lovely nothing.
- `GRI108` Zzz. Finally. Silence with fur on.
- _miss:_
- `GRI109` Not. One. Jingle.
- `GRI110` I heard that. I hear EVERYTHING.
- `GRI111` Max! …Oh. The cushion. Shh.
- _last:_
- _1:_
- `GRI112` [annoyed] I slept four seconds. One was nice.
- _2:_
- `GRI113` Adequate. I only dreamed of one goose.
- _3:_
- `GRI114` [shy] Best nap all year. Don’t clap. DON’T clap.

## A visit at Lara’s house

### At the door _(room: kitchen)_
- `GRI115` Max wanted to come. I’m only here to reach the handle.
- `GRI116` No? Splendid. My favourite word. Come on, Max.

### Visit 1 (grinch_tea)
- _hello:_
- `GRI117` **The Grinch:** It’s warm. It’s tidy. I hate it here. Tea?
- `GRI118` **Max:** Woof! [wag]
- _(Lara: laugh)_
- _(Lara: happy, “You brought tea!”)_
- _join:_
- _(Lara: happy)_
- _idle:_
- `GRI119` Smells like happiness. You should get that looked at.
- `GRI120` Nobody’s shouting. How does anyone relax in here?
- _line:_
- `GRI121` *sniff sniff* …Woof!
- `GRI122` Max, stop wagging. We’re suffering. Look like it.
- _thing:_
- _taps:_
- _(Lara: sniff)_
- `GRI123` **The Grinch:** It’s nettle. Bitter. It reminds me of me.
- _(Lara: lap)_
- `GRI124` **The Grinch:** You finished it? Nobody finishes it. …There’s more. Sit.
- _(Lara: liked)_
- `GRI125` **Max:** Woof woof! [wag]
- _(Lara: laugh)_
- `GRI126` **The Grinch:** I’m not smiling, pup. It’s the steam.
- _(Lara: laugh)_
- _(Lara: celebrate)_
- _bye:_
- `GRI127` **The Grinch:** Well. That was unbearable. We’ll come again.
- `GRI128` **Max:** Woof!
- _(Lara: laugh)_
- `GRI129` **Diary:** The Grinch complained about the cosy kitchen for an hour. He had brought tea.

### Visit 2 (grinch_bell)
- _hello:_
- `GRI130` **The Grinch:** I found this bell. It’s under arrest. Nobody rings it.
- _(Lara: tilt, “Can I ring it?”)_
- `GRI131` **The Grinch:** No.
- _(Lara: annoyed)_
- `GRI132` **Max:** [head tilt]
- _(Lara: surprised)_
- _join:_
- _(Lara: look)_
- _idle:_
- `GRI133` It’s looking at me. Smugly. Bells do that.
- `GRI134` Your window’s cheerful. I’ve written it a letter.
- _line:_
- `GRI135` *sniff sniff* Woof.
- `GRI136` Max, guard the bell. Max. Don’t lick the bell.
- _thing:_
- _taps:_
- _(Lara: paw, “Ding!”)_
- `GRI137` **The Grinch:** Who the hell rang that? You? …With the little paw?
- _(Lara: annoyed)_
- `GRI138` **Max:** Woof! [wag] [wag]
- _(Lara: laugh)_
- `GRI139` **The Grinch:** Max! You too? Betrayal. In a warm kitchen. Wonderful.
- `GRI140` **The Grinch:** Give it here. One ring. To check it’s broken.
- `GRI141` **The Grinch:** …Again.
- _(Lara: laugh)_
- _(Lara: celebrate)_
- _bye:_
- `GRI142` **The Grinch:** The bell stays with me. For everyone’s safety. Come, Max.
- `GRI128` **Max:** Woof!
- _(Lara: laugh)_
- `GRI143` **Diary:** The Grinch arrested a bell. He was seen ringing it.

### About Odin, the small, calm French bulldog who lives with Lara and never changes his face
- `GRI144` That one doesn’t smile. Finally. Somebody with standards.
- `GRI145` We looked at each other for ten minutes. Best talk all year.
- `GRI146` No tail wagging. No singing. I like him. Damn it.

### Odin begs from them
- 🔒 he gets nothing
- `GRI147` My onion. Mine. Look somewhere else, you furry little judge.

## At Lara’s work

## Card battles (short: the game goes on)

### Banter (start, they hit, they knock a card out, they are hit, lose a card, win, lose …)
- _start:_
- `GRI148` I borrowed a deck. From everybody. They haven’t noticed.
- `GRI149` Quiet battle, please. No cheering. Especially from the Daddy.
- `GRI150` Max and me versus you, pup. He’s on my side. Allegedly.
- _hit:_
- `GRI151` There. Cold as my soup.
- `GRI152` Did that hurt? Good. Wait. How much?
- `GRI153` Take that. And stop wagging while I’m winning.
- `GRI154` I practised on a snowman. He cried too.
- _ko:_
- `GRI155` One less cheerful face. Progress.
- `GRI156` Shh. It’s asleep. Finally, some quiet.
- `GRI157` Into the sack with that one.
- `GRI158` Down it goes. Nobody sing about it.
- _ouch:_
- `GRI159` Ow. My good side. I only had one.
- `GRI160` What the hell was that? Fluff with knuckles?
- `GRI161` That was personal. I respect it. I hate it.
- `GRI162` Max! You’re supposed to bark BEFORE that happens!
- _lost:_
- `GRI163` Fine. It smiled too much anyway.
- `GRI164` Hey! I stole that one fair and square!
- `GRI165` There goes my favourite. I have no favourites.
- `GRI166` Rude. I was nearly not hating that one.
- _low:_
- `GRI167` I’m not losing. I’m hibernating.
- `GRI168` Max, get the sled. Quietly. We were never here.
- _ahead:_
- `GRI169` Give up, pup. Go home. Get warm. Not because I care.
- `GRI170` Nearly done. Don’t cry. It echoes.
- _self:_
- `GRI171` Me. In person. Try to contain your joy.
- `GRI172` Fine. I’ll do it myself. Like every year.
- _mirror:_
- `GRI173` Whose side am I on? Traitor. Handsome traitor.
- `GRI174` You stole ME? …I’m weirdly proud.
- _win:_
- `GRI175` I win. No songs, please.
- `GRI176` Victory. It feels warm. I should see somebody about that.
- `GRI177` I won, pup. You may sulk beside me.
- _lose:_
- `GRI178` You won. Take your joy and go.
- `GRI179` Beaten by a cushion. Nobody writes this down.
- `GRI180` Good game. I said nothing. Max, did I say something?

### Their own rule
- 🔒 the rule: Nobody can heal. Cards that only heal do nothing.
- `GRI181` No healing. No hugs. No get-well cards. My cave, my rules.

### Their card is played (32 letters at most)
- `GRI182` Fine. I’m here. Happy?
- `GRI183` Keep the damn jingling down.
