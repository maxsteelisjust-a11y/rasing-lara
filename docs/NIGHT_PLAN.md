# Night plan (owner approved, 24 Dec 2026)
One chat works through this file, one part at a time. **Re-read the rules and the next part from this file before starting each part.** Tick a part and write its commit next to it when it is on main.

## Rules
- The owner is asleep. Don't stop to ask: pick the sensible option, note it under "Decisions" at the bottom, carry on. You may fix, commit, push and publish without an OK.
- Pull first. If the house visits (REFINE_PLAN section 4) are not finished on main, stop and say so: another chat is still working.
- Before any change, mark the version with a git tag `before-bedtime`. If tags cannot be pushed, write the commit id under "Decisions".
- One part at a time, straight to main, in small commits, only when its own tests and the content check pass. Pull before every push. Never force-push or rewrite history.
- main must always work. If a part goes wrong, revert it with a new commit, note why, go on to the next.
- Old saves keep working. Nobody loses coins, items, hearts, quests or places.
- Leave these alone, they have their own turn: where cards come from, packs and battle prizes (REFINE_PLAN §8), tracking, and the locked meadow path in the park (it goes with tracking; Gojo's first meeting depends on it).
- No new art, no sound yet. Don't change stories, characters or the look of rooms beyond what is written here. Bigger ideas go in docs/IDEAS.md.
- Test at 360x820 first, then 412x880. Keep effects light for the Blackview Wave 10.
- During a part, run only the tests it touches. The full round is in the two checks.

## Run 1: make it work well
### [x] 1. Moving between rooms
Rooms get stuck, mostly when a second move starts before the first is done (src/core/scenes.js). Lounge then back to bedroom 100 ms later leaves no active room. Two quick Map taps can leave state.place and the room on screen different.
- Load the next room fully before the old one stops responding. If it takes a moment, show a small soft loading sign, never a frozen screen.
- One move at a time. A tap during a move waits, and only the last tap counts. The saved place and the room on screen always match, and a failed move recovers by itself.
- Check every exit both ways, plus Map and Home, on slow and fast loading: house, park, town, bakery, Noodle Bar, circus, friends' places, mountain. Town into the bakery failed in one quick check: find out if that is real.
- Coming back from the circus takes four screens. Make each quicker, and add a one-tap way back to the park from the Stage, Tent Gate and Lantern Lane.
- Add an automatic test for quick double moves and for every exit.

### [x] 2. Day and night
It feels dark all the time. Light fades from 17:30 to 08:00 (src/data/sky.js), and time runs on while Daddy is away (src/core/save.js).
- Bright from about 07:00 to 19:00, a pretty sunset until about 20:30, a soft sunrise from about 06:00. Night is cosy and easy to see in, never gloomy.
- In real playing time about three quarters is light: night hours pass quicker, day hours slower, a whole day takes about as long as now.
- After a long time away Daddy comes back to a morning or daytime. Never skip more than one day, never harm Lara, never miss a quest, shift or event because of it.
- At bedtime offer "Sleep until morning", if there is no button for it yet.
- Fix every opening hour, meal, shift, event, Lara's daily rhythm and test that depends on the old times.

### [x] 3. Tidy the bedroom and park
- Bedroom: remove the glowing arch line at the exit to the lounge (`mark: true` in data/rooms.js), and its code if nothing else uses it. Keep the Lounge sign.
- Bedroom: remove the loose wall hanging (moon plates) and the bedroom's wall art spot. Give back the coins for bought pieces that can't be used anywhere else.
- Bedroom spacing: the bed is the main piece, the middle is clear, and bowls, basket and lamp each have their own space at the edges.
- Park: training mat, hurdle, cones and Mahito's burrow are bundled together on the right while the rest is empty. Make clear areas: training with room around it, the burrow by itself near the trees, an open middle for Lara, clear paths to every exit.
- Move everything tied to those spots: quests, scenes, digs, ducks, picnic, Lara's favourite places.

### [x] 4. Friends with a daily life
Their own places feel empty: the owner never finds them there. First find out why, then fix the real cause.
- Every friend has a simple daily timetable in data: their own place, the park, town, away. It varies a little from day to day and fits each one. The Grinch still avoids town and get-togethers.
- Each friend with a place is there for a good, regular part of every day, including daytime. Pomni and Jax are at the circus by day too.
- In the park and town they wander: a slow walk, a stop, a look round, a short word with each other or Lara. No sliding, no walking through things, at most three wandering in one place.
- A friend is only ever in one place. House visits, bakery and Noodle Bar guests, movie night, picnic, scenes and Christmas follow the same timetable.
- Every quest stays possible every day. A friend with something to ask or finish is easy to find.
- The Map shows a small face for each met friend where they are now. If nobody is home, a note on their door says where they went and when they are back.
- Test 30 game days: everyone findable daily, nobody in two places, no person, prop, sign or dig spot overlapping.

### [x] 5. Fewer help prompts
- In every minigame each type of help card shows only the first two times, then play starts straight away. Between steps no card and no "Ready? Go!", just the step's name for a moment.
- Help comes back once if Daddy does badly at that type twice in a row. "Show help again" in Settings.
- Old saves that have played plenty start with help off. Other repeating hints around the game also stop once used a few times.

### [x] 6. Card battles: choose your first hand
- Only at the start of a battle and only for Daddy: he sees his starting hand before the first turn. Tap marks a card, tap again unmarks it. One button swaps the marked cards, or says "Keep all" if none are marked.
- Marked cards go back into the deck, it is shuffled, he draws the same number. Once per battle. The opponent never does this. Not in Gojo's card lesson.
- Run the duel tests. Each opponent stays about as hard as now.

### [x] 7. Check 1
Run every test, the content check and the old-save test. Play by tapping: a new game for 5 days, and a late save. Go through every exit and every friend. Fix what you find. Update CLAUDE.md, board, log and the play build, and check the published file opens. **The game must be good to play here, even if nothing below gets done.**

## Run 2: make it better
**Not in the first night.** The owner plays Run 1 first, then the cards are built (docs/REFINE_PLAN.md §8), then parts 9 to 13. Only part 8 may be done early, when Run 1 is finished.
### [x] 8. Every quest, start to finish
The owner can't test these. Play every quest of Gojo, Mahito, Vox, Pierrot, Pomni, Jax, SMG4 and the Grinch with Max, up to 10 hearts. Each must start, be possible to finish, give its reward once, survive closing and reopening, and never block another. Speeding up time or setting hearts to reach a quest is fine; skipping the quest itself is not. Fix every real bug, with a test where it helps.

### [x] 9. Progression and money
Start from docs/PLAYTHROUGH.md and measure again with the new clock and timetables, for a keen player and for a calm one who plays 15 minutes a day.
- For the first 21 days, every day has something small to look forward to. Spread out days that open too much, fill empty ones with things the game already has. No new characters, places or stories.
- The Journal's What next? always shows something true and doable, also after day 11.
- Money: what a day earns, what it costs, how long each shop item takes to save for, and whether anything makes coins too easily. Something nice is always worth saving for. Changes stay within 15% unless something is clearly broken.
- Affection also rises a little from lessons, shifts and care, not only from stroking.
- When something opens, tell Daddy once, clearly. Nothing already earned or open is lost.
- Write the old and new day table in docs/PLAYTHROUGH.md.

### [x] 10. Settings
Short, clear, plain words, in groups: Screen, Lara, Help, Save. Test-only settings go under a small "Extras" at the bottom.
- Every setting works at once, survives a restart and can't break the screen at its lowest or highest value.
- "Back to normal settings", which never touches progress.
- If missing: "Less effects" for slower phones, and "Bigger text".
- If missing: "Save a copy" and "Load a copy", working on an Android phone. Loading asks first and keeps a safety copy. Starting over asks twice.

### [x] 11. Screens and buttons
Every screen, sheet and pop-up at 360x820, then 412x880.
- Easy to read, nothing cut off or covered, buttons big enough for a thumb.
- Close, back and confirm sit in the same place and look the same. The phone's back button closes the open screen instead of leaving the game.
- Feed, bath, potty, bed and cook take as few taps as possible.
- The same thing has the same name and icon everywhere. Never more than one message at a time.
- Improve what is there, don't redesign it.

### [x] 12. Nicer minigames, same playing time
Time, difficulty and rewards stay the same. In cooking, bathing, brushing and training Lara reacts as Daddy plays, food visibly changes as it cooks, steps flow into each other, and there is a small surprise now and then (a bubble on her nose, a sneeze, a stolen lick). Only pictures we already have.

### [x] 13. Check 2, the big one
Play by tapping at 360x820: a new game for 14 days, a late save with everything open, and an old save that upgrades.
- Cover every room and exit, needs, bowls, every recipe, bath, brushing, potty, sleep, toys, dress-up, decorating, training, cups, digging, cards and battles, bakery, Noodle Bar, shops, circus acts, puppet stories, house visits, movie night, picnic, the Journal and Settings, and closing and reopening in the middle of things.
- Look for errors, missing pictures, cut-off text, overlaps, taps that do nothing, and anything that gets slower the longer it runs. Fix every real bug.
- Run every test. Update CLAUDE.md, board, log and the play build only if everything passes, and check the published file opens.

## Decisions
- House visits were already finished, tested and on main when the night began (commit 4b64732), so nothing was left to do there.
- The mark `before-bedtime` could not be pushed as a git tag from here. The version before the night is commit **7900054**.
- Part 1: found four causes. A second move started while the first one's pictures were loading; one error in a frame stopped the game for good; pictures still loading in the old room were thrown away with it; and a tapped way out was forgotten when the phone hiccuped for less than half a second (that is the "town into the bakery" one: real, but rare).
- Part 1: a tapped way out takes at most about a second now, then the next place comes while she is still trotting there. A room that will not open brings Daddy back to the last one. Taking up something else in the old room (a talk, a scene) while the next one loads cancels the move.
- Part 1: "⌂ Park" signs on the Stage, the Tent Gate and Lantern Lane. Signs at the bottom of a place used to hide behind the dock while Lara stood far away; they stay above it now.
- Part 2: bright 07:00 to 19:00, sunset to about 20:30, sunrise from 06:00; night is lighter and lilac. A whole day still takes 2.4 real hours at normal speed, 1.8 of them light. All opening hours stay as they were: the Noodle Bar's evening is even a little longer in real minutes.
- Part 2: after about half an hour away or more Daddy comes back to daylight. If the evening had only just begun, the clock waited for him at 17:30, so that evening is not lost. Never more than one day goes by, and being away never brings a need below 30.
- Part 2: new button "Sleep until morning", shown while Lara sleeps after dark. She wakes at about 07:05, rested, with nothing urgent. Only the window lines about the moon had to move to later in the evening.
- Part 3, bedroom: the arch line and the wall hanging are gone. Coins back: 160 for the bakery wall picture, 70 for the roses picture. Bowls on the right, basket on the left, lamp by the shelf, the middle is clear.
- Part 3, park: hurdle, cones and mat stand together on the left, the burrow alone on the right near the tree, the middle is open. Town and Meadow signs a little higher, the Home sign bottom left. Digs, ducks, picnic, favourite spots and every scene that plays there moved along. Built together with part 4: four fixed standing spots for friends did not fit beside the new layout, so friends walk about there now.
- Part 4, why their places felt empty: Pomni and Jax were only at the circus from 17:00 to 22:00 and nobody ever stood on the Stage; nobody at all was home from midnight to 6:00, and it was night a lot; Gojo's, Vox's and SMG4's places stay shut until their 6-heart quest; and those three could be in the park and at home at the same time.
- Part 4: three day plans in turn (data/timetables.js), one place at a time for everybody (systems/whereabouts.js). Pierrot lives on the Stage now, Mahito by his burrow, Pomni and Jax at the Tent Gate day and night. Never more than three in one place, whatever is open yet.
- Part 4: while friends are in town they walk down the street too, not only at the counter. Tap a friend who walks and they stop. A quest that ends in a little scene is handed in where that scene plays; everything else anywhere.
- Part 4: if you go from the park to a friend's own place to play, they come along and stay as long as Lara is there.
- Part 4: Vox leaves his armchair in the studio: in the park and in town he uses his standing picture.
- Part 4: with the Visitor size slider at its very biggest, three big friends in the park stand a little in front of each other. At the normal size never.
- Part 5: a help card is counted per kind of move (tap the ring, stir, rub, hold, follow the line, juggle, hats) and shows once per game at most, in the first two games with that move. "Ready? Go!" stays only after a card at the very start.
- Part 5: "played plenty" = skill levels plus shifts together at least 4. Those saves start with help off for the five common moves. The juggling, the hats and the card battle keep their help until she has done them.
- Part 5: other how-to lines stop after three times: throwing, tugging, cuddling in the dark, waking her, bowls, potty, digging, the cookie jar and yarn, lantern and goose at work, "tap a card" in battles, and the line on top of the Map, Toys, Care, Training and Cups pages. Settings has "Show help again".
- Part 5: the saving code was at its size limit, so the steps for old saves have their own file now (src/core/saveSteps.js). Save version 45.
- Part 6: the button that ends a turn is the "Keep all" / "Swap 2" button during the first hand, so nothing new covers the table. After a swap there is still always a friend that can be played on turn 1, the rule every first hand already had. The practice battle in Settings has it too.
- Part 6: measured in 200 battles per opponent and step. All opponents together are won 97, 68 and 43 of 100 times on steps 1 to 3; before it was 97, 69 and 44. So no numbers had to change.
- Part 7: a robot player that only taps (tools/play_bot.mjs) played a new game for five days (pet, cook, bath, potty, train, dig, Gojo, Pierrot, Vox, Mahito, the first bakery shift, the card lesson, the nights) and a finished game with every friend, a cup, shifts and shops.
- Part 7, found and fixed: with two "!" marks waiting in the park a third friend stayed out of sight although the Map said they were there; B.'s first note could pop up over an open Map and the shift then played under it; and in the result card of a minigame the coins could hide behind the Done button.
- Part 8: all 34 quests of the eight and their sixteen 8 and 10 heart scenes were played by taps, one friend at a time, with the game closed and opened again in between. Hearts were set, and practice points filled up to just before the next level, to get there; the quests themselves were really done. The new test `tools/test_quests.mjs` also runs everybody's quests at the same time by the rules.
- Part 8, found and fixed: one of Mahito's three ducks lay under the picnic basket since the park moved (it could not be seen or tapped while a picnic was on offer); with all ducks or flyers found, their little scene could start in the wrong place; Pierrot asked Lara to come to the Stage while she stood on it, and then nothing happened by itself; a scene that waited for Lara in a room was lost if she slept when Daddy came in; the Mahito hints named hours at which they are not always there.
- Part 8: a finished quest that ends in a little scene is only handed in where that scene plays. The talk and the Friends page now say where. Pierrot has one new mimed line for when his tart is served but others are around.
- Part 8: Pierrot's goose card is a legendary, so a save that already has one gets no second one. That was so before and stays.

### Second run: the cards (REFINE_PLAN §8), then parts 9 to 13
- The version before this run is commit **112c9d2**.
- Cards 1, the shop: one pack a day, so the "open another" button is gone. A pack prefers cards she doesn't have yet. About every second pack holds a Rare: with a Rare in every pack, as before, the shop was empty in under two weeks.
- Cards 1: "sold out" is remembered for good, also if Daddy trades cards away later.
- Cards 1: the old promise of an Epic becomes a choice: Daddy picks one of the Epics from the old packs that she is missing (20 coins if she has them all). A choice never runs out; the button waits on top of the binder.
- Cards 2, winning cards: which three cards each friend offers is written per step in `data/duelFoes.js`. Friends who have no three Commons of their own world fill up with Lara's own (Cosy Bow, Happy Hop, Jingle Bell).
- Cards 2: the three cards are shown before the battle, so Daddy sees what he plays for. Old saves find every step they had beaten as a choice in the binder, one after another, with "Decide later".
- Cards 2: the first win of the day against a friend gives a card half the time (7 in 10 Common, 3 in 10 Rare), on top of the usual coins, two such cards a day at most.
- Cards 2: played out 300 times on paper, a very keen player (a pack, three digs and three battles every day) has every shop card on day 12 and an empty shop on day 15; a calm one on days 19 and 34. Digs alone bring so many cards that "three weeks" can't be held for the keenest without changing the digs.
- Care streak: a good care day = food, a drink, a bath or brushing, play or training, and pets, all on one game day in any order. The list with ticks is on Lara's page in the Journal. Seven in all give the card "Daddy's Got You"; a missed day only pauses. Old saves start at 0, because nobody had written the days down.
- Care streak: the card waits in the Journal instead of popping up, because the seventh day may be finished in the middle of a bath.
- Friend's rules: a good deck (made by Auto-fill after 45 finds) wins 49 to 55 of 100 battles against each friend; steps 1 to 3 are won exactly as often as before (97, 68 and 43 of 100). Pomni, Jax and SMG4 bring a stronger deck to their fourth step instead of a mountain of hearts.
- Friend's rules, how each works out: Gojo, the first hit of every turn does nothing. Mahito, two friends of a side trade lanes when that side's turn begins. Vox, friends in the lane of the round hit 2 harder. Pierrot, the first card of a turn costs 1 star less. Pomni, 2 cards a turn and 4 in the hand at most. Jax steals one card out of Lara's hand (nobody chooses which), then a button lets Lara do it once. SMG4 bungles one card and takes it back; Lara has one "Take it back" button for right after a card. The Grinch and Max, cards that only heal can't be played.
- Friend's rules: the Hint button uses the stolen-card trick by itself, but never the take back: Daddy decides that.
- The Card Cup is open on the last two of every seven game days (6 and 7, 13 and 14, …). A try that is running may be finished later, also when the Cup has closed. Leaving a battle half-way loses nothing, as in every battle.
- The Card Cup: Pierrot is the judge, so he never plays, and he doesn't count as one of the three friends. The Grinch and Max stay out of it too, as with every get-together. The circus must be open, because the Cup is held there.
- The Card Cup, how hard: with a deck that fits the rank, a whole rank is won 31, 28, 32 and 34 times in 100 (Paper to Moonlit). For that the opponents have 1 Heart more in Paper, 2 fewer in Lantern and 3 fewer in Moonlit than in their normal battles.
- The Card Cup, prizes: a lost try pays 5 coins plus 5 for every battle won in it. A rank won again gives a Friend Pack, or 60 coins once packs are sold out. The shiny Legendary waits if she has no Legendary yet.
- The four trophies are the star cup in other colours. They stand on the lounge's left shelf with the other cups; the right shelf stays free for the keepsakes.
- The binder has a page per world: Jujutsu Kaisen 7 cards, Hazbin Hotel 7, Digital Circus 8, SMG4 5, the Grinch 2, Lara's own 11 (with Pierrot, who has no world of his own). A full page pays 5 coins per card on it, once: 200 for the whole binder.
- "How to get it" is worked out from the game's own data, so it is always true for this save: a prize that is already won is not promised again, and a friend Lara hasn't met isn't named.
- Shiny: the third copy of a Common, Rare or Epic. Copies after the third are the spares now, worth the same coins as before. Old saves with three or more copies have shiny cards at once and keep every copy. A Legendary is only ever one copy: it turns shiny in the Card Cup.
- Digs can now also give Husk, Panda and Caine, but only once Lara has them from their friends. Without that their third copy could have become impossible.
- Part 9: measured with a paper player that uses the game's own rules (`tools/play_days.mjs`): keen = an hour twice a day, calm = 15 minutes a day. Both day tables are in docs/PLAYTHROUGH.md.
- Part 9: new days for meeting friends, for those Lara hasn't met yet: Vox from day 5 (was 4), Mahito 7 (was 5), SMG4 9 (was 6), the Grinch and Max outside Christmas 11 (was 4). The town (3), the tent (4) and Pomni's exit quest (8) stay as the owner decided. Friends she has met stay met.
- Part 9: each friend has one new quest a day at most, "Something new to ask tomorrow". A keen player could finish three of Gojo's in two days before.
- Part 9: movie night and the picnic keep three days between them, so they don't fall on the same day.
- Part 9, a real mistake from part 2: whoever plays 15 minutes once a day came back to 17:30 every day from day 5 on and never saw a morning again. Now the evening waits only if it had not been played yet.
- Part 9: "What next?" keeps one of its three places for something to do today, worked out from the save (twelve kinds), and shows how far she is with Sit, Jump and the stars.
- Part 9: things that open are told once, as a message and in the Diary: town, bakery, both shops, dog show, circus acts, puppet stories. Old saves hear nothing about what they already have (save v51).
- Part 9: a new game no longer owns nine pieces of furniture that were only there for testing: four are sold in the Bow Shop, five are cup prizes. Old saves keep them all.
- Part 9: money stays within the 15%, except the circus acts' extra per level (8 to 6 coins; the whole show pays at most 11% less).
- Part 10: the page is data now (`data/settings.js`): Screen, Lara, Help, Save, then "Back to normal settings", and a folded "Extras" with the two size sliders and the test buttons.
- Part 10: "Less effects" stops the floating sparkles, halves the snow, takes the blur and the endless little movements out of the menus, and draws 60 pictures a second at most (the Wave 10 can do 120). Lara, rooms and card battles look the same.
- Part 10: "Bigger text" makes everything one reads a sixth bigger (book, cards that ask, talks, messages, speech bubbles). The card table, the shop counter and the minigames keep their size, because their layout has no room.
- Part 10: a copy can be kept as a file (it goes to Downloads) or copied as text, for a phone or an app that won't keep the file. When the game becomes an APK, the file way needs a small extra piece; the text way works as it is.
- Part 10: one safety copy, the game that was there before. It is made when a copy is loaded and also when starting over, and Settings can put it back. If the phone has no room for it, nothing is changed at all.
- Part 11: `tools/test_screens.mjs` opens 47 screens on both phones and measures them: no letters under 12 px, nothing outside or cut off, no button under 40 px (the seven Journal tabs are 34 to 40 px wide, 42 high). Before, 17 kinds of small letters and about 20 small buttons failed.
- Part 11: found a real bug: messages were drawn behind every open sheet, so "not enough coins" and the like were often never seen. They lie on top now, and at the top of the screen while a sheet or a talk has the bottom.
- Part 11: one message at a time. An answer to a tap shows at once; news (a new quest, something opened, morning coins) waits until nothing else is open and comes one after another.
- Part 11: the phone's back button closes the top screen, on a question it takes the careful answer, in a battle it asks first like the ✕. In a minigame it only says that Skip ends a step. With nothing open it asks once, the second press leaves. This could only be tested in Chrome on a computer.
- Part 11: ✕ is the same round button, top right, everywhere; the careful answer is always left, "do it" right.
- Part 11: fewer taps: tap Lara's face, tap a ring, and a button does what helps. "To bed" is new in the Care menu, and a tap on her bed tucks her in when it is dark or she is tired (by day, rested, it only tells how).
- Part 11: one name for one thing: Toys, Friends, Decorate, Dress up, Cook, Fridge, Job.
- Part 11: the lounge: at some places she walked to, the camera cut a friend's present in the corner in half. The whole width of the lounge is on screen now, like the other three rooms (everything there looks about an eighth smaller). A test checks every present in every corner.
- Part 12: food changes while Daddy plays, with pictures we have plus shapes drawn by code: eggs crack one by one, batter gets its colour and loses its lumps, the pancake flips and browns, carrots, tomato and chicken are really cut, sauce and icing stay where he drew them, the cheese and the berries land on the dish, the cake rises and the pizza bakes. Held too long, it gets darker for a moment; it never spoils.
- Part 12: Lara watches his finger, sniffs at the steam, trembles while she has to wait, runs nearer when he calls, and goes over the hurdle with his finger.
- Part 12: a step's things stay on the table and melt into the next step in the pause that was already there. No game got longer: times, counts, windows and stars were compared with the version before and are the same.
- Part 12: six small surprises (a stolen lick, a sneeze, a yawn, zoomies, a bubble on her nose, a tuft of fur): at most one a game, in a bit less than half of the games, never while a ring closes over it. Not at her jobs, in the circus acts or in the friends' own games: they have their own jokes.
- Part 13: `tools/play_weeks.mjs` plays whole days by taps, the way Daddy does, and writes down everything odd. Played with it: a new game for 14 days, a finished game for two days outside Christmas, and four old saves (versions 35 and 45, half-way and with everything open) for a day each, one of them at the S26 size.
- Part 13, the biggest find, older than tonight: tap a friend, change your mind and tap somewhere else, and that friend stopped answering until you left the place. They go on with their day now and can be tapped again.
- Part 13: after the Christmas present job was finished nobody ever knocked at the house again. The knocks are back, and during the job too: only the Grinch is too busy, and the lounge scene at the end comes first.
- Part 13: a tap on the tub while Lara was still walking to the potty started a bath in the middle of the trip, and both got stuck. The whole trip is hers now; only the door still takes her out.
- Part 13: Gojo's orb fetch plays like every little scene: taps wait until she is back. A tap on the grass used to end it for good, and the Map could get his words on top of it.
- Part 13: the little rings for low needs in the top bar shrank to 16 px, hardly to be seen or tapped. Full size (28 to 36 px) again, with room for the finger.
- Part 13: "Pet" on Lara's ring counts as "Pets" for a good care day (only stroking did). A tap on a friend, a scene or the stepping stones while she sleeps says "Shh… Lara is sleeping" instead of nothing.
- Part 13: What next? no longer asks for the same training twice, and only talks about a binder page once it has a card.
- Part 13: small print is never smaller than 12 px anywhere (the counter of a running quest in the Journal was 10).
- Part 13: two more tests for what hid these bugs: `tools/test_busy_taps.mjs` (Daddy taps about while she is busy) and `tools/test_reopen.mjs` (the game closed in the middle of twelve different things: it always comes back, nothing lost).
- Part 13: nothing gets slower: after two weeks the game holds as much memory as on the second day, and not one empty frame was drawn.

## Morning report
**Run 2 and the cards, 24 Dec 2026.** Started at commit `112c9d2`. Undone parts: none. Save version 51; every old save tried keeps everything.
- **New:** one Friend Pack a day, cards won in battles (choose 1 of 3), Friend's rules, the Card Cup, a binder page per world, shiny third copies, good care days. Friends arrive every other day, What next? always knows something, clear Settings, bigger letters and buttons, the phone's back button, food that changes while Daddy cooks, small surprises.
- **Fixed while playing:** see "Part 13" above.
- **Not tested, needs the real phones:** speed and battery on the Wave 10, saving and loading a copy as a file, the real back button, full screen.
- **Left:** the list on `docs/BOARD.md`, sound first.
- **Day table:** docs/PLAYTHROUGH.md. **Settings:** `src/data/settings.js`.
