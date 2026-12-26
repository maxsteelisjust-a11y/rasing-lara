# Raising Lara — Design Document
*Living document. Sections are numbered so a chat can say "do §5.2" and only read that part.*

---

## 1. Vision
A cosy, pretty, touch-first pet simulator. Daddy raises Lara from an egg into a grown, skilled
companion, decorates their home, grows a garden, befriends famous visitors and explores trails
beyond the park. It should feel like a polished mobile app: every tap answers with motion,
sparkle and sound.

**Pillars**
1. **Touch feels alive.** Nothing happens through a plain button if a gesture can do it.
2. **Care matters.** Lara's needs pull you home; good care shapes who she becomes.
3. **Always something to unlock.** New skill → new place → new visitor → new item.
4. **Pretty and soft.** Pastel pink/lilac pixel art, lanterns, petals, moons, bows.
5. **Easy to grow.** All content in data tables (see CLAUDE.md).

**Audience:** female-leaning cosy-game players. **Not published.** Android APK at the end.

---

## 2. Core loop
```
 Wake up ─► Care (feed, wash, potty, brush) ─► Train skills ─► Go out (park/town/trail)
    ▲                                                                   │
    │      Decorate, dress up, cook, garden  ◄── coins, items, seeds ◄──┘
    └──── Sleep (day ends, Lara grows a little) ◄── needs run low, come home
```
- **Minute loop:** a gesture interaction (scrub, feed, fetch) with instant juicy feedback.
- **Session loop (5–15 min):** fill needs → do 1–2 activities → earn coins/XP → spend.
- **Day loop:** visitors rotate, garden grows, daily wish from Lara, daily reward.
- **Long loop:** age stages, skill mastery, visitor friendship stories, house & town upgrades,
  card collection.

---

## 3. Lara

### 3.1 Needs (0–100, drain in real time, slower while app closed, never kill her)
| Need | Drains from | Refilled by | Low effect |
|---|---|---|---|
| Hunger | time, play, training | feeding, cooking | sad, slower training |
| Thirst | time, play | water bowl | sluggish |
| Energy | play, training, exploring | sleep, naps, certain food | refuses activities, "Exhausted" |
| Hygiene | time, garden/digging, trails | bath, brush | dirt sprites, sickness risk |
| Bladder | eating/drinking | potty (toilet / garden) | accident → hygiene + mood hit |
| Fun | time | play, toys, visitors | bored, wanders |
| Affection | time | petting, praise, carry | sulks |

**Mood** = weighted average → drives idle poses, speech bubbles and XP multiplier.

### 3.2 Conditions
- **Sick** (low hygiene or hunger for long): sneezes, lower stats; cure = medicine from Town clinic or herbal tea from garden.
- **Exhausted:** energy 0 → refuses activities, naps where she stands.
- **Dirty:** visible mud/leaf overlays that wash off where you scrub.
- **Overjoyed:** all needs high → sparkle aura, bonus XP.

### 3.3 Ages
Egg → Puppy → Young → Grown (+ late "Awakened" winged form as an ultimate unlock — art exists).
Growth is driven by days cared-for, not raw time. **Care quality shapes traits** (Tamagotchi style):
e.g. lots of training → *Athletic*, lots of petting → *Cuddly*, garden time → *Nature-lover*.
Traits change idle animations, dialogue and small bonuses. A **Growth Book** shows all forms/traits.

### 3.4 Personality touches
- Daily **wish** ("I want to dig!", "Can we see Gojo?") → bonus reward when granted.
- Reacts differently to touch zones: head pat, ear scratch, chin, belly rub (rolls over), tail (startled).
- Remembers favourite food/toy; follows Daddy's finger when bored.

### 3.5 Look & dress-up
- Accessory slots: **neck** (12 pastel collars), **charm** (3 pendants: necklace alone, hang from the collar
  when one is worn), **head** (ribbon, tiara, halo, clip), **fur** (fluffy ruffs), **back** later (wings, cape).
- Only pastel pieces that match Light Lara are used. The 12 dark collars (collar0–11) in assets are not in the game.
- Accessories attach to anchor points per pose (data table), so every pose stays dressed.
- Dye/colour variants later.

### 3.6 Lara in her world (owner notes, Dec 2026)
- She looked **too bold** next to objects and **possibly too big**. Fix: follow ART_GUIDE.md
  "Characters vs. world" (plum outline on Lara + props, room light tint, contact shadow, soft rim light).
- Size: make her smaller (start ~20% smaller, roughly den-opening height) and scale with depth
  (smaller further back). Add a **Lara size** slider in Settings for testing, then lock the chosen value.

---

## 4. Interactions (the heart of the game)
Every interaction: **gesture → continuous feedback → finish flourish → reward pop.**
Feedback toolkit: squash & stretch, particles (fx sheets), screen-soft shake, haptics (APK),
sound, Lara reaction pose, number pop.

### 4.0 Controls, movement & autonomy (owner decision, Dec 2026)
- **Tap to move:** tap the floor → Lara walks there. **Hold to move:** she follows Daddy's finger while held.
  Tap/stroke ON Lara = pet/interact (unchanged). No drag-to-look camera; the camera follows Lara.
- **Rooms flow like the original game:** walking her to a room's edge or door slides smoothly into the
  next room (bedroom ↔ living ↔ kitchen ↔ bathroom, living → garden). The **front door** leads outside
  to the park (once unlocked). Exits are defined per room in `data/rooms.js` (edge or door zone → target).
- **Autonomy stays on:** when Daddy isn't steering, her brain keeps choosing behaviours (wander, nap,
  eat, sniff, go to den). A Daddy command overrides it; autonomy resumes after a few idle seconds.
- **Camera zoom (owner: too zoomed in on Lara):** rooms show about 70% of the room width (not a tight crop),
  with a dead-zone so the camera only moves when she nears the screen edge. Outside places show wider still.
  A Zoom setting (Close / Normal / Wide) lets the owner tune it; default Normal.
- **Accessories must sit right on every pose.** In-game **Fitting room** (Settings): pick a pose + item,
  drag/pinch/rotate it into place, Save (stored in the save) and Copy (numbers to paste into
  `data/lara.js`). Poses where an item can't look right hide that slot rather than float.

### 4.1 Feeding
Bowl slides in; drag food item from a tray to the bowl or straight to her mouth. She leans in,
chomps (crumbs fx), tail wags faster as hunger fills. Favourite foods = hearts; disliked = funny face.
Water: tap bowl to fill (pour animation), she laps (splash fx).
*Bowls only restore up to 50%; full meals come from the kitchen, see §4.8.*

### 4.2 Bath (mini-scene in bathroom)
1. Drag Lara into tub. 2. **Scrub** with soap: foam builds where your finger moves (paint mask), dirt
clears. 3. **Rinse** with shower head: drag to wash foam away. 4. **Towel** rub. 5. She **shakes**
(rinse_shake fx) and sparkles. Score = coverage %, bonus for full coverage.

### 4.3 Brushing
Brush follows finger along her fur; strokes in the right direction give glints and tangles pop off.

### 4.4 Potty
Toilet in bathroom/garden. When bladder high she does a little dance; carry her there in time.
**Owner decision 21 Dec 2026 (built as a small feature):** the bathroom gets a toilet (`furniture/toilet`, a slot). Tap the toilet or the dock's Potty button: Lara walks over, hops up and sits. Daddy coaches her in speech bubbles, sometimes
"Hold it, hold it… Go!" then "Good girl!" (several variations in `data/speech.js`, plain and sweet, so it does not repeat every time). Optional tiny hold minigame (existing `hold` mechanic, never fails, stars = small bonus). She then hops down with a happy sparkle and a flush
sound/sparkle; bladder refills, small love and coin bonus (numbers in `data/economy.js`). Nothing is ever shown beyond her sitting on the toilet: keep it cute and clean. If the need hits 0 she has an "oops" (hygiene + mood hit, Daddy tidies up with a sparkle, no shaming).
Art: a Lara-sitting-on-toilet pose (placeholder: her sit pose on the seat) and an optional tiny flush sparkle.
**Built 22 Dec 2026:** `systems/potty.js` (trip, reward, oops) + `scenes/roomPotty.js` (the scene); numbers in `ECONOMY.potty`, lines in `SPEECH.potty`. She only goes at 80% or lower ("Not yet, Daddy!" above that). No hold minigame (kept simple). Placeholder = her idle pose on the seat. Entry points: the toilet, the bathroom dock's Potty, the Care sheet.
**Changed 24 Dec 2026 (owner):** the toilet is part of the bathroom's picture. Once she sits, Daddy taps to encourage her: every tap moves a small bar and his lines cheer her on, then "Go!", "Good girl!" and her happy line. No timer, no failing: she just waits.

### 4.5 Sleep
Tap the lamp → room dims, crossfade to night tint, dream bubbles show what she dreams about
(hints at today's memory). Holding a finger on her = cuddle bonus.
Built 22 Dec 2026: the lamp is a lights-out switch (tap again to wake her); numbers in `data/bedtime.js` and `data/petting.js`.

### 4.6 Play & fetch
Flick the ball; physics arc; she chases, catches mid-air if her *Agility* skill is high, returns it.
Toys: ball, rope (tug of war: hold and pull), bunny, duck (squeak).

### 4.7 Petting
Hold and stroke — affection fills along stroke length; zone-specific reactions (see 3.4).
Built 22 Dec 2026, with Daddy's praise (she loves praise): spots and reactions in `data/petting.js`.

---

### 4.8 House rooms, purposes & flow (owner decisions, Dec 2026)
Each room has ONE clear purpose, so the house has a daily rhythm:
- **Bedroom (hub):** sleep (den), snack bowls, play (toy basket → fetch/tug), and the way out to the park.
- **Kitchen:** real meals + cooking. **Bathroom:** bath, potty, brushing. **Lounge:** see below.
- **Bowls are fillers.** Food bowl and water bowl each restore only up to **50%** of hunger / thirst. When she
  needs more, a prompt sends the player to the kitchen. Bowls refill free after a cooldown. They come in
  styles (decoration slot, §10.1).
- **Kitchen meals restore to 100%.** Cooking always restores fully; the minigame decides the *quality* (stars
  → bonus happiness / coins / mood boost, rare recipe unlocks), not whether she is fed.
- **Fridge (tap):** opens the **Market menu**: buy ingredients and ready snacks with coins. Fridge also shows
  what is in stock. **Stove or table (tap):** opens the **food menu**; pick a recipe. If ingredients are missing
  the menu says so and offers to buy them right there (goes to the Market menu), then continues.
- **Cooking minigame (stove):** short, 3-4 steps per recipe, a little challenge, not baby-easy: e.g. chop to the
  beat, stir in a circle without spilling, flip at the right moment (see cooking reference in docs/reference),
  heat control so nothing burns. Harder recipes = more steps and tighter timing. Score = 1-3 stars; a burnt dish
  still feeds her but with no bonus. Table: Lara eats the finished meal there.
- **Home button:** a Home button on the bottom bar returns the player to the bedroom from anywhere (any room, the
  park, later the town). Always one tap.
- **Moving through the house:** hold toward a room edge to keep walking and the next room slides in smoothly
  (as in the original game); the camera follows Lara. No loading flashes.
- **Unlocking variants:** every decor slot starts with 3 variants. More come from the shop (coins), friendship
  levels with visitors, quests, and exploring (finds on trails). Data: each furniture entry has `unlock:
  {shop: price} | {friend: name, level} | {quest: id} | {scent: true}` in `src/data/furniture.js`.
- **Lounge (owner: a cosy place):** the comfort room. Sofa for cuddles (raises Bond and happiness), TV for
  cosy shows and the **card binder**: the lounge is the **collection area** (§8). The plush dolls have a page in the Journal's Collection and come out from under the sofa when she plays (the stand went on 25 Dec 2026, owner).
  Training is NOT here: it is outside in the park (§5).
  **As built (23 Dec 2026):** the big furniture is painted in and every piece can be tapped (`painted` in `data/rooms.js`): sofa = cuddle, TV = a short show, fire = evening nap, window = garden watching, left shelf = cups won, frames = her two closest friends. She does these alone too, more often the ones Daddy uses (`data/homeSpots.js`, `systems/cosy.js`).
- **The other rooms live the same way (24 Dec 2026):** bedroom window, shelf, hanging moon; kitchen cookie jar (one a game day), sink, oven, cushion; bathroom tub, towels, window, rug. Her day has a gentle rhythm: stretch and window in the morning, kitchen at mealtimes, lounge in the evening, bedroom when sleepy. She may ask at a door, at most twice; only Daddy changes rooms.

### 4.9 Minigames & feedback (Dec 2026)
All care, cooking, training, cup and garden minigames share one engine and a shared rating
(Perfect / Great / Good / Almost → 1–3 stars, forgiving, no game over). Full design, mechanics list,
feedback kit and code layout: **docs/MINIGAMES.md**.

## 5. Skills & training
Skills are **useful in the world**: they open paths, beat obstacles and win cups. Training happens
**outside, in the park's training area** (owner decision), like the original game, never in the house.

**Skill levels 1–10, in three tiers (1–3, 4–6, 7–10).** Training raises XP inside a tier; to go past a
tier's top level Lara must **win that skill's Cup** (§5.2). So cups gate skill growth, skills gate zones.

### 5.1 The skills (starter list, easy to extend in `src/data/skills.js`)
The five lessons are little games of their own since 25 Dec 2026: docs/MINIGAMES.md "The lessons".

| Skill | How you train it (short minigame, harder per level) | Used in the world |
|---|---|---|
| **Sit / Wait / Paw** (Manners) | ✔ "Daddy says" (25 Dec 2026): do what the bubble says, remember rows, wait while something tempting goes past | stay on a pressure plate, wait while Daddy opens a gate, visitor quests |
| **Come** (Recall) | ✔ "Run to Daddy": down three lanes, treats in, puddles and balls around, into his arms | call her across gaps, lure her out of danger, recall in a cup |
| **Jump** | ✔ "The course": she runs by herself; tap = hop, hold = big jump | logs, ditches, low fences, shortcuts |
| **Agility** | swipe left/right/duck through a mini course | dodge swinging branches, rolling rocks, wild critters |
| **Track** (Scent) | ✔ "Who was here?": prints show and fade, tap along the way | once a day a trail of paw prints outside, with a keepsake at its end (`data/scents.js`). No cup: following scents lifts its cap |
| **Dig** | ✔ "Where is it?": her nose says cold, warm or hot; three bones in few digs | dig spots, buried treasure, cards, planting, ways under fences |
| **Swim** | hold-and-release strokes against a current | rivers, the lake, water routes |
| **Performance** | repeat a growing pose/trick sequence | cups, Vox's "Lara Live", town shows |
**Tricks** ✔ built (25 Dec 2026, `data/tricks.js`): Daddy asks for one with Talk. What a lesson taught her goes by its level (0 = a sweet wrong try, 1 wobbly, 3 neat, 6 showing off);
each friend but Max teaches one more at 4 hearts, better with every time she does it. **Habits** (`data/habits.js`): what Daddy did most in the last 7 days on which he did something tints her own ideas a little.
Later skills can be added the same way (Moon Energy from Gojo at 6 hearts: a hero power in card duels, §8).

### 5.2 Cups (dog-show tournaments in the park)
Each skill has a ladder of cups: Puppy Cup → Garden Cup → Moon Cup → Star Cup (names editable). A cup is a
staged show on a park stage (crowd, judge, scoreboard): 3 rounds of the skill's minigame, harder than
training. Results: 1–3 rosettes → coins, decorations and accessories (prizes in `src/data/cups.js`). **Win a
cup to lift the skill's level cap to the next tier.** Replays give smaller prizes. Each cup is harder than
the last, same layout as the cups in the owner's original game.
Built (E5, Dec 2026): a round earns a rosette at 2+ stars (gold at 3); 2 rosettes win. Entry gates = skill level (Puppy 3,
Garden 6, Moon 8, Star 10); Puppy lifts the cap to 6, Garden to 10. Prize item at the first 3-rosette show; the first Moon Cup
win also gives the Moon Sprite card. Numbers in `ECONOMY.cups`.

### 5.3 Skill gates in exploring (examples, edit in `src/data/zones.js`)
- Log across the path → **Jump 2** · swinging branch / rolling rock → **Agility 3** · dense flowers →
  **Track 2** · stream → **Swim 1** · gate that needs Daddy to pass first → **Wait 2** · lure Lara off a ledge
  → **Come 3** · loose soil patch → **Dig 2** · high cliff path → **Agility 5 + Jump 5**.
- Each obstacle states its skill + level; if she's too low the game says what she needs ("Lara needs Jump 2").
- Sit/Stay obstacles are short, fun puzzles, never one-tap formalities.

## 6. World & progression
**Unlock order (tutorial flows into progression):**
1. **Bedroom** — hatch egg, pet, feed. 2. **Kitchen, bathroom** — wash, potty, cook later.
3. **Lounge** — cosy room, **collection area** (card binder, trophies, keepsakes; §4.8, §8). 4. **Garden** — dig with Lara, plant.
5. **Park** (home door → park; training area, cup stage, **first visitor**, fetch).
6. **Town** — Lara's Bakery (job), Bow Shop, Curio Shop (§6.1).
7. ~~Trails~~ dropped (owner, 24 Dec 2026): no meadow, woods or lake. Tracking happens in the places that exist (docs/REFINE_PLAN.md §6).

**Build order (owner decision):** finish the **house** first (care loop, kitchen + cooking, bathroom,
den, decorating basics), then the **park** (owner's chosen pixel park in assets/incoming), first visitor
and training, then **garden**, then **town**, then **trails**. Home stays the heart: everything outside
earns things that come back home. Outside places may be pixel style but must follow ART_GUIDE.md.

**Locations art available:** the house rooms, the park, the Moonlit Circus (gate + stage), 2 gardens and a lane (kept in `docs/reference/art_sources/not_used_yet/`).
(The early park meadow/fountain/woodland/grove/lake sketches were removed in the Dec 2026 cleanup; git history keeps them.)

### 6.1 Town (the full plan: docs/TOWN_PLAN.md, 22 Dec 2026)
The town is where Lara gets a job, a wardrobe and a goose problem: **Lara's Bakery** earns coins, the **Bow Shop** spends them,
the **Curio Shop** gives dig finds a use. Later updates are new recipes, stock and jobs, never a new system.
- **Opens** on game day 2 with Sit / Wait / Paw level 1. The park sign is always there: "Town. Dogs must know Sit. Geese banned."
- **Nobody appears before they are earned** (TOWN_PLAN §4): one rule, `systems/guests.js` + `data/guests.js` (met, hearts, bakery
  stars, their hour in town, at most 2 in a shift). A line naming a friend waits until they are met.
- **Customers** are parody townsfolk: the card characters who are not visitors, not animals (TOWN_PLAN "Parody town").
- **Built (T1):** the street (bakery, Bow Shop, the shuttered third shop, the park path on the right), Pierrot's scene, his quest 1
  (find 4 flyers), the guest rule. The shops opened with T3 (`systems/bowShop.js`, `curio.js`).
- **Built (T2):** **Lara's Bakery**. A Help wanted paper hangs in the window after Pierrot's scene ("Must like bread. Must not be the goose."); the owner,
  B., is always napping. A shift = 3 to 5 customers: picture order → fill the tray (tap the pieces) → one short touch (stir, hold, ring or trace) → bell →
  Lara carries it over. No timer, no game over, always paid. 3 shifts a day, 12 energy each, open 8 to 21, a daily special with double tips (a Wild berry makes a second one).
  Eight parody customers, each with a running gag; visitors only through the guest rule. Surprises: the goose robs the counter, the power goes out.
  Five bakery stars (points + Come 1, Sit 3, a Puppy Cup, a Garden Cup) open new bakes, a longer queue and at last her name on the sign.
- **Built (T3):** the Bow Shop (daily shelf, hold, Vox's rack) and the Curio Shop (selling finds, Mahito's reshaping, Friend Packs).
- **Built (T4):** the regulars' twists, all visitor quests, recipes and treats. **Built (T5):** the Noodle Bar, the evening job (18:00 to 21:00) from 4 bakery stars,
  sharing the bakery's 3 paid shifts a day and its pay. The town Arena is dropped (cups already live in the park and the circus).

### 6.1b Moving between places (owner: same logic as the original game)
House ↔ Park ↔ Town, the way the original does it: front door → park; park exit → town; the same way back.
The **Home button** always returns to the bedroom from anywhere. Place art must flow: a visible path leaves
each scene toward the next (scenery continues across the edge). *Code session: read the original game's route
logic once and copy it; do not invent a different one.*

### 6.2 Trails & exploring
**DROPPED (owner, 24 Dec 2026): do not build the meadow, the other trail zones or wild battles.** Tracking and keepsakes use the existing places: docs/REFINE_PLAN.md §6. What is below is only history.

Zones in a chain, each its own scene and each opened by a skill gate (§5.3): **Park → Meadow → Woods → Deep
woods → Lake → Hills** (extendable in `src/data/zones.js`). Inside a zone: forage items, **dig spots**
(sparkle cracks, Animal-Crossing style: treasure, seeds, rare **cards**), obstacles, hidden paths, villagers.
- **Tracking** reveals hidden dig spots and paths; **Digging** opens them. Higher skill = rarer loot.
- **Villager homes:** some zones hold a first meeting; others lead to a visitor's home. Once a home is
  discovered, the player can **teleport to it** from the map to hang out. No walking the path again.
- **Friendship quests:** as friendship grows, a friend may need help and quest items appear in zones (a lost
  ribbon in the meadow, a rare flower in the woods). Spawns are data: `{zone, item, needs: friend+level}`.
- **Energy and hunger drain** outside, so trips end with going home; Lara never faints, she gets sleepy and
  wants to turn back.
- **Encounters:** moving through wild areas has a small chance to trigger a battle (§8, card duel). Her **Track** skill
  lowers the chance and lets her sniff out danger early.
- **Camera:** places outside are shown **wider** than the house (see §4.0 camera note), so running doesn't
  mean constant scrolling.

---

## 7. Visitors (famous characters, stay true to personality)
Each visitor: friendship 0–10 hearts, gift likes/dislikes, a quest chain, heart scenes at 2/4/6/8/10,
signature mini-activity and a plush reward. **Each visitor's Legendary card** arrives at 4 hearts (§8, docs/CARDS.md).

| Visitor | Personality | Role / activity |
|---|---|---|
| **Gojo** | cocky, playful, protective, overwhelmingly strong | training mentor/rival; throws orbs for fetch, infinity-sparkle |
| **Mahito** | curious, mischievous trickster, unsettling grin | prank quests (hides items, swaps decor), puzzles |
| **Vox** | vain TV showman, glitchy when annoyed | "Lara Live" performance show, sells premium items |
| **Pomni & Jax** | Pomni anxious & sweet, Jax smug prankster | circus minigames, chaos events |
| **Pierrot** | theatrical gentle clown | juggling, gifts, storytelling |
| **SMG4** | frazzled, sarcastic, loyal director who films everything | photo shoots ("Blooper reel"), "Take two!" fetch, props quests |

Visitors appear by day/location/progress. First visitor arrives when the Park unlocks.
**Who they are:** `docs/CHARACTERS.md` (personalities, likes, never-lists, heart ladders); **how they talk:** `docs/VOICES.md`.
Later: more visitors added by data only.
**Dialogue look:** portrait + pastel speech bubble in a framed panel (docs/reference/visitor_speech_bubbles.jpg).
Each visitor has line pools in data (greeting, idle, gift liked/disliked, quest, heart scene) in their voice.
### 7.1 How we meet them: discovery events (owner idea, 20 Dec 2026; owner asked to build it: Gojo, Mahito, Vox, Pierrot BUILT in E4b)
Not every visitor just turns up at the park. Some are **found or triggered by an event**, which makes meeting them a
little story. Each visitor has a `meet` entry in data (`src/data/meetings.js`: trigger conditions, scene steps, result).
Three kinds: **Arrives** (knocks or appears at a set time), **Found** (a trail or place Lara discovers), **Event** (a short
scene where Lara helps). After meeting, each gets a **home zone** that is teleportable from the Map (DESIGN §6.2).
| Visitor | Kind | Trigger | What happens | Home zone |
|---|---|---|---|---|
| **Gojo** | Event | her first lesson in the park | he strolls over in the middle of it and has an opinion, then he is a park regular | Gojo's academy (after his 6-heart quest) |
| **Mahito** | Found | from day 5, after her first dig: a toy goes missing | paw-print clue trail (uses Track/sniff), a giggle, he pops out of a hollow | the Prank Burrow (under a big tree in the park) |
| **Vox** | Arrives | first time Lara turns on the lounge TV from day 4 on (later: buying a TV in town) | the screen fuzzes and his face appears and invites her to "Lara Live"; next day he is in the park | the Lara Live studio (a TV-set zone) |
| **Pierrot** | Event (BUILT in town, T1) | the first walk into town (day 2 + Sit), starts by itself | he holds out a flyer nobody takes; the goose runs into him and pecks him three times (HONK. [extremely rude]), he looks to Lara for help; she barks it off him and Daddy taps to put a plaster on his sore finger; not one word, only pantomime. Then his quest: find 4 flyers. A save that met him in the park sees it once as "The goose is back" | the Moonlit Circus (below) |
| **SMG4** | Event | park, from day 6 and 2 digs | the park freezes with a spinning blue "buffering" ring; Lara barks it back to life; he pops up from behind a laptop, "Nobody touch the park!" and asks to film her | SMG4's Edit Bay (a studio of screens, later) |
| **Pomni + Jax** | Found (BUILT) | after Pierrot reaches 2 hearts, "a circus tent has appeared" | Pomni hides behind the tent and needs a quiet minigame to coax her out; Jax is caught pranking on the roof | the circus caravan |
Rules: events are **never missable** (they wait until the trigger is met, then show a "!"); **no fear or danger** (the goose is
silly); every meeting gives a small reward and a first heart; the first meeting is a short scene (4-8 bubbles) plus at most one tiny minigame.

### 7.2 The Moonlit Circus (zone idea from owner's mockup, 20 Dec 2026)
A magical place found by following a trail from the park, **always warm evening** (one lighting, so it needs no day/night
art pair). Four scenes in a chain, walkable both ways: (1) **Willow Bridge**: a stream Lara cannot walk in, crossed by the wooden
bridge (always) or by the stepping stones (need **Jump 3**; this teaches skill gates), (2) **Lantern Lane**: a path to the tent,
decoration only (the cart and the lantern are scenery: shops belong to the town),
(3) **Tent Gate**: the entrance and Pierrot's greeting spot, (4) **The Stage**: the **Performance cups** and the circus
minigames with Pomni and Jax, plus Pierrot's puppet stories. Art uses the owner's approved circus-specific wine-red/burgundy and antique gold reference: cool moonlit violet shadows,
warm amber lantern pools, focused stage spotlights, and rich pixel-storybook detail. The earlier pastel restyle is superseded;
this is a cosy theatrical night setting, not a dark/gothic theme. The scenes flow into one another (owner's numbering 1 to 4), so the zone can **grow in three sizes**: **small = 3 + 4** (Tent Gate and Stage;
enough for Pierrot, the cups and the circus minigames), **medium = 2 + 3 + 4** (adds Lantern Lane), **full = 1 + 2 + 3 + 4**
(adds the Willow Bridge approach with its skill gate). Build small first. Phase: after E5 (cups) and once Pierrot's meeting is built.
**Built (full, 23 Dec 2026):** `circus_willow_bridge` + `circus_lantern_lane` in `data/zones.js`, one warm evening picture each. The park's Circus way now
arrives at Willow Bridge; the three open together (`opens: { place: 'circus_gate' }`), so an open circus stays open. The water: `creek` in the zone, walked round by `core/walk.js`
(a tap in it lands on the nearest bank; walking across goes over the bridge). The stones: `creek.stones` (`scenes/creek.js`): a sign, a hint the first time Daddy arrives,
a tap that hops her over at Jump 3. Nothing is paid for it. The Map's friends' pin still jumps straight to the Tent Gate. Test `tools/test_creek.mjs`.
**Built (small, 21 Dec 2026):** `circus_gate` + `circus_stage` in `data/zones.js` (fixed warm lighting `sky`, no day/night pair, `map: false`). It **opens when Pierrot has 2 hearts**, from game day 3 at the earliest
(`opens` in the zone data, `systems/places.js`): a "🎪 Circus" sign appears in the park, the Map pin says what is missing until then. Pomni + Jax are met at the Tent Gate
(`pomni_jax` in `data/meetings.js`: a quiet moon trail to coax Pomni out, Jax dropping off the tent roof) and visit it 17-22h. The Stage hosts the **circus cups**
(`data/circusCups.js`, Circus cups on the circus dock): Ticket / Big Top / Starlit Gala, each three acts = the Sit, Come and Jump minigames, gated by those skills at 3 / 6 / 8 and by winning the cup before; Pierrot judges in pantomime.
**Built: the Circus Acts (23 Dec 2026):** the **Acts** button on the circus dock, two touch games on the Stage with the friend standing there (`data/acts.js`, rules `systems/acts.js`, numbers `ECONOMY.acts`).
- **Pomni's juggling:** Pomni throws balls to Lara, tap (anywhere) as each reaches her nose. 5, 7 and 9 balls, each a little sooner than the last; a toy duck and a goose fly among them. A missed ball plops and rolls off, Pomni panics.
- **Jax's hat shuffle:** a biscuit drops **into** one of three upturned hats (the approved hats are open at the top), he shuffles, tap the right one. Two hats a round. Round 1 is honest; then he fakes a swap and points at a wrong hat (when he points he **always** lies),
  then the biscuit hops into the next hat in plain sight and a duck flies over while the hats go on slowly. Nothing is ever hidden. A wrong hat is "Almost" and Lara still gets the biscuit.
- **Opens** once that friend qualifies by the guest rule (Pomni, Jax: 2 hearts and 3 bakery stars). Closed 12:00 to 16:00, while that friend is in town. Three levels each; 3 stars open the next.
- **Paid:** 2 shows a day of each act, ⚡6 each, 10 / 16 / 22 coins for 1 / 2 / 3 stars, +8 for each level up. After that, or below 12 energy, a show is **for fun: free, no coins**. Friendship +2 with that friend once a day. Skip = Lara leaves the show, nothing paid, nothing used up.
- **Pierrot's puppet stories (23 Dec 2026):** from the day after his quest "The smallest show" he plays one new short story a game day on the Stage, for Lara alone: The Rose Thief, One Ticket, The Jealous Moon, Two's Company, The Longest Night, then round again.
  Way in: the card in **Acts**, or tap the mask over the Stage. About 25 seconds, played by the meeting scenes with the three finger puppets and picture bubbles, at most one small tap in each. +2 friendship, no coins, no energy. None while he is in town (8:00 to 12:00); leaving halfway uses nothing up.
  Data `data/puppetShows.js`, rules `systems/puppetShows.js`, number `ECONOMY.puppets`, test `tools/test_puppets.mjs`.
- **Balance with the bakery** (held by `tools/test_acts.mjs`): a show is about half as long as a shift and pays about half; a point of energy earns 0.7 to 1.1 times what it earns at the bakery; a full day of acts (4 shows) pays half to 0.7 of a full day of shifts (3). So the bakery stays the bigger job, the acts are the quick evening one.


---

## 8. Card collecting & card battles (owner decision, Dec 2026: replaces companion hatching)
Hatching companions and egg incubators are **scrapped** (Lara's own egg hatch at the start of the game stays, §3.3). Fighting is a **collectible card game** with the gentleness of a
cosy game: short duels, no gore, nothing is ever lost. **Full design: `docs/CARDS.md`** (card list, numbers, rules, odds,
art list). Decisions (design session, 20 Dec 2026):
- **No elements.** Cards have **rarity**: **Common, Rare, Epic, Legendary**. **Legendary = the nine visitors** (Gojo, Mahito,
  Vox, Pomni, Jax, Pierrot, SMG4, the Grinch, Max, each given at **friendship 4 hearts**, never random) **plus two special things**: **Moon Sprite**
  (win the Moon Cup) and **Daddy's Warm Hug** (seven good care days in all; a missed day only pauses the count). Legendaries never come from digs or packs.
- **Three card types:** **Friend** (Power + Heart, stands in a lane), **Move** (a one-off trick), **Gift** (a bow or bell that
  stays on a friend). Cost in **Stars ★** (1–6). Effects come from a short word list (Zoomies, Fluffy, Heal, Boost, Draw,
  Sleepy, Swap, start-of-turn, Duo), all written as data.
- **Stat scale:** budget = 2 × cost + 1 + rarity bonus (Common 0, Rare 1, Epic 2, Legendary 3). Rarer cards win by what
  they *do*, not by huge numbers.
- **Common, Rare and Epic friends are characters from the fandoms we have, not animals** (owner, 22 Dec 2026: Jujutsu Kaisen, Hazbin Hotel, The Amazing Digital Circus, SMG4; the old animal cards hand their stats to characters, mapping in docs/CARDS.md section 5). More fandoms and characters can join in later waves.
- **First set "Park Friends": 35 cards** (12 Common, 8 Rare, 4 Epic, 11 Legendary). The first 12 (wave 1: Tari, Niffty, Gangle, Luigi, Megumi, Happy Hop, Cosy Bow, Meggy, Toge, Alastor, Gojo, Moon Sprite; today's build still has the animal versions until the new art is processed) arrive with digging; the
  other 23 with the duels and visitors. The first dig finds a **Starter Deck** of 10 Commons.
- **Lara is the hero:** 15 Hearts (16 young, 18 grown). Hero power **Cuddle** (1★, heal 2) from the start; **Moon Energy**
  (2★, a friend gets +1/+1 for good) **taught by Gojo** (friendship 6 hearts).
- **Duel = a moonlight pillow fight at a sleepover (2 to 3 min, final rules in docs/CARDS.md §7):** deck of 10, 3 lanes per side, hand limit 5, Stars grow 2 → 6. Play friends into lanes,
  scoot one friend a turn, press **End turn**: your friends bop whoever is across, left-over Power tumbles on to the hero, nobody bops back. 0 Hearts = asleep. From round 6 it is
  bedtime: both heroes lose 1, 2, 3… Hearts a round, so a duel never drags on.
  **Losing is soft:** a cuddle, a treat, "Try again"; no card, coin or friend is ever lost. Run away from wild duels
  any time. Hint button, guided practice with Gojo, Auto-fill deck, no timers.
- **Collecting:** dig spots (about 1 dig in 3 gives a card; Common/Rare/Epic odds by zone, with a bad-luck guard), wild
  duels, quests (fixed cards), visitor friendship, cups (first-win picks), and **Friend Packs, bought in the binder** (3 cards,
  60 coins, 1 a day, 12 Commons and 6 Rares only, sold out for good one day). **Duplicates:** a deck takes 2 of a Common/Rare and 1 of
  an Epic/Legendary; spares can be traded for coins (3 / 8 / 20).
- **Encounter feel:** exploring can trigger a Pokémon-style swirl ("Oh no, Lara sniffed out danger!") into a short wild duel
  (8 Hearts each, a few cards), then swirl back. Escaping is always possible (Come / Agility / Track help).
- **Where it lives:** the **Lounge is the collection area**: the card binder (opens the Journal's Collection page, with a
  Deck tab), trophies and keepsakes. Duels start from the Visitors dock and trails.
- Data: `src/data/cards.js` (cards), `duels.js` (opponents), `loot.js` (odds), `economy.js` (prices); owned cards and decks
  are in the save. Build order: park plan stage E3, then B1–B4 in `docs/CARDS.md` §10.

---

## 9. Garden & cooking
- **Garden loop:** till soil (swipe hoe) → Lara digs hole (Dig skill) → plant seed → water (tilt can,
  droplets) → grows over real hours with stages → harvest (pluck gesture).
- Crops: berries, carrots, pumpkins, mint, roses, moonflowers…
- **Cooking** in kitchen: combine 2–3 ingredients by dragging into the bowl/mixer → recipe book fills.
  Cooked meals refill more and give buffs (energy, fun, skill XP).
- **Cooking minigames** (optional per recipe, reference docs/reference/minigame_cooking_style.jpg):
  timing gauges like the pancake flip (heat bar → tap at PERFECT), whisking by circling, decorating
  cookies by tracing. 1–3 stars → better buffs. Use the painted kitchen props sheet.

---

## 10. Home decorating
Decorate mode (like My Tamagotchi Forever): pick a room slot (wall, floor, bed, sofa, lamp, bowl…),
swipe through owned/buyable variants, live preview, buy & place. Later: free placement of small décor.

**Odin** ✔ built (25 Dec 2026, docs/REFINE_PLAN.md §11): the owner's own dog lives in the house. Company, mischief and a little care; no hearts, quests or coins, and nothing else depends on him.

### 10.1 Rooms are a shell + slots (owner decision, Dec 2026)
Every room = one **empty room shell** (walls, floor, window, lanterns; day + night) plus **furniture slots**
filled from data. Each slot holds one sprite the player can swap in Decorate mode. Nothing important is
painted into the shell, so anything can be changed, moved or made interactive.
- **Outline rule:** furniture uses the room's own thin soft outline (see ART_GUIDE); only Lara/visitors get the thick plum one.
- **Rugs are swapped, not resized:** pick one of the carpet designs in Decorate mode. Each design is drawn at the right
  size for the room and flattened by the game to match the floor's perspective.
- **Blending rule:** every prop is painted in the same style, light and soft outline as its room, with a
  baked-in soft contact shadow, so it never looks "stuck on" or highlighted. The code adds the room's
  light tint and a shadow as a safety net (same as Lara, §3.6). No glow/halo, no brighter-than-room props.
- **Colour script:** all rooms share the same pastel palette, lantern light and rose/moon/bow motifs, but each
  room has its own accent so walking between rooms feels pretty, not samey: bedroom = blush/rose,
  living = cream/lilac, kitchen = warm cream + sage + butter yellow, bathroom = soft aqua-lilac. Never wash
  the house out to one colour.
- **Bedroom slots:** bed (den/cage-bed, must blend), carpet/rug, food bowl, water bowl, toy basket,
  lamp. Each slot starts with 3 variants to swap between (see §4.8 for how more unlock).
- **Toy basket (interactive):** holds the toys the player owns. Lara sometimes walks over and pulls out her
  current favourite toy on her own and plays with it. Tapping the basket opens the **toy sheet**: pick a toy
  → play **fetch** / tug (§4.6). Her favourite toy changes slowly with play.
- **Kitchen slots:** table (Lara's eating spot: tap table to serve a meal), fridge (tap → see stored food,
  pick a snack), stove/cooker (tap → starts the cooking minigame, §9), floor mat, bowls, wall shelf.
- **Data:** `src/data/rooms.js` lists the slots (position, size, which sprite ids may go there, which are
  interactive and what tapping does). `src/data/furniture.js` lists every sprite (name, slot, price, unlock).
  Adding a new carpet = one art file + one data line, no code.

## 11. Day / night & weather
- Game clock: 1 real minute = 10 game minutes by default (setting: Cosy ×5 / Normal ×10 / Quick ×30).
- Lara sleeps in her den 22:00–07:00 (energy refills); time keeps passing while the game is closed (max 1 day).
- Smooth phases: dawn → day → dusk → night with crossfade between `_day` / `_night` art plus a
  colour overlay. Lanterns glow at night, fireflies & stars, petals by day.
- Weather (later): rain on windows (fx exists), snow, cherry blossom season. Seasonal events
  (Winter Festival, Valentine's, Spring Bloom).

---

## 12. UI & Journal (owner approved the "world is the menu" plan, Dec 2026)
Principle: the world is the screen; chrome is small and fades away. Lara and objects are controlled directly.
- **Slim top bar:** Lara's face, coins, and a small sun/moon only. Need rings stay hidden until a need is low;
  then a bubble pops up by Lara ("I'm hungry"). Tap her face to see all needs. Diary/quest alerts are a small "!"
  on the Journal, so the bell button goes away.
- **One zone-aware dock at the bottom, 5 slots, icons + tiny labels.** Slot 1 = Home (always), slot 5 = Map
  (always), the middle 3 change per zone (`src/data/zoneDocks.js`). The dock fades while the player holds to steer
  Lara and comes back when they let go.
  | Zone | Middle 3 |
  |---|---|
  | Home (bedroom) | Care, Play, Decor |
  | Lounge | Collection, Cards, Dress |
  | Kitchen | Market, Recipes, Pantry |
  | Bathroom | Bath, Brush, Potty |
  | Park | Train, Cups, Visitors |
  | Town | Shops, Jobs, Visitors |
  | Bakery | Shift, Stars, Visitors |
  | Trails | Bag, Skills, Camp |
- **Actions live in the world:** tap bowls (food/water), toy basket (play), bed (sleep), mirror or wardrobe (dress),
  tub (bath), the diary book on the shelf (Journal), shop fronts in Town. **Tap Lara** = a small ring of actions
  around her (pet, cuddle, treat, talk). Press-and-hold an object for its extra options.
- **Journal (scrapbook style):** one book: Lara's profile & traits, Skills, Friends, Collection (items, recipes,
  cards, dolls), Memories, Quests, Growth Book, Settings. Replaces separate tabs.
- **Zoom:** a smooth slider in Settings (not steps), range wide enough to see most of a room. Remembered.
- **Settings (built 24 Dec 2026, `data/settings.js`):** Screen (full screen, zoom, bigger text, less effects), Lara (how fast her day goes by), Help, Save (save now, a copy to keep and load, start over), back to normal settings, and folded Extras for testing.
- **The phone's back button** closes the top screen; with nothing open it asks once before the game is left.
- **Minigame call-outs ("Ready? Go!", praise bubbles):** small, near the action or above Lara's head, never over
  the thing being tapped; Ready/Go as one quick slim banner in the upper third; praise pops above the touch point,
  floats and fades fast.
- Style: rounded cards, soft shadows, serif headings, pink/lilac/cream palette, gentle bounce on open.

---

## 13. Rewards & economy
- **Coins** from training (tiny), cups, jobs, quests, selling crops. **Hearts** (earned only) for rare items.
- XP → Daddy level unlocks shop tiers & places. Skill XP raises skill levels (capped by cups, §5).
- Morning coins: 40 a game day, 20 once Lara has finished her first bakery shift (never before).
- Daily: login gift, Lara's wish, visitor gift. Collections: trophies, keepsakes, dolls (Journal).
- **Tuning rule (keep gains slow):** all numbers live in `src/data/economy.js` so they can be tuned after
  playtests. Starting values:
  - A lesson (under half a minute, `data/skills.js`): 15 XP plus 0 / 7 / 15 for one / two / three stars, no coins, costs 6 energy (she stops below 15, so about a dozen in a row at most). Level 1 needs 10 XP, level 3 another 30, level 10 another 180;
    the cups hold a skill at 3 and 6. A followed scent gives 20 XP for Track. No diminishing returns.
  - Cups: coins 100 / 200 / 350 / 500 by cup, plus a decoration or accessory for 3 rosettes.
  - Prices: snack 10, meal ingredients 20–60, decor 80–600, accessory 150–800. A first decor item
    should take about 2 days of normal play. The bakery job: about 25 coins a shift at 1 star, 65 at 5 stars, 3 shifts a day (`ECONOMY.bakery`).
  - Never reward more than about 1/3 of the next purchase per day, so there is always something to save for.

---

## 14. Tech architecture (see CLAUDE.md for rules)
- Phaser 3 scenes for places; HTML/CSS overlay for UI.
- Event bus decouples systems (`needs:changed`, `clock:phase`, `lara:react`).
- Assets loaded **per scene** from the manifest (fast start, low memory).
- Data tables: `items, foods, accessories, furniture, visitors, quests, skills, rooms, recipes, crops, cards`.
- Save versioning + migrations; autosave every 10 s and on hide.
- APK: Capacitor, `app/`, docs/ANDROID_APP.md ✔ built. Not in it: notifications ("Lara is hungry!").
- **Play builds (owner plays from phone files):** a GitHub Action builds `RaisingLara.html`, one
  self-contained file (code + images inlined, generated, never hand-edited) and attaches it to the
  repo's **latest Release**. Download on phone → open from Files. The same Release carries the APK, `RaisingLara.apk`.

---

## 15. Roadmap (status as of 21 Dec 2026; the order we are actually following)
| Step | Scope | Status |
|---|---|---|
| **1 Foundation** | state, save, clock + day/night, scene manager, asset loader, Lara rig, accessories, HUD, bedroom | ✔ done |
| **2 Care loop** | feeding, bowls, bath, brushing, kitchen + cooking, rooms and decorating | ✔ done. **Still to do:** potty, sleep via the lamp, petting zones, sickness/conditions, egg hatch + ages, daily wish |
| **3 Skills** | training framework, Sit/Wait/Paw, Come, Jump | ✔ done (Track, Agility, Dig levels, Swim, Performance later) |
| **4 Park & visitors** | park, dig spots + card collecting, visitor system, meeting events, seven visitors with poses and head icons (the Grinch and Max join later, so nine) | ✔ done, incl. E5 dog-show cups (Pomni + Jax wait for the circus) |
| **4b Moonlit Circus** | small zone (Tent Gate + Stage), Pomni + Jax meeting, circus cups ✔ built (21 Dec 2026); circus minigames with Pomni + Jax ✔, Pierrot's puppet stories ✔, Willow Bridge + Lantern Lane ✔ built (23 Dec 2026) | done ✔ |
| **4c Living world** | park animals as friends, visitor costumes + decorations, group events (DESIGN 18) | approved, after the circus |
| **5 Card duels** | B1 duel engine, B2 AI + practice with Gojo, wild duels and cups (B3 packs need the town) | after the circus |
| **6 Garden & cooking** | crops, tools, recipes; house upgrades (attic, library nook, balcony garden, DESIGN 18.1) | planned |
| **7 Town** | docs/TOWN_PLAN.md §13: T1 street, opening rules, Pierrot's scene + quest 1, guest rule ✔ built (22 Dec 2026); T2 bakery job, stars, money ✔ built (22 Dec 2026); T3 Bow + Curio shops ✔ built (22 Dec 2026); T4 regulars + quests ✔ built (22 Dec 2026); T5 Noodle Bar ✔ built (23 Dec 2026) | T1 to T5 ✔ done |
| **8 Trails** | exploring, forage, deeper zones, more visitors by data | planned |
| **9 Polish & APK** | sound ✔, vibration ✔, Capacitor build ✔ (docs/ANDROID_APP.md); notifications not planned yet | the owner installs it |
**Rule for any change of plan:** update this table in the same commit.

---

## 16. Idea backlog (from popular cosy/pet games)
- Tamagotchi-style **care-shaped evolution** + Growth Book. ✔ planned
- Stardew-style **heart events** & gift preferences. ✔ planned
- Animal Crossing **daily rotating visitors** & seasonal events.
- Sims-style **wishes**.
- Nintendogs **trick teaching** by gesture shapes (draw a circle = spin).
- **Photo mode** with frames & stickers → saves to phone (APK).
- **Lara's diary** written in her voice at day's end.
- **Dream sequences**: tiny dream minigame while sleeping.
- **Weather & seasons** with outfits that suit them.
- **Achievements** wall with badge art (exists).

## 17. Open questions
- Card game: rules and the first 35 cards are decided (§8, docs/CARDS.md); still open: playtest numbers, 3 vs 4 lanes, pack price, final card art.
- Exact order of zone art and which visitor lives in which zone.
- Does Daddy appear on screen (hand only like `hand62`, or a character)?
- Additional visitors to add later: use the checklist in `docs/CHARACTERS.md` ("Adding a new visitor"). SMG4 was the first one added that way.

---

## 18. Approved extras (owner said yes, 21 Dec 2026). All are content on existing systems: data first, no new engine
Order and models: see the roadmap rows 4c and 6. Art for each is listed in `docs/ART_WISHLIST.md`. Never add the data before its art exists (the binder and Friends page show everything).

### 18.1 House upgrades (long goals for coins and friendship)
**DROPPED (owner, 24 Dec 2026): do not build.**
Four rooms Daddy can add: **attic nursery**, **library nook**, **balcony garden** (needs the garden), **bigger kitchen** (a restyle of the existing kitchen shell).
Each is a room in `data/rooms.js` plus a new `data/houseUpgrades.js` table: `{ id, room, price, needs: { hearts?, skill?, item? }, unlocks }`. A "Home upgrades" tab on the Map or Decorate sheet shows what can be built, price, and what is missing.
Built rooms join the home map and use the shell + slots rule (day/night pair, furniture sized as a share of Lara's height). Start with the nursery and the library nook; they need only coins.

### 18.2 Park animals as friends
**DROPPED (owner, 24 Dec 2026): do not build.**
The six park animals (bunny, hedgehog, duckling, fox, owl, stag) live in the park as small actors, so the park feels busy. They are no longer cards (22 Dec: cards are characters now). Data: `data/critters.js` `{ id, hours, spots, likes, hearts, card }`.
They wander and nap, keep their distance, and come closer if Lara is calm and Daddy offers their favourite treat. Three trust steps (watching, sniffing, friend). Becoming friends gives that animal's **Move or Gift card** once (Claude's suggestion, not yet confirmed by the owner; Warm Cuddle, the seventh Move/Gift card, stays a normal find: bunny = Happy Hop, hedgehog = Cosy Bow, duckling = Jingle Bell, fox = Tickle Time, owl = Wishing Star, stag = Golden Collar; owner can change it). No fighting, no fleeing forever, nothing is hurt.
Uses the visitors' actor code (idle, walk, sleep, a heart pop). Critters never talk in the dialogue panel; they use an emoji bubble.

### 18.3 Visitor decorations (friendship rewards for the house) (built 23 Dec 2026)
One furniture piece per visitor, earned at a heart level (4 by default) and placed through Decorate like any other style: Pierrot's circus corner, SMG4's director's chair, Vox's mini TV studio, Mahito's patchwork cushion, Gojo's star lantern, Pomni's juggling-ball bowl, Jax's carrot-and-prank crate. Data only: add to `data/furniture.js` with `unlock: { visitor, hearts }`.
**As built:** they stand in the **Friends' corners** (slot type `friend` in `data/furniture.js`; seven corners in `data/rooms.js`: bedroom 2, lounge 2, kitchen 1, bathroom 2). A corner starts empty, can be emptied again, and each piece stands in one corner at a time. Words `data/presents.js`, rules `systems/presents.js`.

### 18.4 Visitor costumes for Lara (built 23 Dec 2026)
One dress-up piece per visitor, earned at a heart level (6 by default): Pomni's jester hat, Jax's bunny ears, Gojo's blindfold-style ribbon, Mahito's patch bow, Vox's TV-glow headset, Pierrot's star hat, SMG4's blue cap. Data only: add to `data/accessories.js` with `unlock: { visitor, hearts }`, pinned on the head anchor for every pose like other accessories. Pastel and cute, matching Light Lara.
**As built:** all seven are head pieces, given with two lines at 6 hearts. A save that had the hearts gets everything at once with one message; each friend then says their words in the next chats.

### 18.5 Christmas present (small, a surprise gift for the owner; the Grinch plays Santa, owner decision 22 Dec 2026)
**Built 23 Dec 2026 as "The Present Job"** (owner's new version; story and rules `docs/REFINE_PLAN.md` section 2). Active 20 December to 6 January by the real date (`data/seasons.js`), every year, no switch.
The Grinch hires Lara, she "steals" one present from each friend she knows (3 a game day), from 24 December he counts them and finds one too many, and it all goes home to the lounge. Data `data/presentJob.js`, rules `systems/presentJob.js`, scenes `scenes/presentJobScenes.js`.
Gives the Santa hat, scarf, antlers, the lounge tree (a furniture slot that only exists in the season) and 40 coins.
**His mountain** (step 1b, built 23 Dec 2026): a snowy ledge and a den behind it, reached from the Map once the 6-heart quest "One guest" is asked. **Snow** is drawn by code: outdoor places in the season, the ledge all year, never indoors. Fairy lights hang in the lounge in the season. A job that has begun can be finished after the season. Whoever misses it meets the Grinch later on the park bench.

### 18.6 Group events (movie night and picnic built 23 Dec 2026)
Visitors can gather for a short scene when enough of them are friends. They are meetings (`data/meetings.js`) with several actors and a condition like "three visitors at heart 4". First ones:
**movie night** in the lounge (everyone sits, SMG4's film, Vox on the TV), **picnic** in the park, a small **circus show** (after the circus). Rewards: hearts for everyone, coins, one card or costume.
Uses the existing visitor `sit`, `happy`, `laugh` poses; the only new art is props (blanket, popcorn bowl). Quarrels between visitors are playful teasing only (duo dynamics in docs/CHARACTERS.md).
**As built** (`data/groupEvents.js`, rules `systems/groupEvents.js`, numbers `ECONOMY.groupEvents`): **movie night** (lounge, 17:00–21:30, 🍿) and the **picnic** (park, 9:00–18:00, 🧺). Three friends at 4 hearts; every friend Lara has met comes, nobody else. First time: +5 friendship each and 60 coins. After that every 4 game days, +3 friendship each, no coins. Three versions of each. The circus show is not built (owner).
