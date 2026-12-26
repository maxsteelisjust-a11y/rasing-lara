# P9: bath, brushing and cooking as good as the training games (plan by the director chat, 26 Dec 2026)
**The owner:** polish the bath, washing and cooking games; Odin has enough and stays as he is.
**Seen when playing them at 360 x 820:** the window is a small square, half of the phone is empty · the bath has **no tub** · Lara sits there with the same dry face the whole time · **"Towel dry" buries her completely under a blue blob, one can't see her (a bug)** · rinsing is watching a dark gauge instead of her · the pot floats on a table without a stove · every dish is the same four moves (ring, gauge, stir, dotted line) behind a "Tap to start" card for each.

## For all three
- **The tall window of the lessons** (docs/MINIGAMES.md "The lessons"), Lara or the food big, thumb area below. One flowing game: the how-to card only the first time, afterwards a short word and on it goes.
- **Look at the thing, not at a gauge.** Foam, water, colour, steam and her face say how far it is.
- Same star limits, rewards, times (bath and brushing 25 to 35 s, a dish 30 to 45 s), `vary`, passers-by, the quick way after two three-star dishes, "Again", tests by taps. Nobody can fail. Light effects (Wave 10, `SLOW_CPU=6`).
- Steps, pictures and code nobody uses afterwards go. Circus, jobs and lessons stay.

## Bath: she sits in the tub
1. **Scrub:** the sponge leaves foam where it goes; it piles up softly over her fur, **her face stays free**. A foam hat grows on her head. One ticklish spot, another each time: her leg kicks, she giggles.
2. **Rinse:** the finger moves the shower freely over her; the foam slides down and is gone where the water runs. She squeezes her eyes shut when it hits her head. Then she sits there soaked and offended.
3. **Shake:** she trembles, first a little, then more. Pull up the towel (swipe up) at the right moment: it catches the splash. Too late: Daddy is wet, she is delighted.
4. **Towel:** rub gently; the wet look goes patch by patch, from soaked to fluffy. **Never cover her**: single drops only, small, see-through. At the end she is rolled up in the towel, and pops out, twice as fluffy.
## Brushing
- Long strokes in the direction of her fur, freely, no dotted lines: where the brush has been it shines. Slow = she melts (eyes shut, leans in), too fast = she looks at the brush.
- **Tangles** (two or three, elsewhere each time): stay on them and stroke slowly and shortly till they come loose with a little *pop*; tugging makes her say so.
- At the end a big fluff: one tap, *poof*, sparkles, she looks at herself.
## Cooking: a real kitchen, and hands that do different things
On the counter with a stove, food big in the middle, Lara peeps over the edge and reacts (sniffs, drools, steals one piece if one is slow).
- **Egg:** tap the shell twice, then pull it apart. · **Pour:** hold to tip the jug, the bowl fills to a painted line. · **Stir:** as now, without the big arc: the batter gets smooth or splashes. · **Chop:** the knife follows quick taps, slices fall over. · **Pan:** flip with a swipe up, the pancake turns in the air, catch it by moving the pan. · **Pot:** hold the flame; the bubbles rise and the lid dances: let go before it boils over. · **Oven:** through the window it rises and browns: take it out when it is golden. · **On top:** put the berries, cheese or icing on yourself, wherever you like: every place counts, and the dish she eats afterwards looks like that.
- **Every dish has one move of its own:** pancakes the pan, porridge and pizza the topping, stew the pot, cake the oven and the icing, spaghetti twirling a fork, ramen laying the bowl. Three or four moves a dish, not all of them.
- Ends with Lara tasting it: her face by the stars.

## Pictures
In `assets/incoming/care_games/` with a README: four pictures of Lara (soaked, in foam, rolled up in the towel, fluffy) and the bathtub. **Backgrounds are there already:** the bathroom and the kitchen of the house (`rooms/*_day`, `_night`), brought close and a little out of focus behind the game; the kitchen picture has the stove with two burners, the oven window and the counter. A burner, flame, oven door or counter edge that has to be big in front is drawn simply in the same colours. Everything else from what we have (`items/*`, `ui/cook_*`, `fx/bath_foam`, `water_splash`, `rinse_shake`, `steam`).
**If the bathtub picture isn't there yet:** use the tub cut out of the bathroom picture for now, so nothing waits.
## Order
Bath first (the towel bug at once), look at it at both sizes, then brushing, then cooking, dish by dish. Test and push each. `test_minigames`, `test_minigame_play`, `test_memory`, `test_screens`, the bots learn the new moves, docs/MINIGAMES.md. One contact sheet of all three at 360.
