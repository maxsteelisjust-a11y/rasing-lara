# Vox: every line, in the order Daddy meets them
_Made by `node tools/voice_script.mjs make`. Don’t edit this file: new lines go into docs/voices/new/ (see docs/voices/README.md). 🔒 = only to understand it, can’t be changed._

### First meeting (vox) _(trigger: {zone:lounge,prop:tv,day:5})_
- _(Vox appears: glitch)_
- _(Lara: tilt, “?!”)_
- `VOX001` **Vox:** [surprised] Bzzt! Testing, testing… oh, hello. You’re live, darling.
- `VOX002` **Vox:** Look at that face. Do you know what that’s worth?
- `VOX003` **Vox:** I’m Vox. Congratulations, you’re on Lara Live!
- `VOX004` **Vox:** Park. Tomorrow. Bring your good side. All of it.
- _(Vox: idle)_
- _(Lara: happy, “Woof woof!”)_
- _(Vox leaves)_
- `VOX005` **Diary:** Vox appeared on the lounge TV! He will be in the park from tomorrow.

## Every day

### Hello
- `VOX006` Darling! My favourite guest star. Late, but I’ll allow it.
- `VOX007` Lara Live starts in five! Smile, darling. Look expensive.
- `VOX008` There’s my ratings gold. Sit. Sparkle. Say nothing.

### Chat (Daddy taps Chat; one at random)
- `VOX009` [annoyed] Ugh, the signal’s fuzzy. Ahem. As I was saying…
- `VOX010` The audience adores you. I’ve decided they adore me more.
- `VOX011` Exclusive tip: find your light. Then never, ever share it.
- `VOX012` That radio fella? Never heard of him. Never. Ahem.
- `VOX013` Other shows? Adorable. Like a puppy reading the news.
- `VOX014` I own three hundred screens. You’re on two. Be grateful.
- `VOX015` You have real star quality. Don’t get an agent. Ever.
- `VOX016` [annoyed] Damn this static. Technical difficulties, darling. Not my fault.

### Enough chat for today
- `VOX017` No more airtime today, darling. I’m booked. Obviously.

### Gets a present they like
- `VOX018` Premium! At last, someone with taste. Shocking, darling.
- `VOX019` Exquisite. Congratulations, you’re now a series regular.
- `VOX020` Oh, that’s lovely. Give it to me again, slow motion.

### Gets an ordinary present
- `VOX021` Hm. Acceptable. We’ll fix it in the edit.
- `VOX022` A gift? Naturally. Stars get gifts. Thank you.

### Gets a present they don’t like
- `VOX023` That? Darling, I’m a star, not a pantry.
- `VOX024` Ahem. Bzzt. Cut that from the broadcast. Permanently.
- `VOX025` What the hell, darling? On live television?!

### Second present on one day
- `VOX026` One gift per episode, darling. Save it for the sequel.

### A game together starts
- `VOX027` We’re live in three, two… Sit. Paw. Howl. Don’t blink.
- `VOX028` Lara Live! Three cues, one star. Two, technically. Smile!

### Already played today
- `VOX029` One show a day, darling. Scarcity. It’s called business.

### Goodbye
- `VOX030` And that’s a wrap, darling! Do like and subscribe.
- `VOX031` Stay tuned, my dear. Same time tomorrow. Don’t be late.
- `VOX032` Off you go. Don’t you dare appear on another channel.

### Gets the treat from the bakery made just for them
- `VOX033` My own face. Edible. Darling, finally, good taste.
- `VOX034` I’m delicious. I always suspected it. Thank you.

### More chat, once they know each other better (from = hearts, needs = only if she has met them)
- `VOX035` I named a camera after you. The good one. _(from 6 hearts)_
- `VOX036` Pierrot got more applause than me. He didn’t even speak! _(needs: pierrot)_ _(from 6 hearts)_
- `VOX037` SMG4 edits in his pyjamas. I edit in silk, darling. _(needs: smg4)_ _(from 6 hearts)_
- `VOX038` That jester girl screamed on my show. Ratings doubled, darling. _(needs: pomni)_ _(from 6 hearts)_
- `VOX039` The Grinch asked me to whisper. Whisper! Me! _(needs: grinch)_ _(from 6 hearts)_

## Quests

### Quest: Thirty seconds of fame _(need: {skill:manners,level:2})_
- 🔒 hint for Daddy: Train Sit / Wait / Paw on the park mat to level 2, then talk to Vox.
- 🔒 she gets: {points:10,coins:30}
- _asks:_
- `VOX040` Darling, I need a dog who sits on cue. Prime time.
- `VOX041` Sit level 2. Don’t make me replace you.
- _at the end:_
- `VOX042` Perfect hold. Thirty seconds of pure me. And you.
- `VOX043` Your fee. Don’t spend it all on dignity.

### Quest: Numbers don’t lie _(gate: {hired:true} · need: {great:5})_
- 🔒 hint for Daddy: Give 5 customers a 3-star service at the bakery.
- 🔒 she gets: {points:10,coins:40}
- _asks:_
- `VOX044` Your bakery has ratings. Low ones. I checked, darling.
- `VOX045` Five three-star services. Live, obviously.
- _at the end:_
- `VOX046` Numbers up! I take full credit, naturally.
- `VOX047` A cut of the profits. A tiny, tiny cut.

### Quest: One viewer _(gate: {earned:true,hearts:4} · need: {serve:1,afterHours:true})_
- 🔒 hint for Daddy: After 21:00, start a shift at the bakery and serve Vox.
- 🔒 she gets: {points:10,toy:plush_vox}
- _asks:_
- `VOX048` Darling… the bakery. After closing. No cameras.
- `VOX049` Just serve me. Nobody else needs to know.
- _at the end:_
- `VOX050` My only viewer tonight was you. …Don’t print that.
- `VOX051` A plush of me. Limited edition. Yours, obviously.

### Quest: Dead air _(gate: {hearts:6} · need: {visit:lounge})_
- 🔒 hint for Daddy: Go to the lounge at home and watch Vox’s big broadcast.
- 🔒 she gets: {points:10,coins:40}
- _asks:_
- `VOX052` Tonight’s broadcast is historic, darling. Watch from your lounge.
- `VOX053` Everyone will be watching. Everyone. Probably.
- _then this scene plays:_
- `VOX054` **Vox:** Good evening, world! Tonight: me. Everywhere. All at once.
- _(“NO SIGNAL” [an awkward silence])_
- _(Lara: tilt, “?”)_
- `VOX055` **Vox:** Are we live? Who’s watching? Numbers! Somebody?!
- `VOX056` **Vox:** [shy] …One. One viewer.
- _(Lara: settle, “♥”)_
- _at the end:_
- `VOX057` [annoyed] That was a technical rehearsal. Nobody saw a damn thing.
- `VOX058` [happy] You stayed on my channel, darling. Good taste. That’s all.
- `VOX059` Come to my studio. Your name’s on the door. Under mine.

## Hearts: the friendship

### 2 hearts
- 🔒 she gets: {card:husk}
- `VOX060` Darling, you’re invited to a taping! Wear something famous.
- `VOX061` Every star needs a grumpy sidekick. Take the bartender.

### 4 hearts
- 🔒 she gets: {card:vox}
- `VOX062` Lara Live, episode one! And the star is… you. Fine.
- `VOX063` I never share top billing. Don’t make it a habit.
- `VOX064` A collector’s card. Of me. You’re welcome, darling.

### 8 hearts, scene “When the lights go off”
- _(Vox appears: celebrate)_
- `VOX065` **Vox:** And that’s our show! Goodnight, everybody!
- _(Vox: shy)_
- `VOX066` **Vox:** They always leave when the lights go off.
- `VOX067` **Vox:** [surprised] You didn’t. Is something wrong with you?
- _(Lara: settle, “♥”)_
- `VOX068` **Vox:** Don’t answer. Stay. Free of charge. I never say that.
- `VOX069` **Diary:** The lights went off, the audience left, and Lara stayed with Vox. Free of charge.

### 10 hearts, scene “Second billing” _(place: lara_live)_
- _(Vox appears: talk)_
- `VOX070` **Vox:** Ladies and gentlemen… Lara. And, fine, featuring Vox.
- _(🔒 what Daddy must do: Tap to sing! He keeps time 🎵)_
- _(Vox: surprised)_
- _(Lara: happy)_
- `VOX071` **Vox:** That’s second billing. I’ve never said that out loud.
- _(Vox: glitch)_
- `VOX072` **Vox:** Ahem. Bzzt. There’s dust in my circuits.
- `VOX073` **Diary:** Vox gave Lara the light and kept time while she howled. He was “featuring”.

### 4 hearts: gives a present (a piece for the house)
- `VOX074` Your own studio, darling. Smaller than mine. Obviously smaller.
- `VOX075` It only gets one channel. Guess which. Go on, guess.

### 6 hearts: gives a present (something to wear)
- `VOX076` An official Lara Live headset. It glows. So should you.
- `VOX077` [annoyed] It only picks up me. That’s a feature, darling.

## Out and about

### On a walk (a small bubble, passing by)
- `VOX078` A stroll! Live! Completely uncut!
- `VOX079` The signal’s lovely out here. So are you, darling.
- `VOX080` Somebody ought to film this. Me, mostly.
- `VOX081` Which is my good side? Trick question, darling.
- `VOX082` Applause for the puppy, please. Thank you, trees.
- `VOX083` Fresh air. I ordered the premium kind.

### About the training ring (small bubble)
- `VOX084` Cute track. Cameras here, here, and on me.
- `VOX085` I’d jump that. My insurance said no, darling.
- `VOX086` Bows on a fence! Finally, production value.

### What they notice about her
- _placed:_
- `VOX087` My little studio, still up! Excellent, darling. It watches you too.
- `VOX088` You gave me a corner! I’d have picked the whole house.
- _worn:_
- `VOX089` The headset, darling! Now you look sponsored. By me.
- `VOX090` I can hear you through that. You snore beautifully.
- _trick:_
- `VOX091` New trick? Save it for prime time. Now do it again.
- `VOX092` That was almost professional. I’m almost jealous. Almost, darling.
- _cup:_
- `VOX093` A cup! We’ll say I coached you. I coached you.
- `VOX094` Award-winning puppy. That goes on the poster, under my face.
- _dirty:_
- `VOX095` Oh, darling. Is that mud or a costume?
- `VOX096` Nobody film her left side. Or the right. Bath, darling.

### Teaches her a trick (show, she gets it wrong, she can do it)
- _show:_
- `VOX097` Darling. Every star needs one pose. Just one. Mine’s taken.
- `VOX098` Up! Sparkle! And hold it until they beg.
- _oops:_
- `VOX099` That’s… a rug, darling. A gorgeous rug. Again.
- _done:_
- `VOX100` [happy] THERE she is! Somebody bring me a poster!

### Sees her do a trick (mine = the one they taught; others = by trick)
- _mine:_
- `VOX101` My pose! My student! My genes, practically!
- _others:_
- _taketwo:_
- `VOX102` Two takes? I’d have it in one, darling.
- _innocent:_
- `VOX103` She’s lying. Superbly. Put her on the news.
- _puppet:_
- `VOX104` No strings visible. Good production value, darling.
- _any:_
- `VOX105` Applause! Louder! That was adequate, darling!

### She finds a keepsake of theirs: Vox, framed by Vox
- 🔒 name: Vox, framed by Vox
- 🔒 smell: It smells… shiny?
- _line:_
- `VOX106` My spare portrait, darling. There are forty. Do dust this one.

### Their own game: Lara Live
- _lines:_
- _good:_
- `VOX107` Yes! The numbers! Look at my numbers!
- `VOX108` Flawless, darling. I taught you that.
- `VOX109` Hold it… beautiful. Sell it!
- `VOX110` They’re weeping at home. I can feel it.
- _miss:_
- `VOX111` Bzzt! Technical. Technical! Keep smiling!
- `VOX112` Cut to me. CUT TO ME! Damn it.
- `VOX113` …And we’ll fix that in the edit.
- _last:_
- _1:_
- `VOX114` [annoyed] We’ll blame the weather, darling.
- _2:_
- `VOX115` Decent. For daytime.
- _3:_
- `VOX116` [happy] Record ratings! I’m a genius.

## A visit at Lara’s house

### At the door _(room: lounge)_
- `VOX117` Open up, darling! Your doorbell needs a theme song. Mine.
- `VOX118` Fully booked? I love that for you, darling. Another night!

### Visit 1 (vox_twice)
- _hello:_
- `VOX119` **Vox:** Your sofa is on in five. I’m on now.
- _(Lara: startled, “There are two of you!”)_
- `VOX120` **Vox:** Two, darling. The world can barely cope with one.
- _(Lara: liked)_
- _join:_
- _(Lara: look)_
- _idle:_
- `VOX121` He’s taller on screen. We don’t discuss it.
- `VOX122` Ahem. He’s stealing my light. He IS my light.
- `VOX123` Don’t clap for him first. I’ll hear about it.
- _thing:_
- _painted:_
- `VOX124` tv
- _taps:_
- `VOX125` **Vox on the television:** Welcome back to me! Tonight: me, live, next to me.
- _(Lara: tilt)_
- `VOX126` **Vox:** Did he just wink? That’s my wink. Bark at him, darling.
- _(Lara: annoyed)_
- _(Lara: howl, “Woof!”)_
- _(Lara: celebrate, “Woof for both!”)_
- `VOX127` **Vox:** Standing ovation! One puppy, four paws. My best ratings ever.
- _(Lara: liked)_
- _bye:_
- `VOX128` **Vox:** And we’re off air. Both of us. Goodnight, darling!
- _(Lara: wave)_
- `VOX129` **Diary:** Vox was on the TV, and also next to it. They argued.

### Visit 2 (vox_sofa_talk)
- _hello:_
- `VOX130` **Vox:** Welcome to Sofa Talk. I brought my own chair. Obviously.
- _(Lara: tilt, “Can I have a chair?”)_
- `VOX131` **Vox:** You’re the guest of honour. Stars get the good rug.
- _join:_
- _(Lara: idle)_
- _(Lara: happy)_
- _idle:_
- `VOX132` Tonight’s big question: why am I so good at this?
- `VOX133` My guest is adorable. The host is better. Moving on.
- `VOX134` Cut to me. We’re on me? Good. Stay there.
- _thing:_
- _taps:_
- `VOX135` **Vox:** That star means applause, darling. Again. With feeling.
- _(Lara: paw)_
- _(Lara: celebrate, “Yay, Vox!”)_
- `VOX136` **Vox:** Thank you! Too kind! Don’t stop, I have all hour.
- _(Lara: celebrate)_
- `VOX137` **Vox:** [shy] Fine. Some of that was for you. Most of it.
- _(Lara: shy)_
- _(Lara: happy)_
- _bye:_
- `VOX138` **Vox:** That’s our show! Same rug, another day. Bring snacks.
- _(Lara: celebrate)_
- `VOX139` **Diary:** Vox held a talk show in the lounge. Lara was the guest of honour.

### About Odin, the small, calm French bulldog who lives with Lara and never changes his face
- `VOX140` I gave him my best smile. Nothing. Is he broken, darling?
- `VOX141` Three cameras on him. Not one blink. What’s his secret?
- `VOX142` He won’t react. To ME. Turn him off and on again.

### Odin begs from them
- 🔒 he gets nothing
- `VOX143` Those eyes would sell anything, darling. No.

## At Lara’s work

### Customer in the bakery (order, right, wrong, a joke; small bubble)
- _order:_
- `VOX144` Cheapest bun, darling. Flawless. We’re live.
- `VOX145` Darling, nobody buys bread. They buy the ad.
- _happy:_
- `VOX146` Five screens out of five! You’re welcome, bakery.
- `VOX147` Now THAT sells. Mention my name.
- _wrong:_
- `VOX148` Viewers, look at this shit. Tragic. Great ratings.
- `VOX149` We’ll fix it in the edit. We always do.
- _joke:_
- `VOX150` This bite is sponsored by me. Buy me.

### Customer in the Noodle Bar (order, right, wrong, a joke; small bubble)
- _order:_
- `VOX151` Cheapest one, darling. Make it look expensive. We’re live.
- `VOX152` Dinner for me and two million viewers. This, darling.
- _happy:_
- `VOX153` THAT is primetime dinner. Applause! Somebody! Anybody!
- `VOX154` Exquisite, darling. I’ll tell them I cooked it.
- _wrong:_
- `VOX155` What the hell is this, darling? A cry for help?
- `VOX156` Wrong dinner on live television. Roll the adverts.
- _joke:_
- `VOX157` *steam on his screen* I’m not crying. It’s moisture damage.

### As a customer they change their mind or make trouble (small bubble)
- `VOX158` Viewers, FLAWLESS. Buy the mug, darlings.
- `VOX159` Live and perfect. Much like me.
- `VOX160` Live on air and THAT? Tragic, darling.
- `VOX161` Cut to adverts. Quickly. My God.

## Card battles (short: the game goes on)

### Banter (start, they hit, they knock a card out, they are hit, lose a card, win, lose …)
- _start:_
- `VOX162` Tonight, live: a puppy gets cancelled. Smile, darling.
- `VOX163` Lara versus me. I’ve already sold the replay.
- `VOX164` Welcome to the show, darling. I wrote the ending.
- _hit:_
- `VOX165` And the crowd goes wild! For me!
- `VOX166` Oh, that’s going in the trailer.
- `VOX167` Bad reviews hurt, don’t they, darling?
- `VOX168` Damn, what a shot. Replay it. Twice.
- _ko:_
- `VOX169` Your co-star’s been written out.
- `VOX170` Cancelled after one episode. Brutal.
- `VOX171` Security, remove that amateur from my stage.
- `VOX172` And we cut to… nobody. How sad.
- _ouch:_
- `VOX173` Bzzt! My screen! That’s premium glass!
- `VOX174` Who the hell approved that stunt?
- `VOX175` Ahem. Technical difficulties. Stay tuned.
- `VOX176` Not the face! It’s the entire head!
- _lost:_
- `VOX177` Fine. Only ever an extra.
- `VOX178` That contract had no nap clause.
- `VOX179` Somebody get me a new sidekick. Cheaper.
- `VOX180` We’ll recast. Nobody will notice.
- _low:_
- `VOX181` Cut the feed. Cut the damn feed!
- `VOX182` Bzzt, my ratings! Nobody look at the score!
- _ahead:_
- `VOX183` Final episode, darling. Any last sponsors?
- `VOX184` You’re trending, darling. Under “disasters”.
- _self:_
- `VOX185` Enter: the star. Hold your applause. Actually, don’t.
- `VOX186` You’re welcome. It’s me, in high definition.
- _mirror:_
- `VOX187` You can’t afford me! Who sold you that?!
- `VOX188` My own card, on a rival channel? Lawsuit.
- _win:_
- `VOX189` Aaand that’s the finale. The puppy loses. Goodnight, everybody!
- `VOX190` I win, in prime time. Do like and subscribe.
- `VOX191` Don’t cry on camera, darling. Actually, do.
- _lose:_
- `VOX192` This never aired. Delete it. DELETE it.
- `VOX193` Rigged! The puppy has better lighting!
- `VOX194` Ahem. As I was not losing… oh, shut up.

### Their own rule
- 🔒 the rule: Every round the audience picks a lane. Friends there hit 2 harder.
- `VOX195` The audience picks the hot lane. I own the audience. Allegedly.

### Their card is played (32 letters at most)
- `VOX196` And we’re live, darlings!
- `VOX197` Don’t touch that dial.
