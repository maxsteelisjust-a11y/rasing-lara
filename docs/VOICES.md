# Visitor voices: the standard for every line of dialogue (owner, 20 Dec 2026)
Personality, likes, never-lists and heart ladders for each visitor live in `docs/CHARACTERS.md`. Read it first.
One rule: **each visitor must sound like themselves, in as many words as the moment needs.** Used by Claude when writing line pools in
`src/data/visitors.js` (DESIGN §7), and by Astra when making portrait art. Owner supplied the Pomni and Jax samples
(the reference image); the other four are my drafts for the owner to tweak. Lines marked [owner] are final.

## House rules
- **Length follows the moment (owner, 25 Dec 2026).** No fixed number of words, and most lines land somewhere in between. For every line ask: what does the player need here?
  - *Short and punchy* when the joke is the punch, or when she is busy: battles, a hit in a minigame, a customer, passing by on a walk.
  - *One to three sentences* is the normal size: chat, quests, visits, what they notice. Room for a reason, a detail or a turn.
  - *Several bubbles* when the player would miss the context otherwise, or a story is worth telling. See "Talks" below.
  - Mix them: never three lines of the same length and rhythm in a row in one pool. Don't stretch a good short line, don't squeeze a good long one. The only fixed limit is the screen: a bubble holds about 35 words; more than that is two bubbles.
- **In character first.** Owner decision (20 Dec 2026): they stay rude, smug and sharp like their originals. Jax insults, Gojo calls
  Lara weak, Vox looks down on everyone, Mahito pokes and pranks, SMG4 snarks, Pierrot clings. The warmth sits underneath and grows with
  hearts. **Owner confirmed (22 Dec 2026): swearing, crude humour and jealousy are approved.** The game is light, crude and funny with a mature but cute theme: swearing follows the original character (CHARACTERS.md, "Their part in the story").
  **Hard lines:** nothing sexual, nobody really hurts or abandons Lara, no gore, no self-harm, swearing never cruelly
  at Lara; no slurs. **Tone stays nice overall:** at least a third of any pool shows they enjoy her company, in their own way (rude is fine, sweet is not needed before about 6 hearts). Full rule in CHARACTERS.md golden rule 2.
- **Don't soften them (owner 22 Dec 2026).** Villains and rivals keep their bite; kindness is earned over hearts. In battle banter
  there is no minimum share of kind lines. The hard lines above still hold.
- **Lara is the audience.** Lines talk to her, name her, use a pet name, and mention what is around (the room, her
  toy, the weather, whether she looks hungry or sleepy).
- **Same shape as the samples:** a tiny hesitation or joke, a real feeling underneath. Use "..." and "!" sparingly.
- **Pools per visitor (data):** greeting, idle (5+), gift liked, gift disliked, asks for help (quest), thanks (quest
  done), hearts 2/4/6/8/10 scenes, farewell, night or rain remark, "Lara looks hungry/sleepy" remark.
- **Look of the dialogue:** pixel head icon on the left (3 expressions: neutral, happy, annoyed; 128 px, transparent),
  speech bubble tinted per visitor, framed panel with a "Sample Lines" style title ribbon. See
  `docs/reference/visitor_speech_bubbles.jpg`. Bubble tints: Pomni cream-pink, Jax lilac, Gojo ice blue, Mahito
  soft sage, Vox peach-gold, Pierrot rose, SMG4 soft aqua.

## Line check (22 Dec 2026, Claude chat; corrected after a second look)
Voices, nicknames and swearing levels in `src/data/visitors.js` fit. **Rule: a gift line may only name a food if it is true for every food in that list** (the game picks a random line, it does not know which food was given).
**Lines to fix: DONE 22 Dec 2026 (board task "Visitor line fixes"); `tools/check_content.mjs` now fails on these three kinds of slip. What was fixed:**
- Gojo disliked (carrot, chicken): two lines say "Vegetables?". Vox disliked (flour, egg): two say "Flour?". SMG4 disliked (carrot, flour): one says "A carrot?". Make them food-neutral, keep the joke and the swear.
- Jax liked (bone, treats): "A bone biscuit. Not bad" must be food-neutral. **Jax's quest asks for "a bone biscuit" but only accepts the Chew bone** (`bone`; Bone biscuit is a different item): line and hint must say "chew bone".
**Still to write later:** only Gojo has a 6-heart scene, nobody has 8 or 10. Mahito, Vox and Pierrot have no quests; Pomni and Jax have one each. The visitor gift lines now name the character cards (CARDS.md section 5).

## Talks: lines with something in them (owner, 25 Dec 2026)
A talk is a small, real conversation. Afterwards Daddy knows something about this friend that he did not know before.
**What makes one good**
- **One thing, told exactly.** Not "I used to be lonely" but the shoes he slept in, the chair nobody takes, the spoon in the drawer.
- **It turns.** It starts as a joke and lands somewhere honest, or the other way round. Never both feelings in every sentence.
- **Different lengths.** A long bubble, then three words. A list, then silence. No punchline at the end of every bubble.
- **Only this friend could say it.** If it also fits somebody else, it is not finished.
- **Lara does something:** a short, simple question, a paw, or she just sits down. She never explains the moment.
- They don't get soft for good. The last bubble is often them putting the mask back on.
- The hard lines above count here too. Sad is allowed, hopeless is not. No names of friends she may not have met.

**Closer to the originals (owner, 25 Dec 2026).** They keep the tone of their own show or game, also when that is uncomfortable, and stay sharp for longer: real warmth from about 6 hearts, and then in their own way.
- **Everybody likes Lara for a different, often selfish reason.** Gojo: she has talent, and he found it. Mahito: she is fascinating. Vox: she is good for ratings, then he needs her to be watching. Jax: she is fun, and she doesn't ask. Pierrot: she is everything. Pomni: she is the one thing here that is simply true. SMG4: she is the best thing that never follows the script. The Grinch: she is quiet and doesn't sing. The Jester: she listens like a full house. The Ticket Master: she is worth a rule of her own.
- **One defence each.** "Does something kind, gets embarrassed, denies it, tell nobody" belongs to **Jax** alone. The Grinch complains. Gojo turns it into a lecture about himself. Vox turns it into business, or glitches. Mahito asks a worse question. SMG4 looks at the disaster instead. Pomni says it straight and is startled. The Jester changes the subject by taking charge. The Ticket Master finds a rule for it.
- **Mahito** is not evil and not empty: delighted, curious like a child, without any idea why that was not nice. He never tries to be good, never thinks things are broken. He wants to see what happens.
- **Vox** is a boss, not a presenter: contracts, shares, control, 1950s charm. Anything with *radio* and the picture breaks up.
- **Pomni** is not helpless: dry, observant, sometimes cross, funny about how bad it is. She still wants OUT. No "nobody ever stays with me", that is Pierrot's.
- **Jax** never reassures. No "soft ones", no "not a monster". You find out what he did, and draw your own conclusion.
- **SMG4** lives in internet logic: the disaster is always bigger and stranger than Mario eating something.
- **Gojo** hides loneliness completely until his 8 heart scene. He is cleverer than he looks and enjoys that you forget it.
- **The Grinch** really hates noise, cheer and joining in. It is not all a sad story. Max is never embarrassed about being happy.
- **They play a part.** Before writing for anybody read "Their part in the story" in CHARACTERS.md: what they want from Lara, their chapters by hearts, how they swear.
- **Test:** take away the picture, the name and the pet name. Is it still clear who is talking?

**Written and ready to use** (H = from how many hearts; [mood] as always; Pierrot: *mime* and his few words)

**Gojo, H4: What the blindfold is for**
- "Everybody asks about the blindfold. Style, obviously. But try this, kiddo. Shut your eyes. Hear the ducks? The guy chewing gum three streets away? No? I can see his filling."
- "I see all of it. Every leaf, every crumb, all day, like a room where everyone talks at once. This turns it down from way too much to just a lot."
- Lara: "Is it fun?"
- "It's hilarious. I know what everyone's getting for their birthday."
- "Lesson's over. What was behind you the whole time? …A goose. See, that's why you train."

**Mahito, H4: Leaning**
- "Do you love your Daddy, little one, or does your soul just lean that way, like a plant at a window? I'm not being mean. I'd ask a human, but they cry, and then everything's wet."
- "I tried it myself. I leaned on a wall for a whole day. Nothing grew. Then I leaned on a man at the bus stop. He grew very loud."
- Lara: "I just like him."
- "Just. What a word. Say it again. Slower. I want to see where it comes out."
- "…There! It wiggled. Oh, this is the best day. Can we do 'hungry' next?"

**Vox, H4: The old set**
- "You should have seen me when I started, darling. A wooden box, two knobs, a picture like soup. People hit me on the side to make me work."
- "So I upgraded. New screen, new suit, new smile, every single year. Because the day you're last year's model, they put you out with the bins."
- Lara: "I'd keep you."
- "[shy] You'd keep a stick. You have kept a stick. I've seen your collection."
- "…Put me next to the stick, then. Somewhere with decent light."

**SMG4, H4: One normal video**
- "The plan was one nice, normal video. Me, a chair, a cup of tea. 'Hi, I'm SMG4.' That was the whole script. I laminated it."
- "Nine minutes in, the set's on fire. Mario's wearing the fire. Somebody delivers a train. I didn't order a train. I signed for it, though. You can't send back a train."
- Lara: "Was the tea nice?"
- "…You know what? Nobody asked me that. No. Mario married it."
- "Best numbers of the year. I hate this damn job. We shoot again at six."

**Pomni, H1: Footprints**
- "Hi! I'm fine. I only walked in a circle for an hour. There were already footprints in it, and they were mine, so that's something I'm not going to think about."
- "When I got here they asked my name and I didn't have one. I just stood there going 'uh'. So somebody picked one. I still say it out loud sometimes, to check if I turn round."
- Lara: "Pomni!"
- "…Okay, when you say it, it works. When Jax says it, it sounds like a sneeze."
- "I'm still getting out, by the way. I've got a map. It's mostly question marks. But it's a map."

**Jax, H7: The reserved chair**
- "There used to be one more of us at the table. Don't do the face. I put a whoopee cushion on that chair every week, so it's getting used."
- *Lara climbs onto the chair. It goes off, for a very long time*
- "…Ha. Okay. Hahaha! Okay, that's the best one yet. They would have LOST it."
- "Who? Nobody. Get down, it's reserved. Also, there are bees in your bed. Have fun."

**The Grinch, H4: The schedule**
- "The jingling, the hugging, the casseroles. It gets in my fur, pup. One of them once sang at my DOOR. With a tambourine. I still hear it when I chew."
- "So I keep a schedule. Loathing till noon. Lunch. Then loathing with a view. It's a full life. I'm very busy."
- Lara: "And after that?"
- "Four o'clock used to be yelling into the valley. They'd yell back 'good evening'. Every single day. Monsters."
- "It's free now, four o'clock. You don't sing and you don't yell back. Bring your own damn cushion."

**Pierrot, H4: The ticket without a hole** (his own, not the one from the gate)
- *shows you one ticket. No date on it, no number, no hole* 🎫 — "Not for the gate. This one is mine. Of you."
- *mimes a ticket being punched, a door closing, somebody walking away* 🚪
- *holds it against the lamp and looks for holes. Counts: none. Counts again* 💡
- *puts it under his hat, then sits down on the hat* 🎩 — "No hole… so you have not left yet."

**The Jester, after his first scene: Just before the laugh**
- "When a full house laughs, that's nice. That's wages. But there's a second just before it, when they all breathe in together. Five hundred people, one breath."
- "I'd do the whole damn job for that second."
- "[annoyed] And then somebody coughs. Every night. I know where he sits."
- "You breathe in before I've even said anything. That's why you get the front row."

**The Ticket Master, after the first scene: Rule one**
- "The wall says ninety rules, miss. I wrote eighty-nine. The first was already painted on the booth when I came: LET THEM IN. No signature. I looked."
- "I have been adding to it for years. Who may not. When not. With what under their coat. One gets carried away."
- "Then you came, with a flyer that had been inside a goose, and licked my ink. There was a rule about dogs. I had the pen in my hand."
- "But rule one was there first, miss. One has to respect the paint."

## Pomni: anxious, sweet, apologises a lot, brightens when someone is gentle
Calls Lara "Lara". [owner]
- "Um... hi, Lara. You're not going to judge me, right?"
- "Could we just sit here for a minute?"
- "Oh! You brought me a toy? That's... actually really sweet."

## Jax: smug prankster, lazy teasing, secretly fond of Lara
Calls her "fluffball". [owner]
- "Heh. Nice room. I'm not touching anything. Probably."
- "What's up, fluffball? Fetch something weird."
- "Relax, I'm great with puppies. Puppies love me. Usually."

## Gojo: cocky, playful, protective, thinks he is hilarious (draft)
Calls her "Lara" or "kiddo".
- "Yo, Lara! Did you miss the strongest friend in the park?"
- "Watch this. Orb! ...Okay, now you can catch it."
- "Nothing gets past me. Not even snacks. Especially snacks."

## Mahito: smiling puppet master, soul shaper (owner 22 Dec 2026: not softened)
Calls her "little one".
- "Ooh, your soul just flinched. Do that again."
- "Hold still. I want to see what shape you make."
- "Such a pretty little doll. Where are your strings?"
- "Your friend folded so easily. Can I keep the pieces?"
- "Hee hee. You're trying so hard. It's bending you."

## Vox: vain TV showman, flattering, glitches when annoyed (draft)
Calls her "darling".
- "Lara Live starts in five! Smile for the camera, darling."
- "Ugh, the signal's fuzzy. Ahem. As I was saying..."
- "You, my dear, have star quality. Obviously."

## Pierrot: gentle, theatrical clown, silent mime (see CHARACTERS.md §6)
**No spoken words until quest 2** (the checker fails on one). Each line is an *action* plus picture symbols (flower, heart, juggling
ball, star, moon). When Pierrot does speak, later and alone with Lara, it is soft and formal, and Lara is "little star".
- "*appears behind you without a sound, tips his hat* 🎩 ⭐"
- "*pats the ground beside him* 🌙"

## Pierrot's words (in the game since T4)
Pierrot says nothing until quest 2 (`pierrot_table`, alone with Lara in the empty bakery, TOWN_PLAN §8), and after that only when alone
with her: a park talk with nobody else around, the card table, after a shift. In public (shift counter, circus stage, park with others)
it stays pantomime for good (CHARACTERS §6). In the data such a line is `{ text: the mime, words: what he says alone }`; the checker
fails on words anywhere else. Lines stay soft and formal, Lara is "little star", and he never swears.

**Puppet stories** (`data/puppetShows.js`): the show itself is pictures only, always. When the curtain is down and nobody else is about, he says one short line, as at the end of his quest "The smallest show"; with company he mimes it.
Tone: funny first, a bit jealous (of the moon, the goose, her other friends), devoted underneath, never a threat, and the goose is never hurt.

## SMG4: frazzled director, dry and sarcastic, film-set words, secretly proud of Lara (draft)
Calls her "Lara" or "legend". Sighs a lot ("Okay, okay."), jokes about himself, never mean. Full pools below are ready for `visitors.js`.
- greet: "Oh, hey Lara! Don't mind the camera. Or do. Smile!" / "Lara! Perfect timing. I need a hero shot." / "Okay, rolling. Act natural, legend."
- chat: "Mario's busy. Spaghetti. Don't ask." / "Every good video needs a good puppy. Probably a law." / "You hit your mark every time. Do you know how rare that is?" / "Okay, that one's going in the blooper reel." / "I once spent six hours on one joke. Worth it. Mostly."
- hungry: "Your tummy just did a sound effect. Snack break, legend." / sleepy: "You look tired, Lara. Take five. That's a wrap."
- again: "We got the shot today. Come back tomorrow for the sequel."
- gift liked: "Craft services! You're hired, Lara." / ok: "Thanks, legend. I'll eat it between takes." / disliked: "Uh... I'm cutting that from the scene. Thanks, though." / giftAgain: "One snack per scene, legend. Union rules."
- play: start "Okay, big smile. Three, two, one... take two!" / done "Perfect take! Don't tell the others I'm impressed." / again "That's enough footage for today. Tomorrow!"
- bye: "That's a wrap! See you tomorrow, Lara." / "Gotta edit. See ya, legend!" / away: "SMG4 films in the park in the afternoon."
- meeting (the park buffers): "Whoa, whoa, nobody touch the park! It's buffering." / "...Oh. Hi. A dog. A very fluffy dog." / "I'm SMG4. I make videos. Mostly of friends being idiots." / "You fixed it? With a bark?! Okay, you're in the video." / "Mario's off eating spaghetti. Be right back. Actually, don't wait."
- hearts: 2 "Can I film you? Don't look at the lens. ...Perfect, that sneeze is gold." / 4 "Every good video needs a star. Here's your card. Take two!" / 6 "Look, my friends never hit their marks. You did it first try."
- swears (use sparingly): "Damn it, the footage glitched again." / "Mario ate the camera. Of course he did, the idiot." / "What the hell is that noise? Oh, that's you. Cute."
- quests: ask "Can you sit on cue? Your mark is right there." / done "Look at that! Cleanest take I've ever filmed."

## The Grinch: grand grumbler, secretly soft (in the game since 23 Dec 2026; see CHARACTERS.md section 8)
Calls Lara "pup". Bubble tint: soft mint. Swearing allowed in his grumbles, sparingly. At least a third of the pool shows he likes having her there, his way.
- "Oh. It's you. The sniffing one."
- "I'm not smiling. My face is just tired."
- "Too bright. Too jingly. Why is everything so cheerful?"
- "Max likes you. Max has terrible taste. Stay anyway."
- (His liked pose holds pancakes, his disliked pose a jingle bell. Neither is a gift you can give, so the lines make them a running joke and fit any food.)
- Gift liked: "Fine. This can sit next to my pancakes. High honour, pup."
- Gift disliked: "Hell no. Take it back. Take this damn bell too."
- Chat: "Who hung bells here? Who the hell hung bells here?"
- Warm: "Fine. Sit here. Quietly. Like a good pup."
- Rain: "Rain. Finally, weather that understands me."

## Max: no words, only barks and emotes (22 Dec 2026; see CHARACTERS.md section 9)
Bubble tint: warm cream. His lines are emote tags the dialogue panel shows with his head icon: "Woof!", "[wag]", "[sigh]", "[head tilt]", "*sniff sniff*", "[roll eyes at the Grinch]". Lara's replies stay normal.

## Art needed for dialogue (also in ART_WISHLIST.md)
Pixel head icons, 128 px, transparent, 3 expressions each (neutral, happy, annoyed) for Gojo, Mahito, Vox, Pomni,
Jax, Pierrot: 18 icons (SMG4 adds 3 more, see ART_WISHLIST), 3 per row on 1 or 2 sheets. Match the sample (Pomni's jester hat, Jax's purple bunny ears).

## The Jester: calm, in charge, never rattled, rude through his puppet (24 Dec 2026, checked against the original's fan wikis)
Calls Lara "little act", Daddy "handler", people in general "strays". Pierrot is "my clown". Never loud, never surprised, never explains. He runs the money, picked everyone's job, collects languages, tells stories, and **cannot stand being petted**. The circus is his family and he would rather bite his staff than say so. Bubble tint: soft plum. `[staff]` = the puppet staff says it in a squeaky voice while he looks away (our own joke). Code may add lines in this voice; keep these.
- **Hello:** "You're late. I hadn't started. Obviously." · "Ah. My little act. And the one who carries things." · "Smile. That wasn't a request." · "Don't wander off. I'd find you. It would be embarrassing."
- **Idle:** "My circus. My rules. My dog, if you're careless." · "Applause is free. So is the exit." · "I don't get nervous. I give nervous." · "I gave everyone here their job. Nobody has complained twice." · "I speak nine languages. 'No' is my favourite in all of them." · "I tell the stories here. The boring parts were your idea."
- **Being petted:** "Do not pet the ringmaster." · "Hands off. ...Paws are under review." · "She may. You may not. It's a dog matter." · "That was a pat. I'm choosing to forget it."
- **Money:** "Who bought eleven balloons? I know who. I want him to say it." · "The moon is not in the budget. The lantern is. Barely." · "Popcorn is an expense. Joy is an expense. Next."
- **The staff:** `[staff]` "He practises that smile. Every morning. For an hour." · `[staff]` "You smell." *"I said nothing."* · `[staff]` "He likes the dog! He likes the dog!" *"Quiet. You're wood."* · `[staff]` "Your hair, handler. Was it a dare?" · `[staff]` "He bought a cookbook. He burned water." *"It was a difficult water."*
- **Before a show or cup:** "Break a leg. Not mine." · "Impress me. Others have tried." · "Tail up. Chin up. Standards up." · "If you fall, fall magnificently."
- **She won:** "Adequate. *claps for a full minute*" · "I knew. I always know. Well done." · "Again. I wasn't moved. Again." · "Fine. She's better than the last three. They were human."
- **She lost:** "You lost. Beautifully. Never do it again." · "The judge blinked. I'll have a word with his eyelids." · "Bad night. Good dog. Next." · "I've seen worse. I've hired worse."
- **Lara does something sweet:** "She sat on my foot. Nobody move." · "Stop licking the ringmaster. ...I didn't say now." · "She isn't afraid of me. How damn irritating." · "I don't have favourites. *looks at Lara* Shut up."
- **She is dirty / sleepy / hungry:** "Mud. On my stage. Bold choice." · "Asleep in the front row. Best review all year." · "Feed the act, handler. She's eyeing the clown."
- **About his people:** "They're all idiots. Mine, though." · "My clown doesn't talk at work. My rule. He's worth hearing. That's why." · "The Ticket Master runs this place. I run him. He lets me."
- **Goodbye:** "Dismissed. Come back. That's also an order." · "The tent gets quiet. I prefer it. *doesn't*"

## The Ticket Master: polite, tidy, tireless, quietly alarming (24 Dec 2026, checked against the original's fan wikis)
(The original calls him the Ticket Taker; ours is the Ticket Master, the owner's name for him.) Calls Lara "miss", Daddy "sir", the Jester "the management". The oldest, the only sensible one, and the Jester's right hand. Rules, lists and spreadsheets are his love language. He hand-colours every ticket, hates mess, lives on double espresso with a muffin, and turns the lights off last. Shows almost no feeling; it leaks out as paperwork. Friendlier than he looks. Never swears, never raises his voice, which is the frightening part. Bubble tint: old gold.
**Why he knows things:** he writes everything down. The lines under "In his notes" show **only when they are true;** `{…}` is filled in by the game.
- **Hello:** "Ticket, please. No? I kept yours. Alphabetically." · "Good evening, miss. Paws, please. Thank you. The other two." · "Welcome. The rules are on the wall. There are ninety." · "You're four minutes early, sir. I've made a note. A nice one."
- **Idle:** "I colour every ticket by hand. This one took a feeling." · "There is a spreadsheet, sir. You're in it. Column G." · "I don't sleep. I have espresso and a purpose." · "No running. No shouting. No Jax. That's rule nine." · "I've read the ethics book twice. We're fine. Mostly." · "Rule one: enjoy yourself. Rule two is much longer."
- **Mess:** "Popcorn. On my floor. I'll need a moment." · "Is that mud, miss? How... seasonal." · "Someone moved my pen. I'm not upset. I'm listing suspects." · "Please don't lick the rope. It's been sorted."
- **In his notes (true lines):** last place: "{place}, 14:10. You brought some of it with you." · last meal: "{food}. There's a little on your chin, miss." · won a battle: "You beat {friend}. I've filed it under 'finally'." · lost one: "{friend} won. I checked his sleeves. Twice." · a new trick: "She can {skill} now. I added a column." · a cup: "First place. I'd left room for it on the list." · bath today: "Freshly washed. Thank you. Truly. Thank you." · potty oops: "We won't mention the rug, miss. It's in the file." · new furniture: "New {furniture}. Good. The room was untidy without it." · away long: "{days} days, sir. She waited. I have the hours." · late at night: "It's past her bedtime. I made a chart. It's laminated." · a visitor at home: "{friend} was at your house. Do count the spoons."
- **Kind, filed as something else:** "Row one, seat one. It has a cushion. That's a safety measure." · "I punched your ticket twice. A clerical error. Keep it." · "You may sit with me, miss. It's allowed. I changed the rule." · "The muffin is for inspection. She has inspected it. Good."
- **Goodbye:** "Goodnight, miss. I'll do the lights. I always do the lights." · "Safe home, sir. Text when... no. She can't. Pity."

## The two of them, and Pierrot
- Jester: "How many tickets tonight?" Ticket Master: "Forty-one, sir. And one paw." Jester: "Which seat?" Ticket Master: "The good one."
- Jester: "Who let the dog in?" Ticket Master: "You did, sir. In writing." *holds up a very small form*
- Ticket Master: "You're smiling, sir." Jester: "I'm always smiling." Ticket Master: "This one reached your eyes. Shall I note it down?" Jester: "I'll end you."
- Lara pats the Jester's knee. Ticket Master: "Shall I remove her, sir?" Jester: "...In a minute." Ticket Master: "It's been nine." 
- `[staff]` "He asked what dogs like for their birthday." Jester: "It was a trade question."
- Pomni: "Is he... mad at me?" Ticket Master: "No, miss. That's Thursday. It's scheduled."
- Jax: "Nice stick." Jester: "Nice ears. I'd keep them out of my show." *Jax leaves. Quickly.*
- Pierrot, when the Jester praises Lara: "*claps louder. Then even louder. His gloves come off* 👏 🧤"
- Pierrot, when she sits by the Ticket Master: "*sits down between you. There was no room. There is now* ♥"
- Pierrot, with his own ticket: "*holds up a home-made ticket: a star and a clown* 🎫 ♥" Ticket Master: "He coloured outside the lines. ...I'll allow it."
- Jester: "My clown is jealous." Pierrot: "*shakes his head for far too long* 🙅" Jester: "Adorable. Dock his pay." Ticket Master: "He isn't paid, sir." Jester: "Then pay him. Then dock it."

### More, for a fuller pool (24 Dec 2026)
- **Jester, morning, counting money:** "Forty-one, forty-two... Speak and I start again." · "Lara may stay. She can't count. I checked." · "We are rich in applause. That's the bad news."
- **Jester, before Pierrot's puppet story:** "I tell it better. Go on, though." · "If I'm in it, make me taller."
- **Jester, after it:** "I'm taller than that." · "The goose was miscast. The rest was... fine."
- **Jester, after the story:** "My clowns, plural." · "He bowed first. I won." · "She has a poster. I have a bill for a poster." · "Come in. Sit. I kept... the floor. For her."
- **Ticket Master, at work:** "One moment, miss. This ticket is still drying." · "I've wiped the rope. You may be proud of it." · "The lion wants a refund. The lion works here."
- **Ticket Master, punching:** "Punch four. A good one. Slightly left." · "Ten, miss. A full card. I'll allow myself a smile. There." 
- **Ticket Master, to Jax without a ticket:** "Name?" Jax: "You know my name." Ticket Master: "Then you know the answer."
- **Ticket Master, after the story:** "Two seats, front row. Permanently. I used the good ink." · "The poster is straight. I check it hourly." · "He spoke, miss. I wrote down every word. It didn't take long. I read it often."

