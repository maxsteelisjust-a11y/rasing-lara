# Jax: every line, in the order Daddy meets them
_Made by `node tools/voice_script.mjs make`. Don’t edit this file: new lines go into docs/voices/new/ (see docs/voices/README.md). 🔒 = only to understand it, can’t be changed._

## Every day

### Hello
- `JAX001` Look what crawled in. Hey, fluffball.
- `JAX002` Oh. You. I wasn’t waiting. I was standing. Nearby.
- `JAX003` Perfect, a witness. You saw nothing. Obviously.
- `JAX004` Fluffball! Hold this. Don’t ask what’s inside.

### Chat (Daddy taps Chat; one at random)
- `JAX005` Heh. Nice fur. Did it come with instructions?
- `JAX006` Relax, I’m a pain in the ass, not a monster.
- `JAX007` I glued a coin to the floor. Pomni’s on minute eight.
- `JAX008` I swapped the treat jars. Don’t look at the carrot one.
- `JAX009` Pierrot stares at me. Constantly. Come get your mime.
- `JAX010` The roof’s the best seat. Nobody looks up. Idiots.
- `JAX011` You’re the only one here who isn’t annoying. Yet.
- `JAX012` I didn’t save you a seat. It’s just empty. Shut up.
- `JAX013` Pranked the ringmaster. He loved it. Ruined my whole day.

### Lara is hungry
- `JAX014` Your stomach sounds like a dying trumpet. Go eat, fluffball.

### Lara is sleepy
- `JAX015` You look like a melted marshmallow. Nap. I probably won’t doodle.

### Enough chat for today
- `JAX016` That’s a full day’s worth of me. Shoo. Tomorrow.

### Gets a present they like
- `JAX017` Huh. Not garbage. Don’t look so proud.
- `JAX018` Heh. You actually paid attention. Gross. …Thanks.
- `JAX019` Okay, that’s good. Damn. You’re good at this.

### Gets an ordinary present
- `JAX020` Meh. I’ll eat it. Not thanking you. …Thanks.
- `JAX021` Free food. My favourite flavour.

### Gets a present they don’t like
- `JAX022` Milk? What am I, a kitten? Pass.
- `JAX023` Seriously? Lucky you’re cute, or this goes on Pomni.

### Second present on one day
- `JAX024` One a day, dummy. Fine, you’re keen. Tomorrow.

### Goodbye
- `JAX025` Later, fluffball. Don’t miss me. Or do.
- `JAX026` Yeah, yeah, bye. Close the flap. Not that I care.
- `JAX027` Off you go. Check your tail later. No reason.

### Gets the treat from the bakery made just for them
- `JAX028` A burger bun. For old times. I hated old times.
- `JAX029` Heh. Who told you? …Shut up. Thanks, fluffball.

### More chat, once they know each other better (from = hearts, needs = only if she has met them)
- `JAX030` I told Pomni you’re my dog now. She cried. Win. _(from 6 hearts)_
- `JAX031` Me and Mahito swapped every sock in town. Not yours. _(needs: mahito)_ _(from 6 hearts)_
- `JAX032` I kept your spot warm. With my foot. Shut up. _(from 6 hearts)_
- `JAX033` I swapped SMG4’s script for a pizza menu. Better film. _(needs: smg4)_ _(from 6 hearts)_
- `JAX034` The Grinch called me a nuisance. Nicest thing all week. _(needs: grinch)_ _(from 6 hearts)_

## Quests

### Quest: Snack run _(need: {give:bone})_
- 🔒 hint for Daddy: Bring Jax a Chew bone (buy one at the fridge Market).
- 🔒 she gets: {points:10,toy:plush_duo}
- _asks:_
- `JAX035` Fluffball. I need a chew bone. For a thing. Legal.
- `JAX036` The fridge Market. Chop chop. …Please. Don’t make it weird.
- _at the end:_
- `JAX037` Heh. Not bad. Mine now. Touch it and regret it.
- `JAX038` Also, a plush of me and Pomni. She made it. Whatever.

### Quest: Employee of the month _(gate: {earned:true} · need: {serve:1,right:true,flawless:true})_
- 🔒 hint for Daddy: Serve Jax at the bakery (12:00–16:00): right tray, no wrong taps.
- 🔒 she gets: {points:10,recipe:pizza}
- _asks:_
- `JAX039` I’m gonna swap your labels. For science.
- `JAX040` Serve me right first try. I dare you, fluffball.
- _at the end:_
- `JAX041` First try? Ugh, disgusting. Employee of the month.
- `JAX042` Pizza recipe. Stole it. Don’t ask from who.

### Quest: Not a rescue _(gate: {hearts:6,met:pomni} · need: {visit:circus_lantern_lane})_
- 🔒 hint for Daddy: Look for Pomni in Lantern Lane, on the way to the circus.
- 🔒 she gets: {points:10,coins:40}
- _asks:_
- `JAX043` So Pomni’s hiding. Prank went a bit… whatever.
- `JAX044` Lantern Lane. I’m not worried. I’m bored. Move.
- _then this scene plays:_
- _(Pomni appears: shy)_
- _(Pomni shows 💧 🔔 ❓)_
- _(Lara: settle, “♥”)_
- _(Jax appears: idle)_
- _(bell appears)_
- `JAX045` **Jax:** Found this. In the trash. Where I left it. Safely.
- _(Pomni: surprised)_
- `JAX046` **Pomni:** Is that… an apology?
- _(Jax: sulk)_
- `JAX047` **Jax:** Hell no. It’s a bell. Idiot.
- _(Pomni: celebrate)_
- _(Lara: happy, “Woof!”)_
- _(Jax: shy)_
- _at the end:_
- `JAX048` [annoyed] You tell anyone, fluffball, and I glue your bowl shut.
- `JAX049` [shy] …She okay? I don’t care. Just asking.

### Quest: Somebody’s crooked hurdle _(gate: {hearts:6,met:pomni} · need: {visit:park})_
- 🔒 hint for Daddy: Look at the training ring in the park.
- 🔒 she gets: {points:10,coins:40}
- _asks:_
- `JAX050` That hurdle in the park? Crooked. Embarrassing. Not my problem.
- `JAX051` Go look at it, fluffball. Don’t bring friends.
- _then this scene plays:_
- _(Jax appears: prank)_
- _(cones appears)_
- _(Lara: tilt, “?”)_
- _(Jax: surprised)_
- `JAX052` **Jax:** Shit. You’re early. I’m stealing it. Obviously.
- _(Jax: idle)_
- `JAX053` **Jax:** It leaned. It annoyed me. So now it doesn’t.
- `JAX054` **Jax:** And the grass is softer. Moles. Must’ve been moles.
- _(Lara: happy)_
- _(Lara: celebrate, “Boing! So soft!”)_
- _(Jax: shy)_
- _(Lara: pet, “♥”)_
- _(Jax: sulk)_
- `JAX055` **Jax:** Four pillows. Not that I counted. Get off my foot.
- _at the end:_
- `JAX056` Tell Pomni and I’ll saw it in half. Slowly.
- `JAX057` [shy] …Land on the soft side, idiot.

## Hearts: the friendship

### 2 hearts
- 🔒 she gets: nothing
- `JAX058` Stop sniffing my shoes, fluffball. They’re new.
- `JAX059` …Fine. One sniff. You’re lucky I’m bored.

### 4 hearts
- 🔒 she gets: {card:jax}
- `JAX060` Here. A card. It’s me. Obviously the cool one.
- `JAX061` Don’t make it weird. Pomni drew the hat. Not me.
- `JAX062` …You can stick around. That’s all you get.

### 8 hearts, scene “One minute”
- _(Jax appears: idle)_
- _(Lara: pet, “♥”)_
- _(Jax: surprised)_
- `JAX063` **Jax:** What are you doing. Stop that. That’s leaning.
- _(Jax: shy)_
- `JAX064` **Jax:** …Nobody’s looking. You’ve got one minute.
- _(Lara: settle)_
- `JAX065` **Diary:** Lara leaned on Jax. He froze. Nobody was looking, so she got one minute.

### 10 hearts, scene “There. Gross.”
- _(Jax appears: shy)_
- `JAX066` **Jax:** Okay. You’re my favourite fluffball. There. Gross.
- _(Lara: celebrate, “Woof!”)_
- _(Jax: talk)_
- `JAX067` **Jax:** Tell anyone and I’ll deny it. And cry. And sue.
- _(Jax: pet)_
- _(Lara: pet, “♥”)_
- _(Jax: idle)_
- _(Jax: wave)_
- _(Jax leaves)_
- `JAX068` **Diary:** Jax said it out loud: Lara is his favourite fluffball. He will deny it.

### 4 hearts: gives a present (a piece for the house)
- `JAX069` Got you a crate. Don’t open it. …You opened it. Heh.
- `JAX070` A carrot on a spring. Peak comedy. You’re welcome, fluffball.

### 6 hearts: gives a present (something to wear)
- `JAX071` Here. Ears. Yours are a disaster, so I brought spares.
- `JAX072` [annoyed] No, we don’t match. Shut up. …Looks good, damn it.

## Out and about

### On a walk (a small bubble, passing by)
- `JAX073` Walking. The sport of quitters. Heh.
- `JAX074` Hey, fluffball. Haven’t tripped today? Shame.
- `JAX075` I hid something here. Or didn’t. Relax.
- `JAX076` You again. Fine. Good. Whatever.
- `JAX077` Nice fur, fluffball. Don’t make it weird.
- `JAX078` If anyone asks, that was already broken.

### About the training ring (small bubble)
- `JAX079` I moved one cone. Guess which. Sleep well.
- `JAX080` Poles. For weaving. Or for blaming on Pomni.
- `JAX081` Do the tunnel again, fluffball. You looked like a sock.

### What they notice about her
- _placed:_
- `JAX082` You kept my crate? You’ve got taste. Terrible, but taste.
- `JAX083` Anyone open my crate yet? Don’t tell me. …Tell me.
- _worn:_
- `JAX084` Nice ears. Who gave you those? Genius, whoever he is.
- `JAX085` Ugh, you look like me. Lucky you, fluffball.
- _trick:_
- `JAX086` New trick? Cute. Teach me one that annoys Pomni.
- `JAX087` Okay, that was decent. I’ll deny I ever said it.
- _cup:_
- `JAX088` You won a cup. Any money in it? No? Damn.
- `JAX089` Heh. My fluffball’s a champion. Not mine. A fluffball. Generally.
- _dirty:_
- `JAX090` Wow. You look like I did something. I didn’t. Respect.
- `JAX091` You stink, fluffball. I’m impressed. Go have a bath.

### Teaches her a trick (show, she gets it wrong, she can do it)
- _show:_
- `JAX092` Okay, fluffball. Most useful trick there is. Watch my face.
- `JAX093` See that? Nothing. Pure nothing. A vase could be falling.
- _oops:_
- `JAX094` No. Never confess. What the hell are they teaching you?
- _done:_
- `JAX095` [happy] Perfect. I’d believe you. I’d blame me.

### Sees her do a trick (mine = the one they taught; others = by trick)
- _mine:_
- `JAX096` Ha. Nobody taught her that. Nobody. Look at my face.
- _others:_
- _breath:_
- `JAX097` Aw, Pomni’s panic trick. Cute. Heh.
- _star:_
- `JAX098` Great pose. Shame about the TV who invented it.
- _bow:_
- `JAX099` Careful, fluffball. Bow that low, somebody pushes.
- _any:_
- `JAX100` Seen better. Not from a dog. Shut up.

### She finds a keepsake of theirs: Daddy’s missing spoon
- 🔒 name: Daddy’s missing spoon
- 🔒 smell: Hey! That’s OUR kitchen!
- _line:_
- `JAX101` Daddy’s spoon? Never seen it. Those aren’t my teeth marks. Probably.

## A visit at Lara’s house

### At the door _(room: bathroom)_
- `JAX102` Open up, fluffball. It’s the plumber. Obviously it’s me.
- `JAX103` Ha! Left on the doormat. Respect. Later, fluffball.

### Visit 1 (jax_lid)
- _hello:_
- `JAX104` **Jax:** Occupied. Obviously. Go in the garden, fluffball.
- _(Lara: howl, “That’s MY seat!”)_
- `JAX105` **Jax:** Don’t see your name on it. I looked. Twice.
- _join:_
- _(Lara: look)_
- _idle:_
- `JAX106` Best chair in the house. Don’t tell the sofa.
- `JAX107` I’m thinking. This is where people do it. Apparently.
- `JAX108` You’re staring. Take a number, like everybody else.
- _thing:_
- _taps:_
- _(Lara: sniff)_
- `JAX109` **Jax:** That’s Gerald. He’s next in line.
- _(Lara: startled, “It honked!”)_
- `JAX110` **Jax:** You squeezed him? He was about to tell me something.
- _(Lara: surprised)_
- `JAX111` **Jax:** He likes you. He hates everyone. …Yeah, me too. Shut up.
- _(Lara: happy)_
- _way:_
- _line:_
- `JAX112` Fine! Damn. I’m up, I’m up. It was just getting warm.
- _idle:_
- `JAX113` You took my seat. Fine. It was yours. Technically.
- `JAX114` I’m not looking. Nobody’s looking. Gerald, turn around.
- _bye:_
- `JAX115` **Jax:** Lid’s warm. You’re welcome. That’s my good deed done.
- _(Lara: bye)_
- `JAX116` **Diary:** Jax sat on the toilet lid for an hour. He called it thinking.

### Visit 2 (jax_shampoo)
- _hello:_
- `JAX117` **Jax:** I touched nothing. Especially not the shampoo. Don’t check it.
- _(Lara: tilt, “What did you do?!”)_
- `JAX118` **Jax:** Me? I’m hurt. Go on. Check it.
- _join:_
- _(Lara: look)_
- _idle:_
- `JAX119` Why’s everything purple in here? Feels like a family reunion.
- `JAX120` Go on. Wash. What’s the worst that could happen?
- `JAX121` I’ve never been this innocent. It’s boring as hell.
- _thing:_
- _taps:_
- _(Lara: sniff)_
- `JAX122` **Jax:** Ha! It foams! …It’s supposed to do that. Never mind.
- _(Lara: laugh)_
- `JAX123` **Jax:** I swapped it. With the same shampoo. Think about it.
- _(Lara: tilt, “Huh?”)_
- _(Lara: shake)_
- `JAX124` **Jax:** You smell nice. The BOTTLE. I meant the bottle.
- _(Lara: shy)_
- _way:_
- _line:_
- `JAX125` Nope. Nope. Turning round. I was never here.
- _idle:_
- `JAX126` All done? Good. I was humming. Loudly.
- `JAX127` I heard nothing. You’re welcome, fluffball.
- _bye:_
- `JAX128` **Jax:** It was just shampoo. All of it. I’m losing my touch.
- _(Lara: bye)_
- `JAX129` **Diary:** Jax swapped the shampoo with the same shampoo. He is very proud.

### About Odin, the small, calm French bulldog who lives with Lara and never changes his face
- `JAX130` I had a prank ready. He’s staring. …Fine. No prank.
- `JAX131` Stop looking at me like that. I didn’t do anything. Yet.
- `JAX132` He knows. How the hell does he know?

### Odin begs from them
- 🔒 he gets nothing
- `JAX133` There’s no dog here. I see no dog. Lalala.

## At Lara’s work

### Customer in the bakery (order, right, wrong, a joke; small bubble)
- _order:_
- `JAX134` This one, fluffball. Don’t screw it up. Or do.
- `JAX135` I’d like to speak to the dog in charge.
- _happy:_
- `JAX136` Huh. Edible. I’m honestly kinda disappointed.
- `JAX137` Terrible service. Same time tomorrow.
- _wrong:_
- `JAX138` HA! You idiot. Do that again, that was beautiful.
- `JAX139` Wow. Wrong. You’re my favourite employee.
- _joke:_
- `JAX140` *swaps the salt and sugar labels* I saw nothing.

### Customer in the Noodle Bar (order, right, wrong, a joke; small bubble)
- _order:_
- `JAX141` This one, fluffball. Is dog hair extra, or free?
- `JAX142` I’m a paying customer. Allegedly. That one.
- _happy:_
- `JAX143` Damn, it’s good. Now I can’t complain. Thanks a lot.
- `JAX144` Not bad, fluffball. I’ll only prank one table.
- _wrong:_
- `JAX145` HA! Whose dinner is this? Don’t tell them. I’m eating.
- `JAX146` Wrong one. Chaos with sauce. I love it here.
- _joke:_
- `JAX147` *blows bubbles in the broth, holding eye contact*

### As a customer they change their mind or make trouble (small bubble)
- `JAX148` I fixed your labels, fluffball. You’re welcome.
- `JAX149` New name tags. Totally accurate. Mostly. No.

## Card battles (short: the game goes on)

### Banter (start, they hit, they knock a card out, they are hit, lose a card, win, lose …)
- _start:_
- `JAX150` Oh good, something fluffy to throw cards at.
- `JAX151` Loser gets my chores. I don’t do chores. Still.
- `JAX152` I already looked at your hand. Kidding. Probably.
- _hit:_
- `JAX153` Heh. Did your fur just say “oof”?
- `JAX154` Oops. No, wait. The other thing. Ha.
- `JAX155` Go cry to Daddy. He picked the cards.
- `JAX156` That’s gonna leave a dent in your pride, fluffball.
- _ko:_
- `JAX157` Aaand that’s furniture now.
- `JAX158` Timber! Somebody sweep that up.
- `JAX159` Was that one important? Looked cheap.
- `JAX160` Bye, dummy. Mind the exit. There isn’t one.
- _ouch:_
- `JAX161` Hey! Not the overalls, you idiot.
- `JAX162` Okay, ow. Who gave the marshmallow a fist?
- `JAX163` Lucky shot. Don’t wag about it.
- `JAX164` Son of a… nice hit. Shut up.
- _lost:_
- `JAX165` Whatever. I was bored of that one.
- `JAX166` Owed me money anyway.
- `JAX167` Great. Now I have to do things myself.
- `JAX168` You broke it, you bought it, fluffball.
- _low:_
- `JAX169` I’m not losing. I’m being ironic.
- `JAX170` Pomni, if you’re watching this, no you’re not.
- _ahead:_
- `JAX171` You’re one sneeze from the floor, fluffball.
- `JAX172` Want a tissue? I’ve got one. It’s a prank tissue.
- _self:_
- `JAX173` Fine, I’ll do it myself. Watch and weep.
- `JAX174` Make way for the only good card here.
- _mirror:_
- `JAX175` Hey, that guy’s gorgeous. Wait. Traitor.
- `JAX176` You’re using me? I’m a pain in the ass. Enjoy.
- _win:_
- `JAX177` Get wrecked, fluffball. Affectionately. No, not affectionately.
- `JAX178` I’d say good game, but I was there.
- `JAX179` Aww, sad ears. That’s going on my wall.
- _lose:_
- `JAX180` You cheated. I know, because I cheated harder.
- `JAX181` I let you win. Ask anyone. Don’t ask Pomni.
- `JAX182` Shit. Beaten by a slipper with legs.

### Their own rule
- 🔒 the rule: Jax steals a card from Lara’s hand, once. After that Lara may steal one too, once.
- `JAX183` Rules? Sure. Rule one: hold your cards tight, fluffball.

### Their card is played (32 letters at most)
- `JAX184` Miss me? Don’t answer.
- `JAX185` Heh. Somebody’s tripping today.
