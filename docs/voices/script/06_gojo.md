# Gojo: every line, in the order Daddy meets them
_Made by `node tools/voice_script.mjs make`. Don’t edit this file: new lines go into docs/voices/new/ (see docs/voices/README.md). 🔒 = only to understand it, can’t be changed._

### First meeting (gojo) _(trigger: {zone:park,trained:true})_
- _(Gojo appears: idle)_
- `GOJ001` **Gojo:** Hold on. That was a lesson? I’ve seen braver pancakes.
- _(Lara: tilt, “?”)_
- `GOJ002` **Gojo:** I’m Gojo. The strongest. Annoyingly great with puppies, too.
- `GOJ003` **Gojo:** You’re weak, kiddo. Adorably weak. I can work with that.
- `GOJ004` **Gojo:** [happy] Want training? I’m in the park in the daytime.
- _(Gojo: wave)_
- _(Lara: happy, “Woof!”)_
- `GOJ005` **Gojo:** Ha! I’ll take that as “yes please, sensei”.
- `GOJ006` **Diary:** Gojo strolled over in the middle of Lara’s training. He has opinions. He wants to train her!

## Every day

### Hello
- `GOJ007` Yo, Lara! Miss me? Don’t answer. I can tell.
- `GOJ008` The strongest has arrived. You may wag now.
- `GOJ009` Relax, kiddo. Nothing touches you while I’m standing here.
- `GOJ010` There’s my favourite student. Shortest, fluffiest, no homework.

### Chat (Daddy taps Chat; one at random)
- `GOJ011` I see everything, kiddo. Yes, the biscuit you hid too.
- `GOJ012` Nothing gets past my Infinity. Except puppy eyes. Cheating.
- `GOJ013` Your Daddy’s cooking? Mid. Tell him. Don’t say who.
- `GOJ014` I’d teach you my best trick. You’d flatten the damn park.
- `GOJ015` I’m a brilliant teacher. My students disagree. They’re wrong.
- `GOJ016` Being the strongest is lonely. Anyway, look how cool I am.
- `GOJ017` Tired? Me? …Fine. Sit with me. Tell nobody.
- `GOJ018` Hell, kiddo, your ears got bigger. Terrifying. I approve.

### Lara is hungry
- `GOJ019` That was your stomach? Go eat, kiddo. Teacher’s orders.

### Lara is sleepy
- `GOJ020` Eyes closing, huh? Nap. I’ll keep watch. Obviously.

### Enough chat for today
- `GOJ021` That’s your Gojo ration for today. Tomorrow, kiddo.
- `GOJ022` Greedy. I respect it. Come back tomorrow, okay?

### Gets a present they like
- `GOJ023` Sweets! See, this is why you’re my favourite.
- `GOJ024` For me? Correct answer. Full marks, kiddo.
- `GOJ025` Hell yes! My students only ever bring me complaints.

### Gets an ordinary present
- `GOJ026` Huh. Not sweet. I’ll allow it, because it’s you.
- `GOJ027` A present? Cute. Next time, add sugar.

### Gets a present they don’t like
- `GOJ028` That? To the strongest? Bold. Foolish, but bold.
- `GOJ029` Nope. My Infinity won’t even let that near me.
- `GOJ030` What the hell, kiddo. I trusted you.

### Second present on one day
- `GOJ031` One a day. Yes, I’m spoiled. Rules are rules.

### A game together starts
- `GOJ032` Watch this. Orb! Yes, it glows. No, don’t lick it.
- `GOJ033` Infinity fastball! Try to keep up, weakling.

### The game is over
- `GOJ034` Fast! Almost as fast as me. Almost.
- `GOJ035` Good girl! Second best in the world. I’m first.

### Already played today
- `GOJ036` My arm’s resting. Even legends rest the arm. Tomorrow.

### Goodbye
- `GOJ037` Later, kiddo. Try not to miss me too hard.
- `GOJ038` Stay out of trouble. Or call me first. Then enjoy it.
- `GOJ039` Go on. Nothing bad happens while I’m around.

### Gets the treat from the bakery made just for them
- `GOJ040` Sweet cream mochi?! Kiddo, you absolute genius.
- `GOJ041` This is why you’re my favourite. Don’t tell the panda.

### More chat, once they know each other better (from = hearts, needs = only if she has met them)
- `GOJ042` I bragged about you at work. For three hours. _(from 6 hearts)_
- `GOJ043` Mahito waved at me. I waved harder. I’m watching him. _(needs: mahito)_ _(from 6 hearts)_
- `GOJ044` Vox says he’s the star. Cute. I’ve met you. _(needs: vox)_ _(from 6 hearts)_
- `GOJ045` I told the Grinch a joke. He aged. Worth it. _(needs: grinch)_ _(from 6 hearts)_

## Quests

### Quest: Show me a jump _(need: {skill:jump,level:1})_
- 🔒 hint for Daddy: Train Jump on the park mat to level 1, then talk to Gojo.
- 🔒 she gets: {points:10,coins:20}
- _asks:_
- `GOJ046` Can you jump, kiddo? Real hurdles, not sofa ones.
- `GOJ047` Train Jump on the mat. Show me level 1!
- _at the end:_
- `GOJ048` Look at that form! Somebody’s been watching me.
- `GOJ049` Here. Spend it on treats. Teacher’s orders.

### Quest: Something sweet _(need: {give:treats})_
- 🔒 hint for Daddy: Bring Gojo a Treat jar (buy one at the fridge Market).
- 🔒 she gets: {points:10,coins:30}
- _asks:_
- `GOJ050` I’m starving. By starving, I mean sugar. Urgently.
- `GOJ051` Bring me a Treat jar? The fridge Market has them.
- _at the end:_
- `GOJ052` A whole jar! You’re officially top of the class.
- `GOJ053` *munch* Okay, I owe you one. Here!

### Quest: Treasure hunters _(need: {dig:2})_
- 🔒 hint for Daddy: Dig up 2 sparkly cracks in the park, then talk to Gojo.
- 🔒 she gets: {points:10,toy:plush_gojo}
- _asks:_
- `GOJ054` Secret: this park is stuffed with buried treasure.
- `GOJ055` Dig up two sparkly spots. I’m busy being tall.
- _at the end:_
- `GOJ056` Two treasures! Genius nose. Clearly my training.
- `GOJ057` And this is a Gojo plush. You’re welcome.

### Quest: The strongest dessert _(gate: {earned:true} · need: {serve:1,right:true})_
- 🔒 hint for Daddy: Serve Gojo at the bakery (19:00–21:00), with every one of his extras.
- 🔒 she gets: {points:10,recipe:ramen}
- _asks:_
- `GOJ058` I’m ordering the strongest dessert known to man.
- `GOJ059` Get every extra right. No pressure. Okay, some.
- _at the end:_
- `GOJ060` Every extra. Flawless. I’m almost proud. Almost.
- `GOJ061` Ramen recipe. Top secret. Tell nobody, kiddo.

### Quest: Nobody touches me _(gate: {hearts:6} · need: {skill:come,level:2})_
- 🔒 hint for Daddy: Train Come on the park mat to level 2, then talk to Gojo.
- 🔒 she gets: {points:10,coins:40}
- _asks:_
- `GOJ062` Nobody can touch me, kiddo. Physics cries about it.
- `GOJ063` Learn Come to level 2. Then try. You’ll fail. Adorably.
- _then this scene plays:_
- _(Gojo appears: idle)_
- `GOJ064` **Gojo:** Come, kiddo! Run right at me. You’ll stop. Everyone stops.
- _(Lara: sniff)_
- _(Lara: pet, “Boop.”)_
- _(Gojo: surprised)_
- _(Lara: happy)_
- _at the end:_
- `GOJ065` [surprised] …Huh. You touched me.
- `GOJ066` I let you in. On purpose. Obviously. Shut up.
- `GOJ067` Tell nobody. Especially not the panda.
- `GOJ068` [happy] Come by my academy, kiddo. Best teacher alive. Me.

## Hearts: the friendship

### 2 hearts
- 🔒 she gets: {card:panda}
- `GOJ069` You’re fun, kiddo. That’s rare. Don’t waste it.
- `GOJ070` Meet my student. He’s a panda. Yes, really.

### 4 hearts
- 🔒 she gets: {card:gojo}
- `GOJ071` Okay, it’s official. We’re friends. Frame this moment.
- `GOJ072` I made you something. It’s me. On a card.
- `GOJ073` Obviously the best card ever printed.

### 6 hearts
- 🔒 she gets: {card:alastor}
- `GOJ074` I don’t say this often… you’re special, Lara.
- `GOJ075` Anyone bothers you, I handle it. Politely. Once.
- `GOJ076` A radio demon. Never stops smiling. Suits you somehow.

### 8 hearts, scene “Five minutes” _(place: gojo_academy)_
- _(Gojo appears: sit)_
- `GOJ077` **Gojo:** Being the strongest is great. Ten out of ten.
- `GOJ078` **Gojo:** [shy] Bit quiet up here, though.
- _(Lara: settle, “♥”)_
- `GOJ079` **Gojo:** …Five minutes. Then I’m cool again.
- `GOJ080` **Diary:** Gojo sat down for five whole minutes. Lara kept him company. It is a secret.

### 10 hearts, scene “As equals. Mostly.”
- _(Gojo appears: idle)_
- `GOJ081` **Gojo:** Race you to the arch, kiddo. Fair and square.
- _(“GO!” )_
- _(Gojo leaves)_
- _(Gojo appears: wave)_
- `GOJ082` **Gojo:** Teleporting is cardio. Look it up.
- _(Gojo: idle)_
- _(Gojo: celebrate)_
- _(Lara: happy, “Woof!”)_
- `GOJ083` **Gojo:** [surprised] Hell, kiddo. You nearly had me.
- `GOJ084` **Gojo:** My best student is a puppy. The others will sulk.
- `GOJ085` **Gojo:** [shy] Same time tomorrow. As equals. Mostly.
- `GOJ086` **Diary:** Lara raced Gojo across the park. He cheated, looked back, and waited for her.

### 4 hearts: gives a present (a piece for the house)
- `GOJ087` A lantern. So you can find me in the dark.
- `GOJ088` It never goes out. Like me. You’re welcome, kiddo.

### 6 hearts: gives a present (something to wear)
- `GOJ089` My blindfold. A spare. Forehead, kiddo. Not the eyes.
- `GOJ090` [shy] Now you’re the second strongest. Tell the others. They’ll cry.

## Out and about

### On a walk (a small bubble, passing by)
- `GOJ091` Strongest one out here. The ducks agree.
- `GOJ092` Nice weather. I arranged it. You’re welcome, kiddo.
- `GOJ093` There she is. The view just got better.
- `GOJ094` I’m not lost. Places wait for me.
- `GOJ095` Keep that tail up, kiddo. Looks great.
- `GOJ096` Walking counts as training. For everyone but me.

### About the training ring (small bubble)
- `GOJ097` That hurdle? I clear it sitting down, kiddo.
- `GOJ098` Nice ring. Needs a statue of me.
- `GOJ099` I’d train here. If I had anything left to learn.

### What they notice about her
- _placed:_
- `GOJ100` My lantern’s up. Now the whole house is my fan club.
- `GOJ101` You kept my lantern on? For me? …Obviously. Good, kiddo.
- _worn:_
- `GOJ102` Nice blindfold, kiddo. Who wore it better? Me. But close.
- `GOJ103` Look at you. Second strongest. Second coolest. Very close second.
- _trick:_
- `GOJ104` New trick? Saw it. Through the blindfold. Not bad, kiddo.
- `GOJ105` You got better. I’d take the credit, but… no, I will.
- _cup:_
- `GOJ106` A cup? My student won a cup? I’ve told everyone twice.
- `GOJ107` You won. Of course. Losing’s for people who aren’t us.
- _dirty:_
- `GOJ108` What the hell did you roll in? It can’t touch me.
- `GOJ109` Mud can’t reach me, kiddo. You, it clearly reached. Bath.

### Teaches her a trick (show, she gets it wrong, she can do it)
- _show:_
- `GOJ110` Lesson time, kiddo. Nobody touches me. Ever. You’re next.
- `GOJ111` They tap. You’re gone. Then you boop them. That’s the art.
- _oops:_
- `GOJ112` You rolled over. For a belly rub. In the middle of it.
- _done:_
- `GOJ113` [happy] There it is! Second most untouchable thing alive.

### Sees her do a trick (mine = the one they taught; others = by trick)
- _mine:_
- `GOJ114` Mine. She got that from me. Everyone heard?
- _others:_
- _star:_
- `GOJ115` Vox’s pose. Mine doesn’t need sparkles.
- _puppet:_
- `GOJ116` Who taught you that? …Of course he did.
- _grumble:_
- `GOJ117` Now smile, kiddo. You’re scaring the ducks.
- _any:_
- `GOJ118` Not bad. I’d give it a nine. I’m the ten.

### She finds a keepsake of theirs: Empty sweet box
- 🔒 name: Empty sweet box
- 🔒 smell: Sugar! So much sugar…
- _line:_
- `GOJ119` I left one for you, kiddo. Then I ate that one too.

## A visit at Lara’s house

### At the door _(room: kitchen)_
- `GOJ120` Yo. Door’s locked. Not that it would stop me.
- `GOJ121` Your loss, kiddo. Kidding. I’ll swing by again.

### Visit 1 (gojo_fridge)
- _hello:_
- `GOJ122` **Gojo:** It was empty when I got here. Mostly.
- _(Lara: tilt, “Your legs are in our kitchen!”)_
- `GOJ123` **Gojo:** The rest of me is busy, kiddo.
- _join:_
- _(Lara: sniff)_
- _(Lara: look)_
- _idle:_
- `GOJ124` Found the light. It goes off when you close it. Suspicious.
- `GOJ125` Who eats carrots on purpose? Blink twice, kiddo.
- `GOJ126` It’s nice in here. Cool. Like me.
- _thing:_
- _taps:_
- _(Lara: sniff)_
- `GOJ127` **Gojo:** That cake? Mine. I brought it. I’m hiding it from me.
- `GOJ128` **Gojo:** Don’t look at the bite. The strongest gets hungry.
- _(Lara: tilt, “It’s a big bite!”)_
- `GOJ129` **Gojo:** Fine. One bite each. Tell your Daddy it was Infinity.
- _(Lara: liked)_
- _(Lara: eat)_
- _(Lara: celebrate, “Yum!”)_
- _bye:_
- `GOJ130` **Gojo:** I put everything back. Even the carrot. You’re welcome, kiddo.
- _(Lara: wave)_
- `GOJ131` **Diary:** Gojo spent an hour with his head in the fridge. Nothing is missing. He brought cake.

### Visit 2 (gojo_pancakes)
- _hello:_
- `GOJ132` **Gojo:** I cooked. It floats. Nobody can touch my pancakes. Nobody.
- _(Lara: tilt, “Not even you?”)_
- `GOJ133` **Gojo:** …Huh. Didn’t think that one through.
- _(Lara: surprised)_
- _join:_
- _(Lara: look)_
- _idle:_
- `GOJ134` They’re not burnt. They’re powerful.
- `GOJ135` I could eat them any time. I’m choosing not to.
- `GOJ136` Smell that? Talent. And a little smoke.
- _thing:_
- _taps:_
- _(Lara: pounce)_
- `GOJ137` **Gojo:** Infinity, kiddo. You get closer and never arrive. Like Mondays.
- _(Lara: paw, “Pleeease?”)_
- `GOJ138` **Gojo:** Okay, okay. Puppy eyes. My one weakness. Don’t spread that.
- _(Lara: shy)_
- `GOJ139` **Gojo:** Infinity off. Eat. Ten out of ten, obviously. I cooked.
- _(Lara: celebrate)_
- _(Lara: eat)_
- _bye:_
- `GOJ140` **Gojo:** Kitchen’s clean. I looked at it and it got scared.
- _(Lara: wave)_
- `GOJ141` **Diary:** Gojo made pancakes that nobody could touch. Then he saw Lara’s eyes.

### About Odin, the small, calm French bulldog who lives with Lara and never changes his face
- `GOJ142` That dog looked at me. I moved. First time ever.
- `GOJ143` He’s not impressed by me. I respect that. I hate it.
- `GOJ144` Strongest in this room? Me. …Him. Don’t tell anyone.

### Odin begs from them
- 🔒 he gets something
- `GOJ145` He’s using my own trick on me. …Take the cake, kid.

## At Lara’s work

### Customer in the bakery (order, right, wrong, a joke; small bubble)
- _order:_
- `GOJ146` This, kiddo. And one more. I’m worth it.
- `GOJ147` I’ll take the left side. Of the shop.
- _happy:_
- `GOJ148` Flawless. Obviously you learned from watching me.
- `GOJ149` Too sweet? Kiddo, that’s not a thing.
- _wrong:_
- `GOJ150` Wow. Bold. Weak, but bold. I’ll still take it.
- `GOJ151` I see everything, and I did not see my order.
- _joke:_
- `GOJ152` *already eating the display* What? I’m taste-testing.

### Customer in the Noodle Bar (order, right, wrong, a joke; small bubble)
- _order:_
- `GOJ153` This, kiddo. My student swears by it. Impress me.
- `GOJ154` Dinner before dessert. I’m basically an adult now.
- _happy:_
- `GOJ155` Strongest dinner in town. Second strongest thing in here.
- `GOJ156` My student will be so jealous. I’m sending him pictures.
- _wrong:_
- `GOJ157` Weak, kiddo. Brave, but weak. I’m still finishing it.
- `GOJ158` Not mine. Lucky for you, nothing can touch me.
- _joke:_
- `GOJ159` *tips sugar in it* What? Now it’s perfect.

### As a customer they change their mind or make trouble (small bubble)
- `GOJ160` …and one more. I’m worth it.
- `GOJ161` Actually… one more. Teacher’s orders.

## Card battles (short: the game goes on)

### Teaches Daddy to play cards (★ and what to tap must stay)
- `GOJ162` Card battles, kiddo. I’m unbeatable, so I’ll hold back. A lot.
- _start:_
- `GOJ163` Tap the glowing card, kiddo. The ★ on it is the price.
- _picked:_
- `GOJ164` Now tap a glowing lane. That’s where it stands and fights.
- _placed:_
- `GOJ165` Look at you! Press End turn: your friends attack straight across.
- _hurt:_
- `GOJ166` You took a hit. Good Girl! heals 2 for one ★. Use it.
- _late:_
- `GOJ167` Sudden Death is next. Everybody starts losing 💗. So finish me. Try.
- _lanes:_
- `GOJ168` Empty lane across? The hit lands on the hero. Block mine. Hit me.
- _scoot:_
- `GOJ169` Once a turn a friend can scoot. Tap it, then another lane.
- _hold:_
- `GOJ170` Hold any card to see it big. Stuck? 💡 Hint knows things.
- `GOJ171` You beat me. Me! I was holding back. Obviously. …Good girl.
- `GOJ172` I won. Shocking, I know. Lesson passed anyway. Go bother the others.

### Banter (start, they hit, they knock a card out, they are hit, lose a card, win, lose …)
- _start:_
- `GOJ173` You versus me? Adorable. I’ll use one finger.
- `GOJ174` Go ahead, kiddo. Hit me. Oh wait, nobody can.
- `GOJ175` I’d wish you luck, but luck’s scared of me.
- _hit:_
- `GOJ176` Too slow! Class dismissed.
- `GOJ177` Did that sting? I barely sneezed.
- `GOJ178` That was my weak one. Seriously.
- `GOJ179` Damn, I look good winning.
- _ko:_
- `GOJ180` Next! Send one that can stand.
- `GOJ181` Your friend needs a nap. And a better career.
- `GOJ182` Gone. I wasn’t even looking. Blindfold, remember?
- `GOJ183` Was that your best card? Oh. Oh no.
- _ouch:_
- `GOJ184` Hey! Who taught you that? Me. Damn.
- `GOJ185` I let that through. For science.
- `GOJ186` Ow? Is this “ow”? Fascinating.
- `GOJ187` Okay, weakling, that one counted.
- _lost:_
- `GOJ188` That one was on loan anyway.
- `GOJ189` My student’s getting extra homework for that.
- `GOJ190` Rude. I liked that one.
- `GOJ191` One down. I still have me.
- _low:_
- `GOJ192` Hold on. Am I… losing? Is that legal?
- `GOJ193` Nobody tell the others about this.
- _ahead:_
- `GOJ194` Wobbly already, kiddo? I haven’t stretched yet.
- `GOJ195` Say “Gojo’s the strongest” and I’ll go easy. Liar’s promise.
- _self:_
- `GOJ196` And now, the main event. Me.
- `GOJ197` Best card in the deck. Look at that jawline.
- _mirror:_
- `GOJ198` You’re hitting me… with me? Hell yes.
- `GOJ199` Finally, a worthy opponent. Handsome, too.
- _win:_
- `GOJ200` The strongest wins. Alert absolutely nobody.
- `GOJ201` Cry about it, kiddo. Then train. Then lose again.
- `GOJ202` Good fight. For you. I was planning lunch.
- _lose:_
- `GOJ203` You beat me?! Best two out of nine hundred.
- `GOJ204` I slipped. On my own greatness. Rematch.
- `GOJ205` What the hell, kiddo. …I’m a brilliant teacher.

### Their own rule
- 🔒 the rule: The first hit of every turn does nothing.
- `GOJ206` House rule: nobody gets touched. Not on the first try, anyway.

### Their card is played (32 letters at most)
- `GOJ207` Relax. I’m here now.
- `GOJ208` Blink and you’ll miss it.
