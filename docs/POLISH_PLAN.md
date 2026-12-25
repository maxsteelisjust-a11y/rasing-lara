# P3: the owner's wishes of 25 Dec 2026, afternoon (plan by the director chat)
Five parts, **in this order, each tested and pushed before the next.** What the owner said: the training games get boring after a while, make them nice with the art we have · battles should be fair, the player wins about 55 to 60% · no more seeds, 40% chance of a card · better guidance where it is weak, not too much · small brush-ups where needed, and whatever else feels weak.
**No quest, scene, trigger or old save may break. No new lines for the friends** (their words come from the director chat). Short labels and hints: plain, short, yours. No new art needed.

## 1. Digging (small, first)
- Seeds are gone: from the loot, the Collection, the find card ("for the garden"), the Curio Shop's text, tests and `kind: 'seed'` in the code. Pictures go to `docs/reference/art_sources/not_used_yet/items/` (the garden stays parked).
- Every find rolls: **card 40, coins 34, little treasure 26.** Three stars keep their second find. After 4 finds without a card the next is one (`pity`, was 5).
- Old saves: every seed in the bag becomes 6 coins, told once.
- More cards come in now: look at `test_cards`, `test_days` and the coins from spares, and say in the LOG how many days the collection takes before and after. Nothing else about cards changes.

## 1b. The bakery is open from 8:00 to midnight, and the player always knows it (owner, 25 Dec 2026, 18:03; final)
- **Open from 8:00 to 24:00** (was 8:00 to 21:00, `hours` in data/bakery.js). Plaque, lights and every text follow.
- **The hours are easy to see.** On the bakery's door in town: "Open 8:00 to 24:00", when shut "Closed · opens at 8:00". On the Jobs page at the top: the time now, the hours, and shifts left today. On the Map under the bakery: open or shut, and until when. One hour before closing the Jobs page says "Closes at 24:00". The same three places for the Noodle Bar (18:00 to 21:00). Hours come from the data, never typed into a text.
- **Friends with a bakery quest:** the running quest says when they come and how that fits the time now ("Mahito comes 10:00 to 15:00 · here now" / "in 2 hours" / "tomorrow from 10:00"), on the quest and on the Jobs page.
- **They come for longer:** at least five hours each (today SMG4 9 to 11, Mahito 10 to 12, Pierrot 8 to 12, Jax 12 to 16, Gojo 19 to 21). Widen their time in town if the timetables allow it (one place at a time, at most three together); else the door lets them in for the quest anyway, the way it now does for Gojo. The hours in the hints follow.
- **Vox** wants to be served after nine without anybody watching, and that hangs on the closing time (`afterHours`). It becomes "from 21:00 on" by the clock, also while the bakery is open, and nobody else comes in during that one order. His words stay as they are.
- The Noodle Bar keeps its hours. Three shifts a day in all stay. A shift begun before closing may be finished.
- `test_bakery`, `test_noodle`, `test_quests`, `test_guests`, `test_whereabouts`, `test_screens`, an old save with each of these quests running.

## 2. Battles: fair for a normal person
**Measured today** with Auto-fill decks. The test's "decent player" thinks as well as a Clever opponent. An **ordinary player** (`{ deep: 3, wide: 1, slip: 0.4 }`: sees the obvious, makes mistakes) gets:

| Step | Decent player | Ordinary player | Goal for the ordinary player |
|---|---|---|---|
| Gentle | 97% | 92% (Starter Deck 56 to 83%) | 80 to 92%, Starter Deck at least 65% |
| Clever | 69% | 52% (Pierrot 40, Mahito 44) | **60 to 65%** |
| Tricky | 44% | **30%** (Mahito 16, Pierrot 25) | **55 to 60%** |
| Friend's rules (45 finds) | 49% | **36%** (Pomni 28) | **55 to 60%** |

- The ordinary player joins `test_duel.mjs` and is what the goals are checked against: **every friend by themselves**, not only the average, at most 5 points outside. At least 600 battles for each number, else it wobbles. Clever and Tricky after 12 finds, Friend's rules after 45.
- Turn these in this order: the opponent's Hearts, how much they slip, one or two cards in their deck. The player's cards, prizes and the rules stay. Tricky must still feel cleverer than Clever: rather fewer Hearts than a silly opponent.
- Check that no opponent knows what Daddy can't know (his hand, the order of the decks). If one does, that goes first.
- **Bad luck helper:** after two losses in a row against the same friend at the same step they start with 2 Hearts less, after three with 3 less, until Daddy wins. It is shown openly on the page before the battle ("Easier today: 2 💗 less"), and prizes stay the same.
- The Card Cup: a whole try (three wins in a row) for the ordinary player about 45% at Paper and 35 to 40% at the others.
- After a loss one useful line at the most ("Two lanes were empty at the end", "3 ★ were left over"), taken from what really happened. New table into docs/CARDS.md.

## 3. The training games: five real little games
**Why they get boring:** all five are the same move, a closing ring, plus one other step. Always in the same order; higher levels are only faster. The square takes less than half of the phone, Lara sits tiny in a corner, and often it is a picture that gets tapped, not her.

**For all five**
- **Lara is the star:** big, in the middle of what happens, moving. The play window is **tall** (at 360x820 about 340 x 520, the thumb area at the bottom, buttons small at the edge). Cooking, bath, brushing, the jobs and the circus stay as they are.
- **One lesson = one game of 20 to 30 seconds**, no separate steps, no explaining after the second time. Each has its own move: tapping in time, steering, jumping, searching, remembering.
- **Never the same twice:** order, places and guests are drawn new each time (seeded, so tests can repeat it). **Higher levels bring something new**, not only more speed: about at 2, 4, 6 and 8, as listed.
- Never a game over. A miss is funny (a tumble, a goose with the biscuit), costs a bit of the score and it goes on. Combo, praise and stars from the kit that is there; same star limits and XP.
- Often (about one time in three) something small happens: a friend she knows stands at the edge and cheers with a pose, a butterfly on her nose, the goose crosses. No words needed.
- Same start as now (under a second and a half, Again starts at once). It must be playable with one thumb, forgiving, and smooth at `SLOW_CPU=6`.
- The dog-show cups play the same games at their levels: the show must work with them, about as hard as before.
- Old training steps and pieces of code nobody uses any more go.

**Sit / Wait / Paw: "Daddy says".** Three big buttons at the bottom (Sit, Paw, Wait). A bubble shows what comes; tap it in time, she does it at once, her own pose. Wait = hold the button while something tempting goes past (biscuit, rolling ball, the goose) and let go when it is gone; she trembles, looks after it, drools.
2: two in a row to remember · 4: a temptation in the middle of a row · 6: the goose tries to trick her with a wrong bubble · 8: rows of four.
**Come: "Run to Daddy".** She runs towards the player down three lanes over the lawn, getting bigger. Tap left or right (or swipe) to change lane: collect treats and hearts, get round puddles, balls and things that would distract her. She jumps into the arms at the end: a big cuddle.
2: a squeaky toy she wants to go to (tap quickly to call her back) · 4: the goose crosses the lanes · 6: moving balls · 8: a row of treats that bends through all lanes.
**Jump: "The course".** Seen from the side, she runs by herself, the lawn moves. Tap = hop, hold = big jump. Hurdles, cones, the tunnel (duck: don't tap). Clean landings in a row make her sparkle.
2: hurdles close together · 4: the tunnel · 6: a treat in the air to catch · 8: a jump over the goose, who has opinions.
**Dig: "Where is it?"** A lawn of 3 x 4 patches, three bones under it, nine digs. Tap a patch and she digs there (a few quick taps, dirt flies). Her nose tells how near the next bone is: tail up, ears, sniffing faster, and a colour with a small sign for those who can't tell colours. Found early = more stars.
2: a stone (costs a dig) · 4: a treasure chest as a bonus · 6: 4 x 4 patches · 8: a mole moves a bone once, and one sees where.
**Track: "Who was here?"** Paw prints appear one after the other and fade; tap along the way she has to go. Then she trots along it with her nose down, and at the end sits whoever or whatever left them (a toy, the goose, a friend she knows).
2: a second trail of duck feet that is wrong · 4: the trail crosses itself · 6: part of it is under leaves or a bush, she sniffs it free · 8: longer trails in two pieces.

Pictures that are there: `lara/*` (30 poses), `furniture/train_hurdle`, `train_cones`, `scenery/training_*`, an agility tunnel in `not_used_yet` (group 5), `items/toy_*` with the honking goose, `biscuit`, `treats`, `tennis`, `soil_mound`, `dig_crack`, `chest_*`, `bone`, `fx/*`, the friends' poses.
**Build one first (Jump), look at it at both sizes, then the others with what was learned.** At the end one contact sheet of all five at 360. New file(s) for the mechanics, numbers in the data, docs/MINIGAMES.md and tests follow (`test_minigames`, `test_minigame_play`, `test_lesson`, the taps of `play_bot`).

## 4. Guidance: one thing at a time, and take me there
**Weak today:** What next? is good, but it hides inside the Journal, can't be tapped, and nothing in the world shows which thing is meant.
- **A Go button on every hint** in What next?, on running quests in the friends page and in today's ideas. It leads there (the way the Map does it, with its usual rules), then the thing itself glows softly with a small bouncing paw 🐾 until it is tapped or 15 seconds have gone. If somebody isn't there right now it says when, and offers the nap if that helps.
- **A small guide button 🧭** at the edge under the top bar. Tap = the first hint in one line with Go. It opens by itself for about 5 seconds only when a new hint comes first or when nothing has been done for 40 seconds; never in a scene, minigame, battle, visit, talk or while she sleeps, and never on top of a message. Can be switched off in Settings.
- **The first ten minutes:** a new game always has exactly one glowing thing until she has eaten, been stroked, learned Sit and dug once. Nothing locks, no pop-up windows, whoever does something else is left alone.
- **Order of hints:** something that is waiting here and now first, then the story, then ideas. The place she is in comes before places far away. No hint may stay first for more than two game days: then it steps back one place.
- A locked thing that is tapped says what opens it, with the same Go button (cups, circus, shops, closed doors, card steps).

## 5. Brush-ups (small, at most these and what you find on the way)
- **The Journal's tabs** are only pictures (🐶 📝 🏅 …): give each a short word under it.
- **Training picker:** the grey block of text goes; one short line at most. Each lesson shows its level, a small bar and a cup when one is waiting.
- Signs in the world ("Town", "Circus") are very small at 360: a bit bigger, always clear of friends and Lara.
- Closing buttons, titles, spacing and the way sheets open the same everywhere; every button gives a little when pressed.
- Walk through **every** screen once at 360 (tools/test_screens.mjs has them all). Fix what is cramped, uneven, too small or says the same thing twice. **Improve, don't redesign:** colours, frames and the look stay.
- Then play an hour by taps like somebody who doesn't know the game. Write down what felt slow, unclear or without a reward. Small things: mend them. Bigger ones: into the LOG under "For the owner", don't build them.

## At the end
All tests, content check, both sizes, memory still under 97 MB. Board, LOG (with the new battle table), Status, play build. The two weeks by taps left over from P1 are part of step C0b, not of this one.
