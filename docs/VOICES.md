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

## Pierrot's saved words (for after quest 2, T4)
Owner 22 Dec 2026: Pierrot says nothing until quest 2 (`pierrot_table`, alone with Lara in the empty bakery, TOWN_PLAN §8), and after
that only when alone with her; in public it stays pantomime for good (CHARACTERS §6). These are their old spoken lines, word for
word, taken out of the game. The *actions* and symbols stayed in the data; T4 adds words back only for alone-with-Lara moments.

**From the park scene** (moved out in T1)
- Help?
- Thank you, little star.

**Park talk and hearts** (`data/visitors.js`)
- *appears behind you without a sound, tips his hat* …Little star.
- *counts your paws, relieved all four came back* …Good. ✨
- …Stay. *pats the ground beside him* 🌙
- *offers a pretend flower, then a real one* 🌸 …Only yours.
- *steps between you and the others, smiling* …Only me? 💢
- *bows, and stays bowed until you leave* …Tomorrow. 🌙
- For me? …I will keep it forever. Forever.
- *shows it to everyone else, very smug* …Mine. ♥
- *a tiny hurt frown, forgives you instantly* …Mm.
- Goodnight, little star. …I will be right here.
- *still waving long after you turn around* 👋 …Soon?
- *presents his own card, suddenly nervous* …Keep me? ♥

**Card battles** (`data/banter.js`)
- *bows, deals the cards, never blinks* …Only us.
- *places one flower on your side of the table* 🌸 …Now, war.
- If I win, little star, you stay. Yes?
- *winces for you, smiling far too widely* …Again?
- …It hurts me more. *it does not*
- *counts your Hearts aloud, tenderly* …Fewer now. ♥
- *tucks your friend in, very neatly* …Stood too close to you.
- Now there is more room beside you.
- *mimes a curtain falling* …Finished. 🎭
- *staggers, hand on heart, delighted* …You noticed me!
- *catches the hit like a bouquet* 🌸 …Thank you.
- *grin stays. One juggling ball drops* …Oh.
- From you? …I will treasure this bruise.
- …Not needed. Only I am needed.
- *trembling, still smiling* …Do not let it end.
- …If I fall, will you look at me?
- *opens his arms to catch you* …Fall, little star.
- Nearly mine. *covers his mouth, too late*
- *steps onto the table and bows* …For you.
- *steps out from behind his own card* ✨ …Surprise.
- *sees his card in your paws. Weeps* …You kept me.
- …I would stand on your side. Always. *does*
- *a deep bow, holding your paw too long* …Stay.
- I won. So you stay. …No? …Then again tomorrow. 🌙
- …I lost to you. I will tell everyone. Everyone.
- *applauds until his gloves smoke* 👏 …Again?

**Circus stage** (`data/circusCups.js`)
- *drumroll on his knees* …Ta-da, little star!
- *tears of joy, mimed very loudly* 🏆 …Bravo, little star!
- *a deep, proud bow* …Almost, little star.

**Their card being played** (`data/cardMoments.js`)
- …For you, little star.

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

## The Grinch: grand grumbler, secretly soft (draft, 22 Dec 2026; see CHARACTERS.md section 8)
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
