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
  character (damn, hell, shit, ass; Jax, Gojo, SMG4 and Vox most, Pomni only when panicking, Pierrot never), never every line and never
  cruelly at Lara; no slurs. **Tone stays nice overall:** at least a third of any pool is plainly kind. Full rule in CHARACTERS.md golden rule 2.
- **Lara is the audience.** Lines talk to her, name her, use a pet name, and mention what is around (the room, her
  toy, the weather, whether she looks hungry or sleepy).
- **Same shape as the samples:** a tiny hesitation or joke, a real feeling underneath. Use "..." and "!" sparingly.
- **Pools per visitor (data):** greeting, idle (5+), gift liked, gift disliked, asks for help (quest), thanks (quest
  done), hearts 2/4/6/8/10 scenes, farewell, night or rain remark, "Lara looks hungry/sleepy" remark.
- **Look of the dialogue:** pixel head icon on the left (3 expressions: neutral, happy, annoyed; 128 px, transparent),
  speech bubble tinted per visitor, framed panel with a "Sample Lines" style title ribbon. See
  `docs/reference/visitor_speech_bubbles.jpg`. Bubble tints: Pomni cream-pink, Jax lilac, Gojo ice blue, Mahito
  soft sage, Vox peach-gold, Pierrot rose, SMG4 soft aqua.

## Line check (22 Dec 2026, Claude chat)
Read every line in `src/data/visitors.js` against the character and tone rules: all fit their voices, nicknames, swearing levels (Pomni only in panic, Pierrot never) and the "a third is kind" rule. The visitors already reference each other (Vox's "that radio fella", Jax and Pomni about Pierrot, Mahito about Gojo): keep doing that. Open points: (1) five gift lines name animal cards, fix with the card swap (CARDS.md section 5); (2) Mahito, Vox and Pierrot have no hearts 6/8/10 scenes and no quest yet, and Pomni and Jax have one quest each (content to write later; follow the pools above); (3) Mahito's "Hee hee" opens about a quarter of his chat lines, thin it out when adding more; (4) a few Pomni lines run past 12 words, trim when touched.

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

## Mahito: curious trickster, giggly, unsettling but harmless (draft)
Calls her "little one".
- "Hee hee. I only moved your cushion a tiny bit. Maybe."
- "Ooh, what's that? Can I poke it?"
- "Don't look at me like that. It was funny!"

## Vox: vain TV showman, flattering, glitches when annoyed (draft)
Calls her "darling".
- "Lara Live starts in five! Smile for the camera, darling."
- "Ugh, the signal's fuzzy. Ahem. As I was saying..."
- "You, my dear, have star quality. Obviously."

## Pierrot: gentle, theatrical clown, mostly silent mime (draft; see CHARACTERS.md §6)
Calls her "little star". Speaks rarely: picture-symbol bubbles (flower, heart, juggling ball) plus one or two soft words.
- "Oh, hello, little star. Shall I tell you a story?"
- "Three balls, then four... oh! Not those, those are fragile."
- "A gift for you. Ta-da! Do you like it?"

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
- Gift liked: "A gift? ...Don't watch while I open it."
- Gift disliked: "Bells. You brought me bells. Do you hate me?"
- Warm: "Fine. Sit here. Quietly. Like a good pup."
- Rain: "Rain. Finally, weather that understands me."

## Max: no words, only barks and emotes (22 Dec 2026; see CHARACTERS.md section 9)
Bubble tint: warm cream. His lines are emote tags the dialogue panel shows with his head icon: "Woof!", "[wag]", "[sigh]", "[head tilt]", "*sniff sniff*", "[roll eyes at the Grinch]". Lara's replies stay normal.

## Art needed for dialogue (also in ART_WISHLIST.md)
Pixel head icons, 128 px, transparent, 3 expressions each (neutral, happy, annoyed) for Gojo, Mahito, Vox, Pomni,
Jax, Pierrot: 18 icons (SMG4 adds 3 more, see ART_WISHLIST), 3 per row on 1 or 2 sheets. Match the sample (Pomni's jester hat, Jax's purple bunny ears).
