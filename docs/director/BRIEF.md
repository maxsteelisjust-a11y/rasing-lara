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

## Where we are (25 Dec 2026, 14:15, save v58)
**In the game:** everything from parts A and B: the house, town, circus, park, friends' places, cards, tricks, tracking, sound, Odin (the owner's real dog) and the light version for the Wave 10.
**On its way:** step **P1** (playtest fixes, docs/PLAYTEST_1.md sections 1 to 4 and 6) is half built in the Claude Code chat "Raising Lara game development" (the owner's old account). That chat hit its usage limit; the limit resets at **15:50 on 25 Dec**. **Nothing of P1 is on git yet, the work only lives in that chat.** Seen in the owner's screen recording: the training ring, Lara's neck, the rings in minigames, the quicker first weeks (section 3), training (section 4) and something at the bed were being worked on; how far each one is, nobody knows. So **don't let a new chat start P1 again** while that chat can still be woken up.
**Ready, not in the game:** the new voices. 484 changed lines and 207 new ones for eleven friends in `docs/voices/ready/`, approved by the owner. They go in with step **P2**.
**Lara's own lines stay exactly as they are** (owner, 25 Dec).
**Checked by the director (25 Dec, 360x820 only):** Odin (B3: `test_odin`, `test_odin_play` acts, taps, care, food, and pictures), Lara's softer sounds (B4: `test_sound`; nobody has listened) and the light version (C0: at most 92 MB by day, 97 in the evening). All good. The `play-build` download has all three in it.
**Never seen on a real phone:** Odin, the light version, all new lines.

## The road, with the prompts
**Step 1: P1.** First look at git: is it ticked on the board?
- Ticked: check it (list below), then give step 2.
- Paused at the limit (now): after 15:50 the owner sends this.

**Send to the Claude Code chat that was paused (keep its model and effort):**

> Before anything else, save your work so nothing can get lost: commit all of it, finished or not, and push it to a branch called p1-work. Then pull main, bring in every part of P1 that is finished and passes its tests, and push that to main. Write in docs/LOG.md what is done, what is half done and what is still missing from P1. Then carry on with the rest and push after every finished part.

- Not ticked, the old chat can't be woken up any more: give this (look for a branch `p1-work` first and name it in the prompt).

**Send to Claude Code, new chat. Model: Opus, effort: High:**

> Read CLAUDE.md and docs/TEAM.md, pull, read the newest entries in docs/LOG.md. Step P1 on docs/BOARD.md was started by another chat that has ended: take it over. The plan is docs/PLAYTEST_1.md, sections 1 to 4 and 6. Leave section 5 and docs/voices alone, that is step P2. First see in git what is already done and only build what is missing. No quest, scene, trigger or old save may break. Run all checks, test 360x820 first, then 412x880 (few screenshots, CLAUDE.md rule 8). Commit and push to main after every part. Update Status, BOARD and LOG. End with a short summary in plain words, what was not tested, and Art needed.

**Step 2: P2, the new lines go in.** Only when P1 is ticked and checked.

**Send to Claude Code, new chat. Model: Opus, effort: Extra high:**

> Read CLAUDE.md and docs/TEAM.md, pull, read the newest entries in docs/LOG.md. Claim step P2 on docs/BOARD.md. The plan is docs/PLAYTEST_1.md section 5 and docs/voices/README.md, the last part. The words are finished in docs/voices/ready/: put them in word for word with tools/voice_script.mjs, don't write or change lines yourself and don't run "make" before they are in. Then build what they need: hello, chat and goodbye by hearts, the talks, the new walks, and the scene changes named in 5c. Take out the old 12 word rule and the limits on how often somebody swears, in the checker and the tests. Lara's own lines stay as they are. No quest, scene, trigger or old save may break. Look at the longest lines on screen, also with Bigger text. Run all checks, test 360x820 first, then 412x880 (few screenshots, CLAUDE.md rule 8). Commit and push to main after every part. Update Status, BOARD and LOG. End with a short summary in plain words, every line that could not go in as written, what was not tested, and Art needed.

**Step 3: C0b, everything together.** Two game weeks by taps, a new game and an old save.

**Send to Claude Code, new chat. Model: Opus, effort: High:**

> Read CLAUDE.md and docs/TEAM.md, pull, read the newest entries in docs/LOG.md. Claim step C0b on docs/BOARD.md. Play two game weeks by taps with a new game and two with an old save (tools/play_weeks.mjs), run every test, and look at every new screen once at 360x820 and 412x880. Fix what is broken, blocked, said twice or said at the wrong moment. No new features and no new lines. Don't stop to ask: decide, write each decision in the LOG and carry on. Commit and push to main after every part. Update Status, BOARD and LOG. End with a short summary in plain words, what was not tested, and Art needed.

**Step 4: C1, the owner plays** on both phones: `RaisingLara.html` from the `play-build` release (GitHub builds it by itself after a push that changes the game). Ask them to write down whatever annoys them, find the causes, write docs/PLAYTEST_2.md, one prompt.
**Step 5: C2, last check** (docs/NIGHT_PLAN.md part 13 is the recipe). Opus, High. Write the prompt from what C1 brought.
**Step 6: C3, the Android app** (DESIGN section 15, icon in `assets/incoming/final_set/`). Opus, High. The owner has no computer: GitHub has to build the APK, the owner only downloads it. Saves must survive an update.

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
