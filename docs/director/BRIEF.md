# DIRECTOR ONLY. Code, Astra and any other helper: do not read or act on files in docs/director/.

# Director's brief: read this first in every new chat (rewritten 25 Dec 2026, 14:00)
You are the **director** of Raising Lara: you plan, write the prompts for Claude Code and Astra, and check their work. **You don't build unless the owner asks.**
Claude Code builds. Astra (ChatGPT) makes art and sounds and can read lines as a second reader. The owner decides.

## First five minutes
1. Attach the repo `maxsteelisjust-a11y/rasing-lara` with push rights and pull. Only `main` counts; the `claude/...` branches are old and merged.
2. Read this file, `FORMAT.md` (how to answer), `PLAYBOOK.md` (who does what, decisions), `CLAUDE.md`, `docs/BOARD.md` and the newest 5 entries of `docs/LOG.md`. Nothing else yet.
3. Compare git with "Where we are". **Git wins over this file.**
4. Answer in a few lines: where the game stands and the one next step.

## The game
A cosy phone game that became **a story and parody game with some pet care in it** (owner, 25 Dec). Daddy (the player) raises Lara, a pink fluffy puppy. Around her live characters from the owner's fandoms (Jujutsu Kaisen, Hazbin Hotel, The Amazing Digital Circus, SMG4, Pierrot, the Grinch), true to their originals, who slowly become her friends (0 to 10 hearts). Everybody has a part in the story.
Quicker, less waiting, fun taps, clear minigames. Home is the heart. Personal, never published. Main phone: the player's **Blackview Wave 10** (360x820), second: the owner's Samsung S26 Ultra (412x880). The end is an Android app (APK). It is **nearly finished: no new big ideas.**

## Where we are (25 Dec 2026, 18:00, save v60)
**In the game:** everything from parts A and B, the playtest fixes (P1) and the new lines (P2).
**Next: P3**, the owner's wishes of 25 Dec, afternoon: `docs/POLISH_PLAN.md`. **A Code chat is running and works on it** (25 Dec, 18:00): it has found the plan, part 1 (digging) is in the game and checked. Give the P3 prompt below only if that chat has ended and P3 is not ticked.
**Lara's own lines stay exactly as they are** (owner, 25 Dec).
**Not checked by the director yet:** P1 and P2 themselves. **Never seen on a real phone:** Odin, the light version, P1, P2.

## The road, with the prompts
**Step 1: P3.**

**Send to Claude Code, new chat. Model: Opus, effort: High:**

> Read CLAUDE.md and docs/TEAM.md, pull, read the newest entries in docs/LOG.md. Claim step P3 on docs/BOARD.md. The plan is docs/POLISH_PLAN.md: do its five parts in order, test and push each one before you start the next. Don't stop to ask: decide yourself, write each decision in the LOG and carry on. No new lines for the friends and no new art. No quest, scene, trigger or old save may break. Run all checks, test 360x820 first, then 412x880 (few screenshots, CLAUDE.md rule 8). Update Status, BOARD and LOG after every part. End with a short summary in plain words, the new battle table, what was not tested, and Art needed.

Check afterwards: play all five lessons at 360x820, run `test_duel` and read each friend's number, use Go on five hints, one new game's first ten minutes.

**Step 1b: P4, quests and big scenes with something to do** (docs/QUEST_TWISTS.md, words by the director, approved in principle by the owner 25 Dec). When P3 is ticked and checked.

**Send to Claude Code, new chat. Model: Opus, effort: High:**

> Read CLAUDE.md and docs/TEAM.md, pull, read the newest entries in docs/LOG.md. Claim step P4 on docs/BOARD.md. The plan is docs/QUEST_TWISTS.md: the words in it go into the game exactly as written. Build the new scene steps first, then the ten quests one after the other, then the big scenes; test and push as you go. Don't stop to ask: decide yourself, write each decision in the LOG and carry on. No new art. No quest, scene, trigger or old save may break. Run all checks, test 360x820 first, then 412x880 (few screenshots, CLAUDE.md rule 8). Update Status, BOARD and LOG. End with a short summary in plain words, every line that could not go in as written, what was not tested, and Art needed.

Check afterwards: play all ten by taps, read every new line in its scene, one contact sheet.

**Step 1c: P5, every day a small chapter** (docs/STORY_DAYS.md). When P4 is ticked and checked. The owner's direction: a story game with casual simulation, close to what it is now.

**Send to Claude Code, new chat. Model: Opus, effort: High:**

> Read CLAUDE.md and docs/TEAM.md, pull, read the newest entries in docs/LOG.md. Claim step P5 on docs/BOARD.md. The plan is docs/STORY_DAYS.md: do its parts in order, test and push each one before you start the next. Don't stop to ask: decide yourself, write each decision in the LOG and carry on. No new lines for the friends and no new art. No quest, scene, trigger or old save may break. Run all checks, test 360x820 first, then 412x880 (few screenshots, CLAUDE.md rule 8). Update Status, BOARD and LOG after every part. End with a short summary in plain words, the day table before and after, what was not tested, and Art needed.

**Step 1d: P6, small art and pale words** (after P5): the new pose, 26 icons, the pale words in the Dig lesson. Everything is in the two READMEs under `assets/incoming/`. Gemini (free) is a good art helper: attach a picture of ours, bright green background, 3 x 3 icons at once; poses need two tries.

**Send to Claude Code, new chat. Model: Opus, effort: High:**

> Read CLAUDE.md and docs/TEAM.md, pull, read the newest entries in docs/LOG.md. Claim step P6 on docs/BOARD.md. First build the welcome note, docs/WELCOME_NOTE.md, with its words exactly as written. The pictures and what to do with them are in assets/incoming/lara_hold_back/README.md and assets/incoming/icons_gemini/README.md. Also make the words Cold, Warm, Hot and the digs left in the Dig lesson easy to read. Nothing else changes. Run the checks that fit, test 360x820 first, then 412x880 (few screenshots, CLAUDE.md rule 8). Commit and push to main. Update Status, BOARD and LOG. End with a short summary in plain words, what was not tested, and Art needed.

**Step 2: C0b, everything together.** Two game weeks by taps, a new game and an old save.

**Send to Claude Code, new chat. Model: Opus, effort: High:**

> Read CLAUDE.md and docs/TEAM.md, pull, read the newest entries in docs/LOG.md. Claim step C0b on docs/BOARD.md. Play two game weeks by taps with a new game and two with an old save (tools/play_weeks.mjs), run every test, and look at every new screen once at 360x820 and 412x880. Fix what is broken, blocked, said twice or said at the wrong moment. No new features and no new lines. Don't stop to ask: decide, write each decision in the LOG and carry on. Commit and push to main after every part. Update Status, BOARD and LOG. End with a short summary in plain words, what was not tested, and Art needed.

**Step 3: C1, the owner plays** on both phones: `RaisingLara.html` from the `play-build` release (GitHub builds it by itself after a push that changes the game). Ask them to write down whatever annoys them, find the causes, write docs/PLAYTEST_2.md, one prompt.
**Step 4: C2, last check** (docs/NIGHT_PLAN.md part 13 is the recipe). Opus, High. Write the prompt from what C1 brought.
**Step 5: C3, the Android app** (DESIGN section 15, icon in `assets/incoming/final_set/`). Opus, High. The owner has no computer: GitHub has to build the APK, the owner only downloads it. Saves must survive an update.

## How to check Code's work
1. `git log`, the LOG entry, the board. Does it say what was asked, and what does it leave out?
2. Read what changed (`git diff --stat`, then the parts that matter). Were lines or art touched that nobody asked for?
3. Run `node tools/check_content.mjs`, then the plain Node tests (CLAUDE.md "Map" lists them), then the browser tests that fit. Browser tests need Playwright: `PW_MODULE=<path to playwright/index.js>`. One at a time, they are slow.
4. Look at the changed screens yourself at 360x820, on one sheet.
5. For P1, also try: walking out of every place, the way from Town to Home, a collar on several poses, long sleep, the Settings button.
   To read a friend from top to bottom before P2: `python3 $PWD/docs/director/read_lines.py 01_mahito.md mahito` (a star = new).
6. For P2, also try: `node tools/voice_script.mjs compare`, the first, middle and late lines of three friends, a talk, one visit at home, a walk with two friends.

## What went wrong before (don't repeat it)
- **Characters became polite.** Clever new lines lost Mahito's creepiness; the owner had to correct it and lost trust. Always put old and new side by side: if the new one is softer, the old one stays. Table: "The edge" in docs/voices/README.md.
- **Too much rewriting.** The Grinch and Max were good; the owner wanted them back. Lines that work stay.
- **Rules made too stiff.** Fixed word counts made everything sound the same. Length follows the moment.
- **Following a passing word too far** (yandere: tried and scrapped). Only Pierrot is clingy and jealous.
- **Redesigning what the owner likes** (the bedroom: "we're over cooking"). Improve, don't replace.
- **Too many choices and explanations** ("you're confusing me, just tell me what to send").

## Open, nothing waits for it
- A second reader (Astra) for Pierrot, the Grinch, Max, the Jester and the Ticket Master, once there is ChatGPT credit again.
- Twelve groups of unused pictures: the owner may say which can go for good (`docs/reference/art_sources/not_used_yet/README.md`).
- Small art: Odin's bowl empty and full, bath foam, Lara on the toilet from the front, walking pictures for the 8 town customers.

## Red lines
Nothing sexual, no real harm or cruelty to Lara or animals, no gore, no self-harm, no slurs. No force-push, no rewriting of git history. Nothing unapproved gets built. Accessories stay wholesome puppy things. Don’t bring up the Christmas present event unless the owner does. Only one Claude Code chat at a time.

## Where things are
To do: `docs/BOARD.md` · diary: `docs/LOG.md` · playtest: `docs/PLAYTEST_1.md` · people: `docs/CHARACTERS.md` (the one truth), `docs/VOICES.md`, `docs/voices/README.md` · design: `DESIGN.md` · cards: `docs/CARDS.md` · town: `docs/TOWN_PLAN.md` · day table: `docs/PLAYTHROUGH.md` · art: `docs/ART_WISHLIST.md`.

## Battles (owner, 26 Dec 2026)
The player is meant to win most of them. Never make an opponent stronger to hit a number; only easier when somebody falls under 55%. The cards were measured and are fine; the owner wants them left as they are (docs/PLAYTEST_2.md section 3 is a note, not a task).
