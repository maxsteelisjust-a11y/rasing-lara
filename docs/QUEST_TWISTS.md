# Quests and big scenes with something to do (part of step P4; words by the director chat, 25 Dec 2026)
**Why:** the friends are good, but of 35 quests about 25 ask for a job the player does anyway (9 bakery, 7 "train this", 5 "buy this", 4 "dig 2 cracks"; four friends ask for exactly the same digging). And in the big heart scenes one mostly watches.
**What:** ten quests get a small scene with a joke and something for the fingers. Every big scene gets one small thing to do. **Ids, order, needs, gates and rewards stay as they are.**

## Rules
- **The words below go in exactly as written.** Nothing added, nothing smoothed. If a line can’t stand (wrong place, wrong time), leave that line out and say so in the LOG. `*…*`, `[mood]` and *HONK* work as everywhere.
- 10 to 25 seconds each. Nobody can lose; a mistake is funny and it goes on. A tap skips waiting, never the game part by accident. Closed in the middle = it plays again from its start, nothing is lost or paid twice.
- **How it hangs in:** a `found` scene as it exists (data/meetings.js QUEST_SCENES), played from the talk where the quest is handed in and followed by `done`. Digging quests also get a moment at each find: a new field `beats` ({ 1: scene, 2: scene }), played at the crack right after the find card. Only cracks in the park count for these four, as their hints say; the friend turns up beside the crack for it and leaves again (never while he is in another scene). An old save that has one find already gets the second moment only.
- Places and coordinates are Code’s: Lara always in view, nobody on top of her, both sizes, day and night, with other friends standing about.
- **New scene steps** (one small file, all with a short tip line, thumb-sized, sound and a bounce at every touch):
  `hold` finger on the screen for a time, with things that tempt meanwhile · `breathe` hold and let go in turn · `tiptoe` tap only while somebody sleeps · `blink` tap at the right moment · `pick` choose one of two or three things standing there · `quiet` wait without touching. Existing ones do the rest: `trail`, `bark`, `tug`, `hop`, `chase`, `offer`, `toss`.
- No new pictures. Eyes and faces on stones and the pumpkin are drawn (two white dots with pupils, a line for a mouth, the outline colour of the game).
- **For saves that have done these quests already, and for everybody who liked them:** on the friend’s page a finished quest with a scene shows a small ▶ "Again". No reward, only when that friend is where it can play.

## 1. The ten quests
### Gojo · gojo_friend "Treasure hunters": the ground lies
- **ask:** "New lesson, kiddo. The ground sparkles, you dig, everybody claps. Boring. Today the ground lies to you, and so do I." · "Two cracks in the park. Follow your nose, not my finger. My finger is very convincing."
- **To do:** Here the moment comes **before** the digging: tapping the crack, three mounds of earth stand there, Gojo beside them points at one. A finger on a mound = Lara sniffs it; at the right one her tail goes. A tap on "Dig here" chooses. A wrong one is an empty hole, then choose again.
- **Crack 1,** he points at a wrong one: "That one. Trust me. I’m the strongest."
  - right at once: "[surprised] You ignored me. Me! …Good. Do that again."
  - wrong: "And there we have a beautiful hole with nothing in it. Who told you to listen to me?"
- **Crack 2,** he points at the **right** one: "That one. And this time I mean it. Or do I?"
  - right at once: "[happy] I told you the truth and you still checked. THAT was the lesson."
  - wrong: "I told you the truth and you didn’t believe me. Fair. I wouldn’t either."
- **done:** "Your nose knew before you did. Both times. You just kept looking at my finger." · "Here, a Gojo plush. Squeeze him if you need a second opinion. He agrees with me."

### SMG4 · smg4_props "Props department": two rocks, one parking space
- **ask** stays.
- **Find 1** (he runs in, sticks two eyes on the stone): "Look at him. A million years underground and he already looks late for work. Everybody, this is Gary."
- **Find 2** (eyes on the second one): "And this prick’s never used an indicator in his life. Also Gary."
- **Scene:** a parking space drawn on the grass, a Gary on each side. "One space. Two rocks. Neither of them’s insured. ACTION!" The player taps left and right in turn, each tap shoves one Gary a bit (*scrape*), until they meet in the middle: BONK, both exactly crooked in the space.
  - then: "[surprised] Cut! …No, don’t cut! He’s getting out of the car! HOW’S HE GOT A CAR?"
- **done** stays ("Perfect. This one’s reversing in…").

### Pomni · pomni_exit "Looking for the exit": a sign with a door on it
- **ask** stays.
- **Find 1** (`items/plaque_closed`: a door with a lock on it): "That’s a door. That’s a picture of a DOOR. With a lock on it. Okay. Okay! You don’t lock nothing. Something’s in there. Or we are."
- **Find 2** (`items/plaque_open`): "[surprised] It’s open. Lara. The door’s OPEN."
- **Scene:** she holds the open sign up in front of her, eyes shut. Each tap = one step with her, Lara close beside (four steps, right through nothing). Tip: "Tap: one step together". She opens her eyes.
  - then: "[surprised] Did it work? Are we out? …That’s the same tree. That’s the same damn TREE."
- **done:** "It’s a door to where I already am. Somebody sat down and MADE that. Somebody put little roses on it." · "Here, take the coins. I’m keeping the locked one. At least that one was honest. …We try again Thursday."

### The Grinch · grinch_shiny "Something shiny": Max has other plans
- **ask** stays.
- **Find 1:** the Grinch, hand out: "There. One shiny thing. Hand it over, pup. Slowly. That is worth more than this entire cheerful, revolting… MAX." Max has it in his mouth: "[wag]" → `chase` once round the grass, he gets away; then `trail`, three paw prints, to a fresh mound: he has buried it again. The Grinch: "He buried it. Under a flower. I wanted a hound and I raised a florist."
- **Find 2:** Max sits down on the find. "Max. Get up. Get UP. You’re sitting on my generosity." The player strokes Max once (tap), he rolls over, it is free: "[happy sigh]"
- **done** stays (the puddle).

### Vox · vox_advert "Thirty seconds of fame": do not look at the biscuit
- **ask** stays.
- **Scene:** "Thirty seconds, darling. You sit. You gaze at me. You don’t blink, and you do not look at the biscuit." · "[happy] There is no biscuit."
  `hold`, about 7 seconds, ON AIR. A biscuit rolls into the picture. It is pushed closer. By Vox. Lara trembles, one eye goes to it.
  - let go too early: "CUT! She looked at the snack. EVERYBODY looked at the snack. Who approved a snack with more charisma than me?" and again, each time a bit shorter.
  - held: "With a biscuit RIGHT there, and you looked at me. Do you know what I pay people for that, darling? Neither do they." She gets the biscuit.
- **done** stays.

### Pomni · pomni_calm "A calm paw": in, and out
- **ask** stays.
- **Scene:** they sit side by side. "Okay. Show me. You just… sit there? And breathe? In what ORDER?"
  `breathe`, three times: hold = in (both get a little rounder), let go = out. Pomni’s is much too fast at first; by the third they breathe together. Between two and three: "What if I do the in and then I forget how the out works? Has anybody CHECKED?"
- **done** stays ("I did it. I sat still. …").

### The Grinch · grinch_quiet "Quiet, please": the bell
- **ask** stays.
- **Scene:** he lies down on the lawn, Max beside him. An arm’s length away: a bell (`items/hat_bell`). "Somebody left a BELL here. On MY afternoon. Take it away, pup. If it rings, I’ll hear it. I hear everything. It’s a curse." He snores at once.
  `tiptoe`: Lara creeps to the bell and off with it, each tap a step, only while he snores (ZZZ, his belly goes up and down). When he snorts and it goes quiet: don’t tap. A tap then = *ding*, everybody freezes, one eye opens: "I HEARD that." and he snores on.
- **done:** "I slept. Eleven whole minutes. I woke up and hated nothing for a second. It was awful. …Well done, pup." · "Take this. Don’t spend it on bells."

### SMG4 · smg4_mark "Hit your mark": the X
- **ask** stays.
- **Scene:** "See the X? Run to the X. Sit on the X. That X is the only thing on this set I still control."
  `trail` with ❌: three times she gets there and the X lies somewhere else. After the second: "Why’s it MOVING? Mario, that’s not a pizza! Put the tape DOWN!" The last one sticks on SMG4’s shoe. Lara sits down on it.
  - then: "…That’s my foot. She’s sat on my foot. Nobody move, it’s the best shot of the day."
- **done** stays.

### Jax · jax_snack "Snack run": who’s got who
- **ask** stays.
- **Scene:** the bone lies on the lawn, on a string. "Oh look, a bone. Just lying there. Nobody’s holding the other end. Go on, fluffball."
  `trail` with 🦴: three times it jumps away just before she has it. After the first: "Ooh. So close." After the second: "You’re quick. For a pillow." Then she has it: `tug` with the bone, five taps, and Jax lands on his face: *HONK*.
  - then: "[annoyed] …The string was tied to me. You don’t get to know why."
- **done:** "Keep it. I’ll get another one and tie it to the back of Daddy’s slipper. Let’s see him teach you "stay" now." · "Here. Plush of me and Pomni. Squeeze her side. Mine’s off duty."

### Mahito · mahito_friend "Better this way": the staring game
- **ask** stays.
- **Scene:** he squeezes the pumpkin once between his hands (`mahito_smoke`). It has a face now, and it looks at Lara. "Look, it’s awake. It hasn’t found out what it is yet. Don’t tell it." · "Stare at it with me, little one. Whoever blinks first gets to be the pumpkin."
  `blink`: the eyes look left, right, at Lara, half close… and once they really shut: tap! Too early: "That was you. I’ll let it go. It won’t." and on it goes.
  - then: "[happy] It blinked! It lost! It gets to… oh. It already is. Nobody ever plans these things."
- **done** stays ("Better this way. See? Now it smiles back." · "A little me. It blinks once. I won’t say when.").

## 2. Hours that no longer fit
The bakery and the friends have longer hours now, and the quest itself says when they come. These **ask** lines lose their clock times, the rest of each stays:
- gojo_secret, second bubble: "Serve me at the bakery tonight. Every single extra, kiddo. I want the person behind me to have to sit down."
- mahito_shapes, second: "Come to my bench in the Curio Shop. Reshape two finds for me. They won’t mind. I asked one of them."
- mahito_cake, second: "Serve me the right shape at the bakery. You might have to hold it still."
- smg4_pasta, second: "Serve me twice at the bakery. I’m filming in real time, before that idiot invents farming."
- jax_shift, second: "Serve me at the bakery. Right tray, first try, no wrong taps. Go on. I wanna see you read."

## 3. Four thin lines
- gojo_sweets, done, second: "*munch* Top of a class of one. Still counts. Here, lunch money. I ate the lunch."
- smg4_craft, done: "Biscuit! Lifesaver. *crunch* …This is for dogs, isn’t it? …*crunch*" · "Strike’s over. Here’s your bonus. The union took a cut. I’m the union."
- vox_ratings, ask, first: "Your bakery has ratings, darling. They’re so low they were hiding under mine."

## 4. The big heart scenes: one small thing to do in each
The words stay, except where new ones stand here. The thing to do belongs to the feeling of the scene; it can’t go wrong. vox_duet has its howling already.
| Scene | What the player does |
|---|---|
| gojo_quiet (8) | `hold`: a finger on Lara keeps her sitting beside him; leaves drift by, the light gets warmer. Letting go: she looks up, and settles again at the next touch |
| gojo_race (10) | Tap quickly to run. He is always a bit ahead, waves, waits. The end stays the same |
| mahito_perfect (8) | After the tilt: three taps, each time she does something else (falls over, barks, chases her tail), and he has guessed something else each time (`mime`). Then: "[happy] Wrong! Wrong three times! I’m never wrong about what’s inside people. …Again." |
| mahito_hands (10) | `offer`: Daddy’s tap gives Lara’s paw into his open hand, instead of her walking there by herself |
| vox_lights (8) | Three taps, one studio light goes out with each, till only his screen is left |
| pierrot_box (8) | `offer`: the tap puts the leaf into the box |
| pierrot_words (10) | `quiet`, right after "I am glad it is you.": five seconds of nothing. A small line: "Don’t tap. He isn’t finished." Who taps: he looks at his shoes, breathes in and goes on waiting. After the second time it goes on by itself |
| smg4_review (8) | `bark` 6 with "Woof!" and a wagging tail: the more, the taller he sits |
| smg4_movie (10) | One tap = the clapperboard: the film starts |
| pomni_boring (8) | `breathe` once more, one time only, both together from the first moment (they have learned it, if "A calm paw" is done; else `hold`) |
| pomni_safe (10) | When she is dizzy: a tap = Lara’s paw on her shoe, she stands still |
| jax_leaning (8) | `hold` = leaning. As long as the finger stays she leans, up to 12 seconds, and the shadows get longer. Afterwards: "[annoyed] That was four minutes. You owe me three." |
| jax_favourite (10) | After "There. Gross.": `bark` 4, she tells the whole circus. Then his line "Tell anyone and I’ll deny it…" |
| grinch_hat (8) | `pick`: hat or bowl? Bowl: she drinks, it runs out of the hole over his foot (`water_splash`): "[annoyed] It has a HOLE. I said it had a hole. That was my dry foot." Then it goes on her head all the same |
| grinch_evening (10) | Three taps pull the quilt up over Lara, over Max, and over his knees. He says nothing |

**Diary notes** of changed quests stay true: read them against the new scenes.

## 5. Check
- Every quest above from new, and with an old save that is in the middle of it (one find, level there already, thing already in the bag). Each game played well, badly and not at all (no touch for 30 seconds: a hint, never stuck). Closed in the middle.
- Every sentence has to be true however the little game went.
- Never two of these scenes on top of each other or right after another when two quests end in one talk: the second waits until the next talk.
- `test_quests`, `test_close_friends`, `test_whereabouts`, `test_in_view`, `test_reopen`, `test_screens`, content check; a new test plays all ten and all sixteen by taps. The play bots learn the new steps. New lines into the script (`docs/voices/README.md`, last part).
