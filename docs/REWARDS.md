# Every reward and how it shows
Two ways only (board step P5, `docs/STORY_DAYS.md` §5). **Big** = the screen is its own for two to three seconds, one at a time, a tap goes on. **Small** = no window: it flies to the top bar, or a word where Lara is.
Numbers and words: `src/data/bigMoments.js`, `src/data/reveals.js` (cards). New reward? Add it here and choose one of the two.

| Reward | Before | Now |
|---|---|---|
| Hearts 4, 6, 8, 10 with a friend | a line in the Diary | **big**: the friend's portrait, 💗 number, happy Lara (after the talk is over) |
| All other hearts | a line in the Diary, the heart in the talk fills | small, the same |
| A cup in the dog show or the circus | the ribbon in the results | **big** over the stage, then the results |
| A rank of the Card Cup | its trophy page | **big** first, then the trophy page |
| A bakery star | a row on the shift's card, or a message | **big**, then the shift's card |
| A new place: town, bakery, circus, Noodle Bar, secret places | a message | **big**: its picture and the way there |
| A shop or a new thing to do (Bow Shop, Curio Shop, scents, cups, acts, puppets) | a message | small, the same message |
| An Epic or Legendary card | turns over with rays and rain | **big**, the same (3 to 4 s) |
| A new card, a Rare copy, a card that turns shiny | turns over (about a second) | **big**, the same, short |
| A copy of a Common card | a window with "tap to continue" | small: flies to the Diary's book with its name |
| Friend Pack, Starter Deck, a card to choose | their own screens | **big**, the same |
| A keepsake, a friend's present, the Lilac moon rug | a window with the picture large | **big**, the same |
| Coins she digs or sniffs out | a window | small: fly to the purse |
| A little find, a biscuit from a scent | a window | small: fly to the Diary's book |
| Coins for a quest, a scene, a party, the potty, a battle, the morning | the purse hops, "+n" | small, the same |
| A quest's food, recipe, toy | a line where the friend says thank you | small, the same |
| A skill level, a new trick, a good care day | the lesson's card or a message | small, the same |
| Stars after cooking, a bath, brushing | the game's own result | small, the same |

A story scene, a first meeting or a party is a moment already: only its coins come afterwards, in one message.
Two rewards at once: big ones wait for each other and for any talk, page or scene; the small ones of the same dig fly after the card has turned over.
