# Work log
One entry per work session, **newest on top**. Add, never rewrite old entries.
Template:
```
## YYYY-MM-DD · Name · short title
Did: what changed (files/features), in plain words.
Tested: how (phone-size screenshot, save reload…).
Open: anything unfinished or unsure.
For Astra: / For Claude: notes to the other helper.
Art needed: (or "none")
```

---

## 27 Dec 2026 · Claude · C3: the app is out
Did: the owner pasted the two secrets, the app is built with the real key and lies as `RaisingLara.apk` beside `RaisingLara.html` in the `play-build` release. The board's C3 is done; trying it on the real phones belongs to C1. No game code changed.
Tested: the file in the release carries the right key. A second build was made on purpose: on all three emulators the published app was installed first and then updated (number 518425 to 518433), her save was still there, and everything else of `tools/test_app.mjs` passed too.
Not tested: a real phone, a long game inside the app.
Art needed: none.

## 26 Dec 2026 · Claude · C3: the Android app
Did: the game as an app for the phone (`app/`, Capacitor; handbook: docs/ANDROID_APP.md). GitHub builds it, signs it, plays it on three emulators and puts `RaisingLara.apk` beside `RaisingLara.html` in the `play-build` release. The HTML version and its build stay as they are (only the release's text names the app too). New icon, whole screen, upright, no internet permission at all.
**Waits for the owner:** the key and its password as two GitHub secrets (`LARA_KEY`, `LARA_KEY_PASSWORD`); helpers can't set them from here. Until then every run builds and tests, says in yellow that the key is missing, and publishes no app: one with a throwaway key could never be updated.
**In the game** only what the app needs: `core/phoneApp.js` (new), "Save the file" goes into Downloads through the app, the two full screen rows are gone from Settings inside the app, one new line for when the phone won't keep the file.
**Found by the emulators and mended before it went out:** the second press of back left the game without asking (a web view jumps over history steps not made by a tap; now the page takes the step itself) · the top bar stood too low or under the camera hole, depending on the web view's version (now the app measures the hole itself).
Decided: Android 10 or newer · the number of a build = minutes since 1 January 2026, so it always rises · the key's public half is in the repository and a build with any other key stops · the phone's own letter size doesn't change the game, it has "Bigger text" · back with nothing open puts the app in the background instead of ending it · if Google's backup is on, the phone may keep a copy of the save by itself (Android's normal way, not tested, don't count on it).
Tested: `tools/test_app.mjs` by real taps and keys, all of it on Android 15 (720x1640, web view 124), 16 and 17 (1080x2340, web views 133 and 145): start without any network, full screen, turning the phone, sound off in the background and with the screen off, back, the file in Downloads (twice), text copied and pasted, a copy made by the HTML version in Chrome loaded from the phone's file list, the save after closing by force and after installing the app over itself, camera hole, keyboard. The signing script with the real key, a half one, a wrong password and another key. `test_settings` in the browser. Looked at: letter, room, Settings, saving, pasting, file list, camera hole, icon.
Not tested: a real phone (speed, sound by ear, vibration, Samsung's own file list), an update with the real key and a higher number (the build tests that by itself from the second published app on), a long game inside the app.
Seen, left alone: back in the HTML version may have the same fault in Chrome on a phone (a second press leaves without asking when nothing was tapped in between). Only suspected, not tried.
Art needed: none.

## 26 Dec 2026 · Claude · C0b: the short launch test
Did what "What Code does" in docs/LAUNCH_TEST.md says, nothing more. **No crash, nothing lost, nothing paid twice in what was played after the mends.** Two real bugs found and mended:
1. **The mark of Pierrot's puppet story did nothing** (open since the first round). Two causes: a little moment of the Jester and the Ticket Master called Lara away while she was on her way to the mark; and the mark came back for a second while the Jester took his seat, so a second tap started the story twice and everything stood still for good. Now nobody calls her away while she is on her way to something Daddy tapped (that goes for the circus moments, visitors at home and Odin, `scenes/roomVisit.js`), and the room is held still from the first tap (`scenes/meetingScene.js`). Before: 4 of 4 tries nothing. After: 18 of 18 start once and pay once.
2. **A talk and a card screen at the same time** (open since the first round): a quick finger on "Done" after a battle that began in a talk; the card she won opened over the talk. Before: 10 of 10. Now the card waits until the talk or the scene is over (`ui/cardReveal.js`): 0 of 6.
**The third open thing, not seen again:** tapping Lara in the bathroom in the evening. 12 rounds of 6 taps after bath, brushing and potty: the ring came every time, except while she still sits on the potty (there a tap cheers her on, as planned) or walks off that moment. `test_busy_taps` "friend" passed too.
**The game days:** a new game, days 1 to 3 (360x820): nothing odd · an old save (v55) with long sleep, three days: one odd thing, a talk and a card at once (number 2, that game ran on the code before the mend) · everything open, days 13 and 14 (412x880): day 14 stopped at a lesson, four minutes in one place. **That was the robot, not the game:** in the Sit lesson its finger slid from "Paw" to "Wait" without lifting, so the game went on waiting for a new press. Seen again on purpose once in 64 lessons, never in 64 after its finger was mended; the day was played again from its own save, to the end. What was seen on the first try of day 14 itself is not proven, only very likely: the robot didn't write down where it stood. It does now.
**The slow phone:** pictures 83 to 89 MB of 120 (day, evening, long in one place) · six times slower: a lesson, all dishes of the dish part, and bedroom, park, town, bakery and back: all fine, 2.7 to 6 seconds from place to place.
**Tests that were wrong, not the game** (mended): `test_exits` (the Jester stepped into the tent door), `test_chapters_play` (the morning card came in between), `test_battle_screen` cup (the robot had won the cup before the test looked), the robot's finger in Come and Sit (`tools/play_bot.mjs`).
Decided: an old save = a real v55 one, made with the version of that time · the lost second day was played again from its own save, that is no second round · after the mends only the tests round them, not the whole suite · no new test files, the tries were made with throwaway scripts.
**Small things, left alone:**
- Tapping a friend or the Jester who stands right in a doorway talks to them instead of leading out. Planned that way, but in the tent door it can be a surprise.
- In "Come" from level 8 on, if somebody had never been shown the first treat, the hand could send her away from two treats in her own lane. Only on paper; whoever is that far has seen it long ago.
- `test_circus_play` (talk), `test_says` and `test_odin_play` (food) fail now and then when other tests run beside them; alone they pass.
- `play_weeks` says "the Map to grinch_den: she stays in grinch_ledge" in every game: the robot doesn't know the cave's door. False alarm.
- `playwright-core` in the main folder is a leftover link from an earlier session.
Tested: all browser tests at 360x820, `test_screens` and `test_cooking` also at 412x880, all tests without a browser, content check. After the mends: visits, Odin, circus, puppets, park, close friends, rewards, card battles, heart scenes, tracking, every minigame. `test_play_build` ran on GitHub with both mends and passed. Looked at: the card and the start of the puppet story at both sizes.
Not tested: a real phone, real sound by ear, the Android app (it doesn't exist yet), a second round of game days on the mended game.
Art needed: none.

## 26 Dec 2026 · Claude · P11: the goose really bullies Pierrot
Did: the middle of his first scene in town, with the steps of docs/PIERROT_MEETING.md, not one place or time changed: the goose runs into him, *peck!*, he throws his hands up and the flyers fly; it comes back twice more, he shrinks away towards Lara and holds his hand; he looks to her for help; she barks it off him ("The goose is hurting him! Tap to bark"); he shows the sore finger; Daddy puts the plaster on. The beginning, everything from the plaster on, his silence, first heart, 15 coins, diary line and "Lost flyers" are untouched. Pierrot's script, docs/TOWN_PLAN.md section 3 and DESIGN's line about him say the same.
Tested: by taps at 360x820 and 412x880 to the end; closed at the barking and opened again (nothing given, it starts again and pays once); "The goose is back" for old saves (no second heart, no coins, the quest starts); after a reload it doesn't come a second time; no errors. Looked at: the goose's part, the barking and the plaster at 360x820, three moments at 412x880. Content check, test_quests, test_bakery, test_guide, test_save_migration, test_in_view, the first ten minutes of test_guide_play (360) and every test that needs no browser pass.
Not tested: a real phone, the scene in the evening, the other tests that play in the browser (they come with C0b, which has not been started, as asked).
Art needed: none.

## 26 Dec 2026 · Claude · P10 parts 4, 2 and 3: cooking is clear, the dishes look like their pictures, the lessons and care games explain themselves, the sound test is mended
**Part 4, clear what to do:** one line on a strip close to the food says what to do, all the time, also when he knows the dish (`minigames/care/sign.js`); the title is the step's name. The moment itself is told in big gold ("Let go!", "Now! Tap!", "Swipe up!", "Catch it!"), a slip says why ("Too early", "It boiled over!"), small signs count eggs, pots, pancakes, things to cut and toppings that are left. Two halves have two lines ("Rub the icing all over", then "Tap to put the berries on").
Decided: the hand comes in the first three games with a move until it was done right once, later after 4 seconds without anything right; never gone after a wrong touch · the counter begins a little higher, so the line has room under its edge and never covers her face · the oven: a tap while it is still raw does nothing ("Not yet!") instead of spoiling the dish · the pan: a swipe that comes a little early counts as soon as the side is done, a soft shadow shows where the pancake comes down · the pot: a finger that stays down heats again once it has cooled.
**Part 4, the dishes:** the cake comes out of the oven bare, on its own plate, and the painted cake (icing, cream, moon, blossoms) appears where he rubs. The pizza is laid with an even sauce, tomato slices and cheese flakes and comes out golden with melted cheese on its painted plate. Porridge in the bowl with the moon. Carrot flowers and pieces of chicken in the stew. Everything is cut from the pictures there are (`tools/make_dish_parts.py`), no new art.
Decided: from 72 of 100 rubbed the rest of icing and sauce closes by itself · no moon cakes on the cake any more, only berries and stars, a little smaller; one put on the moon or a blossom lands in front of it · the finished dish stands before her for 1.3 seconds with sparkles (a dish takes that much longer), then the results card comes and the dish peeps out under it · what she eats in the kitchen is the same dish. Recipes, moves, stars, prices and her lines are as they were.
**Part 2:** played like somebody who only reads the screen. **Bath and brushing** have the same strip and the same rule for the hand: "Hold and move the water over her", "Wait till she holds still…" then gold "Swipe up!", on a tangle "small slow strokes", "Too fast, it pulls!", "The other way". **Come, Jump, Dig, Track:** the line under the title always stands there, and what is new comes once with a hand and a line and waits for him (`lessons/once.js`): the first treat beside her, the first thing in her way, the first toy; the first hop, the first big jump ("Press and hold") and the first treat in the air, just where the jump has to begin; "Tap a patch 3 times to dig" (nothing said that before) and what hot, warm and cold mean; the first two prints and the first leaves, and that orange duck feet are the wrong ones.
Decided: once in every save, also in one that knows the lessons ("Show help again" in Settings brings them back) · a big jump that was only tapped waits again at the next cones, until he has held once · the very first shake after a bath waits up to 4 seconds more, the towel is the shortest moment of all · the ticklish spot and the big fluff stay a surprise, only the fluff says "Tap her!" · speed, levels, stars and plans are untouched.
**Part 3, the sound test:** both parts were the test's fault, the game was right. "Nothing before the first tap": the helper taps Play on the love letter, so the sound was awake; now the test opens the finished game again and has not touched it. "The whole table": one of Lara's own looks was heard in between; the game's own news is kept quiet for that part. The two parts "no sound at all" pass and needed nothing.
Tested: new `test_cooking` (360 and 412) and `test_first_time` (360 and 412), test_says, test_lesson, test_lessons, test_minigames, test_minigame_play (both halves), test_memory at 360 (most 89 of 120 MB), test_sound (all good), test_settings, test_tracking_play, test_guide_play first ten minutes, test_days, test_guide, test_creek, test_park, test_talks, test_spots, content check. The lessons four times slower are fine. Looked at: all seven dishes at 360x820, cake, pizza and stew at 412x880, the short way and what she eats for four dishes, the first time in the lessons (not Track), bath and brushing at 360x820.
Two things to know: `test_busy_taps` failed once at "friend" (she never got to the end of her way to a friend) and passed the next three times, also on the version before; not found out why · `test_cooking` six times slower misses two moments of the pancakes, because the pancake has flown by the time the test looks; nothing gets stuck.
Not tested: a real phone; Track's first hand and bath, brushing and lessons at 412x880 only by the test, not by eye; the kitchen in the evening; the other tests of the suite after this change. C0b (two game weeks, the whole suite) has not been started, as asked.
Art needed: none.

## 26 Dec 2026 · Claude · P10 part 1: "Daddy says" explains itself
Did: the Sit lesson as in docs/PLAYTEST_3.md part 1. Wait says "hold" in the bubble and on the button, a ring round the button fills, then "Let go!". The first hold, the first row and the first goose come with a hand and one line and wait for him, once in every save, also an old one (`lessons/once.js`). Rows: "Watch…" with pale buttons, then "Your turn!". A mistake lights up the right button and says "It was Paw!"; in a row he does the same place again.
Decided: while something is shown the first time, a wrong button costs nothing either · a mistake with Wait says "Too early!" and only counts while the thing is near her; past her he may let go · in a row only the first slip at a place counts, and there is no clock on the second go · up to level 3 the time runs twice before it counts (4 seconds, at level 10 and up 2.5) · the line at the top stays, not only in the first lessons · "Show help again" in Settings brings the hints back.
Tested: test_says (new, by taps, 360 and 412), test_lessons, test_lesson, test_minigames, train_manners by the robot, content check; looked at once at 360x820.
**Still open (the owner's usage ran out, so stopped here):**
- **P10 part 2:** the other four lessons and the three care games have not been looked at. `lessons/once.js` can be used there.
- **P10 part 3:** `test_sound` is not mended. On this computer, before this work, 2 parts failed, not 9 to 11: "nothing before the first tap" (the sound was running already: the test's own helper taps Play on the love letter first, so the test looks wrong there, not the game) and "the whole table" (one sound of Lara's own came in between; not looked into). The two parts "no sound at all" may need the same look.
- **C0b has not been started:** no game weeks, not the whole suite, no look at the new screens. All as in the C0b entry below, with its three things to look at.
Not tested: a real phone, the rest of the suite after this change.
Art needed: none.

## 26 Dec 2026 · Claude · P9: bath, brushing and cooking as good as the training games
**Bath:** she sits in the tub. Scrub (foam piles up, a hat of it grows, one ticklish spot: her paw kicks), rinse (the finger moves the shower, eyes shut under water, then soaked and offended), shake (swipe up with the towel; too late: Daddy is wet), towel (soaked to fluffy patch by patch, **the blue blob is gone, nothing covers her any more**), rolled up, pop.
Decided: no card "Tap to start" in these games; the first time a hand and one line show the move in the running game until the first touch · the window is taller than in the lessons, because the finger plays in the picture · she hops out of the tub for drying, so she can be big · the foam picture comes for a moment when scrubbing is done, the foam on the way is drawn · a towel lifted much too early just sinks again.
**Brushing:** long strokes the way her fur lies turn it from dull to shiny; slowly she melts (eyes shut, she leans in), too fast she looks at the brush; two or three tangles, elsewhere each time, come loose with short slow strokes, tugging makes her say "Ow!" and costs a little of the rating. At the end one tap, *poof*, and she looks at herself in a mirror.
Decided: a stroke against the fur does nothing but shows a small arrow · the big fluff is only for fun and not rated.
**Cooking:** one counter for all seven dishes, Lara peeps over its far edge, sniffs, drools and tastes at the end (her face looks over the results card). Nine moves: egg (tap twice, pull apart), pour (hold, let go at the golden line in the bowl), stir, chop (quick taps), pan (swipe up, catch), pot (let go when the lid dances), oven (tap when golden), on top (wherever you like), twirl. Pancakes: egg, milk, stir, pan · porridge: milk, stir, pot, berries · stew: chop, stir, pot · cake: eggs, stir, oven, icing · pizza: dough, sauce and toppings, oven · spaghetti: pot, chop, fork · ramen: chop, pot, lay the bowl.
Decided: porridge got the pot as well, else it was over in 20 seconds · the short way of the pizza is laying it, it comes out baked · counter, stove, pan, oven, knife, fork and the cake without icing are drawn in code, no new pictures needed · the picture of the dish he laid is not saved: she eats it right after cooking, and after that nobody needs it · a pancake that misses the pan lands in her mouth · steals a piece after 7 seconds without a touch.
**Cleared out:** the foam rubbing (`rub`), `food.js` and everything in ring, hold, stir and trace that only the old care games used; Practice has four moves instead of five; five old pictures wait in `not_used_yet/` (number 14 there). Jobs, circus, lessons and the friends' games keep their moves.
**After the first look of the director chat** (docs/CARE_GAMES.md, last part): 1. a tap that just misses Lara and falls on something painted behind her (the tub after a bath) is hers, so no second bath by mistake (`meantHer` in scenes/roomInput.js: 30 room units round her, 90 above her head while she steps out of the tub, never when the tap is nearer to the middle of that thing) · 2. a real open towel instead of the folded one, drawn in code · 3. the games are dark as soon as the room at home looks dark (from about 19:45) · 4. she is a little smaller and further right, so her tail is free of the edge; on her tail the brush may go up or down; sparkles stay inside the window · 5. "Well done!" was only growing, left as it is.
Taken over from a chat that was stopped. Save stays v66.
Tested: every minigame by taps to its end, each surprise, Retry, Skip and leaving in the middle · old saves · memory, screens, busy taps, back button, bakery and Noodle Bar rules, needs, rewards, Odin, a lesson · bath and pizza six times slower (`SLOW_CPU=6`) · looked at in 360x820, some in 412x880, bath, brushing and ramen in the evening.
A test that fails on a busy computer only: `test_circus_play` (all six runs next to other tests: two never got going; talk, story1 and story2 alone pass).
**Not passing here:** `test_sound` (9 to 11 parts fail, and the same on the version before P9, so not from this work; not looked into; how the new games sound was not checked by it). Not run: `test_play_build` (its helper `playwright-core` is not on this computer).
Not tested: a real phone; two whole weeks (C0b); most dishes at 412x880. How long a person needs is worked out from the moves, not measured: about 30 s for a bath, 20 to 25 s for brushing, 28 to 37 s for a dish; the robots need longer.
Art needed: none.

## 26 Dec 2026 · Claude · C0b, first round: 29 game days by taps, stopped partway
Did: `tools/play_weeks.mjs` played three games at 360x820: a new game (days 1 to 10), a new game with a long sleep whenever What next? is empty (days 1 to 10), an old save (save version 55, days 9 to 17). The owner stopped it there; P9 is built in another chat, so nothing of this chat is running any more.
Found: no crash, no error in the page, nothing that got stuck for good.
Mended:
- Day 2: Pierrot was said to be on the Circus Stage while the Tent Gate was still shut (`opens` of `circus_stage` in data/zones.js).
- The ring round Lara stayed open under a card pack: it closes now when a pack, a big moment, a talk, a scene or a question comes up (`OVER` in ui/ring.js). Checked only that the ring still opens as before; the overlap itself was not played again.
Not explained yet, look at these in the last round:
- **Lara in the bathroom, evening, after her care:** four taps on her head and no ring, once in the old save (day 11) and once in the long-sleep game (day 6). Both came after the ring change above had been copied to the robot's game, so look at `OVER` first. Not seen again in three short tries (potty, brushing and bath, each followed by a tap; taps all over the bathroom).
- **Pierrot's puppet story:** a tap on its mark on the stage started nothing within 14 seconds, once in the old save and once in the long-sleep game. Not looked into. The computer was very busy, so it may only have been slow.
- **A talk and a card screen at the same time** for more than half a second, once (long-sleep game). Not looked into.
False alarms: "button 41x34: Go" is the day card while it pops up; "ring + toast" is a message passing while the ring is open; "browser has been closed" is the robot being stopped.
The robot now writes down what lies under the finger when a tap on Lara or on a mark does nothing (`onTop` in play_weeks.mjs). Its games were restarted with it after day 7 (old save: day 14), and neither tap problem came up again since.
Tested since the last run of the whole suite (that was during P5): only the tests named in the P6 and P7 entries. **The whole suite has not been run on P6, P7 or the ring change.**
Open, after P9: the last round of C0b from the start: a new game and an old save for two weeks each, both also with `--sleep` (the old save with `--sleep` has not been played at all), every test, the content check, new screens at 360 and 412. A game day takes about 20 minutes with three games side by side. The evening saves of this round were only in this chat's own folder and are not kept.
Not seen on the real phone yet: P5, P6 and P7.
Art needed: none.

## 26 Dec 2026 · Claude · P7: nothing on in a new game, and a real blink
Did: **a new game starts with nothing on**, only her painted bow; the starter pieces wait in the wardrobe. Old saves keep what she wears (the step for very old saves without a wardrobe still gives them their collar).
**The blink** is made of pictures now, half shut and shut (`assets/blink`, 6 small files, 21 KB), painted by `tools/make_blink.py`: the whole eye with its lashes goes under fur in the colours round it, then one plum line in the colour of her lashes, curved down, a small flick at the outer corner, tilted with her head. Brows, cheeks and nose stay. 40 + 70 + 40 ms, now and then twice. It works in `idle`, `look` and `tilt` (list `BLINKS` in data/lara.js); the other seated poses have their eyes shut or are only up for a moment, so they don't blink.
The lids lie above her face also where it is drawn a second time over a collar (with a collar on, half a lid would have been covered), and below what she wears on her head.
Tested: looked at open, half and shut at 4 x size for the three poses, in the game by day and at night, with a bow on her head and a collar. These three poses are never mirrored in the game; the lids sit in the same frame as her picture and would turn with it. test_welcome, test_busy_taps, test_save_migration, test_memory (at most 88 MB), content check.
Also (found by the two weeks by taps): the Circus Stage counts as shut while the Tent Gate is; on day 2 the Friends page sent Lara to Pierrot on the stage, which she could not reach yet. Now he is in the park that morning.
Open: C0b is running.
Art needed: none.

## 26 Dec 2026 · Claude · P6: the love letter at the start of a new game, and the last checks of P5
Did: **the welcome note** as in docs/WELCOME_NOTE.md, words exactly as written (`data/welcome.js`, `ui/welcomeNote.js`, `ui/welcome.css`): cream letter paper with a pink band and bow, a wax seal with a paw, all eleven faces as round stickers round the letter, Lara large at the bottom with Odin beside her, treats, a bone, a biscuit, a bow, the ball, paw prints. The letter opens, the faces pop in one by one, hearts and a few petals drift; Play: hearts, Lara's happy sound, it folds away and the game begins. With "less effects" it simply stands there. All its pictures are loaded before it shows.
No room opens, no time goes by and no message shows until Play is tapped, and Back does nothing. Closed before that, it is there again. Start over shows it; old saves and loaded copies never do (save version 67, `state.welcomed`).
**What next?** An idea for a bow she has not enough coins for led to the Bow Shop, where there was nothing to do: now "Save up for the …" leads to a bakery shift, and it only shows while a shift can be worked.
Tested: tools/test_welcome.mjs at 360 and 412 (new save, start over in test_settings, closed before Play, old save, loaded copy, bigger text, less effects, nothing covers the words or the button), looked at once at both sizes; SLOW_CPU=6: the letter after 4.8 s, 31 pictures a second. The test robots tap Play first. test_back, test_settings, test_save_migration, test_guide, test_days, test_guide_play first and ways.
**P5, last checks:** the first three days by taps, only by What next?: 62 hints, 4 friends met, 3 quests, 3 shifts, no error; the only circle was the Bow Shop one above. Saves of day 12 and day 25, a calm and a keen player: all four open well, with the right main thing.
Decided: in the letter Lara wears nothing (a new save has nothing to wear yet); the Ticket Master and the Jester are in with their happy faces.
Open: not seen on the real phone yet.
Art needed: none.

## 26 Dec 2026 · Claude · P6: small art and pale words
Did: 25 of the 26 painted icons are in (192 px, 250 KB together; the potty picture is not used): the Map (rooms, jobs and friends' places), the training cards, the skill bars in the Journal, a lesson's end card, the acts of a circus cup, the Care menu and the button on the needs card (Potty keeps its sign, in the dock too: owner), the docks Shops and Acts, the visit sign and the 🧭 button. A thing with a picture has `pic` next to its `icon`; `pic()` in `ui/icon.js` shows the picture, else the emoji; running text keeps the emoji. The faces on the Map stand above the pictures now.
Lara's new pose `lara/hold_back` (a slightly thicker outline, chin line, collars and hats fit on it): only in Vox's biscuit scene, a glance now and then as the biscuit comes closer, and in the end she can't look away.
Dig lesson: Cold, Warm, Hot and the digs left are dark and bigger; the one that counts has its own strong colour.
**What next? inside a talk:** when it sends you to a friend, the button it means lights up there too (Learn card battles, Learn a trick, the quest, Chat). A newcomer went to Gojo six times without finding "Learn card battles".
Tested: at 360 and 412, looked at once each; check_fit (50 wearables on 30 poses), test_guide_play, test_quest_twists (quests, well), test_guide, test_chapters, test_days, test_minigames, content check. The two folders in assets/incoming are cleared (all in the game).
Art needed: none.

## 25 Dec 2026 · Claude · P5: what the checks found
A newcomer who only follows What next? was told "Train Sit" fourteen times on day 1. Now **no idea asks for another lesson after three on one day** (`NEXT.drills`), so cooking, digging, a cup or "The town opens tomorrow" (hold her bed) come forward. The button in the park works as before.
Odin's shadow joke could end with him sitting before Lara at the side of the bathroom: now he only sits level with her or behind, or drops the joke. An egg tapped in the very moment it was gone made an error: mended. The friends' own scenes test did not know that the day's main thing goes first: it does now.
**An impatient finger**: tapping a crack, a paw print, a shop window, a "!" or a sign again while Lara was on her way made her begin anew, and the next tap landed on Lara herself as she bent over it: whoever tapped faster than about once a second never got to dig. Now she goes on with what she is doing (`brain.goDo`, `roomInput.again`; test_guide_play `impatient` taps four times a second). "Fill the page …" is only suggested when a Friend Pack can be opened, and its button lights up in the binder.

## 25 Dec 2026 · Claude · P5 part 5: big moments and small ones
Did: every reward of the game is on a list now (`docs/REWARDS.md`: what it did before, what it does now) and goes one of two ways.
**Big** (`ui/bigMoment.js`, numbers and words in `data/bigMoments.js`): the hearts 4, 6, 8 and 10, a cup (dog show, circus, Card Cup), a bakery star, a new place (town, bakery, circus, Noodle Bar and the secret ones). Light, the picture large, her pose, its sound, 2.8 seconds, a tap ends it. They queue: never over a talk, a page, a scene, a card or each other. Cards from new to Legendary, keepsakes, presents and packs keep their own screens, which now queue too (two lots at once used to lie on top of each other).
**Small** (`ui/flyIn.js`): coins and finds she digs up, biscuits from a scent and one more copy of a Common card have no window any more: held up over Lara with a name for a moment, then off to the purse or the Diary's book. Digging goes on without a tap.
Decided: a Rare copy still turns over (it counts for a deck); the other hearts only show in the talk; shops and new things to do stay a message, only places are big.
Tested: test_rewards (new, 360 and 412), looked at once at 360, test_friend_rewards, test_guide_play, test_tracking_play, test_days, test_guide, test_chapters, test_reopen, content check.
Open: the checks at the end of P5 (both sizes, old saves on day 12 and 25, the first three days by taps), then C0b.

## 25 Dec 2026 · Claude · P5 part 4: cooking, bath and brushing, not the same twice
Did: every time a little different (`minigames/vary.js`): one ring, try, circle or slice more or less, the ring a bit to the side, the pink zone a bit higher or lower, tangles and strokes in another order, and steps that may change places do (egg or milk first, tangles or strokes first, shake or towel first). Speed, windows, stars and rewards are the same, on average as long as before.
Now and then something comes along (`minigames/passer.js`, a bit more than every second game, never the same twice running): Odin sits in the corner and begs, whoever is visiting puts in a word they already had, an egg rolls away (tap it, or Lara stops it with her nose), the rubber duck floats by (a tap squeaks), one tangle is stubborn and takes two taps. Always at the edge, behind rings and gauges.
A dish done with three stars twice gets a second button "Quick ⚡": only its finishing step, same stars and rewards. Save version 66; a dish that has three stars already counts as done once.
Tested: test_minigames (60 versions of each care game keep every rule of the rings and lines), the games by taps with every visitor, looked at once at 360, quick pancakes by taps, old saves, closing in the middle of cooking and a bath, content check.
Open: part 5 (big and small rewards) and the checks at the end of P5, then C0b.

## 25 Dec 2026 · Claude · P5 part 3: caring stays cosy
Did: her needs go down a third slower while the day's main thing is still to come and **stand still in a scene, talk, page, visit, shift, battle or lesson** (`systems/needsPace.js`; what she gains stays). She asks **once**, sweetly, then only the picture by her head shows it until Daddy has looked after it. No more "almost empty!" message; the Diary has one soft line per need and day ("Lara's tummy rumbled a little."). Too sleepy for a lesson, a show or a shift: the message has a Go to her bed, and the lesson's end offers "To her bed 💤" instead of "Again".
Tested: test_needs (new, in the browser: 5.0 an hour, 3.3 with the main thing open, 0 in scenes; one ask), test_lesson, test_days (the paper players use the same pace), test_reopen beat. The whole suite of the P4 state (p6a): all passed but test_duel (mended above), test_reopen "beat" (the test itself made an impossible save, mended) and test_circus_play story1 (passes alone).
Open: parts 4, 5 and the checks at the end of P5, then C0b.

## 25 Dec 2026 · Claude · P5 part 1 and 2: every day has its main thing (docs/STORY_DAYS.md)
Did:
- **The main thing of the day** (`systems/chapter.js`, `data/chapters.js`, save v65): picked in the morning from everything the story can offer (somebody new, circus story, big scenes, the friends among themselves, a 6-heart quest, a new place, get-togethers; then keepsakes, quests, talks; after the last big one puppet stories, the Card Cup, acts, cups, battles, a hello). Big ones first, those waiting longest first, everybody's first big scene before somebody's second. It leads What next? until it is done; what was first for two mornings lets others go before it and is not lost.
- **Only one big scene a day**, for everybody: the friends among themselves, the parts of a circus story and the first "Ticket, please" count now too. (Before: 75 days with two in 20 keen games.)
- **Morning card:** "Day 9 · Gojo has something to tell · Go". Any tap puts it away, it steps aside for scenes, other news waits. **Evening:** the first few times "That was today's chapter…", later the last row of What next? offers her bed; the night writes one line in the Diary ("Day 8: “Five minutes”, with Gojo.") and she dreams of it first.
- **Numbers eased:** bakery star 3 at 18 points (was 28), star 4 at 50 (was 58): Jax and Vox wait for star 3. Prices, prizes and hearts are as they were.
- **Counted** (docs/PLAYTHROUGH.md, both tables): calm player before: mostly 5 days without anything big, two of the first five friends' 8 heart scenes by day 21, 37 empty days in 320. Now: never more than two days without, all five in 27 of 30 games, 1 empty day in 320.
Tested: test_chapters (new), test_chapters_play 360 (new), test_days with the new promises, test_guide, quests, talks, tracking, christmas, circus story, crossover, save migration, content check.
Decided: more hearts were not needed (they were full by day 18; what was missing was time for the scenes that were ready). A part of a circus story that has begun waits a day when somebody else had the day.
Found: test_duel failed now and then because a tricky opponent slips one time in ten since P3; the test plays without the slip.
Open (the rest of P5, in this order): 3 needs a third slower and never in scenes, one sweet ask · 4 variety in cooking, bath, brushing · 5 list of rewards, big and small · 6 done, checked up to day 40 · then tests at both sizes, old saves on day 12 and 25, three first days by taps, then C0b.

## 2026-12-26 · Claude (director chat) · The road to finished
Did: P9 (docs/CARE_GAMES.md) is planned and its pictures of Lara are staged; it is the last thing that gets better. Then C0b, the owner plays, the last check, the Android app: nothing new any more. The order on the board follows that; C0b is free again. The cards were measured (nothing is broken) and stay as they are.
Tested: all quick tests and the content check on `main`, the play build holds the newest game with the love letter; the new blink looked at in slow motion.
The bathtub came too, with a front wall of its own so that Lara sits in it: P9 can start.
Art needed: none.

## 2026-12-26 · Claude (director chat) · The play build is made again
Did: the build check (`tools/test_play_build.mjs`) wanted silence after Play was tapped; Play on the love letter is the first tap, so it now listens before it. The download had stayed on the version before the letter. Game code unchanged. **After a change to how the game starts, look whether the play build on GitHub went through.**
Tested: built and checked here offline: letter, room, sounds, save, reopening.
Art needed: none

## 2026-12-26 · Claude (director chat) · 26 icons, staged
Did: painted icons (made with Gemini) for every place on the Map, the five lessons, the guide, Potty, Shops and Acts wait in `assets/incoming/icons_gemini/`, for step P6. The game itself is unchanged.
Tested: cut out and looked at in button and Map size.
Art needed: none

## 2026-12-26 · Claude (director chat) · One new pose for Lara, staged
Did: Lara holding back from a biscuit (made with Gemini, approved by the owner) waits in `assets/incoming/lara_hold_back/`, only for Vox's biscuit scene; step P6 on the board. The game itself is unchanged.
Tested: cut out and compared with `idle` and `look` at game size.
Art needed: none

## 2026-12-25 · Claude · P4: quests and heart scenes with something to do
Did (docs/QUEST_TWISTS.md): **ten quests have their own little scene.** Gojo points at the wrong mound (twice) and Lara’s nose knows better · the staring match with Mahito’s pumpkin · Vox’s thirty seconds without looking at the biscuit · SMG4’s X, his two Garys and the parking space · breathing in and out with Pomni, and the way out that ends at the same tree · Jax and the bone on a string · the Grinch’s bell, fetched on tiptoe while he snores · his shiny thing, and Max sitting on it. **Fifteen heart scenes have one small thing for the fingers** (hold her close, run after Gojo, give Mahito her paw, put out the lights, don’t tap while Pierrot is searching for words, hat or bowl, pull up the quilt…); Vox’s duet had its howling already. All words went in exactly as written, no line had to stay out.
**None of it can be lost:** whoever does it wrong hears something nice, after eight seconds without a touch the line nods, and it goes on. **▶ Again** on the friend’s page plays a finished one of these ten once more, for fun only.
Decided: a scene plays wherever the friend is outside (park, town, tent gate), not in one place only, so nobody has to be fetched · for the four digging quests only the park’s cracks count · each find brings one little moment: Gojo’s before the digging, the other three’s after it, one friend at a time and at least 40 seconds after another scene, so four friends who all wait for finds don’t queue up · an old save with one find gets only the second moment, with two finds the second one and then hands in; Gojo’s stays ready · a tap now skips Lara’s poses and pauses in every scene · Vox’s and Jax’s holds get shorter with every try · the plan’s step `pick` is called `mounds` / `either` in the code, `breathe` is `breaths` (the names were taken). Save v64.
**Mended on the way:** the guide went round in circles on day 2 between the town and the bakery until the first shift (found by the newcomer who only follows the 🧭); now the note in town is only offered from 8:00, and inside the shop the 🧭 stays at the counter.
Tested: `tools/test_quest_twists.mjs` (new): all ten and all sixteen by taps, played well, badly and not at all, at 360 and 412; real digging with four friends waiting at once, closed in the middle, an old save, ▶ Again. Content check (it reads the new steps too), `test_in_view` (all places, all five cracks), `test_quests`, `test_whereabouts`, `test_close_friends`, `test_days`, `test_guide`, save migration, `test_reopen`. The big round on the state before (P3): 66 passed, 3 fell over while the computer was busy with several games at once (tracking, tricks, one chapter of the circus story).
Next: P5, every day a small chapter (docs/STORY_DAYS.md), then C0b.
Art needed: none. (Garys, mounds, parking space, lamps and the biscuit are drawn by code or use pictures that were there.)

## 2026-12-25 · Claude · P3 part 5: brush-ups
Did (docs/POLISH_PLAN.md section 5), after a walk through all 53 screens at 360: **Journal tabs** have a word under the picture, all six fit. **Training picker:** the grey text is gone, every lesson is a small card with its level, a bar and a 🏆 or 👃 when something is waiting; one short line says what. **Signs in the world** are about a fifth bigger, keep clear of Lara, and step back when a friend stands behind them; the kitchen's sign says "Bath". **Every button** gives a little when pressed. Doubled or long explanations are shorter (skills, friends, card packs). The noodle lantern's "opens at 18:00" no longer runs out of the picture. The 🧭 goes away at once when a page opens.
**Played like somebody new:** `tools/play_guided.mjs` knows nothing about the game and only follows the 🧭 by taps. It found, and mended is: after the first ten minutes the guide only said "The town opens tomorrow" (now something she can do today comes first) · "Cook Berry milk porridge" lit up another recipe, and stayed when there was no money for it · "Ready for the Puppy Cup" lit up the tab and then nothing (now the cup itself) · with a tired Lara it kept saying "Train Sit" (now "She is sleepy: time for a nap" comes first, lessons, cups and shifts wait behind it) · "opens tomorrow" opens the sleep card at once instead of only pointing at the bed.
**For the owner (not built, only noticed):** the first day has about ten minutes of things to do before the town opens; step P5 (docs/STORY_DAYS.md) is about exactly that.
Tested: all screens at 360 and 412 (`test_screens`), `test_exits` on paper and by taps, `test_in_view`, `test_reopen`, `test_guide`, `test_guide_play` (first ten minutes, 🧭), `test_odin_play`, `test_days`, save migration, content check. The whole suite runs once more on this state while the next step is built; its result stands in the next entry. The battle table of part 2 is in docs/CARDS.md section 7.
Next: P4, quests and big scenes with something to do (docs/QUEST_TWISTS.md).
Art needed: none.

## 2026-12-25 · Claude · P3 part 4: guidance, "take me there"
Did (docs/POLISH_PLAN.md section 4): **every hint has a Go button** now: in What next?, on a friend's running quest and big scene, on today's ideas, and on whatever is locked (cups, circus acts, puppet stories, shops, wardrobe, Decorate, shut doors, places on the Map, friends in the Battle tab): the message says what opens it and Go leads there. Go takes Lara to the place as the Map does, then the thing itself has a soft golden ring and a small bouncing 🐾 until it is tapped or 15 seconds are over; if a page opens, the right button in it lights up too.
**Somebody isn't there yet:** a card says when they come, and offers a nap until then (she wakes up when they are there, and the message brings Go along) or the long sleep until tomorrow.
**The little guide 🧭** under the top bar: a tap shows the first hint in one line with Go. By itself it opens for five seconds when a new hint comes first or after 40 quiet seconds; never in a scene, minigame, battle, visit, talk, while she sleeps or together with a message. Settings: "The little guide 🧭".
**The first ten minutes:** exactly one thing glows until she has been stroked, has eaten, learned Sit, learned Dig and dug once. The light also shows the door or the Map when the thing is somewhere else. Nothing is locked; after day 2 it stops by itself.
**The order of the hints:** what waits here and now, then the story, then ideas; the place she is in first; what has to wait for an hour stands behind something she can do now; nothing is first for more than two game days.
Mended on the way: a new game was told to tap the crack before Lara knew Dig, now it says "Teach her Dig first" · the calm player who only plays early never reached Gojo's academy in 36 of 96 games on paper, with the nap it is 0 of 96 · a quest that wants something reshaped leads to the cracks as long as the finds are missing.
New: `src/systems/wayTo.js` (where everything leads), `src/ui/goButton, goThere, guide, guidePaw`, `src/ui/guide.css`, `src/scenes/guideThings.js`, `src/data/guide.js`, `tools/test_guide.mjs`, `tools/test_guide_play.mjs`. Save **v63** (`guide`).
Decided: old saves beyond day 1 don't get the first ten minutes · a nap is offered for waits of 30 game minutes and more, until 22:00 · with the guide switched off the first ten minutes don't glow either, the Go buttons stay.
Tested: `test_guide` (every hint of whole games leads somewhere), `test_guide_play` at 360 and 412 (a new game played only by what glows: stroked, fed, Sit, Dig and dug in two and a half minutes; 32 ways; the 🧭; the nap), save migration, settings, `test_days`, content check, a contact sheet at both sizes.
**My mistake, mended:** since part 1b (this afternoon) no bakery shift could start: one missing import in `ui/shift.js`. Two tests had said so at the end of a long run and I had not read that far. The content check now finds a name that is used but never imported (`tools/check_names.mjs`).
Next: P3 part 5, brush-ups.
Art needed: none.

## 2026-12-25 · Claude · P3 part 3: five real training games
Did (docs/POLISH_PLAN.md section 3): the lessons were rings and gauges, now every skill has a little game of its own, 20 to 30 seconds, in a tall window with big buttons under the thumbs. **Sit "Daddy says":** do what the bubble says, hold for Wait while something tempting goes past, remember rows of two, three, four; the goose holds up wrong bubbles. **Come "Run to Daddy":** down three lanes to him, treats in, puddles, socks, balls and the goose around, a big jump into his arms. **Jump "The course":** she runs by herself; tap = hop, hold = big jump; hurdles, cones, a tunnel, a treat in the air, the goose. **Dig "Where is it?":** her nose says cold, warm or hot; three bones in as few digs as possible; stones, a chest, a mole. **Track "Who was here?":** prints show and fade, tap along the way, she trots after it and finds who it was; duck feet, crossings, leaves.
Something new comes at levels 2, 4, 6 and 8, and no game is like the last. The park is as it is now, day or night; the circus cups play the same games on the stage. In about one lesson of three a friend she knows cheers, a butterfly sits down on her or the goose walks past. Quick start and "Again" are as before; hearts, prizes, levels and cups too.
New: `src/minigames/lessons/`, `mechanics/says, dash, course, search, trail`, numbers `src/data/lessons.js`, `tools/test_lessons.mjs`. Gone: the old training steps and the code only they used. More: docs/MINIGAMES.md "The lessons".
**How hard:** somebody who plays all right gets two stars nearly always; three stars in about 80 of 100 games at level 1, 40 to 60 at level 10 (as before: 82 and 38).
**Mended, from part 1b:** Mahito was only two hours a day in the park, too short for his big scene. Now it is four again (15 to 19, 16 to 20, 14 to 18), and he is still in town from 10 to 15.
Mended: "Sleep until morning" no longer lies over the buttons of a minigame.
Decided: Come, Sit and Jump are also circus acts, so they work up to level 12 · skipping a lesson pays like "almost" · Dig: four digs for three bones is full marks, every further one takes a little off · Track shows the next print by itself after four seconds · the agility tunnel came back from the unused pictures (group 5) · no sound of its own yet for the squeaky toy.
Tested: `test_lessons` (1800 games of every skill, levels 1 to 12), `test_minigames`, `test_minigame_play`, `test_lesson` at 360 and 412, a dog show and the circus stage, content check, contact sheets at 360 and 412, day, night and stage; with SLOW_CPU=6 a lesson starts in 1.5 s and the game itself needs 22 to 28 ms a picture (the old Jump lesson 35).
Open: `test_back` fails now and then when four tests run at once, alone it passes.
Next: P3 part 4, guidance.
Art needed: none.

## 2026-12-25 · Claude (director chat) · Quests with something to do, and small chapters
Did: two plans for after P3. **P4, docs/QUEST_TWISTS.md:** ten quests get a little scene of their own, sixteen heart scenes one thing for the fingers, five lines lose clock times that no longer fit; all words are written there. **P5, docs/STORY_DAYS.md:** every day a small chapter. No game code changed.
Tested: nothing to test; every quest and big scene read, pictures looked at.
Art needed: none

## 2026-12-25 · Claude · P3 part 1b: the bakery is open from 8:00 to 24:00
Did (docs/POLISH_PLAN.md 1b, the owner's final hours): **the bakery opens at 8:00 and shuts at 24:00**, the Noodle Bar stays 18:00 to 21:00.
**Always easy to see:** a small tag under the bakery's sign in town and under the noodle lantern ("Open 8:00 to 24:00" / "Closed · opens at 8:00" / "Sold out · opens at 8:00") · the Jobs pages begin with the time, the hours and the shifts left, in the last hour "Closes at 24:00" · the Map has a new row "Lara's jobs" ("Open until 24:00", "Opens at 18:00"). Every hour comes from the data now, also in B.'s notes and the hints.
**Friends with a bakery quest** stay at least five hours in town while the bakery is open: SMG4 8 to 13, Mahito 10 to 15, Jax 12 to 17, Pierrot 13 to 18, Vox 18 to 24, Gojo 19 to 24 (on some days an hour or two different). The running quest says so on the Friends page, on the Jobs page and when it is taken: "Mahito comes 10:00 to 15:00 · here now" / "in 2 hours" / "tomorrow from 9:00".
**Vox** wants to be served after nine without anybody watching: from 21:00 the next order is his alone, although the bakery is open. His words are as they were.
Decided: Pierrot is in town in the afternoon now and practises on his stage in the morning (that was the only way to have at most three friends together and everybody there at the hour they name themselves); "One bow" on the stage moved to the morning with him; until the stage is open he looks round the park from 11 to 13 · a shift that begins before midnight counts for that evening, so the new day keeps its three · while the third shift is used up, the tag says "Sold out", not "Closed".
Tested: `test_whereabouts` (now also: five hours, and there when they said), `test_quests` (every quest that waits for somebody, asked every quarter of an hour for three days: whenever it says "here now" they really come), `test_bakery`, `test_noodle`, `test_guests`, `test_puppets`, `test_acts`, `test_visits`, `test_crossover`, `test_days`, the new pages at 360x820 and 412x880.
Open: the calm paper player still seldom plays late enough for Gojo's evening order; part 4 (Go button, the offer to nap until then) is meant to mend it.
Next: P3 part 3, the five training games.
Art needed: none.

## 2026-12-25 · Claude · P3 part 2: fair battles
Did (docs/POLISH_PLAN.md section 2): every friend was measured by themselves with an ordinary player who makes mistakes, 600 battles a number, and tuned until it is fair. **Won before and now: Clever 52 → 63%, Tricky 30 → 58%, Friend's rules 36 → 57%.** No friend is further than two points outside the goal; the whole table is in docs/CARDS.md section 7. Turned: the friends' Hearts, how often Tricky slips (once in ten moves), one card of Mahito's. Lara's cards, the rules and the prizes are as they were.
**Nobody peeks:** checked, the opponents never see her hand or the next card.
**Bad luck helper:** two losses in a row against the same friend on the same step: "Easier today: 2 💗 less", after three 3 less, until she wins (save v62). **After a loss** one useful line from what really happened ("Two lanes were empty at the end. Hits there land on Lara.").
**The Card Cup** as a whole try: Paper 43%, Ribbon 40%, Lantern 40%, Moonlit 36%.
Decided: Gentle may be easier than 92% for whoever has more cards (91 to 98%), because the Starter Deck sets it: with fewer Hearts taken away, Pomni, Jax and Mahito would beat a beginner every second time.
Tested: `test_duel` (holds every friend to the goals now, a minute), `test_cards`, `test_days`, `test_save_migration`, four battles and a whole Card Cup by taps, the two pages at 360x820.
Next: P3 part 1b, the bakery from 8:00 to 24:00.
Art needed: none.

## 2026-12-25 · Claude · P3 part 1 finished: digging by the plan's numbers
Did (docs/POLISH_PLAN.md section 1, written while my first version was on its way): card 40, coins 34, little treasure 26 of 100; after four finds without a card the next is one. **Seeds are gone altogether,** also from the bag, the Collection, the Curio Shop and the code; in an old save each becomes 6 coins and the diary says so once (save v61). The three pictures wait in `not_used_yet/items/`.
**How long the collection takes** (48 cards, ten games on paper each): hardly changed, because the bad-luck guard already gave most of them. A keen player has 44 cards on day 21 (before 44), a calm one 34 (before 34), 40 on day 45 (before 39). Coins a day: 410 and 113 (before 417 and 113).
Tested: `test_save_migration` (seeds become coins, nothing else changes), `test_shops`, `test_quests`, `test_days`, content check.
Next: P3 part 2, the battles.
Art needed: none.

## 2026-12-25 · Claude · P3 a: digging without seeds
Did (owner): no more seeds in the ground. **A card comes in 40 of 100 digs** (was 34), coins in 36, a small find in 24; after four digs without a card the fifth always has one. Nothing is lost: whoever still has seeds sells them in the Curio Shop, 4 coins each.
Found on the way: **Gojo's dessert.** He wants to be served between 19:00 and 21:00, but whoever had worked the day's three shifts by then could not, and his academy opens only after it. Now the bakery's door opens for a friend who has asked to be served, in their hour, even when the day is sold out (it says so on the job page, and it is not one of the three shifts).
Tested: `test_shops` (20,000 digs), `test_quests` (all shifts worked, then Gojo), `test_days`, content check.
Next: P3 b, the card battles.
Art needed: none.

## 2026-12-25 · Claude (director chat) · Plan for step P3
Did: the owner's wishes of this afternoon as a plan with numbers, docs/POLISH_PLAN.md. Measured for it: an ordinary player who makes mistakes wins 92 / 52 / 30 / 36% of the four battle steps (decent player: 97 / 69 / 44 / 49). P1 is ticked, its two weeks by taps belong to C0b. No game code changed.
Tested: battles on paper, the five lessons looked at at 360x820.
Art needed: none

## 2026-12-25 · Claude · What the long games found, and the owner's next wishes
Did: **Dog show:** the button of the round before stayed alive for a blink; whoever tapped quickly played a round twice, and then neither the prize nor the coins came. Each round counts once now. **Her wishes:** "So sleepy…" came up to seven times on one evening. She tells a wish once, then again after a minute and a half at the earliest, in other words; the little picture by her head stays.
The robot no longer tries to shop in a town that is shut or to visit a friend behind a closed door. Three newer screens (keepsake shelf, long sleep, end of a lesson) are in the screen test.
Tested: a new check in `test_busy_taps` (the button tapped without a pause: wrong before, right now), screens at 360 and 412.
Next: the owner's wishes of today, step P3 on the board. The weeks by taps go on beside it; C0b comes after P3, so that everything is tested together once.
Art needed: none.

## 2026-12-25 · Claude · P2: the new lines are in
Did (docs/PLAYTEST_1.md section 5, words by Astra and the director chat, none of my own):
**Every line of eleven friends** is the new one: quests, first meetings, scenes, visits, walks, minigames, bakery and Noodle Bar, battles, circus acts.
**By how well they know her:** hello, chat and goodbye come in three lists each (from 0, 4 and 8 hearts), `data/friendLines.js`.
**34 small talks** (`data/talks.js`): the first Chat of a day is one she has not heard yet, each once. Lara answers in them, with her own face and name. After a talk Chat goes on with single lines, never the same one twice until all were said.
**Walks, picnic, movie night:** eleven more short exchanges between friends on a walk, a few words while everybody sits down, two more moments at the circus. All wishes the scenes had (a lamp turned down, a long silence, a face) are built.
**Long lines get the time they need:** every bubble that goes away by itself (battles, customers, minigames, walks) stays as long as its line takes to read. At a job a tap goes on sooner.
The checker's 12 word and "one swear" rules are gone. New: 35 words a bubble at most, letters by place for the small ones, and Gojo, Pierrot, Max and the Ticket Master never swear.
Decided: old saves with many hearts hear the talks one a day, lowest hearts first · Chat is never grey; "come back tomorrow" only when everything that fits was said today · Pierrot's talks wait until he has found his words and is alone with her · Vox's picnic words come at the picnic only · the Jester mentions her empty tummy before a talk · "park mat" and "training mat" are "training ring" everywhere, that is what the picture shows · Lara's own lines are untouched.
Script for new lines made fresh from the game (2936 codes); the files that went in lie in `docs/voices/done/`. How the next ones go in: docs/voices/README.md, last part.
Found and mended on the way: Odin could stand in front of Lara for a few seconds, about once in two hours: on his way past, on the sofa while she watched TV, after a game together. He runs past now, sits behind her, gives the sofa back, and looks for a spot beside her way · with his head tilted he reached into the tap area of the fireplace · in long games on paper nobody served Vox late in the evening, so his quest could wait for weeks; that was the paper player, not the game.
Save **v60** (which talks and lines were heard); old saves keep everything.
Tested: content check, every plain Node test; in the browser: a talk by taps and every talk and the longest lines measured in the panel, normal and bigger text (360 and 412), the small bubbles in battles, at the bakery, on the minigame stage and on a walk; an old save, minigames, settings, sound, lesson, long sleep, the circus and its whole story, closing in the middle, memory, all screens. Odin: nine hours in fast motion.
Open: every line on the real phone (are the long ones comfortable to read?).
Next: the weeks by taps with these lines (P1 section 6), then C0b.
Art needed: none.

## 2026-12-25 · Claude · P1 saved: what is done, half done and missing
Did: everything of P1 that is built is on `main` now and in the play build (the entry below says what it is).
**Done:** docs/PLAYTEST_1.md sections 1 to 4: the mended things, the ways out, the long sleep, less waiting, quicker training, the gear, the Dolls page. All plain Node tests, the content check and the browser tests pass at 360 (ways out, long sleep and screens also at 412).
**Half done:** section 6, two game weeks by taps. A new game got through its first three days, then the run stopped with the session. What it found: a paw print in the arch to the circus (mended), card finds opening on top of a card battle (still to look at). Place names that show when she walks in counted as "said too often": that is the watcher's mistake, not the game's.
**Still missing from P1:** the new game from day 4 to 14 · the old save, two weeks · both again with a long sleep whenever What next? is empty.
**P2 (the new lines) has begun and is NOT in the game yet:** nearly everything is written in (lines, lines by hearts, 34 talks, walks, asides, scene wishes, the checker without its 12 word rule); its tests, the small bubbles with long lines and the docs are open. It goes to `main` when it is tested.
Three tests failed for reasons of their own and are mended: Gojo's stroll after her first lesson got in the way of the circus test, the Card Cup is closed on day 13 now, and the talk box was asked for too quickly on a busy computer.
Next: P2 to its end, then the weeks by taps (they then have the new lines in them), then C0b.
Art needed: none.

## 2026-12-25 · Claude · P1: what the owner found on the phone
Did (docs/PLAYTEST_1.md sections 1 to 4, no new lines):
**Mended.** Collars, scarf and ruffs lie behind her chin fluff in every pose. The training ring stands back left by the fountain, a little smaller, so the way from Town to Home is free. Every way out works at the first try: a tap anywhere near it, or a finger that rests there while she follows; passing by never takes her out. Rings in minigames start only as big as fits and never cover her face; the biscuit's ring sits beside her paw. A gear in the top bar opens Settings. The doll stand is gone: a Dolls page in the Collection shows all six (found or how to get it), and toys come out from under the sofa.
**Long sleep.** Hold her bed: a nap until 17:00 (before 16:00) or a sleep until about 7:05 tomorrow, any time of day. About three seconds of night, she wakes up rested, nobody is hungry or in a hurry because of it. While she sleeps by herself the clock runs 20 times as fast.
**Less waiting.** Town day 2, tent day 3, Vox 4, Mahito 5, SMG4 6, the Grinch and Max 7. A friend has up to two new quests a day. Card Cup on days 4 and 5 of every five, movie night and picnic every 4 days, visits from day 3. New day table: docs/PLAYTHROUGH.md.
**Quicker training.** Rings close 20% faster and the first one comes at once (the windows for Perfect, Great and Good are as wide as before), gauges and pauses 15% shorter. A lesson gives 15 XP plus 0 / 7 / 15, a scent 20. It starts about a second after the tap, runs through without stops, no tip card after two lessons, and ends in one small card under her: stars, the bar filling up, "Again" or "Done". Every tap is answered at once.
Decided: holding the bed is for sleep now, so its Decorate page opens with the Decorate button only · time does not fly while a friend is visiting · morning coins only after a day on which something was done, habits count the last seven such days (else sleeping would pay) · the card lesson stays on day 2 · "Looking for the exit" opens on day 6, "The smallest show" on day 3 · energy per lesson stays 6: about a dozen lessons in a row, the cups still hold a skill at 3 and 6 · XP at the top of a tier shows "full" instead of a number that would be lost · the two stand pictures wait in `not_used_yet/`; who had bought the lilac one got the coins back.
Found and mended on the way: a short stutter of the phone could turn a tap into a long press, and nothing happened. A tap is measured by the finger's own time now · with Odin switched off in Settings the kitchen still asked for the picture of his bowl · he steps aside at a run when she comes his way. · A paw print to follow could lie in the arch to the circus and take the tap that was meant for the way out: no print lies in a way out any more · whoever moved on twice while a picture was still loading (slow phone) could get an error, or things of the old place in the new one: everything that waits for a picture asks first whether it is still the same stay (`room.still()`) · after leading her out with a finger the buttons at the bottom stayed faint · the clock in the top bar was too small to tap while two needs were low.
Tested: every way out of every place by taps, near taps and walks at 360 and 412 (96 each, at the first try), 900 walks past without leaving on paper; the long sleep, lessons, moving about, Odin, tricks, trails, all minigames, battles, the circus story, closing in the middle, memory (still under 97 MB); three long sleeps in a row begun on each of the first 24 days, on paper: nothing gets lost, nothing gets stuck.
Open: see the next entry. Section 5, the new lines, is step P2.
Art needed: none.

## 2026-12-25 · Claude (director chat) · Odin, the softer sounds and the light version checked
Did: P1 is paused, not lost: its chat hit the usage limit (resets 15:50), the work is still in that chat and not on git. Nobody else starts P1. Meanwhile B3, B4 and C0 were checked. No game code changed.
Tested: content check, `test_odin`, `test_odin_play` (acts, taps, care, food), `test_quests`, `test_whereabouts`, `test_day`, `test_park`, `test_sound`, `test_memory` (day 92 MB, evening 97 MB), all fine at 360x820.
Open: 412x880 not looked at again; not yet on the real phone; nobody has listened to the sounds in the game.
Art needed: none

## 2026-12-25 · Claude (director chat) · Notes brought up to date
Did: the handbook's "where the game is today" and the director's own notes follow the newest state. The order stays: P1 (claimed, nothing on git yet), P2, C0b, C1, C2, C3. No game code changed.
Tested: nothing to test.
Art needed: none

## 2026-12-25 · Claude (director chat) · Lara keeps her own lines
Did: the owner wants Lara's lines as they were: `lara.md` and the `SWAP` lines in `voice_script.mjs` are gone again. All other changed and new lines of the friends stay in `docs/voices/ready/` and go in with step P2.
Tested: `check` and a trial `apply` with the rest; Lara's data files untouched.
Art needed: none

## 2026-12-25 · Claude (director chat) · The last reading of all lines
Did: every line of all eleven friends read in a row, old and new together, then the group scenes, the town customers, the two jobs, the cards, the TV, the bloopers, Odin and Lara herself. 495 changed lines and 207 new ones now wait in `docs/voices/ready/`. Changed in this reading: endings that came back too often ("Twice.", "I checked.", "Hee hee."), texts that stood in two places, Mahito sharper again, Jax without explaining himself, and ten of Lara's own petting, ball and potty lines, which could be read the wrong way (`lara.md`, `SWAP` lines, new in `voice_script.mjs`).
Tested: all of `ready/` in the data together: nothing but words changed; every plain Node test passes except the ones that still hold the old rules (12 words, one swear), which step P2 takes out. The game itself is unchanged (`src` put back). The longest lines for the small bubbles (117 letters) looked at over a friend in the lounge and the park, 360x820, also with bigger text: they fit and stay 6 to 7.5 seconds.
Open: the 207 NEW lines and the talks only exist as text until P2.
Art needed: none

## 2026-12-25 · Claude (director chat) · The Grinch stays as he was
Did: the owner likes him the way he is. 29 of his old lines are back, six small changes stay (one joke told three times, two lines Astra had flagged, a repeat, an apostrophe); his new chats, two talks and a walk are written like the old ones. Rules in CHARACTERS, VOICES and the voices README follow. Max is a mix of his old, cuddly lines and the clever new ones. No game code changed.

## 2026-12-25 · Claude (director chat) · All eleven voices are ready
Did: Pierrot, the Grinch, Max, the Jester and the Ticket Master written here (Astra is out of credits), Pomni's juggling and Jax's hats (they stood under the Jester in the script by mistake), a last pass over the group scenes. Every line beside its old one; everything tried in the data together and taken out again. Seven new walk chats were between friends who never meet: six became ASIDEs, one went. Next for Code: P1, then P2 puts all of `docs/voices/ready/` in. No game code changed.

## 2026-12-25 · Claude · C0: light for the Blackview Wave 10
Did: pictures nobody needs any more are let go (`core/pictures.js`): the place she is in, the one before and what is used everywhere stay. Never let go: anything on screen, on its way, or in a scene, a minigame, a dream or a battle. Night pictures come about an hour before dusk instead of always, neighbours are loaded ahead only while there is room, Lara's poses are prepared when she first takes them.
Numbers, before (this evening's version) and after, all 18 places by taps, one after the other, twice:
| | before | after |
|---|---|---|
| Pictures in memory at the start | 58.6 MB | 37 MB by day, 47 in the evening |
| After walking through every place | 385.7 MB and growing | at most 91.9 MB by day, 96.5 in the evening |
| Long stay at home with 15 minigames and 27 pieces of furniture | never let go | at most 88.5 MB |
| Download (play build) | 65.9 MiB (67.1 with Odin) | 43.6 MiB, with Odin |
| Start of the game on a slow computer (`SLOW_CPU=6`) | 9 to 10.6 s | 6.3 to 6.9 s |
| Start of the downloaded file, same computer | 13.0 s | about 6.5 s |
| First visit to a place, same computer | park 6.1, town 7.9, lounge 3.1 s | 3.8, 5.6, 1.9 s |
| Park with friends, work per picture | 28.6 ms | 14.6 ms |
| Minigame opens | 2.4 / 1.5 s | 1.8 / 1.4 s |
| Card battle opens | 0.41 s | 0.30 s |
Going straight back to the place before is as quick as ever (0.9 s there); a place from longer ago is loaded again like the first time.
Big room pictures: 19 saved again at quality 88, compared with the old ones at full size in the most detailed spots, no difference to be seen. The others would have become bigger and stay as they are.
Old files: 163 pictures without any use moved to `docs/reference/art_sources/not_used_yet/` (out of the download, nothing lost); six old night pictures of the town deleted (the town has its own, these were dark and had words painted in); ten finished `assets/incoming` folders and unused lines of code are out. The app icon stays in `assets/incoming/final_set/` for C3.
Decided: a sign in a room is one stretched picture now (drawn new in every frame before: that was the slowest thing in the park). If a picture is ever asked for after it was let go, every browser test fails (`watchPictures`).
Found while testing and fixed: on a slow phone a minigame's pictures could be let go before it had opened; what is asked for now stays until it is on screen (`open` in `ensure`).
Tested: `test_memory` (new: every place twice, by day, in the evening, a long stay, and on a slow phone), every other test (`test_reopen` now knows that Gojo's scene may begin again by itself), a walk through every screen without a missing picture, 360x820 and 412x880. Not yet on the real phone.
Open: nothing. **For the owner:** `not_used_yet/README.md` lists twelve groups of pictures; say which ones may go for good.
Art needed: none.

## 2026-12-25 · Astra + Claude (director chat) · Jax and Gojo are ready
Did: docs/voices/ready/jax.md and gojo.md, alone and in their scenes together; Gojo no longer swears anywhere. Six of eleven done. Next: Pierrot, the Grinch and Max. No game code changed.

## 2026-12-25 · Astra + Claude (director chat) · Vox and SMG4 are ready
Did: docs/voices/ready/vox.md and smg4.md, alone and in their scenes together. Four of eleven done. Next: Jax + Gojo. No game code changed.

## 2026-12-25 · Astra + Claude (director chat) · Pomni's new voice is ready
Did: docs/voices/ready/pomni.md, checked against her old lines and in every scene. From now on friends are written in pairs, with their scenes together (docs/voices/README.md). No game code changed.

## 2026-12-25 · Astra + Claude (director chat) · Mahito's new voice is ready
Did: Astra wrote his lines (docs/voices/new/mahito.md), checked in their scenes, small corrections, tried in the game and taken out again: docs/voices/ready/mahito.md. No game code changed.

## 2026-12-25 · Claude (director chat) · The voices are their own job now
Did: `tools/voice_script.mjs` writes every friend's lines as a script (docs/voices/script/, 2,417 codes) and puts new words back without touching anything else; tried with good and bad lines, quests stay whole. docs/voices/README.md = the guide for Astra. The board: P1 without lines, V = the voices, P2 = they go in. No game code changed.

## 2026-12-25 · Claude · B4: Lara's softer voice
Did: the ten softer sounds are in (happy, want, sleep with three takes each, and curious), same names, same numbers in the table. Sniffing and eating are silent now, also on a trail and when Odin eats; lapping water stays silent as well.
Tested: `test_sound`, content check.
Open: nothing.
Art needed: none.

## 2026-12-25 · Claude · B3: Odin lives here
Did: Odin is in the house: bedroom, lounge, kitchen, bathroom, one room at a time, from the start and in every old save. He wanders, sits, naps (sometimes upside down), trots after Lara, waits by the door when she comes home, plays, begs when somebody cooks, eats or visits, and some nights sleeps beside her. A tap = a scratch, another one = a belly rub, asleep = one ear moves. He never talks: poses and a small sign over his head.
Mischief: carries off one of her toys and sits on it, looks at the wall beside the cookie jar, lies on exactly the thing you wanted, walks in and out again, steals the sofa, copies her tricks badly, steals her bed. For looking after him he gets new ideas (one after every fifth time): the toy hidden behind him, fainting, her shadow, staring at nothing, boo, collecting toys.
Care: his own bowl in the kitchen, once a day (or he brings the empty bowl and stares), a bath, brush, nails, ears, and now and then a day in his blanket. At most one thing a day, a few taps on him right there, never after a miss: next morning it has sorted itself out. He always gets well.
His five sounds (two takes each) are in, softer than Lara's. Every friend who visits has lines about him, one a visit; SMG4, Gojo and Pomni give in when he begs. Settings: "Odin at home".
Never in the way: he keeps clear of Lara, doors, bowls and everything that can be tapped, a tap always means the thing under him, he gets up when she comes, and he leaves for the potty, scenes and the bed.
Decided: his bowl is lilac and made from his own picture. Seven jokes from the start, six to learn. First care after two days, poorly not before his ninth day. Slipper and cooking spoon are left out (no picture), the present is a towel. He lives by real time, so a quick day does not make him run.
Fixed on the way: his bowl took taps only on its upper edge after a meal; if Lara stood in his place by the tub the bath was forgotten.
Tested: `test_odin` (two game weeks, two game years of care on paper, every spot in every room), `test_odin_play` by taps (a whole hour at home in all rooms, every joke and game, all care, taps, every friend), every other test, 360x820 and 412x880. Not yet on the real phone.
Open: nothing.
Art needed: his bowl, empty and full, as its own picture (the one now is cut out of his "carrying the bowl" pose). Nice one day: a slipper and a cooking spoon for him to carry.

## 2026-12-25 · Claude (director chat) · Character sheets rewritten
Did: CHARACTERS.md, all eleven sheets new and in one shape; the friendship in six steps from strangers to real friends (a possessive streak for everybody was tried and dropped the same day: only Pierrot is like that). VOICES.md: old rules and lines that said otherwise taken out. PLAYTEST_1 5c: line pools by hearts. No game code changed.

## 2026-12-25 · Claude (director chat) · Everybody has a part
Did: CHARACTERS.md "Their part in the story": one thread, a part for each of the eleven, five questions for every line, swearing by original character. PLAYTEST_1 5c: each friend read through as one story. No game code changed.

## 2026-12-25 · Claude (director chat) · Line length
Did: the owner left line length to us. No more 12 word rule and no fixed numbers: length follows the moment (VOICES.md, CHARACTERS.md, PLAYTEST_1 5a). Code takes the rule out of the checker in P1. No game code changed.

## 2026-12-25 · Claude (director chat) + Astra · Closer to the originals
Did: Astra read all friends' lines (docs/LINE_REVIEW_ASTRA.md). Checked against the game and decided in PLAYTEST_1 5c. VOICES.md: "Closer to the originals", and seven of the ten talks written again. No game code changed.

## 2026-12-25 · Claude (director chat) · The blurred line and talks
Did: the cause of the blurred line is found (the fur patch under her collars and the collars' straight cut), PLAYTEST_1 1a is rewritten, with the owner's screenshot in `docs/playtest/`. New standard for lines: quick ones stay short, **talks** have substance; ten finished talks in VOICES.md, PLAYTEST_1 section 5. The 12 word limit of the content checker counts for quick lines only from now on. No game code changed.

## 2026-12-25 · Claude (director chat) · Playtest 1
Did: the owner played on the phone. Everything found, with causes and numbers, is in `docs/PLAYTEST_1.md`, step P1 on the board. No game code changed.
For Claude: after Odin, the softer voice and the light version. The big two week test at the end of tonight's work is better done after P1, once.

## 2026-12-25 · Claude · B2: tricks and habits
Did: tap Lara, Talk, and ask for a trick (or type it: "high five", "take a bow"). Something she never learned goes sweetly wrong, level 1 is wobbly, 3 neat, 6 showing off. Every friend but Max teaches her one at 4 hearts ("Learn a trick" in their talk, wherever they stand): a word, her first try, all wrong, and then she has it. "Untouchable" really jumps away from Daddy's tap. A friend who is there has a word to a trick, their own or somebody else's. She practises by herself now and then, in a good mood more often.
Habits: cuddles, training, digging, playing, cooking. What Daddy did most in the last seven game days gives her a few more ideas of that kind and a line on her Journal page ("Lately: a proper little digger"). Skills page: all her tricks and how well they go.
Decided: a friend's trick gets better by doing it (neat after 3, showing off after 8 times) and never worse. One long evening of one thing is not a habit yet. At most one trick by herself every minute or two, never beside a talk, a scene or a customer. Old saves: her lessons count at once, friends with 4 hearts offer theirs straight away. "Come here" and "sit" are tricks now, so a new Lara comes only half the way at first (tapping the floor calls her as always).
Tested: `test_tricks`, `test_tricks_play` by taps, every other test, 360x820 and 412x880. Not yet on the real phone.
Open: nothing.
Art needed: none.

## 2026-12-25 · Claude · B1: tracking and the eight keepsakes
Did: Track is a real lesson on the mat (sniff a print, follow the trail with a finger, found it). From then on a trail of paw prints lies somewhere outside once a game day: the first in the park, then in every open place, also the friends' own. Tap print after print, Lara sniffs along; a wiggling nose shows the next one, at once for a beginner, after a while for a good nose. No clock, nothing to lose. The Map shows a nose on the place, What next? names it.
Two of three trails lead to a keepsake (while some are left), each third to something small: a treat, a few coins, now and then a card. The eight keepsakes stand on the lounge's little right shelf; a tap tells in the friend's words where each came from. The meadow sign is gone. Gojo now strolls over after her very first lesson. One crack a day also at the Tent Gate and at Gojo's academy.
Decided: a keepsake lies at the friend's own place, or, while that is still shut, where they stand (park or town), so every one can be found in every save. Track has no dog show cup (there is no trophy for it): 3 scents followed lift it to level 6, 8 scents to level 10. The Lilac moon rug left the shop and comes with the fourth keepsake; whoever has it keeps it and gets 60 coins then. Nobody follows a scent: it moves on after two days.
Found and fixed: no skill could ever reach level 10 (a number was missing), and a skill at the very top still said "win the Cup". A friend could have stood inside the burrow's hill.
Tested: `test_tracking` (40 new and 40 old games on paper: all eight found), `test_tracking_play` by taps with the game closed in the middle of a trail, every other test, 360x820 and 412x880. Not yet on the real phone.
Open: nothing.
Art needed: none. (A dog-show trophy for Track would be nice one day.)

## 2026-12-25 · Claude (director chat) · Lara's softer voice
Did: ten softer sounds for Lara, chosen by the owner, wait in `assets/incoming/sounds_soft/`; step B4 on the board. The owner wants no sniffing and eating sounds any more. No game code changed.
For Claude: small, do it after what you are building now.

## 2026-12-25 · Astra · Odin sound effects
Did: uploaded all ten owner-approved Odin effects (two takes each of boof, sneeze, snore, begging and caught) to `assets/incoming/odin/sounds/`, with a README.
Tested: all ten game-ready OGG files are mono, 44.1 kHz, with the requested durations and peaks around 40%; the owner approved the listening test. No game code changed, so no in-game playback test yet.
For Claude: when implementing B3, move the approved sound files into `assets/sounds/`, regenerate the manifest, and wire both takes into Odin's events. See the sound README. B3 is still open.
Art needed: none for these sounds.

## 2026-12-25 · Claude · Part A played through
Did: a new game by taps, 21 days, from the first meeting with Gojo and the goose to the last circus scene (tent and "Ticket, please" on day 4, "The headline" 18, "The missing staff" 19, "One little star" 21), closed and opened every day. A real save from before Part A (made with that version, v51): every value compared, nothing lost but the seven free training pieces (the ring took their place), 125 coins for pages that were full already; then played on for five days to the last circus scene, closed and opened between the parts of the third one.
Found: nothing broken in the game. Pierrot's 8 and 10 heart scenes and the circus story share one big moment a day, so the story can wait a day or two for them, as planned. A tap that misses Lara as she hops out of the tub starts another bath.
Tools: `play_weeks.mjs` now always finds its way to the circus stage (by way of the gate).
Not played in the new game: the friends' little scenes (the robot only kept Pierrot company; they have their own test by taps). Open: the real phones.
Art needed: none.

## 2026-12-24 · Claude · A4: the friends and each other
Did: 47 new chats while they walk (62 now); a chat doesn't come again before the friends have had all the others, also after closing the game. 13 lines about each other in their talks from 6 hearts on. The five little scenes, one of them in two parts: "Eyes on you", "Two directors", "The perfect prank", "One bow", "The meanest". Each has a tap or two for Lara, plays once and leaves a page in the diary.
How they come: by themselves, five calm seconds after nothing else waits (no "!", 💗, 🎁, picnic or puppet show in that place, nobody in it with something for Lara), from day 10, 4 hearts with everybody in it, one a game day. Closed in the middle: it plays again another time. Whoever comes over is there on the Map and out by the note on his door.
Left out: five chats, Gojo with Pomni (3) and Vox with Jax (2). They are never in the same place on a walk, and that would need another timetable. The words stay in docs/CROSSOVER.md.
Choices: no coins, hearts, cards or news for any of it; nothing asks whether a scene was seen, and the What next? page doesn't know them. Pierrot holds up a rose instead of carrying a flower. The doll Mahito made is a small picture of Gojo the wrong way round. Vox's hour on the stage is a sign ("one whole hour of Vox"), the clock of the game doesn't jump. In "The meanest" both swears of the plan stay.
Tested: new `tools/test_crossover.mjs` (rules, and that nothing else in the save moves), new `tools/test_crossover_play.mjs` (every scene by taps, closed in the middle), every quest test with the same results as before, everything else once more, both sizes.
Fixed on the way: whoever came over for a little scene goes on with their day when Lara leaves in the middle of it. Two tests were behind the game: `test_busy_taps` tapped on the new training ring (it opens the lessons, as it should), `test_battle_screen` tapped the Card Cup's sign only once, while a circus scene was on. `test_circus_play` now also taps again when a finger misses.
Open: not yet on the real phones.
For Claude: several browser tests side by side = each its own program (one Chrome draws all its pages in one process), three at a time on four cores. A new chat = one line in `CHATS`, after the others of the same friends. A new little scene = data only.
Art needed: nothing needed. Nice to have: a small Gojo doll, sewn a bit wrong (docs/ART_WISHLIST.md).

## 2026-12-24 · Claude · A3: the new park and Mahito's burrow
Did, park: the training ring stands on the left of the lawn, Mahito's front door on the right by the cherry tree. The middle and the whole front are free. Lara walks round both, never through them, and is behind what stands in front of her. Tapping the ring opens the lessons and she sits on its mat. Now and then she trots through the tunnel by herself. A friend who stands by the ring has something to say about it.
Did, burrow: a new place, opened by an invitation at 4 hearts with Mahito (an old save with 4 hearts gets it at once). Before that the curtain is shut, and a tap on it makes him rude through it. Inside: the armchair (only her ears are left), the duck teapot, the sock that moves when nobody looks, the clock that always says cuddles, the lamp that bends, the strings that lift the wrong paw. His string game works there too. He is home mornings and evenings; a note hangs there when he is not.
Did, more: one more quest for Jax at the very end of his list, "Somebody's crooked hurdle" (40 coins, a bit of heart). The four new Card Cup trophies.
Moved: everything that stood where the ring and the door are now (five meeting scenes, four heart and quest scenes, the picnic, the string game's endings, the Present Job, cracks, ducks, favourite spots, the way to the meadow).
Found and fixed: in the Present Job the Grinch could pop up right in front of Lara when the friend stood in the middle of the park. A place sign lay over a friend's face in a scene; signs fade there now.
Choices: the seven old training pieces were free, so there are no coins to give back; they leave the bag. Neither the ring nor the door can be moved in Decorate. Jax's last quest doesn't hold up his 8 and 10 heart scenes. While the burrow is shut Mahito keeps the days he always had. His friend's present, his quests and his hearts are unchanged.
Tested: new `tools/test_park.mjs` (thirty thousand walks round the pieces, every scene, seat and stroll), the new scenes and every thing in the burrow on screen, every other test, both sizes.
Open: not yet on the real phones.
For Claude: a new big thing on a lawn = `painted` with `pieces` and `back`, plus `blocks` for the ground it takes (data/zones.js). The keepsakes (B1) and the app icon (C3) still lie in `final_set/`.
Art needed: none.

## 2026-12-24 · Claude (director chat) · Odin
Did: the owner's own dog joins the game as Lara's housemate. Ten approved pictures in `assets/incoming/odin/`, the plan in REFINE_PLAN section 11, step B3 on the board. No game code changed.
For Claude: he comes after B1 and B2. Part A goes on as it was.

## 2026-12-24 · Claude · A2: the Jester and the Ticket Master
Did: the two who run the circus. The Ticket Master stands at his booth at the Tent Gate, the Jester is on the Stage and inspects the gate twice a day. They walk, say things, do little jobs, and Lara can talk to both (chat, her ticket, a pat). No hearts, gifts or battles.
Did, story "One little star": four scenes in six parts. The first starts by itself the first time Lara comes to the circus, the others have a "!" and stand in What next?. One a day at most, not on a day with a big heart scene, a get-together or the Card Cup. A scene in parts goes on where it was left. At the end: 25 coins, a bit of heart with Pierrot, the Ticket Master's card.
Did, more: thirteen little moments when she walks in (one a day), her ticket with ten holes (one punch a day, a full card is coloured and gives a treat jar), Pierrot is jealous one time in three until one tap on him, two posters, the Jester's word before and after acts, circus cups, puppet stories and the Card Cup. The ticket is in the Journal, page Friends. Every line of VOICES.md is in, plus more in the same voice.
Did, tent: it opens with Pierrot's 2nd heart and his flyers found, as the plan says; before that the sign says he can't open without them. An old save that was already in stays in.
Found and fixed: friends were to be seen twice for a second after a scene (once where the scene ended, once at their own spot). Now they stand where it ended and walk home. "The Card Cup is open today" never showed; now it does.
Choices: Pierrot only has words when nobody else is there, so the Jester leaves the Stage for a while in Pierrot's hours, and steps out for his last word after a puppet story. At a puppet story he sits in the front row beside Lara. On a day when two friends Lara has not met stand at the gate, they come first. Visitor size at its biggest doesn't make these two bigger: their places are narrow. Pomni and Jax stand a little lower at the gate to make room.
Tested: new `tools/test_circus_story.mjs` (rules, old saves) and `tools/test_circus_play.mjs` (by taps, at both sizes: the whole story with the game closed after every part and in the middle of one, all moments, talks, ticket, jealousy, puppet story, an act), every other test, the content check.
Open: a keen player may see scene 2 only a week after scene 1, because other big days go first. Not yet on the real phones.
For Claude: people standing in a place share `src/scenes/figures.js` now. A new scene step for the circus goes in `sceneCircus.js`.
Art needed: none. (The Jester without his staff was made from his annoyed picture.)

## 2026-12-24 · Claude · A1: cards, set 2
Did: eight new cards (Gojo's Day Off, Stolen Sack, the Ticket Master, Golden Ticket, Cindy Lou Who, the Jester, Kento Nanami, SMG3), new pictures for Gojo and the Goose, a binder page "The Moonlit Circus" (Pierrot moved there from Lara's own page). 48 cards, each with its moment and lines.
Did, old saves: a sold-out shop opens again for the two new Commons only (2 cards, 40 coins). A battle step beaten before whose prize has a new card says "New cards here!" and can be won once more for it. A full page keeps its prize; one that was full and had not paid yet pays when the save is upgraded.
Choices: the three Epics are won in battles, not dug up: with them in the ground step 3 went from 43 to 56 wins in 100. If the last battle that gives one is over and it was not taken, then the ground can hold it, so nothing is ever lost. The friends' own decks don't get the new cards, for the same reason. Golden Ticket is a Move (a Gift sits on a friend, this one is for the next). Cindy Lou and the Ticket Master cost 3 Stars. The Jester never takes the last bit away for good: a friend with 0 Power rests.
Tested: battles by the thousand before and after (steps 1 to 3: 97/68/43 before, 97/69/44 now; Friend's rules 80 and 78; the Card Cup 31/28/32/34 and 31/28/34/32), every new card got in a new and in a full old save, every Friend's rules battle and a whole Card Cup by taps, every screen at both sizes.
Open: not yet on the real phones.
For Claude: a new card in a prize list also needs a save step that fills `again` (see step 51 in saveSteps.js).
Art needed: none.

## 2026-12-24 · Claude · Lara always visible, and no more slow motion
Did, Lara: friends never hide her any more. In the park and in town they step aside when she comes to stand behind them, and no stroll goes across in front of her. Everywhere else (passing by, scenes, their own places, visits, town folk, customers) whoever is in front of her is see-through for that moment. A tap behind a friend who stays put brings her beside them.
Did, picnic: Lara was still at the basket while everybody sat down, and when not all friends were met, Vox got the seat right in front of her. Now she walks to her place first. Max stood over her in the Grinch's bench scene too: moved.
Found, the three tests: a real bug, not only timing. For the first 120 pictures after every start and every return to the app, Phaser counts each as 1/60 second, and below 5 pictures a second it stays like that: slow motion. On a slow test machine the game ran at 20% speed right after opening, now 98%. Fixed in `src/main.js` (`fps`). A second small one: a message counted as read while the phone stood still (a screen opening); now only time it could really be seen counts. The rest was timing in the tests: they now wait for what happens instead of for a number of milliseconds.
Choices: see-through instead of drawing her in front (that looks like a friend without a head). Up to a tenth of her may still be behind a friend's edge. With the biggest Visitor size there is sometimes no room to step aside: then the friend stays see-through.
Tested: new `tools/test_in_view.mjs` (every scene, every picnic and movie night company, the park and town, the real game at 360x820 and 412x880), every other test, the content check, the one-file build. The three tests also at a sixth of the speed (`SLOW_CPU=6`), three at once.
Open: not yet seen on the real phones.
For Claude: a scene where somebody stands in front of Lara fails test_in_view. Any browser test can be tried on a slow computer: `SLOW_CPU=6 node tools/test_….mjs`.
Art needed: none.

## 2026-12-24 · Claude · Sound (step S)
Did: the game has sound. One table, `data/sounds.js`, says which sound plays when, how loud and how often; `systems/sounds.js` keeps to it, `core/sound.js` plays. Buttons, pages, rooms, Lara, eating, bath, cooking, minigames, coins, hearts, cards, and a day and a night tune. Settings starts with "Sound": two sliders with a speaker each. The files moved to `assets/sounds/`.
Choices: a button that opens something gives only the opening sound. Good and great hits in a minigame are a soft tap, Perfect has its own sound. Coins, hearts and stars wait for each other. What Lara does by herself is heard now and then (about five small sounds in two minutes), what Daddy does with her sooner, never two of hers together; asleep only her breath, every 30 to 60 seconds, and the music goes softer. A low need or a wish: at most one little whine in 30 seconds.
Choices, music: one tune at a time, the old one fades out before the new one comes (they clash through each other). It turns at sunset (about 20:15) and sunrise; the circus, the Noodle Bar and other evening places always have the night tune, and so has bedtime with the lamp out. A lost card battle, digging, spending coins and friends talking stay silent.
Tested: new tools/test_sound.mjs (the table, first tap, sliders, background, sleeping, loops without a gap, a phone without sound), every other test, the content checker, the one-file build with its sounds; Settings at 360x820, then 412x880.
Open: not yet heard on the real phones. A web page cannot see the phone's silent switch: the game follows the media volume. That can be put right in the Android app (C3).
For Claude: a new sound is data only. A new screen that covers the game: add its class to the 'screen' line. Something painted that can be tapped: `bus.emit('tap')`, unless it uses `setData('tap', …)`, which does it by itself.
Art needed: none.

## 2026-12-24 · Claude · Cards you win, and the night plan, Run 2 (parts 9 to 13)
Did, the cards (REFINE_PLAN §8, as built in docs/CARDS.md §8): one Friend Pack a day and an end to them, cards won in battles, Friend's rules as every friend's fourth step, the Card Cup on the Stage, a binder page per world that says how to get each missing card, shiny third copies, seven good care days for "Daddy's Got You". How a battle plays is unchanged.
Did, Run 2: friends arrive every other day and something new opens all through the first weeks (9), Settings in clear groups with bigger text, less effects and a copy to keep (10), every screen measured, bigger letters and buttons, one message at a time, the phone's back button (11), minigames where the food changes, Lara joins in and small surprises happen (12), the big check (13). Every choice: docs/NIGHT_PLAN.md, "Decisions".
Tested: a robot played a new game for 14 days, a finished one for two and four old saves (from version 35 on) for a day each, all by taps at 360x820 or 412x880; every test in tools/, every screen measured at both sizes. It found bugs older than this session: a friend who stopped answering after a changed mind, no more knocks at the door after the Christmas job, a bath in the middle of the potty. All fixed.
Open: not yet on the real phones: speed, battery, downloads, the back button. Bigger ideas are in docs/IDEAS.md.
For Claude: new tests and their one-line how-to are in CLAUDE.md ("Map"); `tools/play_weeks.mjs` plays whole days by taps, use it before a big change goes out.
Art needed: none. The 4 Card Cup trophies are staged in `assets/incoming/final_set/`; until they are built in (REFINE_PLAN §10) the game uses the star cup in other colours.

## 2026-12-24 · Claude (director chat) · The sounds are here
Did: 18 sounds and 2 looping tunes (plus 6 spare versions) in `assets/incoming/sounds/` with a table of when each plays. Sound is now the first step on the board. Park animals and house upgrades are dropped by the owner. No game code changed.

## 2026-12-24 · Claude (director chat) · One clean list, and the crossover
Did: `docs/BOARD.md` is now one short list in order (A1 to C3) with what is parked and dropped; everything finished moved to `docs/BOARD_HISTORY.md`. REFINE_PLAN sections 6 and 7 rewritten to match. New: `docs/CROSSOVER.md`, 52 chats, lines about each other and five scenes for friends from different shows, all optional, no quest touched. Only plans changed, no game code.
For Claude: finish part 13, then the list from the top. When you next update CLAUDE.md, let its "Next" line point at docs/BOARD.md.

## 2026-12-24 · Claude (director chat) · The last art set, staged
Did: `assets/incoming/final_set/`: Mahito's burrow inside (day and night, lined up) and outside, one training ring for the park, 8 keepsakes, 4 Card Cup trophies, the app icon. What to build is REFINE_PLAN section 10. No game code changed.
For Claude: keepsakes wait for tracking, the app icon for the APK. Everything on the art must-have list is done.

## 2026-12-24 · Claude (director chat) · The Jester and the Ticket Master, staged
Did: 14 poses and 10 faces in `assets/incoming/circus_residents/`, their personalities in CHARACTERS.md (sections 10, 11 and "Pierrot, jealous"), and what to build plus a story in four scenes in REFINE_PLAN section 9. The owner approved the art and asked for the story. No game code changed.
For Claude: residents, not friends. A task of its own, after the second set of cards.

## 2026-12-24 · Claude (director chat) · Card pictures, set 2, staged
Did: nine owner-approved card pictures in `assets/incoming/cards_set_2/` with a README (seven new cards, new art for Gojo's Legendary and the Goose, the old Gojo picture moves to a new Common). Resized to 512x512. No game code changed.
For Claude: a separate task, after part 13 of the night plan. Balance is yours, the ideas are the owner's.

## 2026-12-24 · Claude · Night plan, part 8: every quest
Did: played all 34 quests of the eight friends and their sixteen 8 and 10 heart scenes by taps, closing the game in between. Fixed what broke (the list is in docs/NIGHT_PLAN.md under "Decisions"): a duck under the picnic basket, a little scene in the wrong place, Pierrot's invitation while Lara already stood on the Stage, hours in hints. A quest that ends somewhere else now says where.
Tested: new tools/test_quests.mjs, all plain Node tests, content checker; at Christmas and in a normal month, at 360x820.
Open: not yet on the real phone. Parts 9 to 13 of Run 2 wait until after the cards.
Art needed: none.

## 2026-12-24 · Claude · Night plan, Run 1
Did: all seven parts of docs/NIGHT_PLAN.md; every choice is under its "Decisions". Moving between places never gets stuck. Three quarters of the playing time is light, a long absence ends in daylight, and "Sleep until morning" skips the night. Bedroom and park have clear middles. Friends live by a timetable, stay in one place at a time, walk about in the park and in town, and leave a note on the door. Help cards stop after a few times. Card battles let you swap your first hand once.
Fixed on the way: a friend who stayed invisible while two "!" marks waited in the park, B.'s first note over an open Map, coins behind the Done button of a minigame.
Tested: all plain Node tests, content checker, old saves up to v45, moving tests, every screen for missing pictures, a new game for five days and a finished game played by taps at 360x820, changed screens at 412x880.
Open: not yet on the real phone. A headless browser is too slow to judge how smooth it is.
For Claude: tools/play_bot.mjs plays the game by taps; use it before a big change goes out.
Art needed: none.

## 2026-12-24 · Claude · Friends come to the house
Did: a knock at most once a game day (card above the dock, "Let them in" / "Not now", they leave quietly without an answer), eight visits with two versions each, a small sign with the room, and friends who notice their presents, a new trick, a cup or a dirty Lara, in the park and at home. Everything they say and do is in data/visits.js and data/notices.js.
A visit: they walk in, Lara runs up, 3 friendship and 12 fun once, one thing to tap (three gags in turn), a goodbye after a game hour, one diary line. Fridge, bed, tub, bowls, corners and exits stay free; Jax gets off the lid as soon as Lara needs the potty.
Choices: Gojo's head is hidden behind the open fridge door (that part of the picture is drawn in front of him). While a friend is at the house, park games that need the park are hidden from their talk, and a quest that ends in a scene waits for its own place. The Grinch and Max come together as one visit.
Tested: new tools/test_visits.mjs, all plain Node tests, content checker, old saves (v11 to v42 → v43); every visit at 360x820, then a few at 412x880; knock, sign, talk, fridge, potty trip, tour, goodbye, leaving for the park.
Open: not yet on the real phone. How often somebody knocks is one number (`ECONOMY.visits.every`).
Art needed: none.

## 2026-12-24 · Claude (director chat) · The road to finished: no meadow, cards you win, plans tidied
Did: wrote down the owner's decisions. The meadow, trails and wild battles are dropped everywhere they were still planned; tracking will use the places we have. New plan for cards (REFINE_PLAN section 8) and one order for everything that is left (section 7). Night plan added in small parts. Only plans changed, no game code.
For Claude: REFINE_PLAN section 7 is the order. Where an older text disagrees with it, section 7 wins. The locked meadow path stays in the game until tracking is built.
Art needed: later, see the top of ART_WISHLIST.

## 2026-12-24 · Claude · Bathroom rug and softer floor; three more rooms come alive
Did: (A) rug slot in the bathroom with the cream bow rug, free for everyone, 60 coins back to whoever owned it since the Bow Shop opened (a save cannot tell bought from given, so all of those get them). Light streaks on both bathroom pictures cut by two thirds: only floor pixels changed, files stay lossless. The whole width was already on screen since the repaint; a test guards it now.
(B) Spots for the bedroom, kitchen and bathroom in the lounge's own system, her daily rhythm, and asking at doors. `late` in data/homeSpots.js became `instead` (any condition, not only hours). The yarn ball picture is cut out of the bedroom painting, no new art.
Fixed on the way: where Daddy had pointed earlier could still carry her into the next room when she later walked near that edge by herself; that is forgotten now once she follows her own idea.
Note: the bathroom's towel piles lie behind the dock on both phones, so their tap area is the flower corner just above, and a lilac towel appears for her to snuggle in. The tub and the oven keep their own taps (bath, food menu); there she only goes by herself.
Tested: all plain Node tests, content checker, old saves (v11 to v41 → v42), screen tour, every tap in the three rooms at 360x820, scenes day and night at 360x820, then 412x880.
Open: not yet on the real phone.
Art needed: none.

## 2026-12-24 · Claude · Bedroom and bathroom repaints in, tap-tap potty
Did: both approved pairs are live, unchanged. Bedroom: den under the window, lamp against the shelf, bigger bowls (they now match the bowl in her eating picture; the kitchen's grew too and moved apart), bigger basket, rug and wall picture, both corners and both exits free.
Bathroom: tub and toilet are painted in and tappable; the loose ones and the corner plants are gone. I drew new foam for the painted tub (day + night). The floor ends before the painted towels, so Lara never walks through them.
Potty: once she sits, every tap of Daddy's fills a small bar (12 taps) and he cheers her on; lines come in shuffled rounds. No clock, no failing, no oops on the way. The little water splash at the end is a sparkle now, so nothing more is shown than her sitting there.
Fixed on the way: a lit lamp (every evening) and a bowl that had changed its picture did not answer taps; Lara walked through the side of her den to bed; Daddy's "up you hop" line was never said; speech bubbles near the screen's side were cut off.
Tested: all plain Node tests, content checker, costume fit, old saves (v11 to v39 → v40), screen tour (no missing pictures); lights out and on, bed, bowls, toy basket, corners, bath foam, potty (also walking away in the middle), exits; played at 360x820, then 412x880, day and night.
Open: not yet on the real phone.
Art needed: optional, Lara sitting on the toilet (she uses her normal sitting picture).

## 2026-12-24 · Claude (director chat) · Bathroom art staged for the owner
Did: the owner made and approved a bathroom day/night pair and asked me to upload it. Staged at 1080×2400 in `assets/incoming/bathroom_revamp/` with a placement README; board and inbox note updated. No game code changed, not tested in the game.
For Claude: process it with painted tub and toilet; remove the loose copies and corner plants.

## 2026-12-24 · Astra · Bedroom scale, shelf and window, day/night
Did: owner resumed bedroom and approved close-scaled art based on the original pink room. Enlarged wall decorations and room features, widened the shelf, shifted the shortened window right to avoid overlap; no furniture added, floor kept empty. Night version adds cosy purple ambient lighting and glowing existing lanterns. Staged the two approved 1080×2400 WebPs in `assets/incoming/bedroom_revamp/` with placement README.
Tested: compared the bedroom and lounge at the same Lara scale, checked day/night visually and image dimensions, matched uploaded Git blob checksums. Not tested in-game; day/night are close matched repaints, not guaranteed pixel-identical.
For Claude: install the two backgrounds together, retain interactive furniture separately, adjust floor edge and exits, and check phone layout and day/night crossfade. Right arch partly cropped as in approved art. No game code, live art or manifest changed by Astra.
Art needed: bathroom revamp remains on the board.

## 2026-12-24 · Claude · Kitchen repaint in, bathroom re-laid, lounge cups
Did: the kitchen pair is live (saved at quality 90). Fridge, stove, table and cushion are painted in and tappable (Market, food menu, food menu); the loose fridge, stove, table, stools, corner plant, basket and jar are out of the room. From the old sprites and the new painting I made: the fridge's lower door open (day + night), the lit stove, a cut-out of the table so Lara walks behind it. Kitchen: whole room width on screen, exit signs over the open floor, her two bowls front middle, the Friends' corner under the stove, she eats beside the table.
Bathroom, same art: tub against the wall under the window, toilet (bigger) on the ledge of the tiled nook, the floor starts in front of both. Lounge shelf: Astra's seven cups and medals (also in the "Lara's cups" sheet; the cup shows keep the old pictures).
Decided: the floor mat stays loose, because Daddy can own three. The Bow Shop's rose stool is gone, so its 40 coins come back. A sheet now lifts the room in places that show the whole picture too (kitchen, shops), so the open fridge is visible.
Tested: new `tools/test_house.mjs`, all plain Node tests, content checker, costume fit, old saves (v11 to v38 → v39), screen tour (no missing pictures), a whole cooked meal, potty trip, bath and brush, all exits; played at 360x820, then 412x880, day and night.
Open: not yet on the real phone.
For Astra: every bound in your kitchen README fitted. Bathroom revamp: the tub now stands under the window and the toilet in the nook (room units: tub x 292-500, bottom y 780; toilet x 552-654, bottom y 730), so please paint them there or leave those spots free.
Art needed: the bathroom revamp, day and night (already on the board).

## 2026-12-24 · Astra · Kitchen revamp, full-width day and night
Did: owner approved the final close-scale cream/sage kitchen, matching the lounge. Removed both painted archways at owner's request to fit the large fridge, sink counter, stove and large window across the back wall; replaced dotted spotlights with two warm pendants; kept roses, moon, bows, left table/cushion and corner towel baskets. Staged both 1080×2400 WebPs in `assets/incoming/kitchen_revamp/` with placement README. Bedroom stays paused.
Tested: visually compared day and night, plus the finished lounge and kitchen with the same 200×199 Lara sprite at the same floor point. Checked image dimensions and exact uploaded Git blob checksums. Not tested in-game; day/night are close matched paintings, not guaranteed pixel-identical.
For Claude: owner approved the baked-in furniture and removal of painted archways. Process both images together; keep the existing care actions and edge exits working with adjusted tap zones, remove duplicate loose furniture and check day/night crossfade and phone safe zones. No code, live art or manifest changed by Astra.
Art needed: bathroom revamp next; bedroom still paused.

## 2026-12-24 · Claude (director chat) · Docs tidied for a new Astra account
Did: the owner dropped all the new bedroom drafts and wants the original bedroom revamped from a reference (REFINE_PLAN §3 "Bedroom"). Brought AGENTS.md, TEAM.md, ART_GUIDE.md, the board and the art inbox note up to date: they still described the game as only a bedroom. No game code or pictures changed.
For Astra: start with AGENTS.md. Your one open task is the bedroom revamp; the owner gives you the reference picture in the chat.
For Claude: the seven lounge trophies are waiting in the inbox.
Art needed: the bedroom, day and night.

## 2026-12-23 · Astra · Seven small lounge trophies
Did: owner approved the four pastel show cups and three circus medal designs and asked to upload them separately. Staged seven 256×256 RGBA WebPs in `assets/incoming/lounge_trophies/` with shelf README; ticked trophy board/wishlist and updated inbox. Bedroom brief revised to deep built-in dream den with separate front overlay, moon lamp, fixed toy chest and feeding stand; bedroom stays claimed and no bedroom art staged.
Tested: checked transparency, size, and static placement on the actual lounge shelf; not tested in-game.
For Claude: trophy source order Manners, Come, Jump, Dig (upper shelf), Ticket, Big Top, Starlit Gala (lower shelf); reuse existing earned awards without changing rewards or saves. Code and manifest untouched.
Art needed: revised bedroom rough layout approval before painting.

## 2026-12-23 · Claude · Lounge overhaul (Refine step 2, first room)
Did: Astra's repaint is the lounge. Everything painted can be tapped: sofa (she hops up for a cuddle), TV (nine short silly shows; Vox uses the new screen picture), fireplace (evening nap), window, left shelf (cups she won), frames (her two closest friends), binder. She does the first four alone too, and picks the ones Daddy uses most. New rug slot with the carpets Daddy already has. The loose sofa, TV and shelf binder are gone.
Decided: the right small shelf stays empty until the keepsakes. By the fire she naps beside the tree while it is up. Two fairy-light strands (over the curtain, along the sill), because one across the top slid under the top bar. A loose piece may cover up to half of a painted one. House overhaul is now step 2 of the refine plan; friends visiting, tricks and habits, keepsakes follow.
Scenes replayed and moved: the Grinch's evening (now really on the sofa), presents coming home, movie night, Vox's arrival, his broadcast quest.
Tested: new `tools/test_lounge.mjs`, all other plain Node tests, content checker, old saves (v11 to v37 → v38), costume fit, screen tour for missing pictures, played at 360x820, then 412x880.
Open: not yet on the real phone.
For Astra: every spot in your README fitted, thank you. Next painting: whichever room the owner picks.
Art needed: optional, 7 small pastel trophies for the shelf (see wishlist).

## 2026-12-23 · Astra · Lounge repaint and fitted Vox screen
Did: owner approved the pink/lilac scalloped sofa with paw cushions, smaller wall lanterns, final day/night pair and the screen-only Vox overlay. Staged `assets/incoming/lounge_repaint/lounge_day.webp`, `lounge_night.webp` (1080×2400) and `lounge_tv_vox_screen.webp` (145×94 RGBA) with placement README; ticked board and updated art inbox index.
Tested: static day/night comparison, Vox mask fitted on both screens, furnished night mockup at 360×820 then 412×880, exact dimensions and alpha. Night lighting has slight painterly variations, but furniture anchors align. Not tested in game.
Open: Claude to process and check phone HUD/camera, baked furniture interaction/nap/sofa scenes and separate prop slots. No game code, manifest or active room assets changed.
For Claude: screen top-left art (151,1075), size 145×94, same on both. New owner-approved lights top-left art (108,382), size 864×75 (room x72 y254.67, not old y462 units); test HUD clearance. README lists seat, fire, mantel, each shelf bay, both frames and separate piece anchors; former floor card binder spot stays empty. Rug stays separate.
Art needed: none for this requested batch; rug is not part of this repaint.

## 2026-12-23 · Claude · The Grinch's mountain, snow and fairy lights (Refine step 1b)
Did: two new places from Astra's paintings, the snowy ledge and the den, on the Map once "One guest" is asked for (6 hearts). The quest is on, with a little scene on the ledge. From then on the Grinch and Max live in the den (at Christmas they are out in the park from 19:00). The nap game and the handmade hat scene moved there, with the real hat. Gentle snow by code on outdoor places at Christmas and on the ledge all year. Fairy lights in the lounge at Christmas. Refine step 1 is complete.
Decided: the mountain opens when he asks, not after, because the quest is the visit. The 8 and 10 heart scenes now wait for "One guest", like everybody's 6-heart quest. Asked for the nap from the park while he is out, she plays it in the park. The lights hang lower than the mockup, so the top bar does not hide them.
Also: a quick double tap on the last card reveal no longer logs an error.
Tested: all 13 plain Node tests (test_christmas grew), content checker (it now looks at the den with them in it), old saves, costume fit, screen tour for missing pictures, played at 360x820, then 412x880. No save change (still v37).
Open: not yet on the real phone.
For Astra: all four pictures fit as they are, thank you. For your lounge repaint: the fairy lights hang across the room at y 462 room units (art y 693), x 72 to 648, so keep the top of the window about there, or tell me the new height.
Art needed: none.

## 2026-12-23 · Astra · Christmas lounge string lights
Did: owner approved the shallow drooping rose/cream/lilac fairy-light strand with tiny bows and its lounge day/night mockup. Staged `assets/incoming/christmas_lights/christmas_string_lights.webp` (864×75 transparent lossless WebP) with placement README; ticked board and wishlist.
Tested: byte-matched current lounge day/night backgrounds, static mockups at 360×820 first and 412×880, above window without covering doors or furniture. Transparent sprite checked; not tested in game.
For Claude: upper wall position at source x108 y382, native 864×75; room-unit top-left (72,254.7), size 576×50. One non-tappable, background-aligned seasonal sprite. No game code or manifest changed.
Art needed: none for this requested batch.

## 2026-12-23 · Astra · Mountain home and handmade hat complete
Did: owner approved the rough layouts, lumpy knitted hat/bowl gift and final original painted snowy ledge/den. Staged `snowy_mountain_ledge.webp`, `mountain_den.webp` (1080×2400 each, one lighting per place) and `handmade_hat.webp` (256×169 RGBA, one hole) in `assets/incoming/christmas_mountain/`; updated README, board and wishlist. Earlier nine Christmas pieces were already processed by Claude.
Tested: static scale mockups of Lara and Grinch at 360×820 first and 412×880 second, central walking space/exit cues, exact dimensions, transparent hat at half Lara's width. Backgrounds proportionally resized from near-9:20 sources, no stretching. Not tested in game.
Open: Claude to process the two backgrounds and replace the hat stand-in, then integrate the mountain/quest/scene placement; no game code or manifest changes.
For Claude: README has estimated source-pixel floor, door, furniture and entry positions. Art task complete; implementation is separate.
Art needed: none for this requested batch.

## 2026-12-23 · Claude · The Grinch and Max up to standard (Refine step 1, part 2)
Did: one card battle against the two of them (`pal` in data/duelFoes.js; Max joins in, but only barks). The Grinch's own game "Absolute silence": three rounds of the hold game; until Vox is met, the third round is a squeaky duck. Max's daily play: a chase or a tug of war with the sock, in turns (`romp` in data/playGames.js, steps in scenes/sceneDogs.js). Heart scenes: 8 the handmade hat or bowl (park), 10 the evening on the sofa (lounge). Closer lines for both from 6 hearts.
Decided: the 6-heart quest "One guest" is written but `off`, because it needs the mountain. Until then his 8 and 10 heart scenes only wait for hearts. Max's play is a small scene, not the toy basket's fetch: that one is tied to Lara's own toys.
Tested: all 13 plain Node tests (test_christmas grew), content checker (now clean), old saves, hats on every pose, the screen tour for missing pictures, played at 360x820, then 412x880. No save change (still v37).
Open: not yet on the real phone. Step 1b (the mountain) waits for its pictures; adding it = the zone, a `found` scene, and taking `off: true` away.
For Astra: the hat in the 8-heart scene is my stand-in, see the wishlist.
Art needed: two mountain backgrounds; the handmade hat.

## 2026-12-23 · Claude · Christmas is on: The Present Job (Refine step 1, part 1)
Did: the Christmas switch is gone; the season runs by itself, 20 December to 6 January. The Grinch hires Lara in the park, she "steals" one present from each friend she knows (3 a game day, 🎁 over their head), from 24 December he counts them and finds one too many, then it all goes home to the lounge. Data `data/presentJob.js`, rules `systems/presentJob.js`, scenes `scenes/presentJobScenes.js`. The old stolen-tree scene is removed; the park bench meeting stays for the rest of the year.
Rewards: Santa hat (hired), scarf (third present, or at the end with fewer friends), antlers and the lounge tree (end), 40 coins, friendship. Nothing can be missed once it has begun, also after 6 January. A new "What next?" hint and "The Job" in the Grinch's talk say what is left.
Art: Astra's nine Christmas pictures are all in the game (thank you!). README and mountain notes stay in the inbox.
Decided: with fewer than two friends the bakery's bread is a job too; while the town is shut it hangs by the town path, so day-1 players can finish. The Grinch and Max stand in the park 19:00 to 24:00 at Christmas, not from the afternoon: the lawn is full until Gojo goes home. Five figures at most in the lounge: two friends stand, Vox is on the TV, the diary says who waved. They keep out of movie night and picnics.
Tested: new `tools/test_christmas.mjs` (dates, 0 to 7 friends, rewards once, old saves), all older tests, old saves v11 to v36, hats and scarf on all 29 poses, played start to finish at 360x820, then 412x880. Save v37.
Open: their card decks, own games and later hearts come next (part 2), so the content checker still lists 4 missing-deck lines.
Art needed: the two mountain pictures (already asked).

## 2026-12-23 · Astra · Christmas and mountain art (Sheet 1)
Did: owner approved the 9-piece original painted Christmas sprite sheet. Staged separate lossless transparent WebPs for the tree and gift pile, Santa hat, scarf, antlers, neat/badly wrapped/open gifts, sack and chewed sock; README contains dimensions and scale/fitting suggestions. No game code or manifest changed.
Tested: checked transparency, individual crops and dimensions, static idle pose placement of three accessories; not runtime-tested or fitted across all poses. Scarf may need existing bare patch to hide a bow edge.
Open: 1080×2400 snowy mountain ledge and den; layout and painted-background approvals still needed. Task remains open.
For Claude: nine Christmas pieces are approved and available now; please process these for step 1 without waiting for mountain art. Read README for fit and size.
Art needed: two mountain backgrounds.

## 2026-12-23 · Claude · Friend rewards and movie night
Did (presents): each of the seven friends gives their house piece at 4 hearts and their costume at 6, with two lines of their own. New "Friends' corners" in Decorate: bedroom 2, lounge 2, kitchen 1, bathroom 2. A corner starts empty, can be emptied again, and a piece stands in one corner at a time (choosing it elsewhere moves it). A plant that stood there steps aside. A save that had the hearts gets everything at once: one toast and one diary line; each friend says their words later, one present a chat.
Did (get-togethers): movie night in the lounge (17:00 to 21:30, tap the 🍿) with "Lara: The Movie" and Vox on the TV, and a picnic in the park (9:00 to 18:00, tap the 🧺) with a goose. Three friends at 4 hearts; everybody she has met comes, nobody else is seen or named. Three versions of each. First time +5 friendship each and 60 coins, then every 7 game days +3 friendship each. The Diary invites once, What next? and the Friends page say when and where. Pierrot stays silent (company).
Did (art): Pomni's bell, the throw orb (Gojo and SMG4 share the throw) and three dock icons replace the stand-ins. All 22 pictures processed.
Decided: the numbers above; if Lara has not met SMG4 the film is a tape with no name; no circus show (as asked). Costume sizes tuned a little from the suggestions, so eyes and ear bows stay clear in every pose.
Tested: new `tools/test_friend_rewards.mjs`, content checker (new rules: any three friends still make a scene), costume fit on all 29 poses, all older tests, old saves v11 to v35, the full screen walk (new `PART=parties`). Played at 360x820, then 412x880. No console errors. Not yet on the real phone. Save v36.
Open: nothing.
For Astra: thank you, all 22 fit as they are. The inbox folder is cleared (originals are in the git history).
Art needed: none.

## 2026-12-23 · Astra · Friend rewards and movie night art
Did: owner approved three sheets of 22 original painted pixel-storybook assets. Staged individual transparent WebPs in `assets/incoming/friend_rewards/`: seven head costumes, seven character-specific house props, picnic blanket, popcorn bowl, movie quilt, Pomni's jester bell, Gojo's throw orb and three matching dock icons. README lists names, native sizes, fit and scale suggestions.
Tested: static idle-pose placements of all seven hats, eyes and ear bows visible; final 22-piece contact sheet, alpha, dimensions and lossless conversion checked. Blankets proportionally resized to existing carpet widths. Not tested in game or on the full pose rig.
Open: Claude to process, fit on all poses, integrate friendship rewards, scene props and dock icons.
For Claude: accessories are 306px wide, bell/orb on 256×256 canvases, icons 160px longest edge. No code or manifest changed.
Art needed: none for this requested batch.

## 2026-12-23 · Claude · Friends update, steps A and B
Did (A): all seven friends now have a 6-heart quest with its own little scene, an 8 and a 10 heart scene, and three closer lines from 6 hearts. One big scene a game day for everybody together; a 💗 over a friend's head (or on the empty circus stage for Pierrot) starts it. A finished 6-heart quest is that day's big moment too. Mahito's "Follow the string" (three strings, three endings that take turns) and Vox's "Lara Live" (Sit, Paw, Howl, a ratings number, he glitches on a miss), once a day, friendship only. The Journal says when a friend is waiting.
Did (B): Gojo's academy (day and night), the Lara Live studio and SMG4's Edit Bay, from Astra's four pictures (143 to 295 KB each). Each opens with its friend's 6-heart quest, sends an invitation, and is on the Map; no walking way in. The friend is home when not in town. Gojo's 8-heart scene and a much longer throw moved to the academy; Lara Live and the duet to the studio (from the park Vox takes her there); the Blooper reel prints one still a day from what she did that day (20 stills, Journal → Collection).
Made simpler, or decided: 6-heart quests sit at the end of each chain, because a save counts how many are done, so older quests come first (some need the bakery). Pomni's also waits until her act can be open. Pierrot's 8 and 10 play on the empty circus stage, because in the park he is hardly ever alone. Pomni stands beside the flowers in Lantern Lane, not behind them (no picture to put in front of her). Her lost bell is the small gold juggling ball. The bloopers are her normal pose pictures in a frame, no camera. The orb by the academy door is only painted.
Tested: two new plain Node tests, all older ones, the content checker, old saves v11 to v34; all 21 scenes, both games and all places played through in headless Chrome at 360x820, the places, both hand-in ways and a few scenes again at 412x880. Not yet on the real phone. Save v35.
Open: FRIENDS_PLAN §5 is not started, as asked.
For Astra: lovely pictures, nothing had to be changed. The inbox folder is cleared (originals are in the git history).
Art needed: optional: a hat bell, an orb to throw, 3 dock icons (docs/ART_WISHLIST.md, at the bottom).

## 2026-12-23 · Astra · Friends' places backgrounds complete
Did: owner explicitly chose the newest fandom-inspired Lara Live studio alternative. Staged `assets/incoming/friends_places/lara_live.webp` (1080×2400 lossless WebP): original gold-framed TV stage, red/cyan screens, static, hypnotic spiral, shark-themed display, TV trophies, vanity light, and discarded radio gag. Mid blue-violet open walking floor. The three previously approved backgrounds are unchanged. Updated README, art wishlist and task board; all four sources now staged.
Tested: checked clean painting, exact dimensions, lossless conversion and static sprite placement. Not tested in game.
Open: Claude to integrate all four backgrounds, routes and interactions.
For Claude: chosen Vox room only; earlier alternatives are not in the inbox. No code or manifest changed.
Art needed: none for this requested batch.

## 2026-12-23 · Astra · Friends' places backgrounds (partial)
Did: staged the three explicitly owner-approved 1080×2400 lossless WebP backgrounds for Gojo's academy day/night and Edit Bay in `assets/incoming/friends_places/`. Approved layouts kept the open floors and bottom exits; final revisions added Gojo's magic and sweets and SMG4's messy director's den. README has placement/processing notes. Two Lara Live alternatives are ready but not staged until owner chooses.
Tested: static scale mockups using existing Lara and visitor sprites; checked the academy relight's matching composition, empty floor, exact dimensions and lossless conversion. Not tested in game.
Open: owner choice of the Lara Live studio; Friends' places task remains open. Claude to integrate backgrounds and gameplay routes.
For Claude: these are clean scenery only, not sprites or character overlays; keep the bottom route open. No code or manifest changed.
Art needed: final approval of Lara Live studio.

## 2026-12-23 · Claude · Circus growth: Willow Bridge and Lantern Lane
Did: circus scenes 1 and 2 from Astra's portrait pictures. Park → Willow Bridge → Lantern Lane → Tent Gate, both ways; the park's Circus sign now arrives at the bridge. Lara can't walk in the water (`core/walk.js`: a tap there lands on the bank, a walk across uses the bridge). Stepping stones (`scenes/creek.js`) need Jump 3: sign on the bank, one-time hint, then a tap hops her over. No coins or rewards. Lane cart and lantern are scenery only; the planned shop cart is out of DESIGN, TOWN_PLAN and the wishlist. Opening rules unchanged, an open circus stays open. New "What next?" hint for Jump 3. Save **v33**.
Tested: new `tools/test_creek.mjs`, all other rule tests, content check, old saves. The whole route with real taps at 360x820 then 412x880, locked and open stones, a tap mid-hop. No console errors. Not on the real phone.
Open: the Map's friends' pin still jumps straight to the Tent Gate (only the park's way goes over the bridge). On the lane and the gate, the way-back sign at the bottom sits under the dock until Lara walks down, as it already did at the gate.
For Astra: thank you, both pictures fit as they are. Old square PNGs removed from the inbox (in git history).
Art needed: none.

## 2026-12-23 · Astra · Portrait Moonlit Circus approaches
Did: owner approved the connected Willow Bridge → Lantern Lane → existing Gate sheet, with Lara and Pierrot for scale. Staged two 1080×2400 lossless WebP warm-evening scenes in `assets/incoming/moonlit_circus_approaches/`, with route/placement README. Original square source paintings are retained as references only; gate and stage art unchanged.
Tested: visually compared both scenes and the gate; checked static character mockups at 360×820 and 412×880, exact dimensions, lossless conversion and Git blob hashes. Art only; not run in-game.
For Claude: process the two portrait WebPs, not old square PNGs; match entries/exit routes, bridge deck and creek bounds. Lane cart and lantern are scenery only. No game code or manifest changed.
Art needed: none for this requested batch.

## 2026-12-23 · Claude · Playthrough decisions
Did: owner's answers to "For you to decide" (`docs/PLAYTHROUGH.md`). Gojo's card lesson opens on day 2 (button says "From day 2" before that; new What next? hint). Circus tent from day 4; its sign and toast come when it really appears, and a place that has appeared stays. New quest for Pomni, "Looking for the exit" (dig 2, 30 coins), from day 8, after her first two; Pierrot's show quest also waits for day 4. Once the Noodle Bar hires, the bakery gets 2 of the day's 3 shifts. New games lack the Gojo, Pomni & Jax and SMG4 plushes. Gojo no longer names "Track 2" while Track can't be trained. Save **v32**: old saves keep plushes and an open circus.
Tested: all plain Node tests, content and fit checks, old saves (new cases for v32). At 360x820 then 412x880: lesson button on day 1, tent on day 3/4, Pomni's quest on day 8, bakery after two shifts. No console errors. A whole new game was not replayed; not on the real phone.
Open: **the egg** belongs to the growing-up update. Pomni's quest waits for her first two, so a slow player meets it after day 8.
For Astra: nothing needed.
Art needed: none.

## 2026-12-23 · Claude · Pierrot's puppet stories
Did: from the day after "The smallest show" Pierrot plays one new story a game day on the circus Stage: The Rose Thief, One Ticket, The Jealous Moon, Two's Company, The Longest Night, then round again. Way in: a card in the Acts sheet or the mask over the Stage. No new engine: the meeting scenes play the steps in `data/puppetShows.js`. +2 friendship, nothing else. Lara now has a front-row seat (his quest show too), so the puppets are never hidden behind her. Save v31.
Tested: new `tools/test_puppets.mjs`, all other rule tests, old saves. Stories 1 to 3 watched at 360x820, 4 and 5 at 412x880, his quest show again, leaving halfway, the locked, in-town and seen states; story 1 also from the day 11 save of the playthrough. Not on the real phone.
Open: he says one short line after the curtain when alone with her, as his quest does; VOICES calls the stage public, so the owner should confirm.
For Astra: nothing needed.
Art needed: none.

## 2026-12-23 · Claude · Playthrough from a new save
Did: a robot played a brand-new save with real taps from the first morning to the first Noodle Bar shift (day 11). Days per unlock, money, energy and the owner's decisions: `docs/PLAYTHROUGH.md`. Fixed: Journal button pushed off the 360-wide screen by three low needs; a minigame closed early kept the last game's stars; no hello and no guidance in a new game (now a short hello + **What next?** on the Journal's Lara page, `data/nextSteps.js`, `systems/nextSteps.js`); no "!" on the lounge TV for Vox; Pomni + Jax's hint out of date once the tent is open; B.'s first note offered a shift that could not start; nothing said the two jobs share three shifts a day; energy and fun hints wrong; circus cups drawn on the park lawn; Mahito's first quest stuck for good if she had made most charms before he asked; small ones in the document. No price, reward or unlock changed, no save change.
Tested: every bug reproduced and checked again on screen at 360x820; all plain Node tests pass. Second save set to day 9 to 12 for the shops, one circus act, Ticket Cup, card lesson, nap and the late bakery quests. Not on the real phone.
Open: seven decisions for the owner, end of `docs/PLAYTHROUGH.md`. No whole card battle, star 5 or bigger circus cup was played.
For Astra: nothing needed.
Art needed: none.

## 2026-12-23 · Claude · SMG4 at the Noodle Bar
Did: owner said yes: SMG4 may come to the Noodle Bar from 20:00 to 21:00, only if already earned (met, 2 hearts, 2 bakery stars). New `at` in `data/guests.js` = other hours at one job only; the rest of town keeps 9 to 11. No save change.
Tested: guest, noodle and content tests now cover it; all other suites and old saves pass. His order, retake and happy line played at 360x820 and 412x880, no console errors. Not on the real phone.
Open: nothing.
For Astra: nothing needed.
Art needed: none.

## 2026-12-23 · Claude · Town T5, the Noodle Bar
Did: Lara's evening job. From 4 bakery stars a Help wanted paper hangs under the noodle lantern in town; tap the lantern (18:00 to 21:00) to go in. Ramen, spaghetti and pizza with egg, chicken, basil or mushrooms, all open from the first shift. The bakery's shift code is now shared, not copied: rules `systems/shiftJob.js` (bakery and noodleBar build on it, `jobs.js` lists them), `shiftPay.js`, `scenes/shopFloor.js` + `shopGags.js`, `ui/shift.css` (renamed from the bakery ones). Both jobs share the 3 paid shifts a day, the pay and the star points. New lines for the 8 townsfolk and all 7 visitors (`data/noodleLines.js`). Astra's ten pictures processed, sources removed; the new mixing bowl is in every stir game. Save **v30**.
Tested: new `tools/test_noodle.mjs` (opening, hours, shared shifts, money: a noodle shift pays within 2% of a bakery one) and all other suites, old saves included. At 360x820: closed and early taps, paper, first visit, whole noodle shifts (visitors, goose, wrong tray, all four touches), a whole bakery shift, job sheets; main views again at 412x880, a noodle and a bakery shift played through. No console errors. Not on the real phone.
Open: visitors keep their usual town hours, so only Gojo (19 to 21) and Vox (18 to 21) can come in the evening. Asked the owner whether SMG4 may come from 20:00.
For Astra: thank you, all ten fit without a fix.
Art needed: none.

## 2026-12-23 · Astra · Noodle Bar and mixing bowl art
Did: owner approved the rough room layout with Lara + Gojo, nine transparent sprites and finished evening room. Staged ten lossless WebPs in `assets/incoming/noodle_bar/`: 1080×2400 interior, lantern sign, 768×768 batter bowl (no spoon), plain ramen/spaghetti/pizza bases, egg/chicken/basil/mushroom toppings; README covers positions and matching scales.
Tested: inspected all approved art and room mockups at 360×820 and 412×880; verified dimensions, transparency, lossless conversion and Git blob hashes. Art only; not run in-game.
For Claude: process the sources for T5 and replace the temporary `ui/cook_bowl`. Align the counter surface, doorway, tray, walkable areas, sign and topping layers to the final pictures. No game code or manifest changed.
Art needed: none for this requested batch.

## 2026-12-23 · Claude · Minigame clarity
Did: every shared minigame redrawn so it reads at a glance. Ring: two bold hollow rings with a plum edge (white target, pink closing), gold and thicker in the good window, round the thing, inside the window, never across her face; on her paw, tail, tangles. Trace: arrow start, star end, bigger dots, gold filling line. Hold: dark gauge, zone turns gold, gauge glows, "Let go!". Stir: one spoon, arc guide (slow, good, fast). Rub: empty bubbles, drops or clods show what is left and a ring marks the biggest patch. All: backgrounds, thick progress bar, gold hit / blue miss marks, Lara reacts (she is now in the bakery touches too). Astra's `minigame_ui` art processed, sources removed. Old pictures `ui/cook_stir` and `ui/mg_ring_target` removed.
Tested: new `tools/test_minigames.mjs`; content, guest, bakery, shop, acts, duel and save-migration tests. Every number for timing, zones, counts and scores compared with the old data: none changed. Every kind of step looked at mid-play at 360x820 (all care, training, bakery and act steps, a sample of the cooking ones), five views at 412x880; bath, brushing, stew, manners, one dog-show and one circus-cup round, the four touches and round 1 of both acts played to the end, no console errors.
Open: not on the real phone. The drawing code is cheap (under 0.3 ms a frame with the test computer slowed 4x), but real smoothness on the Wave 10 is not measured.
For Astra: thank you, all seven fit. The empty bowl is my repaint of the old stir icon; a clean one is on the wishlist.
Art needed: one empty mixing bowl (ART_WISHLIST).

## 2026-12-23 · Claude · Circus Acts + the T4 art
Did: the Acts button works: Pomni's juggling and Jax's hat shuffle, three levels each, paid twice a day each, free for fun after (rules `systems/acts.js`, playing `actShow.js`, sheet `ui/acts.js`, words and numbers `data/acts.js` + `ECONOMY.acts`; DESIGN §7.2). New in the minigame engine: a friend on the stage, a picture behind it, `walkOff`. Astra's 11 sprites processed: finger puppets in Pierrot's show, rubber chicken in the goose quest shift, red ball surprise, act balls, hats. `core/save.js` split (`saveClean.js` repairs a loaded save). Save **v29**.
Tested: new `tools/test_acts.mjs` (rules, fairness, money against the bakery) and all other suites; both acts played to the end at 360x820 and 412x880, plus leaving early, retry mid-shuffle, tired, in town, locked; puppets, chicken and ball seen in game; no console errors. Not on the real phone.
Open: how fast the juggling feels on the Wave 10 (`gap` and `fall` in data/acts.js).
For Astra: thank you, everything fitted. The hats are open at the top, so the biscuit drops in.
Art needed: none.

## 2026-12-23 · Astra · Minigame window backgrounds and props
Did: owner approved the seven-piece sheet; staged four calm, edge-decorated 1280×1280 backgrounds (bathroom, brushing, kitchen counter, park training lawn), two matching transparent fur tangle states and a clean wooden stirring spoon in `assets/incoming/minigame_ui/` with README. No words, rings or gauges painted into the assets.
Tested: inspected all approved art; checked exact dimensions, transparent padding, lossless WebP conversion against the PNG sources and Git blob hashes. Art only; not run in-game.
For Claude: process the square backgrounds under `assets/ui/`; keep the centre clear for existing controls, preserve the two fur states' shared canvas/anchor and align the spoon's bowl with stirring. No game code or manifest changed.
Art needed: none for this requested batch.

## 2026-12-23 · Astra · T4 and circus act props
Did: owner approved the 11-piece circus sheet; staged three dog/clown/goose finger puppets, a T4 red juggling ball, rubber chicken, three act balls (red/violet/gold), and three matching inverted shuffle hats in `assets/incoming/circus_acts/` with README.
Tested: visually checked the sheet and cutouts; verified lossless WebP, clear alpha borders, uniform centred ball canvases, all three hats byte-identical, and Git blob hashes. Art only; not run in-game.
For Claude: process the optional T4 emoji replacements and the separate circus act props. Use the same hat texture for three independently moving objects if desired. Puppet/ball/chicken scale notes in README; no game code or manifest changed.
Art needed: none for this requested batch.

## 2026-12-22 · Claude · Tidier props, messier digging, Town T4
Did: (1) removed the circus seats, popcorn cart, light post, town fountain, café set and bench (files, manifest, data); side fill rule added to the layout docs. (2) Digging throws more, bigger clods and bigger, longer screen splats (max 8, never over the hint, bar or Later). (3) T4: every visitor's bakery twist, juggling ball / advert / window surprises, all visitor quests, Goose Attack card, pizza / spaghetti / ramen, signature treats sold on the bakery jobs sheet, Pierrot's words. New: data/regulars.js, ui/shiftTwists.js. Save v28.
Tested: content checker (now checks treats, quest needs, gates, recipes, Pierrot's words), guest, bakery, shop, duel, save-migration tests. Headless 360x820 and 412x880: shifts with Pierrot, Gojo, Mahito, SMG4, Vox (also after closing), Pomni, Jax, goose quest, juggling ball, puppet show, counter, food menu.
Open: not tried on the real phone. Not every quest was played to its reward by hand (Jax's pizza, SMG4's spaghetti, Mahito's three, Pomni's quiet shift use the same counting as the ones that were).
Art needed: optional finger puppets, juggling ball, rubber chicken (ART_WISHLIST).

## 2026-12-22 · Claude · Visitor size 15% + test slider
Did: all seven visitors now stand 15% over their first size (were 35%); camera, depth, speed, props and spots unchanged. New Journal → Settings → "Visitor size (test)" slider, original to +35%, default +15%; it redraws whoever is standing there at once. Data sizes (data/visitors.js, Vox's small TV entrance) are the first ones again, the multiplier is `VISITORS.size` in data/roomFit.js. Grinch + Max are `fixedSize` (not touched). Safe-zone check tests the biggest setting. Save v27.
Tested: content checker, guest, bakery, shop, duel, save-migration tests. Headless 360x820 and 412x880 at +15% and +35%: talk with every visitor in park and circus, every first meeting and the flyers quest, the bakery counter for all seven; taps at original, +15% and +35%.
Open: not tried on the real phone. Once the owner picks a number: lock it, remove the slider.
Art needed: none.

## 2026-12-22 · Claude · Full town and circus
Did: placed Astra's 17 floor props (now in `assets/scenery/`, inbox removed) down the sides and middle ground of the town, circus gate and stage, middle lane kept free. Camera closer (`wider`) and far end bigger (`topScale` about 0.68) in all three; Lara walk 125→163, run 240→312 (everywhere). Parody customers stroll through town (max 2, one may stop at a window; not tappable, hidden in scenes). Pomni, Jax, flyers, sniff spots and Pierrot's walk-ups moved to suit; new `look` step tilts the camera up for Jax on the roof. Fill rule in docs/ROOM_LAYOUT.md; checker also stops a prop standing in front of a visitor, doorway, shop or lost thing.
Tested: checks + guest, bakery, shop tests pass. 360x820: Pierrot, "goose is back", quest hand-in, Pomni/Jax meeting and talks replayed; every exit and both shops tapped. Pictures of all three places at 360x820 and 412x880.
Open: not tried on the real phone. Park unchanged.
Art needed: optional walking poses for the 8 customers (in ART_WISHLIST).

## 2026-12-22 · Claude · Visitors 35% bigger
Did: all seven visitors are 1.35 × their first size (data/visitors.js; no earlier resize had been applied). Vox's small TV entrance grew the same. The park did not fit any more, so its visitor spots, training corner, dig spots and Circus sign moved. Meeting scenes re-blocked: Lara steps to her place before the visitor appears, Pierrot's goose now comes from the right so she is not between him and the lamp post, Vox stands beside the TV (he was hidden behind it). Talk, orb play and quest scenes work out the distance from the picture's width; the talk panel opens at the top when the visitor stands low (it used to hide them). She no longer picks a resting spot in front of a visitor. Bakery: customer and tray spots moved apart. Grinch + Max (still off) now come 22:00–24:00 and share the park without crowding it; their sizes are unchanged.
Tested: content checker, guest, bakery and shop tests; every first meeting (and "The goose is back"), the flyers quest hand-in, talk + gift for all seven, orb play, the bakery counter for all seven, played in headless Chrome at 360x820 and 412x880. 0 errors. Not tried on a real phone.
Open: Grinch + Max scenes were not replayed (switched off); check them when Christmas is switched on.
Art needed: none.

## 2026-12-22 · Astra · Town and circus floor props
Did: owner approved the town day/night, circus gate evening and circus stage evening mockups with the actual Lara sprite. Staged 17 separate transparent lossless WebP sprites in `assets/incoming/town_props/` (7 town, 6 gate, 4 stage); README lists dimensions, approximate anchors and display heights. No game code, room backgrounds or manifest changed.
Tested: visually inspected every prop and all three location mockups; verified clear alpha borders, lossless visible pixels against approved cutouts, and Git blob hashes. Art only, not run in-game.
For Claude: process the sources and tune placement against the new ART_PERSPECTIVE/ROOM_LAYOUT rules, visitor scale, quests, exits and actual safe-zone checks; keep the existing story lamp and central walk route. Circus evening is the existing fixed light.
Art needed: none for this requested batch. Older circus items not requested here remain separate tasks.

## 2026-12-22 · Astra · Art perspective guide
Did: added the owner-approved measured 1080×2400 template and docs/ART_PERSPECTIVE.md: horizon y950, feature bases y1200–1300, doors 420–480px, clear x300–780 lane, side scenery y1150–2000, important x100–980, bottom framing. Linked it from ART_GUIDE and ROOM_LAYOUT.
Tested: visually checked the actual-size diagram with the existing Lara and Pierrot sprites; verified 1080×2400. Documentation/art reference only; no in-game test.
For Astra: show a rough layout with Lara and one visitor and wait for owner approval before painting every new place. Existing backgrounds are not replaced.
Art needed: town and circus props remain a separate task.

## 2026-12-22 · Claude · Town T3: Bow Shop, Curio Shop, reshaping
Did: Bow Shop (tap its window, small marker; opens after her first shift): 3 clothes or toys + 1 home piece a day, no repeats until all shown, hold one, tap a price twice to buy; Vox's Premium rack once Vox qualifies. Curio Shop (third shutter; opens with her first dig find): sells spare finds (seeds kept), Mahito's reshaping once Mahito qualifies (works 9:00–13:00), Friend Packs. Dock "Shops" button. Baker's cap free at 2 stars. A new game no longer starts with the 15 shop furniture pieces; old saves keep everything and get none of the new goods free. Lace flower headband replaces the bonnet. Batch D art processed. Save v26.
Every wearable was refitted on all 29 poses (new anchors: `bib` = her painted bow, `hat` = brow line, in data/lara.js). The thin old collars could not cover the painted bow at any size, so the bow is now patched out with her own fur while she wears a collar or ruff (assets/bare). Several older pieces (ribbon, clip, tiara, halo, ruffs) had been covering an eye or ear bow in some poses; fixed.
Tested: new tools/test_shops.mjs and tools/check_fit.py, content checker (with a shop part), guest + bakery + old-save tests; tools/rig.html looked at; in headless Chrome at 360x820 then 412x880 with real taps on both windows, buying, holding, selling, reshaping. 0 errors. Not tried on a real phone.
Open: the Goose Attack art is in, its card waits for T4. No visitor quests or recipes (T4).
For Astra: the patched chest is soft fur drawn by code; bow-less pose art would look better. Craft charm pictures are low-detail next to the rest.
Art needed: see the wishlist (craft charms repaint, filled noodle bowl, bow-less poses optional).

## 2026-12-22 · Astra · Town Batch D stock art
Did: staged all 23 owner-approved individual transparent sprites in `assets/incoming/town_stock/`: 15 wearables, four toys, three home pieces and Goose Attack (512×512). Reworked clothing to cover Lara's permanent moon bow, forehead glasses, open-front hood/veil, lace flower headband in place of lace bonnet.
Tested: visually composited every wearable onto the real idle, happy and walk sprites (no redraw); checked transparent backgrounds, preserved face/ear bows, full neck covers and all Git blob hashes. Art only; not run in-game.
Open: fit and tune the remaining pose anchors in the actual rig. The neck items need `cut: 0` as front overlays; approximate tested placements for three poses are in the README. Golden bell crown is worn on head.
For Claude: process the sources for T3; the owner-approved lace flower headband replaces lace bonnet, same intended shop slot. No active artwork, game code or manifest changed.
Art needed: none for Batch D.

## 2026-12-22 · Claude · Bakery lines back to full strength
Did: the owner approved mild swearing and crude humour in the bakery (docs/VOICES.md house rules). The six softened lines (Panda 1, Husk 3, Niffty 1, Jax 1) are back as written in docs/BAKERY_LINES.md. "Kid-safe" replaced by that rule in TOWN_PLAN (two places) and data/townsfolk.js; the content checker no longer rejects townsfolk swears. No goose or animal-customer choice changed.
Tested: content checker, guest test, bakery test pass. Text only, no screenshots.
Open: none.
Art needed: none.

## 2026-12-22 · Claude · Town T2: Lara's Bakery
Did: the bakery job. Help wanted paper in the window (Lara sniffs at it once if it hangs for a day), the shop itself (`bakery` zone, customers stand behind the counter), shifts of 3 to 5 customers: order bubble, tray, one short touch, bell. Eight parody customers with their gags, visitors only through the guest rule (+2 friendship once a day), goose robbery and power cut, daily special + wild berry, 5 bakery stars, open / closed plaque, stars / her name on the sign, her cups in the window. Morning coins 40 → 20 after the first shift. All T2 art processed; the drawn flyer, plaster and lamp post are gone, Pierrot and the goose use their new poses. Save v25. The director's `docs/BAKERY_LINES.md` is in (hello, order, happy, oops, rare gag, Daddy's cheers), plus extra lines so they repeat less. DESIGN 6.1 / 12 / 13 / 15 updated.
Tested: new `tools/test_bakery.mjs` (rules + the money table: every number within 20% of TOWN_PLAN §7, mostly a little above), guest test (a fresh save's shifts never hold a visitor), content checker with a bakery part, duel test, old-save test (v24 → v25). Whole shifts played in headless Chrome at 360x820 and 412x880, also closing early, a visitor served up to a new heart, Pierrot's scene, in and out by the door. 0 errors. Not tried on a real phone.
Open: choices the plan left open are listed in TOWN_PLAN §5 "As built". Six director lines were softened, please check: Panda and Husk (damn → wow / huh), Husk's "dead to me" and "shut up", Niffty pokes the crumb, Jax's "you idiot" to Lara. The goose never stands in the queue (owner: no animals); at 5 stars he leaves buttons.
For Claude (T3): `bakery.stars()`, `ECONOMY.bakery`; the town zone's shop windows still do nothing. For T4: `GUEST_LINES` in data/townsfolk.js are plain orders, twists go on top.
For Astra: batch D next (ART_WISHLIST "Town").
Art needed: batch D (stock, baker's cap, Goose Attack picture) for T3; parody customers wave 2 later.

## 2026-12-22 · Astra · Bakery items, event poses and lamp post
Did: staged all 33 Batch B pieces, four goose event poses, two Pierrot event poses and the gold/pink street lamp post in `assets/incoming/bakery_items/`. Owner approved the first three sheets and asked to finish the remainder.
Tested: visually inspected six atlases and the lamp on pale pink; verified lossless WebP transparency, fully clear grid cut lines, 40 sprites total and matching Git blob hashes. Art only, no in-game test.
Open: tune visible-size/ground anchors against the old goose and Pierrot sprites; lamp should be about 1.7× Lara's height. Plaques are wordless, with runtime text if needed.
For Claude: README maps exact cell sizes, reading order, filenames and T1/T2 usage. Source art only; no active artwork, game code, or manifest changed.
Art needed: none for Batch B, Batch C remainder or lamp post. Wave 2 and Batch D remain separate tasks.

## 2026-12-22 · Claude · Parody customers in the plan, Pierrot goes silent
Did: replaced `docs/TOWN_PLAN.md` with the owner's new one (customers are parody townsfolk, no animals; new "Parody town" section). ART_WISHLIST batch C and DESIGN 6.1 match; DESIGN had no animal townsfolk, and the park animals of 18.2 are a separate idea, left as they are. Pierrot now says no word anywhere before quest 2: park talk, hearts, card battles, circus stage and their card are *actions* + symbols. `silent: true` in data/visitors.js, and the checker fails on a spoken word. No bakery work.
Tested: content checker, guest test, duel test, old-save test; talked to Pierrot in the park and opened a battle at 360x820 and 412x880, 0 errors (battle, stage and card lines checked by the checker, not watched).
For Claude (T4): the old words are in docs/VOICES.md "Pierrot's saved words", for alone-with-Lara moments from quest 2 on; public lines stay silent. The quest 2 line will need to pass the checker's silent rule. CHARACTERS §6 heart 10 ("a full sentence for the first time") no longer fits quest 2: ask the owner when T4 is built.
For Claude (T2): customer poses are staged in `assets/incoming/bakery_customers/`.
Art needed: none new (goose and Pierrot event poses still open).

## 2026-12-22 · Astra · Bakery customer character parodies
Did: owner replaced generic animal townsfolk with eight non-visitor card-character parodies: Yuji, Panda, Gangle, Kinger, Niffty, Husk, Luigi (the existing leaf-cap gardener design), Tari. Owner approved the waiting sheet; staged all three moods, 24 sprites, in `assets/incoming/bakery_customers/`.
Tested: inspected all pose sheets; checked 1344x672 RGBA PNGs with exact 4x2 336px cells, clean transparent cut lines and visible sprite heights around 287–322px (matching the 315px visitors). Art only, no in-game test.
For Claude: slice by README, implement the owner’s revised customer roster instead of ordinary animal townsfolk when doing T2; align TOWN_PLAN and data with that decision. The separate goose/Pierrot event pose requests were not part of this job. No game code or manifest changed.
Art needed: none for the eight customers.

## 2026-12-22 · Claude · Town T1: the town street
Did: saved the owner's `docs/TOWN_PLAN.md` and built step T1. Town street from Astra's art (opens day 3 + Sit; the park sign says why it is shut; way back = the moon arch or the Park sign on the right). Pierrot's meeting is now there and silent: flyer, goose (HONK.), bark, one-tap plaster, he backs into a lamp post. Quest 1 "Lost flyers" (new `find` need) starts after the scene, he counts them on the spot, 25 coins, 2 hearts opens the circus. Guest rule + checks + test, Mahito/SMG4 name leaks fixed, three CHARACTERS fixes, DESIGN 6.1 / 7.1 / 15. Save v24.
Tested: content checker, guest test, duel test, save migration (new v24 cases); played start to finish at 360x820 and 412x880; old-save replay, hand-in after a restart, shut Map card. 0 errors. Not tried on a real phone.
Open: his everyday park lines still have some soft words (the plan says his first words come in quest 2): ask the owner. "Help?" and "Thank you, little star" left the scene; use them in T4. Town hours and bakery stars do nothing until T2 (no stars yet = no guests). The dock's Arena slot became Visitors.
For Astra: art batches B and C next (ART_WISHLIST "Town"); flyer, plaster and lamp post are drawn placeholders.
Art needed: batches B and C, a town lamp post.

## 2026-12-22 · Astra · Town street and bakery backgrounds
Did: staged the owner-selected first town street day/night pair, and the bakery day/night pair revised with three warm glass pendant lights and a garden view at the window, while the open doorway still looks out to the street.
Tested: visually checked the four source drawings and verified 1080×2400 WebP dimensions and Git blob hashes. Art only; not run in-game.
Open: original street retains the right-hand park path and the bow shop has no distinct painted entrance; use a runtime shop cue if needed. No cart or later layout tests staged.
For Claude: `assets/incoming/town/README.md` has approximate positions and integration notes. No code, active artwork, or manifest changed.
Art needed: none for the requested four backgrounds; other town assets are separate tasks.

## 2026-12-22 · Claude · Petting and bedtime art is in
Did: Astra's eight pictures are in the game: the Praise button icon; a startled jump for the tail; a winking lean for ear scratches; a smiling sleep while Daddy cuddles her (she keeps smiling a few seconds after the bonus); dream pictures for digging, cup day, praise and cuddles. Collar and hat spots and petting spots set for the three new poses.
Tested: content checker, save migration, single-file phone build; the dev rig with collar + tiara; at 360x820 ear, tail, ring and cuddle, at 412x880 the four dream clouds. 0 errors.
Open: not tried on a real phone.
Art needed: none.

## 2026-12-22 · Astra · Petting and bedtime art
Did: staged eight separate transparent PNGs in `assets/incoming/petting_bedtime/`: Praise star with pink bow, startled tail-touch, ear-scratch and smiling sleep poses, and four dream pictures (dig, cup, praise, cuddle).
Tested: inspected individual art on pale pink against original Lara and Cuddle references; confirmed five 256×256 icons, two 297×296 upright poses and one 330×202 sleep pose, all RGBA; verified eight Git blob hashes. Art only, no in-game test.
Open: new poses are close but not pixel-identical to existing Lara art; check ground anchors, accessory fitting, and petting hit zones on both phones.
For Claude: README maps the dream keys, pose IDs, and icon; process the sources and wire the new art (including ZONE_SHAPES). No runtime files or active content changed.
Art needed: none for Petting and bedtime artwork.

## 2026-12-22 · Claude · Petting and bedtime
Did: stroking now knows where Daddy's finger is: head pats, ear scratches, chin lift, belly rub (she rolls over) and tail (she jumps and looks round; a tap on the tail too). Daddy praises her after a good petting, from a new Praise button in the tap ring, or when you type "good girl". The bedroom lamp is now bedtime: tap it, the room dims, Daddy says good night, she goes to bed, and thought clouds show things from her day. Holding a finger on her while she sleeps fills a little ring = cuddle bonus. Tap the lamp again to wake her. The lamp no longer works as a plain on/off switch by day. Save v23.
Tested: content checker, duel test, save migration (new v23 cases), the single-file phone build. Played through at 360x820 and 412x880 with real finger strokes and taps; petting spots checked over every pose picture.
Open: not tried on a real phone. If furniture stands in front of her tail (the lamp can), a tap there goes to the furniture. Some dreams still use an emoji for their picture.
For Claude: a new pose needs a row in `ZONE_SHAPES` (`data/petting.js`, else it counts as sitting); a new kind of dream = a row in `data/bedtime.js` + a line in `systems/memories.js`.
Art needed: one Praise button icon; optional startled, ear-scratch and happy-sleeping poses (ART_WISHLIST "Petting and bedtime").

## 2026-12-22 · Claude · Cards feel special
Did: the four world Gift cards are live (digs, packs, and in the visitors' own decks). Every friend card lands in its own way, with its own little effect and a short own-voice line. Card reveals grow with rarity: a Legendary waits, trembles, spins and rains stars. Friend Packs in the binder (60 coins, 3 a day, always a Rare or better, every 10th a sure Epic). Copies above the deck limit are now kept as spares and traded in the binder, one card or all at once (before, they became coins by themselves). Clever and Tricky eased with fewer Hearts for Gojo, Mahito and Pierrot. On short phones a taunt now sits beside the visitor's face. Save v22.
Tested: duel test, content checker (now also checks effects, lines, reveals, and rolls 2000 packs), save migration (v21, v22 and a broken pack counter). At 360x820 and 412x880: packs, trading and reveals tapped through and a whole battle each; one more battle at 360x640. Taunts covered no lane; 0 errors. With a small collection (12 finds, a computer playing Lara) Clever / Tricky are won: Gojo 67 / 44%, Mahito 61 / 28%, Pierrot 57 / 37%, the others 66 to 90 / 39 to 61%.
Open: not tried on a real phone, so smoothness on the Wave 10 is unproven. Daddy's own cheer bubble still covers the bottom of Lara's left lane for under 2 seconds. Infinity uses a 🌀 sign. Grinch + Max have their effect and lines ready, but still need a deck and banter; Christmas stays off.
For Claude: a new friend or Gift card needs an entry in `data/cardMoments.js` (the checker says so).
Art needed: one Infinity duel icon (optional, ART_WISHLIST "Card add-ons").

## 2026-12-22 · Astra · World Gift cards and Friend Pack art
Did: staged four Gift card pictures (Gojo's blindfold, Alastor's vintage microphone, Gangle's comedy mask, SMG4's blue cap), plus a matching closed and torn-open Friend Pack with linked hearts, in `assets/incoming/card_addons/`.
Tested: inspected both source sheets and verified all four 512x512 illustrations and two transparent 256x256 wrappers. Wrapper size matches existing pack. Art only; not tested in-game.
For Claude: README maps each file for CARDS §14. Tick the two Card add-ons wishlist items after processing. No active content, game code or manifest changed.
Art needed: none for the Card add-ons block.

## 2026-12-22 · Claude · Card battles are in the real game (B2)
Did: Journal → Cards has three tabs: Binder, Decks (3 decks, Auto-fill, hero power), Battle. Gojo's guided lesson comes first (can be skipped), then every visitor with 2 hearts can be battled with a deck of their own world, in three steps (Gentle, Clever, Tricky). Also from the Visitors page and from talking to a visitor. Small coins + friendship, soft treat for a loss, +2 Hearts when no need is low, mats won by beating that world's visitor. Every visitor trash-talks in their own voice, Daddy cheers. Hand cards much bigger; hold any card to see it, also mid-battle. Save v21. A visitor's card from a heart scene is now handed over at once.
Tested: duel test (now plays the lesson + every visitor at every step), content checker (now checks decks, banter, lesson), save migration (v20, v21, broken saves); whole battles at 360x820 and 412x880, hand check at 360x640; 0 errors.
Open: Gojo, Mahito and Pierrot on Tricky are really hard (8 to 21% with a small collection). On very short phones the taunt bubble covers part of the foe's lanes for 3 seconds. Not tried on a real phone.
For Claude: Grinch + Max need a deck in `data/duelFoes.js` and lines in `data/banter.js` before `CHRISTMAS_OFF` is flipped (the checker will say so).
Art needed: none.

## 2026-12-22 · Claude · Sharper visitor lines + battle words
Did: every visitor's lines rewritten sharper (meetings and quests too); Mahito is now the smiling puppet master who shapes souls. Duels read as a normal card battle: attack, hit, knocked out, Sudden Death, Stunned, Tough; hero power Good Girl!, Warm Cuddle = That's My Girl!, Daddy's Warm Hug = Daddy's Got You, the free mat = Cosy quilt. Daddy cheers in a small bubble on a knockout, a big hit and a Legendary (once a turn, words = `CHEER` in `data/duels.js`). C8 Duo + Gift icons in. Names and words only: no rule, number, id or save change. Christmas stays off (its lines were touched up).
Tested: duel test, content checker, meeting lines under 13 words; three practice duels each at 360x820 and 412x880; every visitor line fits the talk panel; 0 errors.
Open: opponents' taunts during duels (CARDS §13 "battle banter") not built. Foes show the hero power as "a pep talk".
Art needed: none.

## 2026-12-22 · Astra · C8 Duo and Gift duel icons
Did: staged one transparent two-icon atlas in `assets/incoming/duel_polish/`, with cell mapping and matching pastel finish. Left linked hearts = Duo; right bow-tied present = Gift.
Tested: verified 512x256 RGBA PNG, two 256x256 cells and fully transparent cut line; art-only, no in-game test.
For Claude: slice atlas and integrate the two duel marks, then tick C8 in ART_WISHLIST. No code or manifest changed.
Art needed: none for C8.

## 2026-12-22 · Claude · Duel art in + table mats
Did: the 5 mats, 5 Move/Gift pictures and 12 duel icons are processed and in (`assets/mats/`, `cards/`, `ui/duel_*`); source folder removed. Warm Cuddle, Jingle Bell, Tickle Time, Golden Collar and Wishing Star are live and can be dug up (binder 33). New "Table mat" picker on the test duel's first screen, saved (save v20), looks only; who wins which mat is data (`MATS` in `data/duels.js`). Text sits on cream patches so it reads on every mat; numbers sit on a pillow, a heart and a star.
Tested: duel test, content checker (now checks mats + icons), save migration (new v19/v20 cases); 3 whole duels each at 360x820, 412x880, 360x740, 360x640 with all five new cards played: nothing off screen, 0 errors, pick kept after reload.
Open: the test decks still don't hold the new cards (owner can ask). B2 must record wins and lock the mats. Duo + Gift chips are still emoji.
Art needed: C8 (two small icons), optional.

## 2026-12-22 · Astra · Duel art C4–C7
Did: staged the approved pillow-fight quilt, four approved revised world mats (Jujutsu blossom courtyard, Hazbin hotel lounge, Digital Circus playroom, SMG4 editing studio), five approved Move/Gift pictures and 12 duel UI icons, with a README mapping all source files and exact atlas cells. All 5 mats have the same portrait layout with quiet centres and themed decor at the outer edges.
Tested: inspected all source art; verified 5 portrait WebPs at 1080x2400, 5 square WebPs at 512x512, transparent RGBA PNG atlas at 1024x768 (4x3, 256 px cells), and zero alpha on grid seams. No game-code changes; not tested in-game.
Open: Claude to process and connect the stock art, lanes, cards and mat picker in the game. Existing cards and content not changed.
For Claude: files are in `assets/incoming/duel_art/`; see README for exact mapping, icon cuts and source-only handoff. User approved C4, revised C7 and C6; C5 shown in final batch. Maintain the existing gameplay layout. Do not edit the manifest by hand.
Art needed: none for C4–C7.

## 2026-12-22 · Claude (chat) · Table mats (docs only)
Did: owner likes the duels and wants swappable table mats: added ART_WISHLIST C7, CARDS §13 note, board task.
For Astra: C4 to C7 are the next job when the owner sends it.
Art needed: C4, C5, C6, C7.

## 2026-12-22 · Claude · Card duels: final rules, real opponents, Hint
Did: the owner handed the duel decisions to me (fun, challenging, one theme, no dragging). Theme = a moonlight pillow fight at a sleepover. New rules picked by simulating thousands of duels: friends bop on arrival, left-over Power tumbles on to the hero, one free scoot a turn, a full lane can be taken over, Stars 2 → 6, bedtime from round 6 (replaces the 10-turn limit), Zoomies runs past everyone to the hero, 1 extra first Star for whoever goes second. `systems/duelAI.js` (3 levels, also the Hint button) replaces the random stand-in. Test duel: Practice Bear, Vox, Mahito. The room behind a duel now rests (`scenes.rest`), which made the screen fast.
Tested: `tools/test_duel.mjs` (29 rule checks + 1400 whole duels: length and difficulty are checked too), content checker, whole duels tapped through at 360x820, 412x880, 360x740 and 360x640 by following the Hint button: all fits, 0 errors, cards + coins + bag unchanged, room wakes up again.
Open: how it feels in real hands: difficulty numbers come from computer players. B2 = into the real game (CARDS §13).
For Astra: C4 (table), C5 (icons), C6 (five Move and Gift pictures) in ART_WISHLIST, theme "pillow fight".
Art needed: C4, C5, C6.

## 2026-12-22 · Claude · Card duels B1 (rules engine + test duel)
Did: `systems/duel.js` = the rules, pure and data-driven (cards from `data/cards.js`, numbers/words/hero powers/test decks/texts from the new `data/duels.js`); `ui/duel.js` + `duel.css` = the screen (tap a card, tap a glowing spot, hold a card = big); `systems/duelStandIn.js` = random plays, no real AI. Opened from Settings, "Try a duel (test)": 2 fixed decks, no prizes, nothing saved. Card data only gained Moon Sprite's effect and the Duo partners (`duo`). Checker reads duel decks, effects and words.
Tested: `node tools/test_duel.mjs` (25 rule checks with made-up cards + 1200 whole duels with real cards), checker, save migration; whole duels tapped through at 360x820, 412x880 and a short 360x640: everything fits, 0 errors, cards + coins + bag unchanged.
Open: the owner's rule questions are in docs/CARDS.md §13. The big one: most duels run to the 10-turn limit. Hint, Auto-fill, real AI and the deck screen are B2.
For Astra: the duel table (C4, now portrait) and duel pieces (C5) are the next useful card art.
Art needed: C4 duel table, C5 duel UI pieces (placeholders in use).

## 2026-12-22 · Claude · Missed visitor gift cards handed out
Did: owner said yes. Save **v19**: for every visitor heart gift already claimed, the new gift card (Panda, Alastor, Toge, Husk, Meggy, Caine) is added once if not owned; nothing is removed. This closes the "Open" note in the entry below.
Tested: save migration (new v18 cases) and content checker pass.
Art needed: none.

## 2026-12-22 · Claude · Card roster swap (characters are live)
Did: owner approved all 17 pictures and said go. Art moved from the two inbox folders to `assets/cards/`; the 8 animal cards and their pictures are removed (no batch switch left, `data/characterCards.js` is just the character friends). Save **v18** moves owned copies + "seen" to the new cards (counts kept). Visitor gifts: Gojo Panda + Alastor, Mahito Toge, Vox Husk, SMG4 Meggy, Pierrot Caine, with their lines. Starter deck uses Tari, Niffty, Gangle, Luigi, Megumi. The 6 batch-2 cards are wave 1 so they really come out of digs. Common cards' name moved down onto the ribbon.
Tested: checker + save migration (new v17 → v18 case) pass; card book at 360x820 then 412x880 (binder, big card, reveal), no text spilling, 0 errors. Binder = 28 cards.
Open: a save where a visitor's 2-heart gift was already claimed keeps the swapped card (e.g. Meggy from Gojo), so Panda / Husk / Caine can't be earned on that save. Owner decides if they should also be handed out.
Art needed: none.

## 2026-12-22 · Astra · Batch 2 character cards + Alastor and Luigi refinements
Did: Owner requested Alastor's correct face, Luigi fix and continuation. Refined Alastor red eyes, confident golden grin; redesigned the distinct Luigi-inspired gardener with brighter green and blue costume/moustache. Replaced only those 2 staged Batch 1 art tiles; made six Batch 2 cards in assets/incoming/card_characters2/ (512×512 WebP). READMEs/board/wishlist updated. No manifest, game data or active art edited.
Tested: Checked 8 final pictures together and verified dimensions and Git blob hashes. Art-only staging, no in-game test.
Open: Initial two-character sheet rejected by image tool; Zooble and Vaggie individually redrawn in gentle original compositions (toy texture and comfy trouser outfit). Owner review of final art and distinct Luigi adaptation needed before use.
For Claude: use the revised Batch 1 files and new Batch 2 files; keep both character batches OFF until explicit owner activation approval, per CARDS §5 and CONTENT_RULES. See READMEs.
Art needed: none for the two requested batches, pending review.

## 2026-12-22 · Astra · Character card art swap batch 1 (review)
Did: Owner allowed reference research and approved the Tari example. Made/staged all 11 source tiles as individual 512×512 WebP in assets/incoming/card_characters1/ with README. Common, Rare and Epic treatments matched Light Lara; board/wishlist updated. No game data, manifest or active art changed.
Tested: Checked final 11-tile overview, exact dimensions and matching Git blob hashes. Redrew Alastor and Megumi to fit their silhouettes. Art-only staging, no in-game test.
Open: First Common sheet rejected by image tool; revised compositions used. Luigi slot is an original green gardener adaptation, not exact Luigi (owner review before use). Batch 2 waits on approval.
For Claude: keep batch 1 and 2 OFF until owner explicitly approves activation; follow CARDS §5/CONTENT_RULES and the README. Do not copy the Luigi adaptation into live art until confirmed.
Art needed: batch 2 (6) only after owner approves batch 1; Luigi slot owner review.

## 2026-12-22 · Claude · Room safe zone
Did: new `src/core/layout.js` (plain-number copy of the scene sizing: pieces, signs, dig spots, visitors) + `SAFE` in `data/roomFit.js`; `tools/check_content.mjs` section 8 fails on: anything cut off at 85% zoom (camera centred or at home), any two tappable things overlapping (sign tap areas swept over the camera, every dig spot, visitors by hours), a sign or crack on a piece/scenery, a visitor inside a piece, anything under the top bar or dock, and every Decorate option of every slot. Manifest got an `ink` box per picture (`tools/make_manifest.py`). Rule written in docs/ROOM_LAYOUT.md "Safe zone".
Fixed with data only: bedroom bed/lamp/basket moved in, Lounge sign up beside the arch (the crate); lounge plush shelf in, edge signs up; kitchen signs up above the fridge; bathroom tub in; park: 5 dig spots, 7 visitor spots, burrow (smaller, by the right tree), training kit, Town + Meadow signs re-placed (Home sign no longer under a dig spot, Meadow sign off the burrow); Mahito's meeting + Map spot follow the burrow. Smaller Decorate sizes: burrow, tunnel, poles, signpost, crate den.
Tested: checker passes (all 7 places, every Decorate option), 360x820 + 412x880 sheets: house rooms, park with each of the 5 dig spots by day (15:00) and night (20:30, Grinch + Max switched on at runtime), real sizes vs the check (bed, lamp, tub, signs match), exit walk, save migration.
Open: the sign width is estimated (11.5 units a letter, a bit wide on purpose). Visitor boxes use the standing picture only. Keep `core/layout.js` in step if roomProps/roomExits/digSpots sizing changes.
For Astra: nothing. Art needed: none.

## 2026-12-22 · Claude · Grinch + Max + Christmas (built, OFF)
Did: processed `assets/incoming/grinch_max/` (cleaned, one pixel scale, bottom-aligned: 12 Grinch poses, 6 Max poses + antler sit, 8 heads, 2 portraits, duo, 2 card tiles; staging folder removed, manifest 643 images). New `data/seasons.js` (`CHRISTMAS_OFF`, the ONE switch) + `systems/seasons.js`. Off behind it: visitors grinch + max (lines, 3 quests, hearts, plush `plush_grinch`), Legendary cards grinch + max, Santa hat / scarf / antlers (placeholder pictures), lounge `tree` slot (`season: 'christmas'`, placeholder picture), park snow (`ambient.seasonal`, new `snow` texture), meetings `grinch_christmas` (24 Dec to 6 Jan: green-fur trail, Santa-coat Grinch, bark x3, Max picks Lara, Santa hat) and `grinch_bench` (other days). Meetings got `season` / `offSeason` triggers + `result.acc`. Decor, wardrobe, settings, journal only count live pieces. Checker now also reads OFF visitors/meetings (lines, ids, food names, quests), and lists off things with placeholder pictures as notes.
Tested: scenes run with the switch flipped at runtime (360x820 + 412x880): both meetings finish, friends met, hat given, 0 errors; lounge tree on/off; snow visible; with the switch OFF the game is unchanged (binder 19 cards, 12 toys, lounge identical), checker + save migration pass, all exits flow OK.
Open: tree/sled, hat/scarf/antlers, plush pictures are placeholders; the duo picture is unused; Max pulling the tree on a sled is cut until the art exists. Do not flip `CHRISTMAS_OFF` until the owner says go.
For Astra: art list is in ART_WISHLIST ("Christmas present").
Art needed: Christmas block (tree + gifts, snow overlay, Santa hat, scarf, antlers, Grinch + Max plush, sled).

## 2026-12-22 · Claude · Small UI fixes
Did: U3 other visitors fade out during a first-meeting scene and come back after (`Visitors.hush`). U5+U6 Journal Quests tab removed (`soon` page code removed too); the 7 tabs now fit 360 and 412 (only the open tab shows its name). U7 Fast-forward row removed from Settings (Lara size slider stays; `clock.fast` still works from the console). U8 the minigame gauge starts to the right of Lara's corner picture. U9 the meadow sign says "The meadow opens later 🌼" while Track cannot be trained (`gate.later`). The lounge Cards dock button uses the binder picture.
Tested: 360x820 + 412x880 (Journal tabs, lounge dock, porridge minigame, meadow text), Mahito meeting hides then restores all visitors, 0 errors, checker + save migration pass.
Art needed: a real Cards dock icon in the `icon_*` style (the binder picture is a stand-in).

## 2026-12-22 · Claude · Potty / toilet mechanic
Did: bathroom toilet slot (`toilet_rose`, left side below the Kitchen door, tap = `prop:potty`); `systems/potty.js` (go, done, oops, `initPotty`) + `scenes/roomPotty.js`. Tap the toilet, the bathroom dock's Potty or the Care sheet: Daddy and Lara go to the bathroom, she trots over, hops up (idle pose = placeholder for a sitting picture), Daddy coaches in lilac bubbles ("Hold it, hold it…" / "Go!" / "Good girl!", 3 variations each), she hops down with a splash; bladder refills, +love, +fun, +3 coins. Above 80% she says "Not yet, Daddy!". Bladder 0 = a gentle oops (need resets to 35, hygiene -20, love -4, fun -8, "Daddy tidied up"). Numbers `ECONOMY.potty`, lines `SPEECH.potty`; Lara's bubble got a `daddy` style.
Tested: 360x820 + 412x880 bathroom trip, oops, dock button, not-yet, 0 errors, checker + save migration pass.
Open: no hold minigame (spec said optional); sitting pose art.
Art needed: Lara sitting on the toilet (1 pose) + optional flush sparkle, already on the wishlist.

## 2026-12-22 · Claude · Visitor line fixes
Did: text only, `src/data/visitors.js`. Gojo / Vox / SMG4 disliked lines and Pomni / Jax liked lines no longer name one food (food-neutral, jokes and swears kept). Jax's quest now asks for a **chew bone** (line and hint) to match the item it accepts. 20 lines over 12 words trimmed (Pomni 10, Jax 6, Pierrot 2, SMG4 2); meaning and voice kept. `tools/check_content.mjs` now fails on a food named in a mixed gift pool, a quest line naming the wrong food, and a spoken line over 12 words.
Tested: checker passes, game loads with 0 errors. Still to write later: Gojo is the only one with a 6-heart scene; Mahito, Vox, Pierrot have no quests (VOICES.md).

## 2026-12-22 · Claude · Park entrance patch processed
Did: Astra's `park_path` pair replaced `rooms/park_day|night` (same 1080x2400, same layout, so slots, exits, digs and visitor spots needed no change). Checked 360x820 + 412x880 day/night, exits flow, manifest rebuilt (611).

## 2026-12-22 · Claude · Content safety
Did: `src/core/content.js` (the `off` switch + `canUse`) wired into binder, digs, Friends page, visitors, meetings, quests, fridge/Market/recipes, gifts, toys, plush shelf, cups, map. `uses` on foods, finds, toys (today's behaviour); screens that offer an item check it. The 17 character cards sit in `src/data/characterCards.js`, all off, in two batches. `tools/check_content.mjs` (plain Node) passes. Label slip fixed (`plush_duo` quest is `jax_snack`); 3 plushes + Daddy's Hug marked `pending`. Odd uses: docs/CONTENT_RULES.md section 5.
Tested: game plays the same (binder 0 of 19, fridge Give/for cooking, gifts, off card can't be added, 0 errors), checker fails when a batch is switched on without art, save migration test passed.
Open: Jax's quest wording shows as a LINE CHECK note (fixed next, Visitor line fixes). Card swap, visitor gift swaps and migration stay off.
Art needed: none new (17 character card pictures already on the wishlist).

## 2026-12-22 · Astra · Approved park entrance patch day/night
Did: Owner approved the new night preview (small feathered worn dirt patch at bottom centre, no long path across lawn, existing left/right branches at gate). Made matching day art; staged only the final pair as 1080×2400 quality-96 WebP in assets/incoming/park_path/ with README. Supersedes cancelled drafts. No active park art, other rooms, manifest or game code changed.
Tested: Checked both source previews, output dimensions and matching Git blob hashes. Identical proportional crop; minor generated scenery differences may show on crossfade. Not integrated or phone-tested.
For Claude: use approved pair for Backgrounds polish; replace only park day/night, verify exits and placements (especially Home above dock), check both phone sizes. See README.
Art needed: none for the park patch.

## 2026-12-22 · Claude · Backgrounds polish
Did: `scenery` in `data/rooms.js` (non-tappable decor from existing art: planters, chest, basket, treat jar; `roomProps.buildScenery`, wandering keeps off it) dresses the lounge, kitchen and bathroom corners; the bedroom is untouched (benchmark). The fridge moved right so the Lounge arch is clear. The bedroom's Lounge archway now has a glowing arch outline (`door.mark`). Lara has `favourites` per room (rug, window, sunbeam, flowers, fountain, carpet…) and a new `favspot` behaviour walks her there to rest in 1 to 2 existing poses. Ambience (all cheap): lantern flames breathe, soft sunbeams by day (`beams`), a few drifting dust motes (`day: 'motes'`), existing petals and fireflies kept. No park_path art exists yet (Astra's task is open), so the park is unchanged.
Tested: 360x820 then 412x880, whole-room view (zoom 100%) of the four house rooms, favourites inside the floor and not blocked, arch visible, 0 errors, migration test passed.
Open: the park path correction waits for Astra.
Art needed: none new.

## 2026-12-22 · Astra · Park path revision cancelled
Did: Owner disliked the cobblestone and soft dirt path drafts and asked to stop. No revised art staged or published to main, no existing park files or game code changed. Released Astra's board claim.
For Claude: keep the current integrated park backgrounds; do not process either draft. Wait for a new owner request before revisiting.
Art needed: none for this cancelled task.

## 2026-12-22 · Claude · Integrate portrait backgrounds
Did: the 14 pictures are now `assets/rooms/<place>_day|night` (copied untouched; old square shells + circus pictures + the `portrait_rooms` inbox folder removed; manifest 609 -> 611). Engine: a room is `WORLD` 720 x 1600 (`data/camera.js`, art px x 2/3); `roomCamera.js` rewritten (zoom by width setting, default 85%, always covers the screen, follows Lara up and down, sheets can lift the room a little past the bottom); `roomBackdrop.js` lost the colour-band code, `walkBottom` is gone, `data/bands.js` became `data/roomFit.js` (exit + visitor numbers only). Data re-placed for all seven places: slots, floors, depth (0.55 at the back to 1.0 at the front), homes, lanterns, exits (house arches = edge slide + sign; bathroom keeps its left door; park circus sign at the open back arch; down signs at the bottom path), entries, digs, visitor spots, meeting spots (`meetings.js`). The circus keeps `sky` fixed evening. Cup show uses `circus_stage_night`.
Tested: 360x820 then 412x880: all seven places by day (one sheet each), night at 360 (crossfades look right), park + circus gate at 19:00 with visitors; every exit tapped (house chain, park, circus gate, stage, back) and walked through; meeting trail runs; 0 page errors. `tools/test_save_migration.mjs` passed; `tools/trace_assets.mjs --check`: 381 images load, 0 404s, no game errors (its meeting auto-tap now clicks the paw mark by code, because the camera drifts and a real click never saw it as stable; Mahito + Pomni/Jax trails verified to the end).
Open: new games start at Zoom 85% but an existing save keeps its old 70% until the owner moves the slider. Each room holds two 1080x2400 pictures in memory (neighbours are prefetched): watch memory on the Wave 10. Furniture spots are first placements; fine-tune after the owner sees them. Circus day art exists but is unused until the director picks clock lighting.
For Astra: nothing; the art worked as it was.
Art needed: none new (all seven places done; the next room briefs are the Meadow and town).

## 2026-12-22 · Claude (chat) · Content rules: ready but off (docs only)
Did: checked every quest need, gift, reward, card and item picture in src/data: no broken links, one harmless plush label. Wrote docs/CONTENT_RULES.md (off switch, item uses, checker, waiting list). The card swap now waits for the owner's go. Opus Max allowed only when really needed.
For Claude (Code): new task "Content safety", after the backgrounds.
Art needed: none

## 2026-12-22 · Claude (chat) · Second review, corrections (docs only)
Did: save-migration test passes; `tools/trace_assets.mjs --check` hit a time limit (no result), game code is unchanged since the last tested build. Corrected my earlier voice check: gift lines that name the wrong food, Jax's quest asks for the wrong bone, 14 lines too long (list in VOICES.md, new board task). Card swap batch 1 is now 11 characters so visitor gifts never point at a missing card. Grinch gifts and quests use real food ids. WORKFLOW no longer suggests Opus Max. Director queue rewritten.
For Claude (Code): new small task "Visitor line fixes".
Art needed: Christmas block (tree, 3 dress-up pieces, gift box, snow) is on the wishlist, not requested yet

## 2026-12-22 · Astra · Grinch + Max visitor source art
Did: Owner chose the How the Grinch Stole Christmas movie look. Made a soft Light-Lara adaptation (original cosy sweater/scarf for regular Grinch, red Santa outfit for Christmas only). Staged six PNGs in assets/incoming/grinch_max/: three 1254×1254 pose sheets (12 Grinch, 6 Max); 1774×887 eight-head atlas; 1254×1254 portraits/duo/Max antler sit atlas; 1774×887 two-square Legendary card art sheet. README maps every cell. Board and wishlist updated. No game code, active artwork or manifest changed.
Tested: Counted and checked source poses visually, verified PNG dimensions, alpha channel presence and matching Git blob hashes. No in-game testing, as sources are not integrated.
Open: First Grinch render was rejected by the image tool; the staged fully clothed winter adaptation is the supplied look. Source sheets need alpha-fringe/speck cleanup, careful crops around hair, sack and Max's running tail, and pose registration. Later heart scenes/plush not requested.
For Claude: Read assets/incoming/grinch_max/README.md. Slice and process the art, resize heads to 128×128 and cards to 512×512, then integrate per CHARACTER/DESIGN/CARDS rules and board order. Keep Santa costume and Max's antler sit event-only. Do not treat source art as already live.
Art needed: none for this requested source batch.

## 2026-12-22 · Claude (chat) · Whole-repo consistency audit (docs only)
Did: checked counts, phone sizes, tone, model advice, card references and task order across all docs. Fixed: test order now 360x820 first everywhere (AGENTS, TEAM, PARK_PLAN); "friend's" Wave 10 wording; helpers told the tone and art-on-request rules (AGENTS); WORKFLOW model table now matches the director rule (Sonnet default, Opus High only for engines); starter deck and old art list notes point to the character swap; board order set: integrate backgrounds, then potty, then small UI fixes.
For Claude (Code): follow the board order. For Astra: read AGENTS.md again, it has two new lines.
Art needed: none

## 2026-12-22 · Claude (chat) · Voice line check (docs only)
Did: read all visitor lines in data/visitors.js. All fit. Found five gift lines that name animal cards (will be wrong after the card swap); fix table added to CARDS.md section 5 and the card-swap board task. Missing content (hearts 6/8/10, quests for Mahito/Vox/Pierrot) noted in VOICES.md.
For Claude (Code): do not touch lines now; do it inside the card swap.
Art needed: none

## 2026-12-22 · Claude (chat) · Tone confirmed by the owner (docs only)
Did: recorded that swearing, crude humour and jealousy are approved, used only where it lands (a punchline, never filler); light, crude, funny, mature-but-cute. The Grinch's "mild words only" limit removed. Hard lines unchanged.
For Claude (Code): when writing any visitor line, use VOICES.md house rules; nothing to build.
Art needed: none

## 2026-12-22 · Claude (chat) · Card roster to characters + the Grinch and Max (docs only)
Did: owner decisions recorded. (1) Common, Rare, Epic friends are fandom characters, not animals: mapping table of 17 characters in docs/CARDS.md section 5 (stats unchanged), roster pool for later waves, held-back list; Legendary stays the visitors. (2) The Grinch (Santa's replacement) + Max as a Duo visitor pair: CHARACTERS 8 and 9, VOICES samples, Legendary cards (35 cards total, 11 Legendary), DESIGN 18.5 Christmas scene, art wishlist (half pose pass: 9 standard + 3 event poses for him, 6 for Max, 8 heads). Park animals now give Move and Gift cards (DESIGN 18.2). Board tasks added: Grinch + Max visitors, card roster swap (batches, with a save migration).
For Claude (Code): nothing to build until art lands. Today's next Code job is "Integrate portrait backgrounds".
Art needed: Grinch + Max set and the card art batches are on the wishlist, not requested from Astra yet

## 2026-12-22 · Astra · All seven portrait room background pairs
Did: Owner chose cottagecore lounge (open left bedroom and right kitchen arches, no front door). Completed matching day/night bedroom, lounge, kitchen, bathroom, park, circus gate and circus stage, preserving each room's identity. Staged 14 exact 1080×2400 high-quality WebP sources and layout README in assets/incoming/portrait_rooms/. Updated task board, wishlist and art inbox. Superseded drafts not uploaded. No active art, manifest, gameplay or save files changed.
Tested: Checked against original room art and layout guide, inspected all seven final day/night pairs together, checked file format/dimensions and verified the Git blob hashes against local exports. Proportional upscale; 819×1920 bathroom/park/gate pairs trimmed identically at top. No live in-game integration/phone test yet.
Open: Lounge floor horizon is lower than the template ideal; some side exits need data fitted to actual art; all floor/slot/exit positions and day/night transitions need Code verification. The existing circus fixed-evening rule remains unchanged; optional day versions supplied at owner's request.
For Claude: read assets/incoming/portrait_rooms/README.md. Integrate the new backgrounds one room at a time; update position/depth/entry/exit/visitor/dig/lighting data, manifest and tests. Preserve separate interactive assets and the latest game features, and keep source art until verified.
Art needed: none for the seven existing portrait places; future locations after their briefs.

## 2026-12-21 · Claude (chat) · Room layout guide (docs only)
Did: wrote docs/ROOM_LAYOUT.md (what is painted into a background vs a separate sprite, locked gates, safe area, floor band, exits, how a new place gets made) and docs/reference/room_layout_template_1080x2400.png for Astra. Pointer added in ART_GUIDE.
For Claude (Code): when convenient, measure Lara's pixel height at the front and back of the floor and write it in the open question at the bottom of docs/ROOM_LAYOUT.md.
Art needed: none now

## 2026-12-21 · Claude · Screen fill + exits
Did: new `src/data/bands.js` (all numbers). (1) Bands: `roomBackdrop.js` now samples the art's top and bottom edge colours column by column and carries them past the art as a soft sky above and soft floor below, plus a blend over the art's edge (no stretching, the old flat colour is gone). The lower band is floor Lara can walk on (`Room.walkBottom`: floor line + 80, never under the dock; taps, wandering and toy aim use it). (2) Visitors drawn at 70% (`standScale`), park spots respaced (Gojo 135,485 / SMG4 245,600 / Vox + Pierrot 485,600 / Mahito 615,495), park home moved to y 615 so Lara stays in front; the circus sign moved up to y 292 so no "!" sits on it. Need bubble untouched (cones are clear now). (3) Exits (`roomExits.js`): pulsing glow, drifting arrows on edge signs, sparkle on doors, tap area 132x96, edge labels pinned inside the visible edge (U10), glow turns warmer when Lara is near, signs fade when over her body or her speech bubble (U4); Map card says "📍 You are here" with a soft pulse.
Tested: 360x820 first, then 412x880: bedroom, park (noon + evening with 4 visitors), circus gate; Lara walked into the lower band in all three; tapping the Circus sign and the Stage door walked her through; all 7 places by day and night, 0 errors; `tools/test_save_migration.mjs` passed. Save unchanged.
Open: the bands are colour only (no texture) because portrait room art will replace the pictures. Several visitors at once still overlap a little at noon at 360 (that is a crowded phone, not a bug). Next task on the board: "Small UI fixes".
For Astra: nothing; portrait 1080x2400 backgrounds will make the bands disappear.
Art needed: none new (portrait room art for every place is already on the wishlist).

## 2026-12-21 · Claude (chat) · Screenshot budget (docs only)
Did: CLAUDE rule 8 now caps screenshots (only what changed, at most 4 per phone size, one scaled contact sheet, no re-shooting unchanged screens) to save tokens. Still tested Wave 10 first.
Art needed: none

## 2026-12-21 · Claude · Cleanup removal (owner approved the audit)
Did: four commits, each with its list written into `docs/CLEANUP_PLAN.md` first. (1) removed the 5 README-only inbox folders and fixed two stale inbox README lines; (2) removed
`assets/incoming/park_priority/`; (3) removed group A1 (28 files: 12 dark collars, 9 old room paintings, raw `fx/effects`, `lara/blink`, 5 unused copies) and fixed two code comments + the
CLAUDE.md collar line; (4) removed group A2 **except `assets/items/`** (35 files: old pixel furniture, early park sketches, six old need icons, old Vox/Mahito sprites) and updated the park-plan
and DESIGN art notes. Manifest rebuilt each time: 672 -> 609 images. Kept as the owner said: all `items/`, F, B, `moonlit_circus_approaches/`. Git history was not touched.
Tested: after every commit the manifest rebuild and `tools/test_save_migration.mjs` (pass). After 2 and 3, all 7 places by day and night at 360x820 and 412x880 (0 errors). After 3 and 4 the full
`tools/trace_assets.mjs --check`: the same 379 images load as before the removal, 0 404s, no game errors. `tools/test_play_build.mjs` was not run (esbuild is not installed in this sandbox).
Open: Quests tab + the other UI notes are in the "Small UI fixes" board task. Lara's size stays unlocked until after the screen fix.
Art needed: none.

## 2026-12-21 · Claude (chat) · Potty approved + new-location art rule (docs only)
Did: wrote the potty/toilet spec into DESIGN 4.4, replaced the old board line with a real task, added the sitting pose to the wishlist (placeholder until then). Recorded that Astra makes the backgrounds for every new location (portrait 1080x2400, day + night).
Art needed: Lara sitting on the toilet (1 pose, optional wiggle frames and flush sparkle), not requested yet

## 2026-12-21 · Claude · Trim CLAUDE status (docs only)
Did: moved the 21 oldest Status entries from CLAUDE.md into new `docs/STATUS_HISTORY.md`, word for word, oldest first. CLAUDE.md keeps the newest 6 entries, a pointer line above them, and the two pinned lines (Next, Playable build) unchanged at the end. Rule 9 reworded (add your entry above the pinned lines; past 8 entries, move the oldest to the history file).
Tested: counted entries: 27 originally = 21 in history + 6 kept. No code touched.
Open: my local `main` was an old unrelated clone, so I reset it to origin/main (old commits kept on local branch `backup-old-main`, not pushed).
Art needed: none

## 2026-12-21 · Claude (chat) · Audit reviewed (docs only)
Did: read CLEANUP_REPORT. Added U4 + U10 to the Screen fill + exits board task and a new "Small UI fixes" board task (U3, U5, U6, U7, U8, U9, Cards icon). Removal list goes to Code once the owner has approved it.
Art needed: none now

## 2026-12-21 · Claude · Cleanup audit (deletes nothing)
Did: new `tools/trace_assets.mjs`: headless Chrome at 412x880 with a "finished" save walks every room and zone by day and night, every dock sheet, Decorate tab and
furniture style, all Journal pages, all 7 visitor talks, all 11 minigames, both cup shows, a full card reveal and all 6 meetings, recording every image fetched
(111 screenshots). Wrote `docs/CLEANUP_REPORT.md`: 379 of 672 images (14.8 of 29.9 MB) load. The other 293 are sorted into A1 very likely dead (28, 4.2 MB: dark collars
0-11, 9 old room paintings, raw `fx/effects`, `lara/blink`, unused copies), A2 old first-batch pixel art (75, 3.3 MB, owner picks), F decor stock never placed (38),
B planned (118), built names (20), mid-play effects/rare finds (14). Picture sheets for the owner in `docs/cleanup_shots/` (unused_A1/A2/F/B + 3 UI sheets).
Inbox: 5 README-only folders ready to go, `park_priority/` (old card frames, 7.7 MB) after the owner's OK, `moonlit_circus_approaches/` stays. UI: 10 notes (park
bands and visitors overlapping = already in "Screen fill + exits"; visitors stay during meetings, bubble over signs, edge exit signs cut off, stale Quests tab,
8 Journal tabs too wide, test rows in Settings, gauge over Lara in 2 minigames, meadow hint names an untrainable skill). Code: a few one-line helper copies; CSS all used; no dead data.
Tested: the trace ran end to end at 412x880 (0 404s, 0 game errors; only headless GPU warnings), plus a shorter 360x820 pass of the main screens (new rule 8; 0 errors).
Checked by hand that the dock can't be tapped during a meeting trail. Nothing in `src/` or `assets/` changed.
Open: the clean session (CLEANUP_PLAN step 2) waits for the owner's 5 answers at the end of the report.
For Astra: nothing to do; the art inbox folders listed in the report can be cleared in the clean session.
Art needed: none new (the portrait room art and the lounge "Cards" dock icon are already on the wishlist).

## 2026-12-21 · Claude (chat) · Main phone = Wave 10 (docs only)
Did: owner clarified the Wave 10 is the player's phone and the main target; the owner's Samsung S26 Ultra is second. CLAUDE rule 8, the playbook and the board task now say: test 360x820 first, then 412x880, Wave 10 wins on conflict, keep effects light.
Art needed: none now

## 2026-12-21 · Claude (chat) · Wave 10 phone noted (docs only)
Did: second target phone = a friend's Blackview Wave 10 (720x1640, 20.5:9, 6.88 in, 120 Hz, entry-level chip). CLAUDE rule 8 also tests 360x820; "Screen fill + exits" must look right on both; playbook points to the 1080x2400 art size already in ART_GUIDE.
Art needed: none now

## 2026-12-21 · Claude (chat) · Screen fill + exits planned (docs only)
Did: owner screenshots show empty bands above and below the square room art on tall phones. Added the board task "Screen fill + exits" (code-only fix, no art) and a wishlist entry for portrait 1080x1920 room art later (park first, not requested yet). Nothing built.
Art needed: none now

## 2026-12-21 · Claude · Moonlit Circus (small): Tent Gate, Stage, Pomni + Jax, circus cups
Did: **Art:** Astra's Tent Gate + Stage → `rooms/circus_tent_gate` / `circus_stage` (1024 webp), inbox folder removed, manifest rebuilt. **Zones:** `circus_gate` + `circus_stage` in `data/zones.js` (one fixed
lighting via a new `sky` field instead of the clock; `map: false`; entries by fade). They **open when Pierrot has 2 hearts** (`opens`, new `systems/places.js`): a "🎪 Circus" sign appears in the park (toast when it
does), the Map pin (Pierrot's `moonlit_circus` home) says what is missing until then. `roomExits.js` now handles named tap-only exits (doorway "Stage", signs) and hidden-until-open ways; the old `LATER_ZONES` is gone.
**Pomni + Jax:** `pomni_jax` meeting at the Tent Gate (Lara creeps along a moon trail to shy Pomni; Jax drops off the roof; two new tiny steps in `meetingScene.js`: `{ move }` and a trail `icon`), both are real
visitors there 17-22h (full line pools, hearts 2 / 4 with their Legendary cards, a quest each: Pomni "A calm paw" = Sit 2, Jax "Snack run" = a bone → the Pomni & Jax plush). **Circus cups:** `data/circusCups.js`
(Ticket / Big Top / Starlit Gala: three acts of Sit, Come and Jump minigames, gates = those skills at 3 / 6 / 8 + the cup before, Pierrot judges in pantomime), coins in `ECONOMY.cups.coins`; `systems/cups.js`, `ui/cups.js`
and `ui/cupShow.js` take either ladder (the show uses the real Stage picture, wine/gold CSS). Circus dock: Cups, Visitors, Acts (soon). Save stays v17: circus records live in `state.cups.circus`, save.js keeps and cleans them.
Tested: 412x880 headless: park sign hidden at 1 heart and shown at 2 (+ toast), Map pin locked/open, walk-out to the gate, the whole Pomni + Jax scene end to end (trail, 11 bubbles, Jax drop, both met, +20 coins), their
talk panel + quest, Circus cups sheet (locked rows, "Win the Ticket Cup first"), a Ticket Cup show start to end with forced minigame results (gold, silver, gold → Cup won, +120, Swept Ruff), save migration test extended with
circus records (passes), no console errors. The offline single-file build was not run here (esbuild is not installed in this sandbox); the GitHub Action builds it.
Open: Pomni and Jax only show 17-22h (their data hours); the two "Acts" circus minigames, Pierrot's puppet stories, Lantern Lane and Willow Bridge are later. Prize items are mostly already owned in test mode (turn into 40 coins).
For Astra: see "Circus small" under the circus block in the wishlist (park marker, 3 trophies, Pierrot judge poses, gate props).
Art needed: park circus marker (tent), 3 circus cup trophies, Pierrot judge poses + crowd strip, gate/stage props as separate sprites (all optional).

## 2026-12-21 · Claude (chat) · Approved extras recorded; planning notes made private (docs only)
Did: owner said yes to house upgrades, park animals as friends, visitor decorations, visitor costumes, a small Christmas present event and group events: written up as DESIGN section 18, roadmap rows 4c and 6, and an "Approved extras" block in `docs/ART_WISHLIST.md`. Claude-chat planning notes moved into `docs/director/` (helpers skip that folder; CLAUDE.md and AGENTS.md say so).
Tested: n/a. Open: nothing is claimed yet; art for each block waits for the owner's go. Art needed: see the wishlist block.

## 2026-12-21 · Claude (chat) · Director brief + brainstorm (docs only)
Did: wrote a private planning note (the director role, first-five-minutes checklist, what it owns, red lines, where things are, current focus) and a brainstorm list (now in the private notes) (must-have practical items, engagement ideas, things not to add). CLAUDE.md map line added.
Tested: n/a. Open: owner picks which ideas to approve. Art needed: none yet.

## 2026-12-21 · Claude · Park Stage E5: dog-show cups
Did: `src/data/cups.js` = the cup ladder for every trainable skill (Puppy → Garden → Moon → Star): entry gate = skill level (3 / 6 / 8 / 10),
`tier` = what a win unlocks (Puppy → cap 6, Garden → cap 10), minigame levels for the 3 rounds (harder than training), per-skill prize
(accessory or decoration), Moon Cup = Moon Sprite card (docs/CARDS.md), skill trophies (`ui/champ55_*`) and all the judge's words (`SHOW`).
Numbers in `ECONOMY.cups` (rosette at 2 stars, 2 rosettes win, coins 100/200/350/500 × share by rosettes, replay 25%, energy). `systems/cups.js`:
lock text ("Lara needs Jump 3" / "Win the Puppy Cup first"), playRound (the skill's own minigame with a round title), finish (record, coins,
first 3-rosette prize, card, needs, cap lift). The global `CAP` is gone: `skills.cap(id)` = `skillCap(state.cups[id])` (data/cups.js), used by
training and the save. UI: Cups on the park dock → `ui/cups.js` (skill tabs, 4 cup rows with lock / best rosettes / prize) → Lara goes to the
park → `ui/cupShow.js` stage (CSS curtains + spotlight + rug, Lara's poses, Judge Biscuit 🐰, bobbing critter crowd, 3-rosette scoreboard
using the real rosette / "Cup won" art, results with prizes; the prize card flips after the stage closes). Cup-prize furniture now says
"Cup prize" (`unlock: { cup: true }`). Training + Journal texts explain the tiers. Save v17 (`state.cups`, migration + sanitize).
Tested: 412x880 headless: park dock → Cups sheet (locked rows), Jump Puppy Cup start to end (gold, silver, gold → Cup won, +100, Pink Bell Bow,
cap 6), a 0-rosette show (Good try, +10), replay pays 25%, Moon Cup gives Moon Sprite, tired and locked toasts, save migration test (v11/v12/v15/v16
→ v17, broken cup records repaired), esbuild bundle builds, no console errors.
Open: all furniture is still owned for testing, so decoration prizes turn into 40 coins for now. The stage is CSS + emoji until the art comes.
Card-duel cups (docs/CARDS.md) are separate and come with the duels.
For Astra: dog-show stage backdrop, judge (2 poses) and crowd strip are on the wishlist ("Dog-show cups (E5)").
Art needed: stage backdrop 1254x1254, bunny judge ×2 poses, critter crowd strip; optional cup-level trophies and a park stage prop.

## 2026-12-21 · Claude (chat) · Cleanup audit plan (docs only, nothing deleted)
Did: read-only audit of sizes, unreferenced images, legacy markers, duplicates and staged sources; wrote `docs/CLEANUP_PLAN.md` (what looks dead, what to keep, the careful method) and board + playbook items.
Tested: n/a. Open: owner approves the two-session plan. Art needed: none.

## 2026-12-21 · Claude (chat) · Docs consistency pass (docs only)
Did: audited for conflicts between old and new ideas. Fixed: DESIGN roadmap now matches what is built and the real order (cups, circus, duels, care, garden, town, trails, APK), Lara's egg hatch clarified vs scrapped companion hatching, stale placeholder-frame note in PARK_PLAN, "32-card" in CLAUDE.md Status, added "Adding a new visitor" checklist, and "How we talk" + "Path" + "Old vs new" sections to the playbook.
Tested: n/a. Open: owner questions listed in the playbook. Art needed: none.

## 2026-12-21 · Claude (chat) · Owner playbook brought up to date (docs only)
Did: queue statuses, current prompts, owner decisions (tone, cards, credits, handoff style), open questions and a fresh-chat starter now live in a private planning note.
Tested: n/a. Open: owner decisions under "Open questions". Art needed: none.

## 2026-12-21 · Astra · E4b meeting art (goose, Prank Burrow, Vox TV)
Did: owner requested a grumpy-but-cute goose for Pierrot's meeting (two poses, honking left and waddling right, 1774×887 sheet), the park Prank Burrow (1254×1254 root hollow with lantern and stitched flag), plus optional fuzzy Vox-on-screen state (1199×1312 source based on original pink 389×426 TV). Staged three transparent PNGs and README in `assets/incoming/e4b_meetings/`. Updated board and wishlist; no game code/manifest changes.
Tested: visually inspected source art, checked PNG dimensions/RGBA and verified uploaded Git blob hashes. Not tested in game.
For Claude: slice goose and clean prominent generated alpha fringe, match body scale/foot anchor around 0.75× Lara; burrow around 1.2× Lara under right cherry tree. TV source casing differs slightly, so composite ONLY the screen content into existing 389×426 TV asset for a perfect state swap with original frame unchanged. Use scene triggers/positions already in meetings.js. README includes all layout and sizing notes.
Art needed: none for the requested E4b batch. No other art started; existing paw-print FX not redrawn.

## 2026-12-21 · Astra · Additional dialogue heads (surprised and shy/sad)
Did: owner approved the 14 new dialogue heads for Gojo, Mahito, Vox, Pomni, Jax, Pierrot and SMG4, using the existing head sheets as matching references. Two transparent source atlases (1536×1024, 3×2; 1774×887, 4×2), staged with per-cell README in `assets/incoming/visitor_dialogue_heads_extra/`. Keep previous neutral/happy/annoyed heads; no code or manifest changes.
Tested: visually checked all 14 faces, expressions and layout, verified native RGBA and zero-alpha background samples, matching Git blob hashes. Not tested in game.
For Claude: crop and downsample each to 128×128, register face positions against the existing three moods; preserve Pomni's bells, Jax's variable ear silhouette and the other visitors' hat/antenna. Sheet A's raw hidden RGB appears gradient in preview but alpha is zero in background samples; clean faint alpha fringes. Use existing MOODS convention; one shy/sad icon can serve both aliases. SMG4's original three are in his Round 1 folder and can be integrated together with these two when his data lands.
Art needed: Tier 3 heart-scene special poses only once the story chains are written; later card-duel/seasonal art remains separate. No other art started.

## 2026-12-21 · Claude · Tier 2 poses, 14 extra heads and E4b meeting art processed
Did: Tier 2 (24 poses, same one-scale rule as Tier 1): Gojo / Mahito / Pierrot `_sulk _shy _surprised _liked _disliked _sit`, Vox `_talk _shy _surprised _liked _disliked _sit`;
all four now list them in `sprites`. Heads: `head_<id>_surprised` + `head_<id>_shy` for all seven (registered to each visitor's existing neutral head); the dialogue panel
accepts `[surprised]`, `[shy]` and `[sad]` (sad = shy picture); `MOODS`: hungry → surprised, giftAgain → shy; surprised tags on SMG4's, Pierrot's, Mahito's and Vox's meeting openers.
`MOMENT_FALLBACK` gained talk → wave (Gojo wave, Mahito laugh, Pierrot bow) and sleepy → sit.
E4b: real goose (`visitors/goose_honk`, `goose_waddle`, both 315 px tall so they never jump in size; waddle is mirrored to face left like every actor) replaces the code-drawn placeholder
(its drawing code is gone); scene extras now live in `ACTORS` (data/meetings.js). Bark step takes `turn: false` (the goose keeps facing Pierrot); the goose switches to waddle before it leaves.
Prank Burrow = park slot `burrow` (zones.js, x 628 y 336, 1.2× Lara) + furniture `burrow_prank`. Vox TV: `lounge_tv_vox` is the original TV with only the new screen composited in (same 389×426);
meeting steps `{ prop: 'tv', state: 'vox' }` … `{ prop: 'tv', state: null }` (also reset if a scene is cut short). Sources deleted, manifest 670 images.
Tested: 412x880 headless: Pierrot meeting (real goose honks, shooed, waddles off), Mahito meeting (burrow under the cherry tree, he steps out in front), Vox meeting (Vox grin on the TV, back to normal after),
Vox talk (liked / "one gift a day" shy / bye poses, panel heads), every picture key exists, save migration test passes, no console errors.
Open: the burrow sits at the right edge, so the camera cuts it until Lara walks right. Tier 2 poses for the four are unused by mechanics beyond liked / disliked / shy / sleepy / talk (surprised, sit, sulk are waiting for events).
Art needed: none new (6th plush pad on the lounge shelf is still open).

## 2026-12-21 · Claude · Visitor poses Tier 1 processed + SMG4 added (data only)
Did: sliced Astra's 9 pose sheets (Rounds 1-3) + SMG4 extras into `assets/visitors/`: every pose of a character uses one pixel scale (idle = 315 px tall), so seated /
crouching ones stay shorter; stray specks and fringes cleaned; sources deleted; manifest rebuilt (628 images). Names: `<id>` (idle), `<id>_<talk|wave|celebrate|sulk|gift|laugh|shy|surprised|liked|disliked|play|pet|sit|sleepy|bye>`,
Pomni `_panic` `_bow`, Jax `_prank` `_jarswap`, SMG4 `_film` `_film_low` `_startled` `_edit`; solo portraits `friend58_pomni|jax|smg4`; `head_smg4_*`;
`cards/art_smg4` (512 px like the others, not 887); `fx/smg4_buffer` + `fx/smg4_flash`; `smg4Plush`. Pomni + Jax in `visitors.js` now use their solo pictures (not the duo).
Wiring: `MOMENTS` (kind of line → moment) + `MOMENT_FALLBACK` in data/visitors.js; `Visitors.pose()` resolves them (a missing moment falls back, then stays standing);
talk panel poses: chat = talk, gift liked / disliked, repeat chat or gift = shy, sleepy, bye, play done = laugh, quest done = celebrate. `standScale()` (scenes/visitors.js, also used by
meetingScene) scales every picture by the visitor's idle height instead of its own, which fixes crouch / sit being stretched to standing height.
SMG4 = data only: `visitors.js` entry (park 12-20h, aqua bubble, 3 quests, hearts 2 → Wise Owl, 4 → SMG4 card, "Take two!" orb fetch), `meetings.js` meeting (park buffers: day 6 + 2 digs, bark him awake), `HOMES.glitch_studio` (Edit Bay, "soon" on the Map), `cards.js` `smg4` (wave 2, per CARDS.md), `toys.js` `plush_smg4` (quest reward).
Tested: 412x880 headless: meeting plays start to end (ring, startled pose, bark minigame, flash, dialogue with SMG4 heads, unlocked + first heart), talk menu, chat / carrot (disliked) / bye poses,
Gojo still fine next to him, all sprite / head / card / toy keys exist in the manifest, save migration test passes, no console errors. Pomni + Jax are still locked (circus), so checked on contact sheets only.
Open: SMG4's plush has no shelf pad (five pads, five plush), so it is a basket toy for now. The buffering ring is small on the phone (fx scale is fixed per step). Duo art (`duo*`, `friend58_duo`) is now unused by visitors but kept for later duo scenes.
For Astra: the 14 extra heads (surprised, shy/sad) can include SMG4; Tier 2 sheets are next to process (not touched here).
Art needed: 6th plush pad on the lounge shelf; circus art later (Pomni/Jax have all poses now).

## 2026-12-21 · Astra · Visitor pose kit Tier 2 (source art complete)
Did: owner approved Tier 2. Created 4 native transparent 1254×1254 six-pose source sheets for Gojo, Mahito, Vox, Pierrot (24 new poses). Used their original visitor sprite references, character notes and actual food likes/dislikes. Wishlist says six per sheet but lists seven moments; to keep 4 sheets and avoid duplicate art, used existing talk/mime gesture fallbacks for Gojo/Mahito/Pierrot, and Vox's existing angry for annoyed. New poses shy/sad, surprised, liked and disliked gift, seated rest for each, plus sulk for Gojo/Mahito/Pierrot and talk for Vox. Gojo's blindfold stays on; Pierrot remains silent. Staged four PNGs and README in `assets/incoming/visitor_poses_tier2/`. Board and wishlist updated. No game code/manifest edits.
Tested: inspected previews, native dimensions and RGBA; verified matching uploaded Git blob hashes. Not tested in game.
For Claude: slice, check alpha/fringes and alignment at existing visitor scale, preserve shorter seated silhouettes. Use custom crops for Mahito rice bowl and Vox talk hand extending slightly beyond nominal cell; preserve Pierrot's left gift-pose hat bell and Gojo/Vox top edge detail. README lists every cell and proposed fallback mapping; confirm in game. Keep all existing assets.
Art needed: two additional dialogue heads per visitor (surprised and shy/sad, 14 total) as separate task; Tier 3 heart scene poses only after stories are written. No other art started.

## 2026-12-21 · Claude · Dialogue head icons in the talk panel
Did: sliced Astra's two head sheets (shapes assigned per row by where they sit, so bells crossing cell lines stay whole and neighbours'
slivers are dropped), one shared square crop per visitor for all three moods (no jitter), 128 px WebP:
`assets/visitors/head_<gojo|mahito|vox|pomni|jax|pierrot>_<neutral|happy|annoyed>`; sources removed, manifest rebuilt. Data: each visitor
has `head`; `MOODS` in data/visitors.js maps each kind of line to a mood (greet / liked / play / bye / quest done / heart scenes happy,
disliked annoyed, the rest neutral); any line can start with a `[happy]` / `[annoyed]` / `[neutral]` tag (a few added); meeting `say` steps
take `mood`. `ui/dialogue.js`: say(lines, mood) swaps the head per line, neutral when a mood has no picture, the old portrait when there
is no head; menus show neutral. Friends page shows the happy head for met friends, neutral (greyed) for unmet, a dark silhouette for locked.
Tested: 412x880 headless: Gojo greet = happy head, menu = neutral, carrot gift = annoyed, chat = neutral, tag parsing, Friends page;
save migration test passes; no console errors.
Open: Gojo's "What the hell, kiddo" (from the "original edge" pass) fits the updated CHARACTERS.md rule (an occasional stronger word is
fine). SMG4's heads aren't in this batch (no SMG4 visitor data yet).
Art needed: none.

## 2026-12-21 · Astra · Visitor pose kit Tier 1 Round 3 (source art complete)
Did: owner approved Round 3. Created three native 1254×1254 transparent sheets (Pomni solo, Jax solo, SMG4), each crouch/pet, sit/rest, sleepy, farewell and two signature poses. Pomni panic + theatrical bow; Jax prank grin + treat-jar swap; SMG4 low-angle filming + focused laptop edit. Staged three PNGs and README in `assets/incoming/visitor_poses_round3/`. Tier 1 now has all 54 standard moment sources across 9 sheets; SMG4 extras remain in Round 1. Board and wishlist updated; no game code/manifest edits.
Tested: visually checked the pose order, scale and anatomy; verified the PNG dimensions, RGBA and matching uploaded Git blob hashes. Not tested in game.
For Claude: slice and clean alpha fringes; keep sit and crouch proportionally smaller and grounded like standing poses. Petting has no baked puppy: place the game Lara beside the extended hand (Pomni/Jax face right; SMG4 reaches left). README lists every cell. Second signatures are visual choices only, not added mechanics.
Art needed: Tier 2 gap-fill, additional dialogue heads, and later tiers as requested; none started.

## 2026-12-21 · Astra · Visitor pose kit Tier 1 Round 2
Did: owner approved Round 2. Created three native 1254×1254 transparent six-pose sheets (Pomni solo, Jax solo, SMG4), each laugh/tease, shy/sad, surprised, liked gift, disliked gift, play. Read Claude's character notes and did brief public character research; made the individual poses more expressive. Pomni juggles, Jax sets up a harmless prank, SMG4 throws his camera-flash fetch ball. Corrected an extra hand in the first SMG4 render before staging only the corrected version. Staged three PNGs plus README in `assets/incoming/visitor_poses_round2/`. Board and wishlist updated; no game code/manifest edits.
Tested: visually inspected six poses and cell ordering, checked native dimensions and RGBA, verified uploaded blob hashes. Not tested in game.
For Claude: slice, check alpha edges and match scale/foot registration to Round 1. Custom crop Pomni play so highest juggling ball is not clipped by the grid; preserve Jax's top ear tip with padding. README has exact position table and research references. Gifts are illustrative only (do not change visitor food likes); SMG4 play remains the current fetch.
Art needed: Round 3 (18 poses) only after owner approves; later tiers remain open.

## 2026-12-20 · Astra · Visitor pose kit Tier 1 Round 1
Did: created three 1254×1254 six-pose source sheets for Pomni solo, Jax solo and SMG4 (idle, talk, wave, celebrate, sulk, give a gift). SMG4 extras: friendly portrait, filming and startled laptop poses, plush, three dialogue heads, gold Legendary clapperboard art, and two eight-frame FX sequences. Staged seven PNGs plus cell-by-cell README in `assets/incoming/visitor_poses_round1/`. Updated the board and wishlist; no game code/manifest edits.
Tested: visually checked the source grid orders and poses; verified PNG dimensions, alpha formats and Git blob hashes. Not tested in game.
Open / For Claude: slice and align sprites; remove generated transparency fringes (especially SMG4 celebration and FX); normalise heads to 128 px, card to 887 px, effects to 96 px per frame; preview animation and game integration. Portrait and two additional unique poses are on the extras sheet, while idle/wave/celebrate are on the main SMG4 sheet.
Art needed: Tier 1 Round 2 only after owner approves; Round 3 and later tiers remain open. No other art started.

## 2026-12-20 · Claude (chat) · Visitor pose kit plan (docs only)
Did: reviewed existing visitor art on a contact sheet. Gojo, Mahito, Vox, Pierrot are good (keep); Pomni and Jax have only a shared, thin, partly low-res duo set; SMG4 has none. Wrote a standard "moments" list, 3 tiers and head-icon extras in the wishlist, a short "poses unlock mechanics" note in CHARACTERS, a board item for Astra.
Tested: n/a (docs). Open: owner to approve the tiers. Art needed: Tier 1 (Pomni, Jax, SMG4 sets), then Tier 2.

## 2026-12-20 · Claude (chat) · Swearing and crude humour allowed where it fits (owner decision)
Did: owner said swearing is fine where it makes sense and likes the sharper humour, but wants the overall tone nice. Updated CHARACTERS golden rule 2 (swearing allowed per character, never every line, no slurs, a third of every pool plainly kind), VOICES house rule and SMG4 never-list; added a few in-character swears to the Gojo, Mahito, Vox, Pomni and Jax line pools in `src/data/visitors.js`. Pierrot stays silent.
Tested: data imports in node. Not tested visually.
Open: none. Art needed: none.

## 2026-12-20 · Claude (chat) · Characters back to their original edge (owner decision)
Did: owner asked to keep every visitor rude/sharp like their originals, Pierrot included. Rewrote CHARACTERS golden rule 2 (original edge allowed, hard lines kept: nothing sexual, no real harm to Lara or animals, no gore, no self-harm, mild swearing only), each visitor's "Edge allowed / Never" line, Pierrot's section (possessive, jealous, clingy devotion, played as creepy-cute dark comedy) and the VOICES house rule. Rewrote the line pools of Gojo, Mahito, Vox and Pierrot in `src/data/visitors.js` plus a few meeting lines in `src/data/meetings.js` (data only, no logic).
Tested: data files import cleanly in node; every line is 14 words or fewer. Not tested visually in the game.
Open: Code can optionally add a Pierrot `jealous` line pool (CHARACTERS section 6). Jax and Pomni are locked data, their lines get the same treatment when the circus is built.
Art needed: none new (Pierrot's staring grin and jealous glance may want an extra pose later, low priority).

## 2026-12-20 · Claude (chat) · SMG4 added to the character standard (docs only)
Did: researched SMG4 (Wikipedia stub, TV Tropes, fan wikis; confidence low to medium) and wrote his full sheet (`docs/CHARACTERS.md` section 7: canon core, Lara's-world version, voice, likes, relationships, never-list, heart ladder, quests, data spec), line pools in `docs/VOICES.md`, a meeting in DESIGN 7.1 (the park "buffers" after day 6 and 2 digs), a Legendary card "SMG4" in `docs/CARDS.md` (cost 3, 2/4, draw 1 + a friend gets +2 Power; budget checked) and the counts (33 cards, 9 Legendary). Art list in the wishlist, a photo-shoot idea in IDEAS.
Tested: none needed (docs only). No game code or data changed on purpose: a card or visitor entry without art would show a broken picture in the binder.
Open: owner to confirm she meant SMG4 (not Mario) and to attach reference screenshots for Astra. Code adds the data once art is processed.
For Astra: SMG4 list is in the wishlist (section SMG4). For Code: spec is in CHARACTERS.md section 7 ("Data spec").
Art needed: SMG4 set (see wishlist).

## 2026-12-20 · Astra · Moonlit Circus approaches (Lantern Lane and Willow Bridge)
Did: scene 2 Lantern Lane and scene 1 Willow Bridge, two native 1254×1254 RGB PNGs, generated against the owner-approved remade Tent Gate. Matched the same night sky, warm gold lantern pools, lush natural shadows and burgundy/cream/gold accents. Lane has vendor cart, lamp post, flower borders and the tent in the distance; bridge has willow, stream, central wooden crossing and separate stepping-stone route. Both have a broad centered approach path from the lower foreground. Sources in `assets/incoming/moonlit_circus_approaches/`; revised Gate and Stage already in `assets/incoming/moonlit_circus_small/`. All four backgrounds delivered, no code or manifest edited.
Tested: inspected previews, native dimensions and matching local/uploaded Git blob hashes. Source-only, not a game test.
Open: test walks/bridging anchors, stepping-stone Jump gate, shop hotspot and visual depth at 412×880. Cart and lantern are baked into Lane, so use a tappable spot or ask for separated prop/clean plate if needed; separate props remain a later art task. Avoid second tint on the pre-lit backgrounds.
For Claude: chain in order Willow Bridge → Lantern Lane → Tent Gate → Stage, allowing small and medium variants as planned. See folder READMEs for layout and anchor suggestions.
Art needed: only separate circus props and other wishlist art if/when requested.

## 2026-12-20 · Astra · Moonlit Circus Gate/Stage lighting revision
Did: owner supplied the original two-panel concept and explicitly approved its rich wine-red/burgundy, antique gold, cool moonlit shadows and warm amber lighting. Remade both 1254×1254 scenes to closely follow their respective reference panels; replaced the previous pastel `assets/incoming/moonlit_circus_small/tent_gate.png` and `circus_stage.png` in place. Gate now has grass, embroidered carpet, lantern pools and moonlight; Stage has deep velvet curtains, pink spotlight beams, reflective walnut floor, rug and two drums. Updated wishlist, DESIGN §7.2 and source notes to record the owner-approved circus-specific palette.
Tested: inspected previews, native dimensions and matching local/uploaded Git blob hashes. Source-only, not a game test.
Open: verify walkable anchors and one fixed lighting in game; no extra night tint. The older pastel sources remain in Git history, not in the active inbox paths.
For Claude: use these replacement files. Lantern Lane and Willow Bridge are being made next in matching style.
Art needed: two approach backgrounds in progress.

## 2026-12-20 · Astra · Moonlit Circus small zone backgrounds
Did: Tent Gate (scene 3) and Stage (scene 4), two native 1254×1254 RGB PNGs. Pearl lavender/pink/cream with champagne gold, one fixed warm evening. Tent entrance, banners and pink velvet runner; Stage has curtains, two lights, round rug and two drums. Matching center paths, broad open walkable foregrounds. Used game park/lounge art and the written DESIGN §7.2 and wishlist layouts; the original wine-red mockup was not available at checked reference paths, so exact layout could not be visually matched. Staged in `assets/incoming/moonlit_circus_small/`.
Tested: checked source previews, native dimensions and matching local/uploaded Git blob hashes. Source-only, not a game test.
Open: confirm world coordinates, camera and walkable bounds on phone; the two decorative drums are baked into the Stage background and may need separate sprites/clean plate later if interactive. No gameplay or manifest edits.
For Claude: these are for the small circus after E5/Pierrot meeting; Gate bottom center connects to park or future Lantern Lane, Gate tent opening to Stage, Stage bottom center returns to Gate. Keep one fixed warm-evening lighting. README has anchors and suggested names.
Art needed: Lantern Lane, Willow Bridge and independent circus props only when the owner requests expansion.

## 2026-12-20 · Claude · Park Stage E4b: meeting events
Did: `data/meetings.js` (trigger: day / digs / zone / gate / prop / friend hearts; steps: actor appears, sprite change, leave, dialogue,
Lara pose + line, walk, fx, `trail` and `bark` tiny minigames, wait; result: unlock, from today/tomorrow, first heart (10 points), coins,
home, diary note; HOMES; TV_SHOWS), `systems/meetings.js` (waiting / ready / due here / for gate / for prop, finish, homes, hints),
`scenes/meetingScene.js` (a "!" over a due meeting in the zone, tap → Lara trots over and it plays; a blocked gate or the TV can start
one; a clear layer blocks room taps; code-drawn placeholder goose). Four meetings: **Gojo** at the blocked meadow gate (day 1), **Mahito**
(day 5, after a dig): "where's my toy?", 4 paw prints to tap, he pops out of the Prank Burrow under the right cherry tree, **Vox** on the
lounge TV (day 4; TV now tappable, otherwise a random show), visits from the next day, **Pierrot** (day 3) at the park's back gate with
a grumpy goose: tap to bark it away, he bows. Visitors now come only once met (`friends.here` checks met + from day); Mahito 14–21,
Vox 10–17, Pierrot 17–22 joined `data/visitors.js` with greet/chat/gift/bye pools + hearts 2/4 (Rare card, then their Legendary). All
lines checked against CHARACTERS.md + VOICES.md (≤12 words, pet names: kiddo / little one / darling / little star; Pierrot mimes with
symbols). Pomni, Jax = locked visitors; `pomni_jax` meeting locked (after Pierrot 2 hearts); `LATER_ZONES.circus` (sizes small /
medium / full, Willow Bridge gate Jump 3) in zones.js. Map: "Friends' places" (homes of met friends; Prank Burrow teleports, others
"later"). Friends page: unmet friends show their meeting hint, "Visits from tomorrow". Save v16 (`meetings.done`; a Gojo met before
counts as met at the gate).
Tested: 412x880 headless: no Gojo before his meeting; gate → Gojo scene → he stays in the park with a first heart; day 3 "!" → Pierrot
+ goose → bark ×4 → goose waddles off → bow → done; day 5 trail → Mahito → done, he stays, coins +15; lounge TV day 5 → Vox (from day 6),
TV again → a show; leaving mid-scene leaves the meeting waiting; reload keeps meetings; Map pins + teleport; save migration test (v15
Gojo-met save keeps him, bad meeting ids cleaned) passes; no console errors.
Open: goose is a placeholder drawing; the Prank Burrow is a spot, not a prop yet; Vox's next-day appearance not shown with a fanfare.
Art needed: goose (grumpy, cute, honking + waddling poses), Prank Burrow hollow prop, optional TV glitch screen.
## 2026-12-20 · Astra · Visitor dialogue heads (18 expressions)
Did: 18 cute pixel-style head icons, two 1254×1254 RGBA PNGs. Row order Gojo/Mahito/Vox and Pomni/Jax/Pierrot; each neutral/happy/annoyed left-to-right. Gojo's blindfold remains on; Pomni and Jax individually; character-specific expressions. Used docs/CHARACTERS.md, docs/VOICES.md, the actual friend58 visitor portraits and the documented dialogue-style sample (docs/reference/visitor_speech_bubbles.jpg). The separately named visitor_references.png was not found in the accessible reference folder, so used these existing game refs instead. Staged in `assets/incoming/visitor_dialogue_heads/`.
Tested: inspected both generated previews, verified native PNG dimensions and matching local/uploaded Git blob hashes. Source-only, not a game test.
Open: crop by silhouettes (some adjacent hat/bell and hair edges are close to cell boundaries), clear residual alpha fringe/stray pixels, align each character's three heads on one stable 128×128 canvas, preserve crisp pixel look and test in dialogue at phone size.
For Claude: ready for Gojo's dialogue updates first, remaining visitors when needed. No game code or manifest changed.
Art needed: Moonlit Circus Tent Gate and Stage are the next separate art task; not started here.

## 2026-12-20 · Claude · Park Stage E4: Gojo, the first visitor
Did: `data/visitors.js` (FRIENDSHIP numbers + Gojo: park 9:00–19:00, spot, size, portrait + 5 moment sprites, likes sweets / dislikes
veggies, line pools in his voice: meet, greet, chat, gifts, play, bye; heart scenes 2 / 4 / 6 → Cheeky Fox, Gojo (Legendary), Starlight
Stag cards as in CARDS §8; quests: Show me a jump (Jump 1), Something sweet (give a Treat jar), Treasure hunters (dig 2) → Gojo plush
(already owned while testing → coins)). `systems/friends.js`: 10 points a heart, chat +2 / gift +5 liked, +2 ok, 0 disliked / play +3
(each once a day), quests +10; heart scenes collected when reached; quest states new → active → ready → done. `scenes/visitors.js`:
Gojo appears/leaves with the clock, sorted by depth with Lara, lit like the park, waves on arrival, "!" while a quest waits; tap → Lara
trots beside him and the talk opens; orb fetch (he throws a blue orb, she runs and brings it back, he celebrates). `ui/dialogue.js`
(+ dialogue.css, look of the speech-bubble reference: portrait, name, hearts, lilac bubble, tap to go on, choice buttons, gift grid
from the fridge with ♥ on known favourites). `ui/visitorTalk.js` runs it: Chat / Gift / Orb fetch / quest / Bye; several hearts at once
play every scene and reveal all cards together. Friends page in the Journal (hearts, bar to next heart, hours, loves, quest + progress)
= park dock Visitors. Diary notes on new hearts and finished quests. `finds:show` is now the one reveal event (digs + friend gifts).
Dig count kept in stats for quests. Save v15 (friends, stats.digs; sanitize repairs friend data).
Tested: 412x880 headless: Gojo in the park with "!", first meeting, gift grid → Treat jar liked (celebrate), quest accepted, orb
fetch, 1 heart; 39 → 41 points played both scenes and revealed Cheeky Fox then the Gojo Legendary card; quest hand-in paid 20 coins and
offered the next quest; Friends page; save migration test (to v15) passes; no console errors.
Follow-up: matched the new `docs/VOICES.md` (arrived during this session): Gojo's lines cut to ≤12 words, calls her "kiddo", the guide's
draft lines used, hungry / sleepy greeting pools, per-visitor bubble tint (`bubble`, Gojo ice blue).
Open: Gojo's sprites are pixel-style and his dialogue portrait is a small framed chibi (works, but a softer painted bust would match the
dialogue panel); heart scenes 8 / 10 and other visitors later (data only). Numbers are first guesses.
For Astra: optional Gojo dialogue portrait (round bust, painted to match the card art), 256 px.
Art needed: optional Gojo dialogue portrait bust (256 px).

## 2026-12-20 · Claude · Owner feedback: tap-to-dig, Play on Lara, softer crack
Did: (owner asked) 1) Digging is now in the world (`scenes/digAction.js`, numbers in `data/loot.js` DIG_ACTION): Daddy keeps tapping;
each tap Lara scoops (pounce / sniff), clods fly, a soil heap grows, dirt splats hit the screen and slide down (`.splat` in style.css),
a track shows progress, "Later" stops. When done she turns to Daddy proud (happy → celebrate, "Look, Daddy, look!") and then the reveal
shows. Taps needed drop with Dig level; stars = tap speed (3 stars = a second find). The `dig_spot` minigame is removed (the Dig lesson
stays a minigame). Taps are held during the proud turn and the find is paid by a timer, so steering her away can't lose it.
2) Crack blends in: edges faded in an oval, squashed onto the ground, a little see-through, follows the day/night light.
3) Picnic basket removed from the park. Play is on the tap-Lara ring (5 buttons, spread evenly now): her favourite toy, its first game,
anywhere. Favourite = picked with "⭐ Favourite" in the toy sheet (only opens in the house), else the most-loved toy. Save v14 (`lara.favToy`).
Tested: 412x880 headless: dig with splats mid-way, proud turn, starter chest reveal, ring with Play → fetch in the park, crack day + night,
Favourite button; save migration test (now to v14, bad favToy dropped) passes; no console errors.
Open: splat look is CSS (could become art); tune taps/splat chance in DIG_ACTION.
Art needed: optional dirt-splat sprites (3 blobs, 256 px) to replace the CSS splats.

## 2026-12-20 · Claude · Park Stage E3: dig spots + card groundwork
Did: C2c visitor pictures processed early (`cards/art_mahito, vox, pomni, jax, pierrot, daddys_hug`) because the owner wanted the new
portraits used; they show as locked Legendaries in the binder until visitors give them (E4). `data/cards.js`: rarity table (frame, gem,
deck limit, spare coins), the 12 wave-1 cards + 6 visitor Legendaries as data (effects written for the duels later, no rules), Starter
Deck, LAYOUT (where name/text/numbers sit on the owner's frames; the picture is drawn over the frame's cream window; a star badge
shows the cost because the frames have no cost spot). `data/loot.js`: dig loot for the park (card 1 in 3-ish, bad-luck guard at 5,
Common 70 / Rare 25 / Epic 5, never Legendary), coins, 3 seeds, 4 forage finds. `systems/cards.js` (copies over the deck limit turn
into coins at once), `systems/dig.js` (one crack per zone at a time, new one 90 game minutes after digging, first dig = Starter chest,
3 stars = a second roll). Park: `digs` spots in zones.js, `scenes/digSpots.js` (twinkling crack; tap → Lara trots over and sniffs; Dig 1
needed, else "Lara needs Dig 1 · train Dig on the mat"). New Dig skill + `train_dig` lesson, `dig_spot` minigame (rub the soil away,
ring "Pull it out!"). `ui/cardReveal.js`: chest opens → Starter Deck fan; a card flips from its back with the pack glow + sparkle, "New
card!" or "A spare copy · +3 🪙"; coins and finds pop up. Cards page in the Journal (tab dot for new cards) = the lounge binder and the
lounge dock's Cards button: by rarity, locked = silhouette + where it comes from, ×2, "!", "8 of 18", tap = big card. Collection page
gets a Finds section. Park dock shows the Train/Cups/Visitors pictures. Save v13 (cards, digs, finds bag; sanitize drops unknown ids).
Tested: 412x880 headless: crack in the park, gate toast without Dig, dig minigame, chest → Starter Deck, card flip (spare copy paid
coins 25 → 28), binder with art, big card (Common + Legendary Pomni), binder prop opens the page; `tools/test_save_migration.mjs`
(v11 → v13 and v12 → v13 keep progress, Dig skill added, bad card/finds data repaired) passes; no console errors.
Open: cost star is CSS, not art (frames have no cost spot). Seeds wait for the garden. Pack glow had grey haze: grey pixels faded and a
soft mask added. Odds/respawn numbers are first guesses (data/loot.js).
For Astra: optional: a small cost badge picture (gold star or moon coin, 256 px) to replace the CSS star; a "Cards" dock icon for the lounge.
Art needed: optional cost badge + lounge Cards dock icon (see wishlist).

## 2026-12-20 · Claude · E3 art processed (code paused)
Did: owner sent new rarity frames + card back and asked to use them instead of the element frames: cut from their cream background,
all four aligned on one 487×694 canvas so one layout fits every rarity (art window x 86.6, y 175.1, 306×282; two hearts at the bottom,
no cost badge, so cost needs its own small badge in the card layout); back cut from its white corners. Sources saved in
`docs/reference/art_sources/cards_v2/`. Also processed: 12 wave-1 card pictures + Lara hero (512 px, full painted backgrounds),
C3 pack / glow / sparkle / 4 rarity gems, P3 dig crack, soil, 3 seed packets, chest closed/open (shared canvas), `fx/dig_sparkle`,
park dock icons Train / Cups / Visitors (160 px like the other dock icons). Manifest rebuilt; processed sources removed.
Tested: contact sheets + a frame-with-art mock-up (bunny, fox, stag, Gojo) checked by eye. No game code changed, so nothing in the
game looks different yet.
Open: E3 code (card data, binder page, dig spots, reveal) paused by the owner; dock icons not wired yet. C2c visitor art untouched (E4).
Astra's element frames left in the inbox, unused.
For Astra: C1 is settled with the owner's frames; no regeneration needed.
Art needed: none.

## 2026-12-20 · Astra · C2c Legendary visitor card art
Did: six card illustrations, Mahito, Vox, Pomni solo, Jax solo, Pierrot and Daddy's Warm Hug. Three native 1774×887 RGB PNGs, two 887×887 squares each. Used the actual friend58 visitor portraits (including Gojo as style reference), duo, mahito_smirk, vox_smug, pierrot_bow, Lara idle and C2a art as visual references. New expressive poses, separate backgrounds, warm golden sparkle treatment. Staged in `assets/incoming/card_visitors/` with layout/crop instructions. Updated wishlist and board; six C2c subjects are also covered for C2b.
Tested: checked source previews, native dimensions and matching local/uploaded Git blob hashes. Source-only, not a game test.
Open: crop and resize each to 512×512; integrate with the Legendary frame in E4 when needed. Retained the visitors' identifying costume/colour accents, adapted to the game's pastel lit style. Daddy's Warm Hug is a big golden-rimmed pink heart held by hands with Lara nestled in it.
For Claude: these are for E4, not a blocker for E3. C2a is already available; no game code, assets manifest or card data changed. C2c includes the six overlapping C2b art requests so do not regenerate them.
Art needed: none for this session; remaining C2b subjects, C4 and C5 when their respective stages need them.

## 2026-12-20 · Astra · Park dock icons and C3 card extras
Did: fresh 3-icon park dock atlas (Train, Cups, Visitors; 2172×724 RGBA, reference existing dock art) and C3 atlas (closed pack, pack-open glow, new-card sparkle, sage/sky/lilac/gold rarity gems; 1254×1254 RGBA, 418×418 cells). Staged both in `assets/incoming/park_dock_card_extras/` with layout and cleanup notes. All three owner-requested art tasks for this session now have sources staged.
Tested: checked source previews, native dimensions and matching local/uploaded Git blob hashes. No runtime/gameplay test.
Open: crop, clean alpha/fringe pixels, match visual scale and resize to 256 px; C3 has apparent gray/low-alpha haze and grid remnants, particularly around glow effects. Preserve their intentional light and remove stray background. No code or manifest changes.
For Claude: dock icons are ready for UI integration; C3 is ready when pack/rarity UI needs them. C2a is already staged separately for immediate E3 work.
Art needed: C2b wave 2, C4 duel table and C5 duel UI only when those stages need them.

## 2026-12-20 · Astra · C2a wave-1 card illustrations
Did: all 12 wave-1 pictures plus Lara hero (13 total), four native 1254×1254 RGB PNGs. Three 2×2 sheets (627×627 art tile each), and standalone hero using Lara's existing idle sprite; used the staged card-frame artwork as palette reference. Staged in `assets/incoming/card_wave1/`, with crop order, size and naming notes.
Tested: checked generated previews, PNG dimensions, and Git blob hashes against local originals. Source artwork only; not a runtime/gameplay test.
Open: crop and resize to 512×512, integrate with C1 rarity frames/manifest and verify the collection at phone size. Gojo has a light pastel visitor interpretation rather than reusing the existing portrait.
For Claude: C2a is ready for E3. Preserve full painted backgrounds; never trim them as transparent sprite cutouts. Lara is the hero, not a collectible card.
Art needed: optional park dock icons and C3 (in progress); C2b/C4/C5 later.

## 2026-12-20 · Claude · Park Stage E2: training
Did: P2 sliced (alpha haze < 28 cleared, stray islands dropped, trimmed, 400 px WebP): `furniture/train_mat, train_hurdle, train_cones,
train_poles, train_tunnel, train_signpost, park_gate`; source removed, manifest rebuilt. New `data/skills.js` (Sit/Wait/Paw, Come, Jump;
Track listed as "soon" so the meadow gate can name it; tiers 3/6/10, CAP 3 until cups, XP table, stars = bonus XP, needs gain) and
`systems/skills.js` (levels, XP, `meets(gate)`, `train(id)`). Park: training mat (flat, tap = lessons), hurdle and cones as `training`
slots (poles, tunnel, signpost are Decorate styles). Park dock Train + mat open `ui/training.js` (skill picker); Lara trots to the mat
and the skill's minigame starts. Minigames `train_manners` (ring Sit, hold Wait, ring Paw), `train_come` (hold call, ring catch),
`train_jump` (trace over the hurdle, ring Jump), all data; engine reads a new step field `grow` (e.g. one more ring every 2 levels, each
quicker) on top of the existing per-level window tightening. Skills show on the Journal profile and the Skills tab (no longer "soon").
Meadow exit uses `gate: { skill: 'track', level: 2 }` → "Lara needs Track 2". Save v12 (skills; sanitize caps/repairs numbers).
Tested: 412x880 headless: park day + night with the kit, picker, jump game at level 1, manners at level 2 (4 rings, faster), level-up
toast, cap at 3, Journal bars, gate toast, mat tap; `tools/test_save_migration.mjs` (v11 save → v12, progress kept, bad skill numbers
repaired) passes; no console errors.
Open: Track has no lessons yet (gate can't be opened, as planned). The home gate sprite is processed but not placed. Training costs a
little energy; numbers in `data/skills.js` (TRAIN, XP) are first guesses for the owner to tune.
For Astra: P3 is next (E3). Optional: park dock icons Train/Cups/Visitors.
Art needed: none for E2. Optional: park dock icons (Train, Cups, Visitors).

## 2026-12-20 · Astra · P2 training, P3 dig/loot and optional home gate
Did: generated two native 1254×1254 PNG atlases matching the existing park palette. P2 = hurdle, tunnel, cones, mat, weave poles, three-way blank signpost, open rose/moon home gate. P3 = static dig sparkle crack, soil pile, three seed packets, matching closed/open treasure chest and eight successive sparkle FX frames. Sources + slicing/placement notes in `assets/incoming/park_training_dig/`.
Tested: inspected both artwork previews, confirmed dimensions and source alpha/approximate silhouettes, verified Git blob hashes. Source-only, no runtime/gameplay test.
Open: alpha haze/fringes need removal, P2 silhouettes slightly under 400 px (about 345–398), P3 chest states need base alignment, eight FX need extraction at 96×96. Gate needs walk-through and exit anchor tested; keep existing Home controls.
For Claude: P2 ready for E2 processing; P3 for E3. Keep the existing park day/night backgrounds. See README. No game code or manifest changes.
Art needed: updated plan C2a and C3 (when their stages need them).

## 2026-12-20 · Claude · Park Stage E1: the park scene
Did: processed Astra's P1 (park day + night, 1254 px → 1024 WebP in `assets/rooms/`, sources removed from the inbox, manifest
rebuilt). New `src/data/zones.js` (park as a room-shaped zone: art, floor, depth, lanterns, petals/fireflies, exits, spots,
`wider` view, `entries`); `rooms.js` merges it into ROOMS (so Room, Map, Decorate need no new logic) and adds `OUTSIDE` + new SOON
lines. Bedroom front door now opens the park (fade, she appears from the door spot; back via the new "⌂ Home" sign at the bottom
of the lawn, the Map or the Home button). Town exit says "The town opens soon"; meadow exit is locked ("Lara needs Track 2 first").
Map shows a Park card. Small code: `roomExits` (a `down` sign, `entries`, `locked`), `core/scenes` (fade when the target has an
entry), `roomCamera` (`wider`). A picnic basket slot in the park gives fetch its toy source.
Tested: 412x880 headless Chrome: door → park → meadow (locked toast) → town (soon) → Home sign → bedroom; Map jump at night;
fetch with the basket; day/night art lines up; no console errors.
Open: no house/front-gate in the art, so "walk back" is the Home sign; the top/bottom bands past the art are flat fill colour (same
system as the house). `spots.training_mat` is a position only (E2). Park has no Decorate pieces (basket styles come free).
For Astra: P2 (training props) is next for E2.
Art needed: P2 training props (E2), P3 dig + loot (E3); optional park front gate/house corner. (C1/C2 wait for E3.)

## 2026-12-20 · Astra · P1 + C1 priority park and card sources
Did: owner requested only P1 and C1 first to conserve credits. Generated matching native 1254×1254 day/night park scenes (town exit left, meadow right, open lawn) and seven card designs in two PNG atlases (water, fire, grass, light; dark, star rarity, back). Staged four PNGs and a layout README in `assets/incoming/park_priority/`. Card cells normalized to 700×980 from smaller native generated atlases.
Tested: inspected previews, verified image dimensions and uploaded Git blob hashes. No runtime edits or phone gameplay test.
Open: Claude still needs to process sources; card-window transparency contains haze/stray pixels, and frame anchors must be aligned. Validate P1 exit anchors and day/night swap in E1.
For Claude: P1 is ready for the normal art-inbox processing pass; follow `docs/PARK_PLAN.md` Stage E1 only. C1 can wait until the collecting stage; see the inbox README. Keep older art until replacement is verified.
Art needed: P2, P3, C2, C3 deferred at owner's direction.

## 2026-12-20 · Claude · Card design session (design only, no code)
Did: with the owner's direction (no elements; Common/Rare/Epic/Legendary; Legendary = visitors + other special things) wrote
`docs/CARDS.md` and DESIGN §8. Decisions: 3 card types (Friend, Move, Gift); cost in Stars; a stat formula per rarity; a
**32-card first set** (12 Common, 8 Rare, 4 Epic, 8 Legendary = 6 visitors + Moon Sprite + Daddy's Warm Hug) with a wave-1 of 12
for digging; visitor card at 4 hearts; Lara is the hero (15 Hearts) with Cuddle, then **Moon Energy** from Gojo at 6 hearts;
duels with a deck of 10, 3 lanes, Stars 1→5, friends push the one across at end of turn and nobody pushes back, most Hearts
wins; soft losing (nothing is ever lost); AI tiers gentle/clever/tricky; drop odds for dig, wild duel, quests, visitors, cups,
Friend Packs (60 coins, 3/day); duplicate and trade rules; save + data shape; build order B1–B4. Also updated PARK_PLAN (E3 uses
the 12 wave-1 cards), the wishlist (C2a/C2b/C4/C5), BOARD.
Tested: not applicable (documents only).
Open (owner can change, listed in CARDS §11): 3 lanes vs 4, visitor card at 4 hearts, pack price, "nobody pushes back".
For Astra: card art list in `docs/ART_WISHLIST.md` (wave 1 first; Pomni and Jax need separate pictures).
Art needed: card frames (reuse staged), 13 wave-1 card pictures, 20 wave-2, pack/gems, duel table + UI pieces.

## 2026-12-20 · Claude · Owner tweaks: lamp, exits, fridge, tub
Did: (owner asked) bedroom lamp moved under the window, right of the bookshelf (wall picture moved up beside the bed, the open
cage door hid it at the old spot); kitchen fridge moved right so it no longer covers the left lantern; bathroom tub now in the
middle of the floor (the alcove stays empty); room exits are more generous: in open rooms a tap or held finger within 80 px of
the floor edge (and Lara within 80 px of it) leads through, the exit signs have a bigger tap area, doorways can be tapped
36 px outside the painted door. Park (not open yet) keeps the strict edge. All in `data/rooms.js` + `scenes/roomExits.js`.
Tested: 412x880 headless: all four rooms at full view; tap near the right edge took her bedroom → lounge and kitchen → bathroom;
no console errors.
Art needed: none

## 2026-12-20 · Claude · Session D: Session C art processed + furniture consistency check
Did: sliced Astra's 11 approved sheets (alpha haze + stray islands cleared, trimmed, WebP; sources removed from the inbox).
1) Bathroom + lounge now use the new shell pairs (day windows finally show day). Bathroom: tub stands in the tiled alcove,
floor in front walkable. Lounge: TV + paw sofa along the back wall, plush display in the right corner, moon card binder
leaning on the sofa (replaces the recipe-book placeholder), right edge → kitchen. New slots `sofa`, `tv`; pink-lilac rose
bookcase = 2nd plush display style (a pad per board, two on the bottom). Save v11 (binder pick moved, new pieces owned).
Old living/bathroom paintings archived in docs/reference/art_sources/old_rooms. 2) Bath: sponge scrubs, the shower nozzle
sprays the rinse (hold step `tool`), the room tub fills with foam for a bath and drains after (`tub_foam` = the empty tub
with painted foam, so nothing jumps). Cooking: rose pot simmers the stew, cake tin fills/bakes, moon cake gets iced, steam
(`fx/steam`, 8×96, rises from its base) over the pot/tin and the lit stove. 3) Market, fridge, food menu, Journal use the
new food + dish pictures. 4) Dock + tap ring show the picture icons (`ui/icon.js`; Cards/Potty stay "soon", Wake stays ☀️).
5) Journal: tiled paper page, cover in its title and on the top-bar button. Fixed: `assets.ensure` now waits for pictures
another scene is already loading (was a duplicate-texture console error with steam).
Consistency check: new props sat next to the bedroom pieces had a much darker plum outline (edge brightness 82-133 vs
165-185); softened toward the bedroom's rosy-brown line. Still cooler lilac + smoother shading: listed in ART_WISHLIST.
Tested: 412x880 headless, before/after: bathroom + lounge at day, dusk crossfade, night (lantern glows line up with the new
night lanterns, tint correction fine); both plush styles with plushies; Decorate in the lounge; bath steps (sponge, nozzle,
foam → empty tub); stew + cake steps (pot, tin, steam, room stove steam); Market, snacks/drinks, food menu; dock in all 4
rooms; tap ring; Journal profile + collection. v10 → v11 save migration checked. Offline play build test passed. No
console errors.
Open: play build is 32.2 MiB (base64), right at the Claude-artifact limit: prune unused art (old town/park rooms, unused
furniture like `living_*`) before the next artifact refresh. Lounge sofa/TV are looks-only for now.
For Astra: optional regeneration list + bathroom decor + Wake icon in docs/ART_WISHLIST.md ("Session D").
Art needed: optional only (style-matched redo of sofa/TV/tub/bookcase/binder, bathroom decor, Wake icon).

## 2026-12-20 · Astra · Approved Session C production art
Did: recreated the owner's approved bundle as 11 source PNGs in `assets/incoming/session_c_art/`: separate bathroom and lounge day/night shells (native 887×887), 4 lounge pieces including the approved pink-lilac shelf and moon-clasp card binder, 5 bath/cooking props, 8 steam/sizzle frame candidates, 11 Market/drink icons, 4 meals, 16 dock/ring icons, Journal cover and paper. All five requested tiers addressed; 4 backgrounds + 50 sprite/FX elements. No private concept experiments, labels or game/UI logic changes.
Tested: visually reviewed rendered sheets, confirmed counts, dimensions, RGBA on all seven sprite sheets, room crops and exact Git blob hashes for all 11 PNGs. No runtime phone test (source-art session only).
Open: clean residual alpha halos on several sheets, trim/scale, align empty tub and steam frames, tune shelf pad positions and day/night light/crossfade; room pairs closely match but are not pixel-identical and are 887px native, not 1024. The night lamps appear in night art. Source art staged, not processed.
For Claude: complete item-by-item layout and suggested data IDs in session_c_art/README.md. Use only these approved designs for this batch, preserve original functional dock/ring/Journal. Process source files before adding runtime WebP and regenerating manifest.
Art needed: none for the approved Session C bundle.

## 2026-12-20 · Claude · Session C: UI pass + fixes
Did: 1) Lighting: the "only light" fix is in place (index.html meta + style.css). Night rooms were darkened twice (night art + full tint), so rugs and props looked like glowing patches; `roomBackdrop.js` now measures how dark the night art is and only tints the rest; lantern glows sit under props; lit lamp gives a warm light. 2) Furniture re-spaced in `rooms.js`/`furniture.js` (smaller dens, kitchen stool off the table, fridge off the door); owner feedback: basket back in the front-left corner, lamp back-left by the shelf. 3) Plush display moved to the lounge (save migration moves the pick), new card-binder slot there with a placeholder picture ("cards coming soon"). 4) Zoom is a slider 50–100% (save v10 turns old Close/Normal/Wide into numbers). 5) DESIGN §12: slim top bar (face with mood ring → needs card, low-need rings, sun/moon + time, coins, 📖 Journal with "!" instead of the bell), need bubble by Lara (tap = needs card), one 5-slot dock (Home, 3 per zone from `data/zoneDocks.js`, Map) that fades while steering, tap Lara = ring of pet/cuddle/treat/talk (`data/ring.js`), Journal book (`data/journal.js`: profile, diary, skills/friends/quests "soon", collection, settings). Hold furniture = Decorate on that slot. The 💬 and fullscreen floating buttons are gone (talk is in the ring). 6) Minigames: "Ready? Go!" is one slim line in the title row; praise is smaller, quicker, pops above the finger or Lara's head and steps around targets (`avoid()` per mechanic); combo sits on the frame corner.
Tested: 412x880 headless screenshots before/after for every step: all 4 rooms at dawn, day, dusk, night and both crossfades; layout debug views; save migrations v8→v10; dock in each room; ring, cuddle, treat; Journal pages; steering fade; practice, pancakes and brushing minigames. No console errors. Play build rebuilt and its test passed.
Open: I added the Journal as a 📖 button in the top bar (the bell's place) since §12 needs somewhere for the "!". Lounge and bathroom "day" pictures show a night window (art). Card binder is a placeholder picture.
For Astra: art list below + docs/ART_WISHLIST.md "Session C".
Art needed: lounge + bathroom shells (day/night pairs, empty), card binder sprite, optional dock/ring icons.

## 2026-12-20 · Claude · Praise as pop-up words, no bubbles
Did: owner asked to drop the bubble border and use text that pops. `src/minigames/feedback.js`: praise, Ready?/Go! and combo are now big chunky rounded words in tier colours with a plum edge and soft shadow (no bubble images). Removed the `heroChance` setting; moved the 22 unused bubble images (praise_*, fb_combo/go/ready/perfect/good_girl*) to docs/reference/art_sources/praise_bubbles; manifest regenerated (450 images). Result card, stars and ribbons unchanged.
Tested: 412x880 headless: practice minigame runs with no errors; Go! and praise words render and pop. Placement still to be tuned in Session C.
Art needed: none (batch 3 bubbles no longer needed)

## 2026-12-20 · Claude · Lighting bug: stop phone forcing dark mode
Did: owner's screenshots show the same room once dark (dark HUD/bar/sky strip, dim room) and once light. The dark one matches a phone's forced dark mode on web pages. Added `color-scheme: only light` (meta tag in index.html + :root in style.css) so browsers don't darken the game. Could not reproduce forced dark in headless Chrome, so owner must confirm on the phone.
Open: if it still looks dark, tell Claude which browser/app opens the game (Chrome, Samsung Internet, file viewer).
Art needed: none

## 2026-12-20 · Claude · Owner decisions: UI plan, cards, lounge collection
Did: DESIGN §12 rewritten (slim top bar, zone dock, tap-Lara ring, Journal book, zoom slider, call-out placement); §8 now card collecting + card battles (companion hatching scrapped); lounge = collection area (plush dolls + card binder). BOARD "Session C" task, wishlist and MINIGAMES updated.
Open: owner reports furniture spacing is off, a weird lighting bug across the whole house, and Ready/Go + praise bubbles badly placed (Session C). Card rules need their own design session.
Art needed: lounge shell + display pieces (wishlist); card art much later

## 2026-12-20 · Claude · Session B: care loop in the house
Did: (1) processed the art inbox (kitchen shells, fridge open/closed, stove off/lit, table, stool, 3 lamps with on/off, 3 bedroom wall art, 12 care items, trot + tug poses); bedroom got lamp (lights at dusk, tap to switch) and wall art slots. (2) Shared minigame engine `src/minigames/` (tip card + ghost hand, Ready/Go, praise bubbles from `praise.js`, combo, Perfect/Great/Good/Almost → 1-3 stars, Skip/Retry, no game over) with 5 mechanics (ring, stir, rub, hold, trace); every minigame is data in `data/minigames.js`. (3) Room exits: doors and floor edges lead bedroom ↔ lounge ↔ kitchen ↔ bathroom with a slide (two Room scenes, no flash), Map sheet, front door says the park opens soon. (4) Kitchen shell + slots (fridge, stove, table, stool, mat): fridge = stock + Market, stove/table = food menu with "Buy & cook", 4 recipes with 3-5 step cooking games, meals always fill hunger, stars add fun/love/coins. `data/economy.js` holds all prices and rewards; morning coins 40 per game day. (5) Bowls fill to 50%, show empty, refill after 2 game hours; Lara eats/drinks there (also on her own); a card sends Daddy to the kitchen; fridge drinks fill thirst. (6) Bath at the bathroom tub (scrub, rinse, towel, shake) + brushing; Care button opens a Care menu. Save v8.
Tested: 412x880 headless Chrome screenshots of every step: practice + all cooking/bath/brush games played through, kitchen menus, bowls eat/drink/empty/refill, kitchen prompt trip, room slides + map + park door, save migrations; no console errors.
Open: dish/ingredient pictures are emoji or borrowed art; lounge and bathroom are old paintings without slots (bathroom has only the tub); potty shows "soon"; recipe/reward numbers are first guesses for playtesting; headless timing runs slow so minigame feel needs a phone check.
For Astra: art requests are in docs/ART_WISHLIST.md (food icons + dish pictures, bath sponge/shower/empty tub, bathroom + lounge shells).
Art needed: food + drink icons (11), dish pictures (4), bath sponge, shower head, empty tub, bathroom shell day/night, lounge shell day/night + sofa/TV.

## 2026-12-19 · Claude · All beds + plush shelf installed
Did: processed Astra's bedroom refresh. Ten beds are now styles in the bed slot (Decorate): the 3 angled dens (rose cage, cream canopy, moon nest, replacing the old pictures), the fairy floral crate, and the 6 cute round beds (rosebud, cloud, bunny, strawberry, seashell, teddy), each trimmed, cleaned of faint fringe pixels and converted to WebP. Owner said to add all of them. The code `yaw` trick and `propTurn.js` are deleted (the art is drawn at an angle now). The plush shelf art replaces the cushion pads: new slot `plush_shelf` (`furniture.js` `pads` = where each plush sits, `plushShelf.js`). Save v5 gives everything owned while testing.
Tested: 412x880: room with the shelf and plushes; all ten beds with Lara lying in each; no console errors.
Open: sleep spots (`sleep` in furniture.js) are tuned by eye; the crate door/bars are drawn over her; closed-eye pose sheets are not used (the lid blink covers it, they stay in the inbox); beds' unlock prices/quests are placeholders (all owned for testing).
For Astra: nothing needed. If you want other poses to blink, the lid method only needs eye spots in `EYES` (data/lara.js).
Art needed: none.

## 2026-12-19 · Astra · Decorated floral crate
Did: recreated the owner's photographed pink puppy crate in the soft pastel bed style, with rose-gold grille, matching open door, cushion, blanket, flowers, fairy lights, bow, small bunny and attached supplies. Staged the preferred source in the bedroom art inbox.
Tested: visually reviewed artwork, checked alpha and Git blob hash against the PNG. No game code changed or phone test performed.
Open: cleanup tinted regions between open door wires and edge halo; fit actual Lara pose and separate foreground/back layers as needed.
For Claude: use crate body height around 2× Lara, not whole-door width for scale; see bedroom refresh README.
Art needed: none.

## 2026-12-19 · Astra · Cuter bedroom beds
Did: staged both additional cute bed concept sheets in `assets/incoming/bedroom_refresh/`: rosebud, cloud/moon and bunny; strawberry shortcake, lavender seashell and teddy bear. Six new alternatives, three per sheet; the earlier angled beds, five-pad plush shelf and blink candidates remain in the inbox.
Tested: visually reviewed the latest concept sheet and checked both Git blob hashes against local source PNGs. Art-only upload; no runtime changes or phone test.
Open: trim and clean transparent fringes; these beds need selection, slicing, WebP conversion, placement and sleep pose/anchor checks.
For Claude: latest set is the strawberry/seashell/teddy trio. Preserve the alternatives, select the final three rather than packaging all nine by default, and see the bedroom refresh README.
Art needed: none for this batch.

## 2026-12-19 · Astra · Bedroom angle, plush display and blink art
Did: generated 5 transparent source PNGs containing 3 revised three-quarter beds, 1 empty five-pad plush display shelf, 8 closed-eye canonical pose candidates and 2 closed-eye toy-play pose candidates. Uploaded to `assets/incoming/bedroom_refresh/` with layout and integration notes. Owner requested production and upload only, no Git verification this time.
Tested: visually reviewed the generated sheets; skipped repository verification and runtime tests at owner's request. Source images are not integrated yet.
For Claude: these are replacements for the current three bed sprites (reduce display scale modestly, target ~2× Lara, compare existing anchors), and the plush display replaces the reused cushion. The eye edits are generated, not guaranteed frame-registered; align to originals and use eyes-only overlays where needed to prevent body jumping. Full notes in the folder README. Keep old beds until the new ones are installed successfully.
Art needed: none for this batch.

## 2026-12-19 · Claude · Owner feedback: bedroom layout, blink, talk box, plushies, aimed fetch
Did: (1) Toy basket moved to the bottom-left corner (smaller, size 0.8); bed smaller (1.9× Lara) and turned at an angle: `yaw` in `furniture.js`, drawn by `scenes/propTurn.js` (columns redrawn in perspective). (2) Blink: the old swap to a different drawing is gone; soft closed-eye lids over her own picture (`actors/laraBlink.js`, eye spots `EYES` in `data/lara.js`, idle only so far); the unused `blink` pose was removed. (3) Talk to Lara: 💬 button above the bar opens a box; `data/commands.js` holds phrases ("it's time for a nap", "nappy time", "I'm 'eepy"… plus wake / come / play / sit / praise), `actors/listen.js` acts on them; a nap Daddy asks for lasts at least 45 game minutes (`SLEEP.minNap`). (4) Plush corner: `scenes/plushShelf.js` + `plushSpots` in `rooms.js`; five plushies from the old visitor art (`toys.js`, `plush: true`, `spot`, `quest`), all owned while testing; she plays with them like any toy (fetch, tug, on her own) and they hop back to their pad. Save v4 adds them. (5) Fetch: she waits holding the toy; HOLD the floor to aim a dotted arch with a landing ring, LET GO to throw (`actors/aimArc.js`, `aim*` in `toyPlay.js`); too long holding or waiting and she nags (`SPEECH.holding` / `waiting`), after 30 s she puts the toy down.
Tested: 412x880 headless screenshots: room, blink open/closed, talk box → she walked to the den and slept, aimed throw → dotted arch → she fetched and brought it back, toy sheet with plushies, v3 save migrates to v4. No console errors.
Open: the bed is a flat front picture turned in code, so it is close but not a drawn 3/4 view; only the idle pose blinks; plush spots are not tied to real quests yet; plush pads reuse the existing cushion art; talk box matches keywords only (no voice).
For Astra: angled bed art + a plush shelf/pads would replace the code tricks (see ART_WISHLIST). Everything stays data-driven: more phrases = lines in `commands.js`.
Art needed: bed drawn in 3/4 view (3 styles), plush pads/shelf, eyes-open poses with matching closed-eye versions (optional).

## 2026-12-19 · Astra · Session B requested art batch
Did: generated seven correctly named PNGs in `assets/incoming/`: matching square 1254×1254 empty kitchen day/night shells (cream/sage/butter accent, left doorway, rear window), table and stool plus fridge closed/open and stove off/lit, 12 Light Lara care items (3 grooming tools, 3 shampoos, 3 towels, 3 collars), 3 bedroom lamps with lit/unlit variants, moon/rose/paw bedroom wall art, and two candidate toy-play Lara poses using actual existing character sprites as references. 29 separate sprite objects/states in five sheets plus the two backgrounds. The mislabeled care reference was identified; created a clean replacement without dark items or duplicates of existing bowls/toys/beds. Updated wishlist, board, inbox layout and handoff. No runtime files changed.
Tested: inspected all the rendered artwork, confirmed day/night dimensions and corresponding room composition, alpha channels for five sheets, connected-component counts matching intended objects (6+12+6+3+2), and verified all seven Git blob hashes against local PNGs. In-game placement and pose anchor tests await Claude.
Open: generated day/night shell and state pairs are close rather than strictly pixel-identical, fridge body needs a fixed anchor as door changes width, lamp glow/haze may need alpha cleanup, collars may need fitting assets, tug pose is a braced crouch rather than exact backward lean. Preserve source files until processing verified.
For Claude: filenames and visual contents are verified (no prior mislabel issue); full sheet layouts and scaling/anchor notes in assets/incoming/README.md. Use these for Session B. Replace older wide kitchen only when slots are ready. Keep kitchen wall art separate from bedroom art. Two optional poses are mouth-open for attaching any toy, not baked-in toys. No need for more requested art before Session B.
Art needed: remaining Market/meal/cooking/bathroom art per ART_WISHLIST when implementation needs it.

## 2026-12-19 · Claude · Session A: feel + bedroom remake
Did: (1) Camera shows ~70% of the room, only glides when Lara nears a screen edge, Zoom setting Close / Normal / Wide (`data/camera.js`, `roomCamera.js`). (2) Touch: tap floor = walk, hold = she follows the finger, tap Lara = happy hop, stroke = petting; drag-to-look removed (`roomInput.js`). (3) Lara 20% smaller + "Lara size" slider in Settings; she sits in the room: softer plum outline, the room's light tint, soft contact shadow, warm rim light (`laraLook.js`, `LOOK` in `data/lara.js`). (4) Processed the whole inbox: bedroom shell pair, all bedroom pieces, empty bowls, kitchen mats/wall art/props, fx, need icons and the lavender feedback kit (manifest 429 images). (5) Rooms are an empty shell + furniture slots (`data/rooms.js`, `data/furniture.js`, `systems/decor.js`, `roomProps.js`, `roomBackdrop.js`); bedroom rebuilt with bed, carpet, food bowl, water bowl, toy basket, 3 styles each, swapped live from the new Decorate screen (bar button replaced Train), all unlocked for testing; carpets flattened to the floor. (6) Toy basket: Lara fetches her favourite toy on her own and pounces on it; tapping the basket or Play opens the toy sheet with fetch (tap a toy on the floor to throw again) and tug (swipe back and forth) (`data/toys.js`, `actors/toyPlay.js`, `ui/toys.js`). (7) Home button first on the bar; the bar now floats above sheets. Also fixed Boot staying active (Astra's note). Save v3 (Lara moved onto the new floor; decor picks, toys, toy love).
Tested: every step at 412x880 in headless Chrome with screenshots, no console errors; v2 save migrates; offline play build builds and passes its test. Headless runs ~17 fps so things look 3x slower there; not a bug.
Open: bed shown at 2.4x Lara (lilac 2.2x), because 2.5x poked past the wall. Room exits / edge slide wait for a second room. Unlock sources (shop/friends) are data only. Bowls tap shows "arrives in the Care update"; the bed tap shows a hint.
For Astra: the inbox files were mislabeled (park inside `sheet_den_crate.png`, crates inside `sheet_fx_icons.png`, fx inside `sheet_items_care_toys.png`, pixel bedroom inside `park_pixel_night.png`, pose sheet inside `bedroom_pixel_day.png`); all filed by what they show (see `assets/incoming/README.md`). The care items sheet never arrived. Old bedroom art (`rooms/bedroom_day/night/full_night`, `furniture/den0-3`) is no longer used.
Art needed: square kitchen shell day+night, kitchen table/fridge/stove, re-upload of the care items sheet, bedroom lamp x3, bedroom wall art x3, optional toy-carry/tug poses (all in ART_WISHLIST).

## 2026-12-19 · Astra · Owner-approved lavender feedback refresh
Did: owner preferred the new more feminine purple Good girl! popup and asked to recolour the whole feedback set. Recoloured all 44 existing minigame feedback/UI pieces across the five original atlas filenames in `assets/incoming/minigame_feedback/` to pearl-lavender and lilac, pale pink roses, cream lace, restrained champagne gold accents and violet lettering. Added the exact standalone approved `good_girl_hero.png`. Kept all five superseded original sheets, unmodified, in `docs/reference/art_sources/minigame_feedback_v1/` so they do not get packaged as live assets. Updated feedback-specific art guide, wishlist, minigame art notes and inbox.
Tested: visually inspected all six new PNGs against night indigo, checked RGBA dimensions and original atlas layouts/counts (12+8+9+9+6), confirmed the words, 1/2/3 star counts and meaningful heat colours, and verified upload hashes for six new PNGs. No runtime/gameplay changes, no phone placement test yet.
Open: new sheets remain source art; Claude to process, clean slight residual alpha haze in mechanics UI, convert to WebP and check readability and placement at phone size. Palette tiers are intentionally subtle; make rating text clear. Owner also asked about day/night in-game notification animation and game size. Added a low-cost code animation proposal in IDEAS.md for owner's decision; no extra animated image assets needed.
For Claude: refresh main before processing the feedback kit. Do not process the superseded pink atlases, or install both sets. If older variants were already processed locally, replace with new versions and regenerate manifest normally. Use the exact standalone hero as the preferred Good girl! popup and the blank bubbles with dynamic praise. Leave other room decor and Lara unchanged.
Art needed: existing wishlist items; no extra day/night notification images necessary if the animation idea is approved.

## 2026-12-19 · Astra · Art batch 3: feedback kit and bowl states
Did: generated 56 original Light Lara art pieces in seven sheets using ART_GUIDE, the owner's earlier art kit, MINIGAMES.md and matching game refs. Five source atlases (44 minigame feedback/UI pieces) are in `assets/incoming/minigame_feedback/`; six individually cropped empty food/water bowl sprites in `assets/incoming/bedroom_decor/` and six kitchen mats/wall art sprites in `assets/incoming/kitchen_decor/`. Palette follows the room/UI refs, with cream/sage/butter kitchen accents. Updated board, wishlist and art inbox with the full atlas layout and caveats. Used the repo feedback spec because the separate owner's art batch 3 document was not found in the accessible files.
Tested: visually inspected all seven sheets and individual cropped bowl/kitchen sprites on a pink background, checked RGBA channels, exact bowl crop sizes against filled versions, counted content and verified all 17 Git blob hashes. No gameplay or manifest changes.
Open: these are source art, not yet installed in the playable build. Bowl exterior/alignment is close rather than pixel-identical. Some UI interiors are tinted, not fully hollow; use decorative skins with live game-drawn progress/score/hit windows. UI sheets need careful individual slicing (not a blind equal grid), conversion and phone-size review. 
For Claude: the exact atlas layouts and cropping notes are in the inbox README. All requested feedback art exists; use dynamic praise text on twelve blank shapes and optional hero art. Empty bowls are matching-size partners for the filled ones, use common anchors. Kitchen decoration sprites are already separate. Cooking-step icons are NOT substitutes for standalone cooking props.
Art needed: remaining house assets (kitchen shell and interactive props, food ingredients/plates/snacks, cooking props/fx, bath and lounge) and later park/zone art per wishlist.

## 2026-12-19 · Claude · Repo review + minigame design
Did: reviewed repo after Astra's work (build Action, bedroom shell, 21 decor sprites: all fine). Moved 3 unused 1.2k source atlases (~8 MB) from assets/items to docs/reference/art_sources, so the phone build gets smaller; manifest regenerated (271 images, none missing). Fixed stale TEAM.md "where to play", removed a duplicate BOARD line, added empty-bowl + feedback-kit art to the wishlist. New docs/MINIGAMES.md (researched mechanics, shared engine, rating, feedback kit) + DESIGN §4.9 + BOARD task.
Tested: manifest check, no code changed.
For Astra: when you make art from the wishlist, the feedback kit prompts are in the owner's "art batch 3" doc.
Art needed: feedback kit, empty bowls (see wishlist)

## 2026-12-19 · Claude · Skills, cups, zones, combat plan
Did: DESIGN rewritten: §5 skills (commands + Jump/Agility/Track/Dig/Swim/Performance, trained OUTSIDE in the park, tier gates via cups), §5.3 obstacle gates, §6.2 zone chain + dig spots + villager homes with teleport + friend quests + encounters, §8 combat (water/fire/grass triangle, light/dark, Gojo teaches Moon Energy, lounge incubator), §13 economy numbers (tunable), camera zoom (§4.0), lounge = cosy + incubator (owner yes). Board + wishlist updated.
Open: Moon Energy vs summoned companion; original game's route logic must be read before building park/town travel.
Art needed: park/zone/combat art listed under Later in ART_WISHLIST; house art still comes first

## 2026-12-19 · Astra · Complete bedroom decor and toy art
Did: Generated five coordinated painted Light Lara sprite sheets from the art guide, bedroom shell, pose and painted prop references: three dens, three carpets, three filled food bowls, three filled water bowls, three toy baskets, six individual toys (ball, rope, bunny, duck, star, plush bear). Cropped into 21 named transparent PNGs in `assets/incoming/bedroom_decor/`; all original artworks use the blush/cream/lilac palette, soft outlines, roses, moons, bows and paws. Updated inbox, wishlist and board. Live art, manifest and gameplay unchanged.
Tested: visually inspected a contact sheet of every cropped object against a pink background, checked dimensions and RGBA channels, and verified all 21 uploaded Git blob hashes against local PNGs. These are source sprites; no in-game placement test yet.
Open: bowl sprites show filled states, so empty/partial states may need additional art or overlays. Cage is a newly generated candidate, not an exact reproduction of original den3; check size and placement during integration.
For Claude: all 21 objects are separate and do not need sheet slicing; convert/resize, file under assets groups, regenerate the manifest, and wire bedroom slots with the day/night shells once ready. Follow inbox handoff and DESIGN §10.1; carpets should be flattened to floor perspective and all props scaled relative to Lara. No active art replaced.
Art needed: kitchen mat x3, wall art x3, kitchen/food/cooking/bathroom and remaining wishlist art; no additional bedroom decor variants needed unless integration reveals issues.

## 2026-12-19 · Astra · Bedroom shell artwork
Did: Claimed bedroom shell artwork subtask after owner asked to follow Claude's art prompts. Used ART_GUIDE and DESIGN §10.1, the owner's furnished bedroom, Lara pose sheet and painted prop reference; generated matching empty painted bedroom backgrounds (night first, then day lighting edit). Uploaded `assets/incoming/bedroom_shell_night.png` and `bedroom_shell_day.png` (1254×1254), updated inbox & wishlist. Kept door, window, lanterns, built-in shelf/flowers, pink floor and fixed moon/rose decoration; removed loose bed/den, rug, bowls, basket and toys. Live art, manifest and gameplay unchanged.
Tested: visually inspected both generated images and verified matching dimensions, PNG format and Git blob checksums. They are close composition matches, not guaranteed pixel-identical; check crossfade placement when integrating. No gameplay changes, so no new game test needed.
For Claude: room-shell pair is in the inbox. Convert/resize together, generate manifest normally, and use with furniture slots once their sprites are ready. Do not replace active bedroom now or Lara will lose the baked-in furniture. Original seven inbox images still await processing.
Art needed: bedroom den/bed (3 variants, thin room-colored outlines, sized about 2.5× Lara), rug x3, food bowl x3, water bowl x3, toy basket x3, toys sheet and remaining wishlist assets for the care loop.

## 2026-12-19 · Astra · Offline phone play build
Did: Claimed and completed the play-build task. Added `tools/build_play.mjs`, `tools/test_play_build.mjs` and `.github/workflows/play-build.yml`. Game-changing pushes to main now build, test and update the [play-build release](https://github.com/maxsteelisjust-a11y/rasing-lara/releases/tag/play-build). The generated HTML stays out of Git (`dist/` ignored). First release contains 274 embedded assets, about 35 MiB. No gameplay or source art changed.
Tested: Verified 306 source/asset files against Git blob hashes; built the real game and inspected a 412×880 offline Chrome screenshot, checked bedroom/HUD/portrait, no external asset requests or console errors, save + reload. GitHub Actions run 50529722385 passed all steps and uploaded `RaisingLara.html`.
Open: Actual Samsung Files/Chrome opening and local-file save persistence across downloaded replacements still need a phone check. The repo is public, so the release is public too (not an app-store publication).
For Claude: The existing scene manager returns Boot from `scenes.current()` when both Boot and Room remain active. Reproduced on the original served game as well as the bundled build; the test checks Room directly. Consider fixing this separately before room transitions.
Art needed: none for this task.

## 2026-12-19 · Claude · House flow + rooms' purposes
Did: DESIGN §4.8 written: room purposes, bowls 50%, kitchen full restore, fridge Market, stove/table food menu, cooking minigame, Home button, hold-to-walk, 3 variants per slot + unlock sources. Lounge proposed (IDEAS). Board + wishlist updated.
Open: owner to confirm the lounge idea.
Art needed: variants x3, food icons, cooking props; see ART_WISHLIST

## 2026-12-19 · Claude · Outline rule + rug scaling
Did: ART_GUIDE now says furniture (even interactive) uses the room's thin soft outline; only Lara/visitors get the thick plum one. Rug slot scales (DESIGN §10.1). Den redo added to ART_WISHLIST, rug task to BOARD.
Art needed: den redo with thin outline; see ART_WISHLIST

## 2026-12-19 · Claude · Owner wish: customisable bedroom + kitchen
Did: recorded the decision in DESIGN §10.1 (rooms = empty shell + swappable furniture slots; props blend with room
light/outline; colour script per room; toy basket pulls toys and opens fetch; kitchen table/fridge/stove interactive).
Added 3 tasks to BOARD "Next" and the new art list to ART_WISHLIST.
Open: owner must make the bedroom shell + props art before the remake; until then placeholders.
Art needed: see top of docs/ART_WISHLIST.md

## 2026-12-19 · Claude · Repo check + helper notes
Did: proofread the team setup (consistent with CLAUDE.md and DESIGN.md). Found `manifest.js` had no generator:
added `tools/make_manifest.py` (output verified identical to the current manifest). Added practical notes for
ChatGPT/Codex helpers to `AGENTS.md` and a "Saving usage" section to `docs/TEAM.md`.
Tested: all 274 manifest images exist, no broken imports, no file over 400 lines, game loads at 412x880
with no errors (only harmless headless GPU warnings).
Open: owner has not yet chosen who builds the next feature (see BOARD "Now"). Bedroom "day" art still
shows a night window; Lara still too big/bold.
For Astra: read the new notes at the bottom of AGENTS.md first. Please don't edit `manifest.js` by hand.
Art needed: none new (see `docs/ART_WISHLIST.md`)

## 2026-12-19 · Claude · Team setup
Did: wrote `docs/TEAM.md` (how we work together), `docs/BOARD.md` (tasks), `docs/IDEAS.md`,
this log, and `AGENTS.md` (pointer for any helper). Rule 13 in CLAUDE.md points every session here.
For Astra: welcome! Start with TEAM.md. The "Now" list on the board is the owner's latest wishes on top
of step 1. Claim one before you start so we don't both edit the same files. Good first picks that
don't clash with code work: the art inbox, the play-build Action, or content tables.
Art needed: none

## 2026-12-19 · Claude · Owner design notes + art inbox
Did: recorded owner decisions in DESIGN.md: tap/hold-to-move (no drag-to-look), room-edge
transitions, autonomy stays on, fitting room, build order (house → park → garden → town → trails),
Lara too bold/too big fix, cooking minigames, visitor dialogue look, one-file play builds.
Added ART_GUIDE.md, the art inbox `assets/incoming/` (7 images, not processed yet),
`docs/reference/` and `docs/ART_WISHLIST.md`. Rule 12: "Art needed" at the end of replies.
Open: none of these decisions are built yet (see BOARD "Now").

## 2026-12-19 · Claude · Roadmap step 1: Foundation
Did: Lara rig with 25 poses + accessories pinned per pose (`src/actors/Lara.js`, anchors in
`src/data/lara.js`); behaviour brain (`src/actors/brain.js`, behaviours in `src/data/behaviours.js`);
needs with moods/conditions (`src/systems/needs.js`, `src/data/needs.js`); save v2 with migration
from v1, backup, autosave, offline catch-up (`src/core/save.js`); clock phases + bedtime
(`src/core/clock.js`, `src/data/sky.js`); scene manager, Boot + data-driven Room scene with den,
lantern glow, edge fill; HUD v2, bell, dress-up, settings, full screen (`src/ui/`).
Dark collars (collar0–11) left out of the game; charms hang from the collar when one is worn.
Dev tool `tools/rig.html` shows every pose wearing accessories, to tune anchors.
Tested: headless Chrome at 412×880; save reload, 3 h away, v1 save, broken save, full fast-forward day.
Open: drag-to-look exists but the owner later chose tap-to-move instead (to replace).
Lara size/outline not yet adjusted. Bedroom "day" art actually shows a night window.

## 2026-12-19 · Claude · Session 1: rebuild
Did: removed dark assets; split the old 60 MB file into 270+ named images + `assets/manifest.js`;
wrote DESIGN.md and WORKFLOW.md; Phaser skeleton with bedroom and needs HUD.
