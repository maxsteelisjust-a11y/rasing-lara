# Visitor voices: the standard for every line of dialogue (owner, 20 Dec 2026)
Personality, likes, never-lists and heart ladders for each visitor live in `docs/CHARACTERS.md`. Read it first.
One rule: **each visitor must sound like themselves in 1-2 short sentences.** Used by Claude when writing line pools in
`src/data/visitors.js` (DESIGN §7), and by Astra when making portrait art. Owner supplied the Pomni and Jax samples
(the reference image); the other four are my drafts for the owner to tweak. Lines marked [owner] are final.

## House rules
- **Short.** One bubble = at most about 12 words, one or two sentences. A heart scene = up to 4 bubbles.
- **In character first.** Owner decision (20 Dec 2026): they stay rude, smug and sharp like their originals. Jax insults, Gojo calls
  Lara weak, Vox looks down on everyone, Mahito pokes and pranks, SMG4 snarks, Pierrot clings. The warmth sits underneath and grows with
  hearts. **Owner confirmed (22 Dec 2026): swearing, crude humour and jealousy are approved.** The game is light, crude and funny with a mature but cute theme: a swear is a punchline, used where it lands, not every line.
  **Hard lines:** nothing sexual, nobody really hurts or abandons Lara, no gore, no self-harm, swearing is fine where it fits the
  character (damn, hell, shit, ass; Jax, Gojo, SMG4, Vox and the Grinch most, Pomni only when panicking, Pierrot never), never every line and never
  cruelly at Lara; no slurs. **Tone stays nice overall:** at least a third of any pool is plainly kind. Full rule in CHARACTERS.md golden rule 2.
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
- Over 12 words: Pomni 8 lines, Jax 3, Pierrot 2, SMG4 1. Trim them.
**Still to write later:** only Gojo has a 6-heart scene, nobody has 8 or 10. Mahito, Vox and Pierrot have no quests; Pomni and Jax have one each. The visitor gift lines now name the character cards (CARDS.md section 5).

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
Calls Lara "pup". Bubble tint: soft mint. Swearing allowed in his grumbles, sparingly. At least a third of the pool is plainly kind.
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

## The Jester: commanding, slow, proud, rude through his puppet (24 Dec 2026, director's draft for the owner)
Calls Lara "little act", Daddy "handler", Pierrot "my clown". Never loud. Bubble tint: soft plum. `[staff]` = the puppet staff says it, in a squeaky voice, while he looks away. Code may add lines in this voice; keep these.
- **Hello:** "You're late. I hadn't started. Obviously." · "Ah. My little act. And the one who carries things." · "Smile. That wasn't a request." · "Sit. Not you, handler. Fine. You too."
- **Idle:** "My circus. My rules. My dog, if you're careless." · "Applause is free. So is the exit." · "I don't get nervous. I give nervous." · "The moon? Rented. I'm behind on payments." · "I once fired a cannon. He took it badly." · "Nobody leaves early. The doors are shy."
- **The staff:** `[staff]` "He practises that smile. Every morning. For an hour." · `[staff]` "You smell." *"I said nothing."* · `[staff]` "He likes the dog! He likes the dog!" *"Quiet. You're wood."* · `[staff]` "Your hair, handler. Was it a dare?" · `[staff]` "Ask him about the goose." *"Do not ask me about the goose."*
- **Before a show or cup:** "Break a leg. Not mine." · "Impress me. Others have tried." · "Tail up. Chin up. Standards up." · "If you fall, fall magnificently."
- **She won:** "Adequate. *claps for a full minute*" · "I taught her that. Nobody check." · "Again. I wasn't crying. Again." · "Fine. She's better than the lion."
- **She lost:** "You lost. Beautifully. Never do it again." · "The judge is wrong. I'll have him stuffed. With cake." · "Bad night. Good dog. Next." · "I've seen worse. I've hired worse."
- **Lara does something sweet:** "She sat on my foot. Nobody move." · "Stop licking the ringmaster. ...I didn't say now." · "She isn't afraid of me. How damn irritating." · "I don't have favourites. *looks at Lara* Shut up."
- **She is dirty / sleepy / hungry:** "Mud. On my stage. Bold choice." · "Asleep in the front row. Best review all year." · "Feed the act, handler. She's eyeing the clown."
- **Goodbye:** "Dismissed. Come back. That's also an order." · "The tent gets quiet. I prefer it. *doesn't*"

## The Ticket Master: soft, formal, dry, already knows (24 Dec 2026, director's draft for the owner)
Calls Lara "miss", Daddy "sir, as always". Never swears, never explains. Bubble tint: old gold. **The lines under "He knows" show only when they are true;** `{…}` is filled in by the game.
- **Hello:** "Ticket, please. No? I have yours here." · "Good evening, miss. You're exactly on time. You always will be." · "Ah. I've been expecting you since Tuesday." · "Mind the step. You trip on it next week."
- **Idle:** "I've had your ticket for years." · "You may leave whenever you like. People do say that." · "I don't sleep. It's a very long queue." · "Lost something, sir? No? You will." · "I once took a day off. Nobody got in. Or out." · "There's no row thirteen. Please don't sit in it."
- **He knows (true lines):** last place: "{place}, was it? You've brought some of it with you." · last meal: "{food}. There's a little on your chin, miss." · won a battle: "Congratulations on the cards. {friend} is still sulking." · lost one: "{friend} cheated. I can't prove it. I can only know it." · a new trick: "I hear you can {skill} now. I was up all night, proud." · a cup: "First place. I'd already engraved the ticket." · bath today: "Lavender. A brave handler. A wet handler." · potty oops: "We won't mention the rug, miss." · new furniture: "The {furniture} suits the room. I'd move it left." · away long: "{days} days. She counted. I only wrote it down." · late at night: "It's past your bedtime, sir. Hers was at eight." · a visitor at home: "{friend} was at your house. Do count the spoons."
- **Kind, almost by accident:** "Row one, seat one. It has a cushion. I didn't mention it." · "I punched your ticket twice. For luck. Don't tell him." · "It's quieter when you're here, miss. In the good way." · "She may stay. I'll say she's a very small gentleman."
- **Goodbye:** "Goodbye, miss. Hello, miss. Forgive me, that's tomorrow's." · "Safe home. The left path. You'll see why."

## The two of them, and Pierrot
- Jester: "How many tickets tonight?" Ticket Master: "Enough." Jester: "How many is enough?" Ticket Master: "You won't like it."
- Jester: "Who let the dog in?" Ticket Master: "You did, sir. In about a minute." *Lara walks in.*
- Ticket Master: "You're smiling." Jester: "I'm always smiling." Ticket Master: "This one's real. Shall I note it down?" Jester: "I'll end you."
- `[staff]` "He asked what dogs like for their birthday." Jester: "It was a trade question."
- Pomni: "Is he... mad at me?" Ticket Master: "No, miss. That's Thursday."
- Jax: "Nice stick." Jester: "Nice ears. Shall we see which comes off first?" *Jax leaves. Quickly.* (nobody is touched)
- Pierrot, when the Jester praises Lara: "*claps louder. Then even louder. His gloves come off* 👏 🧤"
- Pierrot, when she sits by the Ticket Master: "*sits down between you. There was no room. There is now* ♥"
- Pierrot, with his own ticket: "*holds up a home-made ticket: a star and a clown* 🎫 ♥" Ticket Master: "That one's valid. I checked."
- Jester: "My clown is jealous." Pierrot: "*shakes his head for far too long* 🙅" Jester: "Adorable. Dock his pay."
