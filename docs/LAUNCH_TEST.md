# The launch test: short, but the right things (C0b, new version)
The owner, 26 Dec 2026: "I want to do a launch, so I'm looking to bug test. I don't want it to take too long but it needs a test."
**This takes the place of the old C0b** (two weeks each with four games). Why that is enough: the robot already played 29 game days this morning without a crash; since then only the minigames (P9, P10) and Pierrot's first scene (P11) changed.
"Launch" = the Android app for our own two phones. It is never published.

## Already done by the director chat (26 Dec 2026, on 68dee8e)
All 32 tests that need no browser and the content check pass. Cake, pizza, stew and Pierrot's first scene played by taps and looked at, 360x820: good.

## What Code does
**Done, 26 Dec 2026:** what came out is in docs/LOG.md, "C0b: the short launch test".
1. **Every browser test once** at 360x820 (31 of them, `tools/test_*.mjs` that use game_page), `test_screens` and `test_cooking` also at 412x880. One that fails is run alone once more before anything is changed: is it the game or the test?
2. **Eight game days by the robot,** three games side by side: a new game, days 1 to 3 · an old save, three days with `--sleep` (never played before) · everything open (`late`), two days, at 412x880.
3. **The three open things** of the first round (docs/LOG.md, "C0b, first round"): tapping Lara in the bathroom in the evening gave no ring; the mark of Pierrot's puppet story did nothing; a talk and a card screen at the same time. Try each on purpose about ten times. Not seen again = write that down and go on. Also `test_busy_taps` "friend", which failed once.
4. **The slow phone:** `test_memory` (day, evening, stay) and one lesson, one dish and one walk through three places with `SLOW_CPU=6`.

**Mend only:** a crash, something stuck, something lost or paid twice, a tap that does nothing, words cut off or on top of each other. Anything that is only not pretty goes on a list in the LOG for the owner. No new features, lines, art or balancing. After a mend: its own test again, not the whole suite. No second round of game days.

## What the owner does, at the same time (about 30 minutes, on the phone)
Save a copy first, then a new game, and just play: letter, first ten minutes, a lesson, a bath, a dish, the potty, sleep until tomorrow, the town with Pierrot, close and open the game. Everything odd in a few words or a screenshot to the director chat.

## Then
One prompt with everything both found (C1 and C2 together) → the Android app (C3) → the app on both phones: install, load the copy, sound, back button, close and open.
