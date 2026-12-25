# The circus: “One little star” and the little moments
_Made by `node tools/voice_script.mjs make`. Don’t edit this file: new lines go into docs/voices/new/ (see docs/voices/README.md). 🔒 = only to understand it, can’t be changed._

## Scene 1: Ticket, please _(needs: {})_

### Part 1 _(place: circus_gate)_
- 🔒 hint: Somebody stands by the ticket booth at the circus now. Go and show him Lara.
- _(The Ticket Master appears: idle)_
- _(Lara: look)_
- _(The Ticket Master: offer)_
- `CIR001` **The Ticket Master:** Ticket, please.
- _(Lara holds up: flyer)_
- _(gives flyer to The Ticket Master)_
- _(The Ticket Master: hush)_
- `CIR002` **The Ticket Master:** This flyer has been bitten.
- `CIR003` **The Ticket Master:** *turns it over* By a goose.
- `CIR004` **The Ticket Master:** [annoyed] *sighs* We know the goose.
- _(only (if: flyers))_
- `CIR005` **The Ticket Master:** [surprised] So you’re the one who brought them back. All four.
- `CIR006` **The Ticket Master:** I’d written them off.
- _(only (if: noFlyers))_
- `CIR007` **The Ticket Master:** There were four of these, once.
- `CIR008` **The Ticket Master:** [annoyed] I keep an empty folder for them.
- _(The Ticket Master: annoyed)_
- `CIR009` **The Ticket Master:** [annoyed] Still. Rule thirty-one. No dogs.
- _(Lara: idle)_
- _(The Ticket Master: surprised)_
- `CIR010` **The Ticket Master:** [surprised] …She’s sitting very nicely.
- `CIR011` **The Ticket Master:** *turns a page* Nobody here sits nicely.
- _(The Ticket Master: hush)_
- `CIR012` **The Ticket Master:** Rule thirty-one, a. One dog. This one.
- _(Lara: lap, “Slurp!”)_
- _(The Ticket Master: surprised)_
- `CIR013` **The Ticket Master:** [surprised] That was permanent ink, miss.
- `CIR014` **The Ticket Master:** So was the ticket.
- _(a voice out of nowhere: “Who is it?”)_
- _(The Ticket Master: hush)_
- `CIR015` **The Ticket Master:** Nobody, sir.
- _(Lara: happy, “Woof!”)_
- _(The Ticket Master: offer)_
- `CIR016` **The Ticket Master:** [happy] *holds the curtain open for her*
- `CIR017` **Diary:** The Ticket Master made Lara a ticket of her own. There was a rule against dogs. There is a new rule now.

## Scene 2: The headline _(needs: {quest:pierrot_friend,apart:1})_

### Part 1 _(place: circus_stage)_
- 🔒 hint: There is a light on at the circus stage. Look for the “!”.
- _(Lara: bow)_
- _(Lara: celebrate, “Ta-da!”)_
- _(a voice out of nowhere: “…clap.    …clap.”)_
- _(Lara: startled, “?!”)_
- _(The Jester appears: clap)_
- `CIR018` **The Jester:** Little act. Again.
- _(Lara: celebrate, “Ta-daaa!”)_
- _(The Jester: idle)_
- `CIR019` **The Jester:** [happy] Hm. You’re the headline now.
- _(The Ticket Master appears: idle)_
- `CIR020` **The Ticket Master:** Pierrot is the headline, sir.
- `CIR021` **The Ticket Master:** It’s on the poster. In colour.
- `CIR022` **The Jester:** Then colour another.
- _(The Ticket Master: offer)_
- _(Lara: look, “!”)_
- _(Pierrot appears: surprised)_
- _(Pierrot: wave)_
- `CIR023` **Pierrot:** *claps for you. Bows. Bows again. Stays down a little long* 👏
- _(Pierrot: sulk)_
- `CIR024` **Pierrot:** *folds his old poster very, very small* 📄
- _(Pierrot leaves)_
- `CIR025` **The Jester:** [staff] Ooh. He’s sulking.
- `CIR026` **The Jester:** [annoyed] Pierrot doesn’t sulk.
- _(The Ticket Master: hush)_
- `CIR027` **The Ticket Master:** He’s behind the curtain, sir.
- _(The Jester: annoyed)_
- `CIR028` **The Jester:** [annoyed] Then the curtain is sulking.
- _(Lara: tilt, “…”)_
- `CIR029` **Diary:** The Jester made Lara his headline act. Pierrot clapped, and folded up his old poster very, very small.

## Scene 3: The missing staff _(needs: {apart:1})_

### Part 1 _(place: circus_stage)_
- 🔒 hint: The Jester is very quiet today. Look for the “!” on the circus stage.
- _(The Jester appears: noStaff)_
- _(The Ticket Master appears: idle)_
- _(Pierrot appears: shy)_
- `CIR030` **The Jester:** My staff is gone.
- `CIR031` **The Jester:** [annoyed] Nobody laugh. I can’t do the voice without it.
- _(The Ticket Master: offer)_
- `CIR032` **The Ticket Master:** Last seen 21:40, sir. One clue.
- _(The Ticket Master holds up: forage_feather)_
- `CIR033` **The Jester:** [annoyed] The goose.
- _(Pierrot: wave)_
- `CIR034` **Pierrot:** *nods. Nods harder. Mimes a very big goose* 🪿
- _(The Ticket Master: hush)_
- `CIR035` **The Ticket Master:** How thorough.
- _(Lara: sniff, “Sniff…”)_

### Part 2 _(place: circus_gate)_
- 🔒 hint: The Jester’s staff is missing. Ask at the Tent Gate who saw it.
- _(The Ticket Master appears: idle)_
- _(Pomni appears: shy (if: pomni))_
- _(Jax appears: idle (if: jax))_
- _(🔒 what Daddy must do: Ask everybody! Tap whoever has a ❓)_
- `CIR036` **Pomni:** [surprised] I saw the staff. Somebody tucked it under something. There was a flower right next to it.
- `CIR037` **Pomni:** [annoyed] No, I didn’t stick around to ask who. It’s a stick that talks. I ran.
- `CIR038` **Jax:** Somebody stole the Jester’s staff? Damn. I had dibs.
- `CIR039` **Jax:** Heard somebody humming it a lullaby. You know, to get the stick to shut up. Lemme know if it works.
- `CIR040` **The Ticket Master:** *looks at Pierrot’s trunk. Then at the ceiling*
- `CIR041` **The Ticket Master:** I saw nothing, miss. I wrote it down.
- _(goose appears: steal)_
- _(Lara: look)_
- _(“HONK.” [not him this time])_
- _(goose leaves)_
- _(Lara: tilt, “Hm…”)_

### Part 3 _(place: circus_stage)_
- 🔒 hint: Lara has a scent: flowers, from the trunk on the circus stage.
- _(🔒 what Daddy must do: She has the scent! Tap each paw print 🐾)_
- _(Lara: startled, “!!”)_
- _(Pierrot appears: surprised)_
- _(Lara: look)_
- _(Pierrot: sulk)_
- `CIR042` **Pierrot:** It was not the goose.
- `CIR043` **Pierrot:** He took my poster.
- `CIR044` **Pierrot:** So I took his friend.
- _(Lara: paw)_
- _(Pierrot: shy)_
- `CIR045` **Pierrot:** *looks at the pillow*
- `CIR046` **Pierrot:** [shy] I was going to give him back. …He had not finished his nap.
- _(Daddy chooses: “I’ll say we found it.”)_
- _(Lara: happy, “Woof.”)_
- _(The Jester appears: noStaff)_
- _(Pierrot: idle)_
- _(The Jester: surprised)_
- `CIR047` **The Jester:** Found it. In a blanket. With a pillow.
- _(The Jester: idle)_
- `CIR048` **The Jester:** *looks at Pierrot for a long time*
- `CIR049` **The Jester:** [happy] Careless of it.
- _(Pierrot: shy)_
- _(Daddy chooses: “Tell him. We’ll come with you.”)_
- _(Lara: happy, “Woof.”)_
- _(The Jester appears: noStaff)_
- _(Pierrot: shy)_
- `CIR050` **Pierrot:** *points at himself. Very slowly. With one finger* 🎭
- _(The Jester: surprised)_
- `CIR051` **The Jester:** [surprised] …
- `CIR052` **The Jester:** You gave it a pillow.
- `CIR053` **Pierrot:** *hugs himself, shivers, straightens the pillow* 🥶
- _(The Jester: idle)_
- `CIR054` **The Jester:** …It does get cold up there.
- `CIR055` **The Jester:** [staff] I had a lovely time.
- _(The Jester: annoyed)_
- _(Lara: celebrate)_
- `CIR056` **Diary:** The Jester’s staff was gone. Lara found it in bed, with a flower and a very small pillow. It wasn’t the goose.

## Scene 4: One little star _(needs: {apart:1,hours:[17,23]})_

### Part 1 _(place: circus_stage)_
- 🔒 hint: Tonight is the night at the circus. Be on the stage between 17:00 and 23:00.
- _(The Jester appears: bow)_
- _(The Ticket Master appears: idle)_
- `CIR057` **The Jester:** [happy] Tonight: the headline! Small. Furry. Mine.
- _(The Ticket Master: offer)_
- `CIR058` **The Ticket Master:** Ours, sir. It’s in the contract.
- _(The Jester: clap)_
- _(Lara: look)_
- _(Lara: tilt, “…?”)_
- _(Pierrot appears: surprised)_
- _(Lara: happy, “Woof!”)_
- _(The Jester: idle)_
- _(Pierrot: shy)_
- _(The Jester: annoyed)_
- `CIR059` **The Jester:** [annoyed] You think I can’t count my own damn sticks, clown?
- _(Pierrot: sulk)_
- `CIR060` **Pierrot:** *holds out the tiny folded poster* 📄
- _(The Jester: idle)_
- `CIR061` **The Jester:** Put that away. I had a new one made this morning.
- _(Lara: celebrate)_
- _(Pierrot: surprised)_
- _(The Ticket Master: hush)_
- `CIR062` **The Ticket Master:** The night before last, sir. I have the receipt.
- `CIR063` **The Jester:** My rule says you don’t speak at work.
- `CIR064` **The Jester:** *turns his back* I’m not at work. For one minute.
- _(Pierrot: liked)_
- `CIR065` **Pierrot:** This is Lara.
- `CIR066` **Pierrot:** She came back for me.
- _(Lara: happy)_
- _(a voice out of nowhere: “HONK. [moved to tears]”)_
- _(The Jester: surprised)_
- `CIR067` **The Jester:** [surprised] Who let the goose in?
- _(The Ticket Master: offer)_
- `CIR068` **The Ticket Master:** He has a ticket, sir. He paid in buttons.
- `CIR069` **The Ticket Master:** [happy] Admit one little star. And her clown.
- `CIR070` **The Ticket Master:** *wipes his eye* Dust. I’ll have it removed.
- _(The Jester: clap)_
- `CIR071` **The Jester:** [happy] Beautiful. Horrible. Everybody out.
- _(The Jester: idle)_
- `CIR072` **The Jester:** *stays*
- _(Lara: happy)_
- `CIR073` **Diary:** One little star. And her clown. Pierrot said it out loud, in front of a full house: “This is Lara. She came back for me.”

## Little moments (one a day, small bubbles)

### tickets _(place: circus_gate)_
- `CIR074` **The Jester:** How many tickets tonight?
- `CIR075` **The Ticket Master:** Forty-one, sir. And one paw.
- `CIR076` **The Jester:** Which seat?
- `CIR077` **The Ticket Master:** [happy] The good one.

### let in _(place: circus_gate)_
- `CIR078` **The Jester:** [annoyed] Who let the dog in?
- `CIR079` **The Ticket Master:** You did, sir. In writing.
- `CIR080` **The Ticket Master:** *holds up a very small form*

### smiling _(place: circus_gate)_
- `CIR081` **The Ticket Master:** You’re smiling, sir.
- `CIR082` **The Jester:** I’m always smiling.
- `CIR083` **The Ticket Master:** This one reached your eyes. Shall I note it down?
- `CIR084` **The Jester:** [annoyed] I’ll end you.

### nine pats _(place: circus_stage)_
- _(Lara: paw)_
- `CIR085` **The Ticket Master:** Shall I remove her, sir?
- `CIR086` **The Jester:** …In a minute.
- `CIR087` **The Ticket Master:** [happy] It’s been nine.

### birthday _(place: circus_stage)_
- `CIR088` **The Jester:** [staff] He asked what dogs like for their birthday.
- `CIR089` **The Jester:** [annoyed] I ask about everyone’s birthday. It’s when they’re careless.
- _(Lara: tilt)_

### scheduled _(place: circus_gate)_
- `CIR090` **Pomni:** The Jester… is he… mad at me?
- `CIR091` **The Ticket Master:** No, miss. That’s Thursday. It’s scheduled.

### stick _(place: circus_gate)_
- `CIR092` **Jax:** Nice stick.
- `CIR093` **The Jester:** Nice ears. I’d keep them out of my show.

### name _(place: circus_gate)_
- `CIR094` **The Ticket Master:** Name?
- `CIR095` **Jax:** You know my name.
- `CIR096` **The Ticket Master:** [happy] Then you know the answer.

### payday _(place: circus_stage)_
- `CIR097` **The Jester:** [happy] My clown is jealous.
- `CIR098` **Pierrot:** *shakes his head for far too long* 🙅
- `CIR099` **The Jester:** [laugh] Adorable. Dock his pay.
- `CIR100` **The Ticket Master:** He isn’t paid, sir.
- `CIR101` **The Jester:** Then pay him. Then dock it.

### own ticket _(place: circus_gate)_
- `CIR102` **Pierrot:** *holds up a home-made ticket: a star and a clown* 🎫 ♥
- `CIR103` **The Ticket Master:** [annoyed] He coloured outside the lines.
- `CIR104` **The Ticket Master:** [happy] …I’ll allow it.

### box with a lid _(place: circus_stage)_
- `CIR105` **Pomni:** You’re in the box again? How’s the box?
- `CIR106` **Pierrot:** *shows her the lid. It has a lid now* 📦
- `CIR107` **Pomni:** Oh my god. Does it open from the inside?
- `CIR108` **Pierrot:** *had not thought about that*

### two socks _(place: circus_stage)_
- `CIR109` **Jax:** Hey, clown. Found your sock.
- `CIR110` **Pierrot:** *holds out his hand* 🧦
- `CIR111` **Jax:** Didn’t say I was giving it back.
- `CIR112` **Pierrot:** *holds up Jax’s sock. The one he is wearing. Smiles*

### bows _(place: circus_stage)_
- `CIR113` **The Jester:** [laugh] I won. Get up. …Again?

### two seats _(place: circus_gate)_
- `CIR114` **The Jester:** Who are the two empty seats for?
- `CIR115` **The Ticket Master:** One small nobody, sir. And one tall one.
- `CIR116` **The Jester:** [happy] …Move them closer.

### notes _(place: circus_stage)_
- `CIR117` **The Jester:** Louder tomorrow, clown.
- `CIR118` **Pierrot:** *mimes shouting. Very quietly* 🗣️ 🤫
- `CIR119` **The Jester:** [laugh] Too loud.

### Pierrot is jealous
- `CIR120` **Pierrot:** *claps louder. Then even louder. His gloves come off* 👏 🧤
- `CIR121` **Pierrot:** *sits down between you. There was no room. There is now* ♥
- `CIR122` **Pierrot:** *one step to the left. Now nobody sees the Jester* 🎭
- `CIR123` **Pierrot:** *counts how long you talked to him. On his fingers. Twice* ⏳
- `CIR124` **Pierrot:** *claps for you, louder than the Jester claps* 👏 👏
- `CIR102` **Pierrot:** *holds up a home-made ticket: a star and a clown* 🎫 ♥
- `CIR125` **Pierrot:** *bows lower than the Jester. Stays there. Peeks* 👀
- `CIR126` **Pierrot:** *stands behind him with a much bigger ticket* 🎫
- `CIR127` *both hands on his heart. All is forgiven. All of it* ♥
- `CIR128` *was never jealous. Offers a flower as proof* 🌸
- `CIR129` *one happy spin. The bells ring* 🔔 ♥

### The two of them tease him
- `CIR130` **Pierrot:** *bows to the Jester. A little too low* 🎩
- `CIR131` **The Jester:** [happy] Show-off.
- `CIR132` **Pierrot:** *copies the Jester’s smile. Perfectly* 🎭
- `CIR133` **The Jester:** [laugh] I don’t look like that.
- `CIR134` **Pierrot:** *hands over a ticket: “admit one clown, always”* 🎫
- `CIR135` **The Ticket Master:** [happy] Filed, sir. Under ‘always’.
- `CIR136` **Pierrot:** *turns one pen the wrong way round. Waits* 🖊️
- `CIR137` **The Ticket Master:** [annoyed] I saw that. I’m noting it.
