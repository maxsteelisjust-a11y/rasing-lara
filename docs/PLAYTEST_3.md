# Playtest 3 (owner, 26 Dec 2026)
"Daddy says: I don't understand what you're supposed to do. I feel like I get errors. Is it just tap as quick as possible what the command is?"

## 1. "Daddy says" (Sit lesson) has to explain itself
**Built, 26 Dec 2026** (choices in docs/LOG.md). The other parts: see below.
**Checked in the game: he did nothing wrong.** The line on the screen says "Tap what the bubble says", but **Wait must be held**. Somebody who taps Wait quickly, like the other two, gets a mistake every time (`letGo()` in `mechanics/says.js` with `pass` near 0). Nothing on the screen says hold. Rows, and the goose, come without a word too.
The game itself stays: three buttons, his bubble, the same levels and rows. It only gets clear:
- **Wait says what to do.** Bubble: "Wait… hold!" The button: "Wait", under it small "hold". While he holds, a ring round the button fills until the thing has gone past; then big "Let go!"
- **A quick tap on Wait is never a mistake.** Let go in the first half second: she looks up, "Hold it!", the button pulses, and the same order goes on. Only letting go later, while the thing is near her, counts.
- **Everything new is shown once, the first time it comes** (a hand that does it, one short line, the game waits for him, no clock): the hold, the first row, the goose. The line at the top: "Do what Daddy's bubble says".
- **Rows:** while they are shown "Watch…", the buttons are pale and a tap costs nothing; then "Your turn!", the buttons are bright.
- **The goose:** the first time "Only listen to Daddy!", an arrow to his white bubble.
- **A mistake says why:** the right button lights up, "It was Paw!". In a row he tries the same place again instead of being moved on, so one slip never spoils the rest.
- **More time:** at the first levels about 4 seconds an order, slowly less higher up, never under 2.5. Being quick only gives a better rating; being slow is not a mistake there, she just tilts her head and the bubble bounces once before it counts.
- Saves that know the lesson already see the new hints once too.

## 2. The same look at the other four lessons and the three care games
**Built, 26 Dec 2026** (choices in docs/LOG.md).
Play each like somebody who has never seen it and only reads what is on the screen. Wherever a move is hold, swipe or drag and the screen says tap or nothing: say it, and show it once. Nothing else changes there.

## 3. Sound test
**Mended, 26 Dec 2026:** both were the test, the game was right (docs/LOG.md).
`test_sound` fails in 9 to 11 parts since before P9. Find out whether the game or the test is wrong, and mend it.
**Seen again by the director chat (26 Dec 2026, on 828c95b):** only 2 parts fail, the same two as in docs/LOG.md: "nothing before the first tap" (the helper taps Play on the love letter first: the test is wrong) and "the whole table" (`curious` came in before `coin`: one of Lara's own sounds, keep them quiet for that part).

## 4. Cooking: clear what to do, and the finished dish as pretty as its picture
**Built, 26 Dec 2026** (choices in docs/LOG.md, how it works: docs/MINIGAMES.md "The care games").
The owner, 26 Dec 2026: "the new cooking is a little unclear what to do, the cake one also seems to not use the full assets when it's completed. Just keep current recipes, I don't want to add more, just polish cooking."
All seven dishes were played by taps at 360x820 by the director chat on 828c95b. No crash, all reach the end. **Recipes, moves, stars, prices and times stay. Nothing new is added.**

### Why it is unclear
- **The second time there is no help at all.** The line and the hand come only in the first game with a move (`HELP.care: 1`); after that only "Berry milk porridge" stands there, no line, no hand, in any of its four steps.
- **The hand goes at the first touch,** also when that touch was wrong.
- The line is small and at the very top, far from the finger, and the title says the dish, not the step.
- **The pot goes dead:** keep the finger down when it boils over, and after the splash nothing happens any more until he lets go and presses again. Nothing says so. It also never says that it wants two or three goes.
- Two moves share one line ("Rub the icing on, then decorate", "Rub the sauce on, then the toppings"): when the first half is done, the line stays the same.

### How it should be
- **The line of the running move always stands there,** every time, in bigger letters close to the food (never over it or over Lara's face); the step's name is the title during the step. Two halves = two lines, one after the other: "Rub the icing all over", then "Tap to put the berries on".
- **The hand** comes the first three times a move is played, and again after 4 seconds without doing the right thing. It goes when the move was done right once, not at the first touch.
- **Say how many:** where a move is done several times (eggs, pot, pancakes) small signs show how many are left.
- **The moment to let go or to tap is told:** pot "Hold…", then big "Let go!" when the lid dances; milk "Let go!" at the line; oven "Now!" when it is golden. Pancake: "Swipe up!", then "Catch it!", with a soft shadow where it comes down.
- **A slip says why** in two or three words ("Too early", "It boiled over"), as in "Daddy says".
- **The pot:** a finger that stays down heats again after the splash.
Short everyday words, `LESSONS.says` and `lessons/once.js` show the way.

### The finished dishes
- **Moon cake (the worst one):** the painted cake `items/dish_cake` (pumpkin cake, icing, cream, moon, blossoms) is never shown. Instead there is a plain brown barrel drawn in code, the icing stops with bare patches, and whole moon cakes lie on top. **Wanted:** the cake out of the oven has the shape and the plate of the painted one, without icing; where he rubs, the painted cake appears (icing, cream, moon and blossoms); when enough is done the rest closes by itself in a soft sweep, so there are never bare patches. Then only berries and stars go on, beside the moon, not over it. No whole moon cakes on the cake.
- **Moon pizza:** the sauce is a jagged red shape with holes, whole tomatoes and whole wedges of cheese lie on it, and it looks the same after baking. **Wanted:** the sauce closes to an even round with a soft edge; the tomatoes lie there as slices and the cheese as small flakes (cut or drawn from the pictures there are, like in `items/dish_pizza`); in the oven the cheese melts and the crust gets golden; at the end it is on the plate of `items/dish_pizza`.
- **Porridge:** the bowl is not the one of its picture (`items/dish_porridge`, with the moon). Use that look if it can be done without new art, else leave it.
- **Stew:** the carrot was just cut in slices, then a whole carrot with leaves swims in the bowl, and a whole chicken. Pieces instead.
- **Ramen, pancakes, spaghetti** look good: leave them. Only the words and hands above.
- **The finished dish is seen:** the results card comes at once and covers it. Let it stand big before Lara with a few sparkles for a good second first, and place the card so that the dish still peeps out, if there is room.
- What Lara eats in the kitchen afterwards is the same dish.

### Check
Every dish once at 360x820 as somebody who has never cooked, once as somebody who cooks the second time; the cake, pizza and stew also at 412x880; one contact sheet of the seven finished dishes next to their painted pictures. A careless finger too: rub only a little, tap beside it, keep the finger down. `test_minigames`, `test_minigame_play`, `test_memory`, and the short way after two three-star dishes.
