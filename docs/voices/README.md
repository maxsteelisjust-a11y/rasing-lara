# The voices: how the words get into the game
**Words and code are two separate jobs.** Astra writes the words, the Claude chat checks them, Claude Code puts them in with a tool that can change nothing else. 
**All of it is in the game since 25 Dec 2026 (step P2).** `script/` is made new from the game as it is now, so new lines can start from there at any time. The files that went in lie in `done/`: read them as examples, never `apply` them again, their codes belong to the old script.

| Folder | What | Who writes |
|---|---|---|
| `script/` | every line in the game today, per friend, in story order, each with a code (made by `node tools/voice_script.mjs make`) | the tool |
| `new/` | Astra's new lines, one file per friend: `mahito.md`, `pomni.md` … | Astra |
| `ready/` | checked and approved, this is what goes into the game next (empty now) | Claude chat |
| `done/` | in the game since 25 Dec 2026; `done/astra/` = her files before they were checked | – |

## For Astra: understand it first
Raising Lara is a small story and parody game on a phone. Daddy (the player) raises Lara, a pink puppy. Characters from other shows live around her and slowly become her friends, from 0 to 10 hearts. There are no voice recordings: every line is read in a bubble.
Read in this order, before you write anything:
1. `docs/CHARACTERS.md`: the golden rules, **"How the friendship grows"**, **"Their part in the story"**, then the sheet of the friend you are working on.
2. `docs/VOICES.md`: the house rules, "Closer to the originals", and the talk that is already written for this friend.
3. `docs/PLAYTEST_1.md`, only section 5c: what was already decided for this friend.
4. The friend's file in `docs/voices/script/`, from top to bottom, like a play. Their scenes with others are in `12_together.md`, `13_circus.md` and `14_present_job.md`.

Then answer for yourself: what does this friend want from Lara, how do they talk, what changes from 0 to 10 hearts?

## The edge: what may never get lost
The biggest mistake so far: lines became cleverer and **nicer**, and the character disappeared. Mahito was suddenly polite. That is worse than leaving the old line. Friendship grows, the character doesn't get milder.

| Who | Must be felt all the time, from the original | Too soft when … |
|---|---|---|
| **Mahito** | creepy, delighted, no idea of limits | he is only whimsical, polite, asks nicely |
| **Pomni** | cynical, panicking, dread she jokes about, snaps back, and kind anyway | she is only sweet and shy, thanks everybody, feels better at the end of the line |
| **Vox** | manipulative, vain, hungry for power, smooth until the rage breaks through | he is only a jolly show host |
| **SMG4** | fed up, sarcastic, a control freak in total chaos, swears | he is only tired and grateful |
| **Jax** | mean for fun, selfish, would swap you for a snack and tell you so, never sorry | the insult is followed by something nice, or he explains his feelings |
| **Gojo** | unbearably sure of himself, childish, late, annoying on purpose, for one second frighteningly serious | he is a kind teacher who praises her |
| **Pierrot** | obsessive, silent, too close, jealous behind a smile that never moves | he is only a sad, gentle clown |
| **The Grinch** | real loathing of cheer and noise, spite, grand schemes | he is a lonely old man who needs a hug. (His bad, grand denials stay: owner) |
| **Max** | sees through everybody | he is only cute |
| **The Jester** | cold, in charge, looks down on people, dangerous when quiet | he is flustered, or explains that he cares |
| **The Ticket Master** | polite and quietly alarming, he knows too much | he is only a nice man with rules |

**The edge check, for every single line you change:** put the old one and the new one next to each other. Is the new one at least as sharp, rude, creepy or bitter as this character should be there? If not, the old one stays, even if yours is cleverer. From 0 to 3 hearts lines may only get sharper, never softer. At 8 and 10 hearts there is one honest moment, and the edge is back in the next line.
At the end of your file write `SOFTER: ` and the codes of lines that did get milder, each with the reason. No reason, no change.

## What a good line does
- It sounds like the original character. Cover the name: is it still clear who is talking?
- They enjoy Lara's company and still tease, mock and brag. Strangers at 0 hearts, real friends at 10, and it is a road, not a jump. Only Pierrot is clingy and jealous. Never romance: she is a puppy.
- Length follows the moment: short when that is funnier or when she is busy, one to three sentences normally, more when the player needs the context. Not every line is a joke, and not every line ends on one.
- It fits the line before it, the line after it and what is happening in the scene. Nobody knows something that has not happened yet.
- Leave good lines alone. The ones under "Protect" in `docs/LINE_REVIEW_ASTRA.md` stay word for word.

**Learned so far (`done/` holds the examples to follow; Pomni, Vox and SMG4 needed almost nothing):**
- Keep the edge. When an old line is sharper, stranger or creepier than the new one, the old one stays. Whimsical alone is too soft.
- A Chat line comes out of nowhere: it must make sense without the line before it in the list.
- Quests: keep the reason ("then they wandered off") and say it like a person: "before noon", not "between 10:00 and 12:00".
- Watch your own favourite phrases ("I want to see…", "Would you mind…"): once or twice per friend.
- Nothing that could be read as flirting or worse. She is a puppy.
- Swearing: where the joke is just as good without the word, leave it out. Then it hits when it comes.
- Say "the training ring in the park", not "park mat". No real countries or real people.
- **Pierrot:** the mime is a thing one can see, exact and a little too much (*counts your paws. Counts them again, slower*), never a feeling in stars (*is sad*). What he says instead when alone is not the same thing in words: few words that make the mime stranger, or closer. In "The missing staff" (13_circus.md) he must not speak in front of the Jester: "It was me" and "It gets cold" become mime, the plan is in PLAYTEST_1 5c.
- **The Grinch:** his complaints have details nobody asked for. He was strong from the start: his old lines stay, new ones are written like them. **Max:** what he does, not what he feels; he is funnier the calmer he is.
- On a WALK nothing can happen, there are only bubbles.
- If something happens in a TALK, give it a line of its own: *two little knocks come back*.

## Scenes with more than one of them
All eleven are written, in the game and lie in `done/` (25 Dec 2026): Mahito, Pomni, Vox, SMG4, Jax and Gojo by Astra, checked by the Claude chat; **Pierrot, the Grinch, Max, the Jester, the Ticket Master, `acts.md` and `together.md` by the Claude chat** because Astra was out of credits. Those are worth a second reader when she is back.
- **First each alone, then together.** Write both friends' own files, then read every scene they are in: `12_together.md`, `13_circus.md`, `14_present_job.md`, and their lines in somebody else's script (Jax speaks in Pomni's first meeting).
- **They answer each other.** A group scene is not everybody saying one funny line in turn. Somebody wants something, somebody is in the way, somebody makes it worse, one of them wins, and Lara changes something.
- **You may change the other one's line in a scene too, when the answer needs it.** Then it must be right for both. For friends who are ready, only when the scene is really better for it, with the reason behind it in the file.
- **Everybody treats everybody differently.** Gojo and Mahito: smiling, and nobody blinks. Vox and SMG4: budget against talent. Jax and Pomni: he goes too far, she bites back. Mahito and Jax: partners, and Jax is a little scared. Pierrot steps in between, without a word. The Grinch counts the minutes. The table is in CHARACTERS.md, "Duo and group dynamics".
- **Movie night and picnic:** a friend Lara hasn't met is not there and their lines are left out. Every line must work without the one before it, and names nobody, unless the scene says _(only (if: …))_.
- **On a walk** two or three pass each other: two to four short bubbles. New ones are welcome, at most two for each pair of friends:
```
WALK vox + smg4
- Vox: …
- SMG4: …
```

## What must stay true, so no quest breaks
- 🔒 lines are only there to understand the scene. They can't be changed.
- A quest's *asks* must still tell the player what to do and match the 🔒 hint: same item, same place, same number, the same time of day. The *end* must match the 🔒 reward.
- `{days}`, `{friend}` and everything else in `{…}` stays. So do ★ and names of buttons.
- A line belongs to the moment above it. Gift lines name no food (the game picks one at random).
- _(needs: gojo)_ = only said when she has met Gojo. Don't name a friend in a line without that note.
- `[happy]`, `[annoyed]`, `[surprised]`, `[shy]`, `[laugh]` in front = the face. Leave it out and the old one stays. `[staff]` = the Jester's puppet staff speaks.
- Pierrot: `PIE012` is mime (*between stars*, with little pictures), `PIE012w` is what he says instead when alone with her. Max only barks and does things.
- Gojo, Pierrot, Max and the Ticket Master never swear. Vox and SMG4 do, freely. Jax and Pomni: anything worse than damn or hell is drowned by a cartoon noise (*HONK*). No slurs, and never cruel to Lara.
- At most 35 words in a bubble, about 16 in a small bubble, 32 letters when a card is played.

## How to hand it in: `docs/voices/new/<friend>.md`
Only what you change or add. One line each, exactly like this:
```
MAH011: I stepped on your shadow. It squeaked. So I did it again, to see if it was you or the shadow.
PIE040w: It will come back. I have made a plan. The plan is a chicken.

STAGE 0-3: MAH007, MAH010, MAH012
STAGE 4-7: MAH013, MAH016
STAGE 8-10: MAH019

NEW hello 0-3: …
NEW chat 4-7: …
NEW goodbye 8-10: …

TALK 7 "A title"
- Mahito: …
- Lara: …

WISH: something in a scene that words alone can't fix, in one sentence.
```
- **Changed lines:** the code, a colon, the new line.
- **STAGE:** sort today's Hello, Chat and Goodbye lines by hearts: 0-3, 4-7, 8-10. "More chat" lines keep their own hearts.
- **NEW:** fill up what is missing, so that each stage has about 3 hellos, 8 chats and 2 goodbyes. (Max: 2, 4 and 1. Not for the Jester and the Ticket Master: theirs change with their story.)
- **TALK:** two or three new ones besides the one in VOICES.md, three to six bubbles, the number = from how many hearts. Two at most for the Jester and the Ticket Master together. None for Max.
- At the top of the file, five short lines: this friend's story from the first meeting to 10 hearts, so the owner can read it.

Before you hand in: read the friend once more from top to bottom with your new lines in it. Does the story hold? Do three lines in a row have the same rhythm? Would another friend say it too?

## For the Claude chat
The codes belong to the script as it is now: don’t run `make` again before the new lines are in the game.
`node tools/voice_script.mjs check docs/voices/new/<friend>.md`, then `compare`: every line beside its old one against "The edge" (this comes first, before anything else), read it as a story, fix, copy to `ready/`. Try all of `ready/` with `apply`, run `test_quests` and the browser scenes, put `src` back.

## For Claude Code: putting new ones in
1. `node tools/voice_script.mjs apply docs/voices/ready/*.md` puts in every changed line. It compares all data before and after and undoes everything if anything else changed. A line that is not the same as in the script any more is left out and listed: put that one in by hand.
2. By hand, words only, in the file's own order:
   - **NEW** hello, chat, goodbye → `data/friendLines.js` (three lists per pool, from 0, 4 and 8 hearts); **STAGE** = in which list. Pierrot's `*mime* | alone: what he says instead` = `{ text, words }`.
   - **TALK** → `data/talks.js` (`from` hearts, or `story` = after so many scenes of "One little star"; Lara's answers `{ lara }`, what happens `{ does }`).
   - **WALK** → at the end of their people's in CHATS, `data/strolls.js`.
   - **ASIDE** (these two are never in the park or town together): "circus stage" → `data/circusMoments.js`; "get-together" → ASIDES in `data/groupEvents.js`, one while everybody sits down.
   - every **WISH** marked "yes".
3. `node tools/check_content.mjs` (length, swearing, names, faces), `node tools/test_talks.mjs`, `node tools/test_talks_play.mjs`, `node tools/test_quests.mjs`. Then `make` once, and move what went in to `done/`.

**Lara’s own lines (`data/speech.js`, `data/homeSpots.js`) stay exactly as they are** (owner, 25 Dec 2026). Write no lines of your own; a line that doesn't fit its bubble is noted in the LOG.
