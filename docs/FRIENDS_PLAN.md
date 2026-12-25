# Friends update: the plan (23 Dec 2026)
Steps A and B are built (23 Dec 2026); what was made simpler is in `docs/LOG.md`. §5 is still open.
For Code (building) and Astra (art). Read only the part your task names. Voices: `docs/CHARACTERS.md` + `docs/VOICES.md` (read before writing any line).

## 1. What was missing
- Hearts go to 10, but the story stops at 4 (Gojo 6). Nothing happens on the last half of the road.
- Mahito and Vox have no activity of their own. Jax has only two quests.
- "Dig two sparkly spots" is used three times. No new quest here uses it.
- Friends talk the same at 9 hearts as at 1.
What is already good stays as it is: meetings, bakery twists, town quests, Pierrot's puppets, the circus acts, Gojo's lesson.

## 2. Rules
- **Rude first, fond underneath.** Nobody becomes nice; they get caught caring and cover it badly. A joke comes before and after every soft line.
- **Swearing is a punchline:** at most one in a scene, never at Lara. Pierrot never swears. Pomni only in a panic.
- Humour comes from who they are, never from copied lines or plots. If a joke needs explaining, cut it.
- Lines are as long as the moment needs (VOICES.md). No new item, card or costume here: rewards are coins and friendship until the art exists.
- 6 hearts = a quest. 8 = a short quiet scene (3 or 4 bubbles). 10 = the finale (up to 6 bubbles and a few steps).
- **One big scene a game day.** A save that already has 8 or 10 hearts gets them one by one on different days, in order, and never misses one. The 8 and 10 scenes wait until the 6-heart quest is done.
- Scenes use the step player that exists (`data/meetings.js` QUEST_SCENES). No new scene engine.
- The lines below are the key beats. Code writes the few that are missing, in the same voice.

## 3. Step A: the stories (no art needed)

### Gojo · quest "Nobody touches me" (6 ♥)
Joke: he brags that his Infinity stops everything. Lara boops his leg.
- Ask: "Nobody can touch me, kiddo. Physics cries about it." / "Learn Come to level 2. Then try. You'll fail. Adorably."
- Need: Come level 2. Scene: he calls her from across the grass, arms folded, smug. She trots up and bumps his leg.
- Done: "[surprised] …Huh. You touched me." / "I let you in. On purpose. Obviously. Shut up." / "Tell nobody. Especially not the panda."
- **8, the quiet bit:** he sits. "Being the strongest is great. Ten out of ten." / "Bit quiet up here, though." / Lara lies against him. / "…Five minutes. Then I'm cool again."
- **10:** a race across the park. He cheats, looks back, and waits for her. "Hell, kiddo. You nearly had me." / "My best student is a puppy. The others will sulk." / "Same time tomorrow. As equals. Mostly."

### Mahito · quest "One duck too many" (6 ♥)
Joke: he turned her rubber duck into three and lost count. The prank gets him.
- Ask: "I made your duck into three ducks. Hee hee." / "Then they wandered off. Find them, little one." / "I may have miscounted. How exciting."
- Need: find 3 ducks in the park (picture: the rubber duck toy). Scene: he steps back to admire them, onto a fourth. SQUEAK. He falls over.
- Done: "[surprised] Oh! So THAT'S what it feels like!" / "Being the toy. Awful. Do it again." No apology, only delight. The extra ducks pop and are gone; her own duck stays hers.
- **8:** "I could change you, you know. One little squeeze." / "I looked for the bit to fix." / "[annoyed] There isn't one. It's very irritating."
- **10:** he holds out his hand, stops, puts it behind his back. "I decided not to reshape you." / "Do you know how rare that is?" / "Everyone else is clay. You're just… Lara." / "Ugh. Horrible feeling. Come back tomorrow."
- **His activity, "Follow the string"** (once a day, his play button): he ties an invisible string to someone and Lara sniffs out who is on the end. The existing **trace** mechanic, three strings, each more tangled. At the end: Daddy's sock, the goose, or Mahito himself. "Everyone has strings, little one. Pull that one."

### Vox · quest "Dead air" (6 ♥)
Joke: the biggest show on earth has one viewer, and she is asleep on the sofa.
- Ask: "Tonight's broadcast is historic, darling. Watch from your lounge." / "Everyone will be watching. Everyone. Probably."
- Need: be in the lounge. Scene: his face fills the lounge TV, the picture dies, he panics. "Are we live? Who's watching? Numbers! Somebody?!" / "[shy] …One. One viewer." / Lara lies down in front of the screen and stays.
- Done: "[annoyed] That was a technical rehearsal. Nobody saw a damn thing." / "You stayed on my channel, darling. Good taste. That's all."
- **8:** the lights go off after a show. "They always leave when the lights go off." / "You didn't. Is something wrong with you?" / "Don't answer. Stay. Free of charge. I never say that."
- **10:** a duet. He steps out of the light and gives it to her: she howls, he keeps time. "Ladies and gentlemen… Lara. And, fine, featuring Vox." / "That's second billing. I've never said that out loud." / "Ahem. Bzzt. There's dust in my circuits."
- **His activity, "Lara Live"** (once a day, his play button): three cues on air, Sit, Paw and Howl (poses she has). The existing **ring** mechanic; hits push a big "RATINGS" number up, misses make him glitch. The end line depends on the stars: "Record ratings! I'm a genius." / "Decent. For daytime." / "We'll blame the weather, darling."

### Pierrot · quest "Under one moon" (6 ♥)
Joke: he plans the perfect evening alone with her. The moon keeps watching, so he is jealous of it.
- Ask (mime / words): *two small figures, a bridge, one moon* / "The bridge. Only us. Nobody else. Nobody."
- Need: visit Willow Bridge. Scene: he bows, sees the moon, holds up his hat to block its view of her. It does not work. He sulks. Then he forgets to grin for a moment and smiles properly, small and shy.
- Done: "Even the moon looks at you." / "I will allow it. Once." 
- Hat off is only mimed (no such picture yet). Use his shy picture.
- **8:** he shows her his treasure box, proudly: a stick she chewed, one biscuit crumb, a tuft of fluff. "Yours. All of it. I dusted them." / "…Is it too much?" / Lara adds a leaf. He nearly drops the box.
- **10:** alone with her he puts the juggling balls down and speaks his first whole sentence. "I am glad it is you." / then a long pause, and "…I practised that. For nine days."

### Pomni · quest "Was that me?" (6 ♥)
Joke: she laughs for the first time and thinks something is wrong with her.
- Ask: "Jax says I juggle like a falling cupboard." / "Do one show with me? A good one? Please?"
- Need: 2 stars or more in her juggling act once, while the quest runs. Scene: a ball bounces off the duck, off Jax, into her hat. A huge laugh comes out.
- Done: "[surprised] What was that noise? Was that ME?" / "Oh my god. I laughed. Is it fatal?" / "Do I… have more of those?"
- **8:** they sit. "I had a normal life, I think. A desk. Boring." / "I'd give anything for boring." / "This is close. You, me, no screaming. Very close."
- **10:** a twirl, she gets dizzy. "I counted. Zero panics today. Zero!" / "I still want the exit. Just… not today." / "I feel safe. Don't tell the balloon."

### Jax · quest "Not a rescue" (6 ♥, needs Pomni met)
Joke: he will do anything to fix it except say sorry.
- Ask: "So Pomni's hiding. Prank went a bit… whatever." / "Lantern Lane. I'm not worried. I'm bored. Move."
- Need: visit Lantern Lane. Scene: Pomni behind the flowers, shaking. Lara sits with her. Jax arrives with her lost hat bell and drops it on the grass. "Found this. In the trash. Where I left it. Safely." / Pomni: "Is that… an apology?" / "Hell no. It's a bell. Idiot."
- Done: "You tell anyone, fluffball, and I glue your bowl shut." / "…She okay? I don't care. Just asking."
- **8:** she leans on him. "What are you doing. Stop that. That's leaning." / he freezes, ears flat. / "…Nobody's looking. You've got one minute."
- **10:** "Okay. You're my favourite fluffball. There. Gross." / "Tell anyone and I'll deny it. And cry. And sue." / he pats her once and climbs back on the roof.

### SMG4 · quest "Stunt double" (6 ♥)
Joke: Mario was booked for the big jump. Mario is stuck in a vending machine.
- Ask: "I need a stunt double. Mario's stuck in a vending machine." / "Jump level 2, legend. One take. I'm out of money."
- Need: Jump level 2. Scene: three, two, one, she jumps it perfectly. He forgot to press record.
- Done: "Perfect take! Best I've ever… it wasn't recording. Shit." / "You know what? I saw it. That counts." 
- **8:** he sits with the laptop. "Can I ask you something? Are my videos any good?" / Lara wags at the screen. / "You're a dog. You'd wag at a sock." / "…Thanks, legend. Best review I ever got."
- **10:** the title card "LARA: THE MOVIE", in the park for now (the movie night with everyone comes later). "Starring you. Directed by me. Ruined by Mario." / "Eleven years of videos. This one's my favourite." / "Don't make me say it twice. It's not in the script."

### Closer talk (from 6 ♥)
Each friend gets 3 more everyday lines that only show from 6 hearts: more honest, just as rude. A line written `{ text, from: 6 }`. Two of the three may mention another friend they have met (`needs`), using the pairs in CHARACTERS "Duo and group dynamics".
Examples: Jax: "I told Pomni you're my dog now. She cried. Win." · Gojo: "I bragged about you at work. For three hours." · Mahito: "I practised being nice. It itches." · Vox: "I named a camera after you. The good one."

## 4. Step B: three places (after Astra's pictures)
Each opens when that friend's 6-heart quest is done, with an invitation, and is reached from the Map. One reason to go there each, no shops (shops belong to town).
| Place | Opens with | What you do there |
|---|---|---|
| **Gojo's academy** | "Nobody touches me" | his 8-heart scene moves here; his orb fetch here has a longer throw |
| **Lara Live studio** | "Dead air" | "Lara Live" is played on the real stage; the duet moves here |
| **SMG4's Edit Bay** | "Stunt double" | the **Blooper reel**: one still a day of a pose Lara did, framed with a silly caption, collected in the Journal (her existing pose pictures, no camera feature) |
Mahito keeps his burrow in the park. Pierrot, Pomni and Jax have the circus.

## 5. Later
Costumes and house pieces from each friend (DESIGN 18.3, 18.4), then movie night with everyone (DESIGN 18.6): DONE 23 Dec 2026. No brand-new friend until these seven are finished.
