# Minigames & feedback (design, Dec 2026)
Detail for DESIGN §4.9. Read only this file when building a minigame. All minigames run on ONE shared
engine (`src/minigames/`) and each one is **data** (`src/data/minigames.js`): a few steps, each step picks a
"mechanic" below and gives its numbers. New minigame = a data entry, not new code, unless it needs a new mechanic.

## Research notes (what works in cosy games)
- **Cooking Mama style:** a recipe is a chain of tiny steps (each under ~10 s), each a different touch gesture
  (chop by tracing lines, stir in circles without spilling, flip at the right moment, heat control, plating).
  Each step is rated, the dish gets a medal.
- **Cosy rules we copy:** keep steps short and varied; teach with one short line + a ghost demo; forgive
  mistakes (progress is kept after a miss, retry is free, you can skip a step without penalty); a failed step
  never stops Lara being fed. Bad explanations, not difficulty, are what make timing games feel unfair.
- **Juice (feedback) rules:** every tap gets a response; success feedback is bigger than the action; layer
  small effects, sound and a haptic buzz together at the same instant; vary pitch/colour with combo so it never
  feels repetitive; don't overdo screen shake; keep the screen readable.
- **Tamagotchi-style structure:** care minigames pay coins/food; training minigames unlock as skill grows;
  difficulty tiers keep them fresh.

## Rating (same everywhere, one place in code)
Perfect / Great / Good / Almost. Score = average of steps → **1–3 stars** (3 = mostly Perfect/Great).
Windows are **forgiving**: Good is wide, Perfect is generous at low levels and tightens with skill level.
"Almost" is gentle and encouraging ("Try again, you've got this"), never harsh. There is **no game over**.
A combo counter (x2, x3…) raises sparkle size and sound pitch. Stars and ratings decide *bonuses* (coins,
happiness, rarer rewards), not whether basic care works.

## Call-out placement (owner feedback: "Go" and "Good puppy" were poorly placed) — built in Session C
"Ready? Go!" = one slim line on a soft strip in the title row (upper third), quick (about 0.8 s), never over the play
area: "Ready?" shows, "Go!" pops in beside it and play starts that moment. The title hides while it shows.
Praise words pop **just above the finger** (or **above Lara's head** when the step is done on her), smaller, and are gone in about 0.8 s. They never cover what is still to come: each mechanic has an
`avoid()` that lists the boxes of its targets (ring + picture, stirring circle + speed meter, gauge + thing, the
next line of dots) and the praise moves above them, or below when there is no room.
The combo number sits on the stage frame's top-right corner, outside the play field. Result card appears centred
only at the end.

## Clear at a glance (owner, 23 Dec 2026) — the look every minigame shares
Rules, for old and new minigames:
- **What Daddy must watch is drawn in code** (`look.js`): a fat bright line with a dark plum edge, so it reads on any background. No ornate frames round a target.
- **Gold = now / good, and gold is always thicker too** (plus a word where it fits), so colour is never the only clue. Pink = the thing to aim for. Blue = too slow or a miss. Orange = too fast.
- **Never cover Lara's face or the object.** Rings go round the thing, nothing fills their middle, everything stays inside the window.
- **On the right spot:** a step on Lara names a spot (`spot: 'paw'`) from `SPOTS` in `data/lara.js`; her face comes from the brow line or `FACES`.
- **Looks never change timing:** windows, scoring and rewards live in `RATING` and the step data. `tools/test_minigames.mjs` guards all of this; run it after any change here.

| Mechanic | What Daddy sees |
|---|---|
| ring | white hollow target round the thing, pink ring closing on it, exactly the same size at the perfect moment (`ringPlan.js`); both gold and thicker in the good window. The closing ring leaves out the bit that would cross her face or the window's edge. |
| trace | round arrow button = start, star = end, big dots, a small arrow running along until the finger is down, gold line filling behind the finger |
| hold | dark gauge, violet fill, fat white needle, pink zone; in the zone it turns gold, the gauge glows and "Let go!" shows. |
| stir | empty bowl (`ui/cook_bowl`), one spoon that follows the finger, an arc round the bowl: blue slow, pink good (gold while in it), orange fast, a marker and a word. It shows the average speed of the last 0.45 s, like the rating |
| juggle | the hollow ring sits just off her nose, gold and thicker while a tap counts |
| hats | gold rings under the hats when it is time to pick |

Every hit: a gold ring with rays where it happened, the frame flashes gold, hearts and a happy Lara (a wiggle when foam or a line lies on her). Every miss: a blue puff with a
cross, a blue frame, a tiny shake, a head tilt. A mechanic says where with `focus()`, and `mg.oops()` shows a try that does not count. Progress = the thick bar with a heart under the
window. `stage.back` = the painted background (`ui/mg_bg_kitchen|brushing|park`).

## Mechanics (building blocks)
| Mechanic | Feels like | Used for |
|---|---|---|
| **Tap on the ring** | a shrinking ring closes on a target; tap when it lines up | flip, crack egg, sit/paw cue, cup moves |
| **Rhythm lanes** | notes fall into 2–3 lanes to a gentle beat | chop to the beat, jump hurdles, tug on the beat |
| **Trace / swipe** | drag along a dotted line or swipe a direction | chop lines, brush along the fur, agility swipes, till rows |
| **Circle stir** | circle around a bowl at a steady speed; too fast = spill | stir, mix, knead |
| **Hold & release** | hold to fill a gauge, release inside the zone | pour, water plants, swim strokes, throw power |
| **Keep in the zone** | slide a control so a moving needle stays in the green | heat control, tracking a scent trail, wait/stay |
| **Remember & repeat** | a short sequence of icons/poses, then repeat it | performance, plating a dish, recipe order |
| **Drag & drop** | drag items to targets | serving food, plating, tidying, packing a picnic |
| **Hot & cold** | tap around; hearts/sparkles get stronger when close | sniff-out hidden dig spots, find her favourite petting spot |
| **Dig rhythm** | tap in time while avoiding rocks | digging |
| **Juggle** | things fly in an arc one after the other; tap as each arrives | Pomni's circus act |
| **Hats** | follow one of three moving things, then tap it; no clock on the choice | Jax's circus act |

## The minigames (v1 list; each is 20–60 s, much shorter per step)
**Care (house)**
- **Bath, brushing and cooking:** built, see "The care games" below.
- **Potty:** simple and quick: lead her to the spot, praise at the right moment (tap on ring). Keeps it cute, not a chore.
- **Petting:** hot & cold to find the favourite spot; hearts grow near it.
- **Fetch:** flick the ball (hold & release for power, swipe angle); she runs; tap when she leaps to "catch in the air"
  (Agility helps). **Tug:** pull on the beat, release when she lets go.
- **Feeding:** drag food to bowl or table; bowls are filler (50%).

**Training (park):** the five lessons, see "The lessons" below.

**Cups:** 3 rounds mixing the skill's minigames with a judge and crowd, harder than training, 1–3 rosettes.

**Garden (later):** till rows (trace) · water (hold & release) · plant (dig rhythm) · harvest (tap + hold).
**Exploring (later):** sniff-out (hot & cold) · dig spot (dig rhythm).

## The lessons (owner, 25 Dec 2026: "they seem a little boring after time")
Five little games, one a skill, 20 to 30 seconds each, one more thing to look out for at levels 2, 4, 6 and 8. Numbers: `src/data/lessons.js`. Every game is drawn anew (`lessons/plans.js`, pure, repeatable with `opts.seed`), so none is like the last.
| Skill | The game | New at 2 · 4 · 6 · 8 |
|---|---|---|
| Sit | **Daddy says:** tap what the bubble says, Sit or Paw; Wait = hold while something tempting goes past (a ring round the button fills), let go when it is gone. Quick is better, slow is no mistake at first | rows of 2 to remember · rows of 3 · the goose holds up a wrong bubble · rows of 4 |
| Come | **Run to Daddy:** she runs towards us down three lanes; tap the arrows or swipe. Treats and hearts, puddles, socks, balls; a big jump into his arms at the end | a squeaky toy: tap her name four times · the goose crosses · balls that roll · a row of treats that bends |
| Jump | **The course:** she runs by herself; tap = hop, hold = big jump (cones, goose) | two hurdles in a row · the tunnel (don't jump) · a treat in the air · the goose on the track |
| Dig | **Where is it?** three bones under a lawn of patches; three quick taps dig, then her nose says cold, warm or hot. Few digs, more stars | a stone costs a dig · a chest gives one · 16 patches · a mole moves a bone |
| Track | **Who was here?** prints show one by one and fade; tap along the way, she trots after it and finds who it was | duck feet lead the wrong way · the way crosses itself · leaves lie over prints · a second piece of trail |
`tall: true` on a game = the tall window with a **world** in it (`lessons/world.js`: the park as it is now, day or night, or the circus stage), Lara as `lessons/pup.js`, big buttons under the thumbs (`pads.js`), a mechanic a game (`mechanics/says, dash, course, search, trail`). Things in a world are ordered by `layer` (`world.put(key, x, y, layer)`), never by Phaser's `z`: a moved picture forgets that. In about one lesson of three a friend she knows cheers, a butterfly sits down on her or the goose walks past (`extras.js`).
**The line under the title** (the step's `tip`) stands there in every lesson, all the time. **The first time something new comes** `lessons/once.js` shows a hand and one line and the game waits: once in a save (`state.help.tips.new_…`), words in `data/lessons.js` (`words`). Daddy says: hold, row, goose (no clock, no mistake) · Come: the first treat beside her, the first thing in her way, the first toy (`teach()` in `mechanics/dash.js`) · Jump: the first hop, big jump and treat in the air, just where the jump has to begin; a bump, and the next one waits again (`LESSONS.course.teach`) · Dig: three taps for a hole, then what hot, warm and cold mean · Track: the first two prints, the first leaves, orange duck feet.
A mistake in "Daddy says" lights up the right button; in a row he does the same place again and only the first slip there counts. Tests: `node tools/test_says.mjs`, `node tools/test_first_time.mjs`.
**How hard:** `node tools/test_lessons.mjs` prints the seconds and the stars somebody gets who plays all right (110 ms off, one in twelve wrong): three stars in about 80 of 100 games at level 1, about 40 at level 10, a rosette (2 stars) nearly always. Circus cups play the same games on the stage, up to level 12.

## The care games (P9, owner, 26 Dec 2026: "as good as the training games")
Bath and brushing take 25 to 35 seconds, a dish 30 to 45. `tall: true` = the tall window; `set: 'tub' | 'salon' | 'kitchen'` = a stage that stays from the first step to the last (`care/sets.js`), so one game flows on without a card between the steps. Numbers: `src/data/careGames.js`.
**What to do always stands there** (P10, owner: "a little unclear what to do"): one short line on a strip close to the thing, from a move's first moment to its last, also when he knows it (`care/sign.js`; a move's first line is its `tip`, the next ones `says` in `data/careGames.js`). The title is the step's name. When the moment has come the line is gold and big ("Let go!", "Now! Tap!", "Catch it!"), a slip says why for a second ("Too early"), small signs count eggs, pots, pancakes and toppings that are left.
**The hand** shows a move the first three times it is played until it was done right once, never only until the first touch, and comes back after 4 seconds without anything right (`HELP.care`, `HELP.wait` in `data/help.js`). A move says `did()` (that was right), `anew(line)` (now comes something else), `slip(words)`, `count(kind, all, done)`, `grows(share)` (a job of rubbing), all in `care/move.js`. **Look at the thing, not at a gauge:** foam, colour, steam and her face say how far it is. Nobody can fail.
| Game | Moves (one file each in `mechanics/`) |
|---|---|
| Bath | **scrub** (foam piles up, her face stays free, one ticklish spot) · **rinse** (the finger moves the shower, eyes shut under water) · **shake** (she trembles more and more: swipe the towel up in time) · **towel** (soaked to fluffy patch by patch, nothing covers her), rolled up, pop |
| Brushing | **groom** (long slow strokes the way her fur lies make it shine, tangles want short slow ones) · **fluff** (one tap, poof; not rated) |
| Cooking | **crack** (two taps, pull apart) · **pour** (hold to the golden line in the bowl) · **whisk** · **chop** (quick taps) · **pan** (swipe up, catch) · **pot** (let go when the lid dances) · **oven** (tap when golden) · **top** (lay it on wherever you like) · **twirl** (the fork) |
Every dish has a move of its own: pancakes the pan, porridge the pot and the berries, stew the pot three times, cake the oven and the icing, pizza the topping, spaghetti the fork, ramen laying the bowl. Lara peeps over the counter's far edge, sniffs, drools, steals a piece after 7 seconds without a touch, and tastes before the stars come.
**Files** (`src/minigames/care/`): `room.js` (the room behind, the masked world, `layer`), `pet.js` (Lara in it: looks, eyes, lean, signs), `coat.js` (dull to shiny, wet to dry on her picture), `foam.js`, `move.js` (what all moves share; kitchen: `cook.js`), `tub.js`, `salon.js`, `kitchen.js`, `bowl.js`, `dish.js`, `sign.js` (the line).
**The dish looks like its painted picture** (`dish.js`, BASES): the cake comes out of the oven bare and the painted one appears where he rubs, from 72 of 100 the rest closes by itself (the pizza's sauce too); the pizza is laid with slices and flakes and baked into melted cheese on its painted plate. The bare cake, the porridge bowl and the pieces (`assets/care/cake_bare, porridge_bowl, bit_*`) are cut from the paintings by `tools/make_dish_parts.py`: run it again when one of those dishes is drawn anew. The finished dish stands big before her for a good second, then peeps out under the results card.
**The dish he laid** is one picture, `care-dish`; `scenes/roomCare.js` puts it before Lara's bowl while she eats. It is not saved; without it the usual picture shows.
**A new dish:** an entry in data/minigames.js with `set: 'kitchen', tall: true`, two to four of these moves, and `plate` (its finished picture) unless its last step is `top`.

## Feedback kit (owner-approved lavender artwork staged; code draws text with the game font where possible)
For implementation use `assets/incoming/minigame_feedback/` (five replacement lavender atlases and the exact `good_girl_hero.png` preferred popup); the old pink atlases are archived and superseded. See inbox README for layout.
- **Praise words (owner: no bubble border, just text that pops):** each rating tier has a pool of Daddy's praise
  lines, one picked at random (`src/data/praise.js`). They pop up as big chunky rounded words with a thick plum
  edge and soft shadow, in a tier colour (Perfect gold, Great rose, Good lilac, Almost sky blue), bounce in with a
  little tilt, float up and fade. Same style for "Ready? Go!" and the combo number. No bubble images are used.
  Where they go: see Call-out placement above.
  - Perfect: Good girl! · Best girl! · Clever girl! · Perfect! · Amazing, Lara! · So good!
  - Great: Great job! · Such a smart pup! · Well done! · Look at you!
  - Good: Nice one! · That's my girl! · Good try! · Getting there!
  - Almost: So close! · Almost! · Try again, you've got this! · You can do it!
- **Combo number** (x2 x3 x4 …, same pop-up text), **star burst**, **sparkle trail** that follows a swipe, **tap ripple** at the touch point.
- **Result banner** for 1/2/3 stars with rosettes, and "Recipe complete" / "Cup won" ribbons.
- **UI pieces:** closing ring + target, rhythm lane + note, heat gauge, power gauge, progress ring, "Ready? Go!" bubbles,
  skip/retry buttons, step icons (chop, stir, pour, flip, plate).
- Existing fx to reuse where they fit: confetti, coin_reward, magic_twinkle, gentle_retry, happy_bounce, landing_poof.
- Sound: every hit tells the bus (`minigame:hit`, `minigame:sound`), `data/sounds.js` says what is heard. A new move only has to tell what happens.

## Code layout (built in Session B, Dec 2026)
`src/minigames/engine.js` = the Minigame scene laid over the room (the step's name, steps, Skip /
Retry, results; `startMinigame(idOrDef, { level, rewards, onDone })`), `rating.js` (the one place that rates; how quick rings, gauges and pauses are: `PACE` in data/minigames.js, one number each),
`feedback.js` (praise words + where they go, Ready? Go! line, combo number, ripple, sparkle trail, star burst,
results banner),
`look.js` (colours, bold lines and bars), `stageWindow.js` (frame, background, progress bar, flash), `stageLara.js` (Lara on the stage: spots, face, reactions), `ringPlan.js` (ring sizes, pure),
`stage.js` (code-made pictures: bubbles, drops, clods, arrows, star, hit and miss marks; ghost hand), `mechanics/*.js` (one file per mechanic: ring,
stir, hold, trace, juggle, hats, the five of the lessons, the fifteen of the care games; register new ones in `mechanics/index.js`). Data: `src/data/minigames.js` (RATING +
every minigame's steps; the fields each mechanic reads are listed at its top), `src/data/praise.js`, recipes in
`src/data/recipes.js`, bath/brushing in `src/data/care.js`, star rewards in `src/data/economy.js` (`starBonus`).
Care games start through
`src/systems/rewards.js` `play()` (pays the stars, and a game that closes without a result still counts: no game
over). Any step can set the stage Lara's `pose`; hold's `gauge` can move.
**Help** (`systems/help.js`, numbers `data/help.js`): a move gets its tip card + ghost hand in the first two games it appears in, once per game; the first step then starts with "Ready? Go!". After that only the step's name shows for a moment while it starts. Two bad goes in a row at a move bring its card back once. Other how-to lines in the game use `help.first(id)` (three times). Settings has "Show help again".
**Lessons** (`flow: true`, `ui/training.js`): no tip card after two lessons in a skill, and `opts.result` ends them in one small card (`ui/lessonEnd.js`) with "Again", which starts over at once. Every tap answers, also one that comes too early (a sound, a small bounce).
A game with `quick: true` (the bakery's one touch, `TOUCHES` in data/bakery.js) has one step, a shorter tip card and no results banner.
The bakery's **tray** (tap the pieces of an order) is not an engine mechanic: it lives on the shift screen, `src/ui/shift.js`.
**Circus acts** (`data/acts.js`): a stage can have a room picture behind it (`stage.picture`, `crop`) and a friend on it (`stage.guest`, `stageGuest.js`: poses + speech bubble, `mg.guest.pose()` / `.say(pool)`; `say(pool, { calm: true })` waits its turn).
`walkOff: true` = Skip leaves the game with no result. What a round will do is planned first by the pure `actPlans.js`, so `tools/test_acts.mjs` can prove it is fair.
A mechanic reports a judged action with `mg.hit(tier)` (no position: the engine places the praise) and lists its
targets in `avoid()`.
**Lively looks** (Dec 2026, night plan part 12): none of it touches time, windows, counts or stars.
`stageLara.js`: she watches the finger (`watch`), sniffs at steam (`feel`), trembles while she waits (`tremble`).
Between two steps the old things stay on the table for the usual pause (`rest()` of a mechanic hides its gauge and rings) and melt into the next ones (`engine.clearOld`, `comeIn`).
**Not the same twice** (P5): `vary.js` changes a game with `fun` a little each time (one circle, slice, pancake or tangle more or less, where the line or the good moment lies, where the ticklish spot is, the order of the steps in `swap`); speed, windows and stars stay. `passer.js` = what comes along at the window's edge (Odin begs, a visitor's own `hungry` line, a rolling egg, the rubber duck; the last two can be tapped). A dish done with three stars twice (`ECONOMY.quickFrom`) can be cooked in its one finishing step (`quick`), same stars and rewards.

`surprise.js` + `data/surprises.js`: at most one small surprise a game (chance `SURPRISE_CHANCE`), in the pause or on a quiet moment, never over a ring or a gauge. `fun: 'cook' | 'bath' | 'brush'` on a game says which list it uses; the bakery's touches, circus acts and friends' games have none, the lessons have their own (`EXTRAS`).
Tests: `node tools/test_minigames.mjs` (data) and `node tools/test_minigame_play.mjs` (every game played to the end in headless Chrome), `node tools/test_cooking.mjs` (the kitchen explains itself, a careless finger gets on, the dishes are whole).
`node tools/test_lessons.mjs` (the five lessons without a screen: fair, playable, long enough) and `node tools/test_lesson.mjs` (a lesson from the tap to "Again"). Settings → Extras → Practice tries every mechanic. Headless Chrome runs ~3x slow, so timing feels slower there
than on the phone.
