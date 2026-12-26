# Playtest 3 (owner, 26 Dec 2026)
"Daddy says: I don't understand what you're supposed to do. I feel like I get errors. Is it just tap as quick as possible what the command is?"

## 1. "Daddy says" (Sit lesson) has to explain itself
**Built, 26 Dec 2026** (choices in docs/LOG.md). Parts 2 and 3 are still open.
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
Play each like somebody who has never seen it and only reads what is on the screen. Wherever a move is hold, swipe or drag and the screen says tap or nothing: say it, and show it once. Nothing else changes there.

## 3. Sound test
`test_sound` fails in 9 to 11 parts since before P9. Find out whether the game or the test is wrong, and mend it.
