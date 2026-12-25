# The voices: how the words get into the game
**Words and code are two separate jobs.** Astra writes the words, the Claude chat checks them, Claude Code puts them in with a tool that can change nothing else. Claude Code: leave this folder alone until step **P2** on the board.

| Folder | What | Who writes |
|---|---|---|
| `script/` | every line in the game today, per friend, in story order, each with a code (made by `node tools/voice_script.mjs make`) | the tool |
| `new/` | Astra's new lines, one file per friend: `mahito.md`, `pomni.md` … | Astra |
| `ready/` | checked and approved, this is what goes into the game | Claude chat |

## For Astra: understand it first
Raising Lara is a small story and parody game on a phone. Daddy (the player) raises Lara, a pink puppy. Characters from other shows live around her and slowly become her friends, from 0 to 10 hearts. There are no voice recordings: every line is read in a bubble.
Read in this order, before you write anything:
1. `docs/CHARACTERS.md`: the golden rules, **"How the friendship grows"**, **"Their part in the story"**, then the sheet of the friend you are working on.
2. `docs/VOICES.md`: the house rules, "Closer to the originals", and the talk that is already written for this friend.
3. `docs/PLAYTEST_1.md`, only section 5c: what was already decided for this friend.
4. The friend's file in `docs/voices/script/`, from top to bottom, like a play. Their scenes with others are in `12_together.md`, `13_circus.md` and `14_present_job.md`.

Then answer for yourself: what does this friend want from Lara, how do they talk, what changes from 0 to 10 hearts?

## What a good line does
- It sounds like the original character. Cover the name: is it still clear who is talking?
- They enjoy Lara's company and still tease, mock and brag. Strangers at 0 hearts, real friends at 10, and it is a road, not a jump. Only Pierrot is clingy and jealous. Never romance: she is a puppy.
- Length follows the moment: short when that is funnier or when she is busy, one to three sentences normally, more when the player needs the context. Not every line is a joke, and not every line ends on one.
- It fits the line before it, the line after it and what is happening in the scene. Nobody knows something that has not happened yet.
- Leave good lines alone. The ones under "Protect" in `docs/LINE_REVIEW_ASTRA.md` stay word for word.

**Learned from the first one (Mahito, `ready/mahito.md` is the example to follow):**
- Keep the edge. When an old line is sharper, stranger or creepier than the new one, the old one stays. Whimsical alone is too soft.
- A Chat line comes out of nowhere: it must make sense without the line before it in the list.
- Quests: keep the reason ("then they wandered off") and say it like a person: "before noon", not "between 10:00 and 12:00".
- Watch your own favourite phrases ("I want to see…", "Would you mind…"): once or twice per friend.
- Nothing that could be read as flirting. She is a puppy.
- If something happens in a TALK, give it a line of its own: *two little knocks come back*.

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
`node tools/voice_script.mjs check docs/voices/new/<friend>.md`, read it as a story, fix, copy to `ready/`. Try all of `ready/` with `apply`, run `test_quests` and the browser scenes, put `src` back.

## For Claude Code, in step P2
`node tools/voice_script.mjs apply docs/voices/ready/*.md` puts in every changed line. It compares all data before and after and undoes everything if anything else changed. A line that is not the same as in the script any more is left out and listed: put that one in by hand. STAGE, NEW and TALK are built with docs/PLAYTEST_1.md section 5. Write no lines of your own; a line that doesn't fit its bubble is noted in the LOG.
