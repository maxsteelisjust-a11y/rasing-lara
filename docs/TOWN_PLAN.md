# Town and shops: the plan (22 Dec 2026)
For Code (building) and Astra (art). Read only the part your task names. Rules in CLAUDE.md, CONTENT_RULES.md, ROOM_LAYOUT.md and VOICES.md still apply. Numbers marked (tune) go in `src/data/economy.js`.

## 1. The idea in five lines
- The town is where Lara gets **a job, a wardrobe and a goose problem**.
- **Lara's Bakery** earns the coins, the **Bow Shop** spends them, the **Curio Shop** gives dig finds a use.
- Pierrot's story starts here, on Lara's way to work, as it does in his own game.
- Every visitor plays differently behind or in front of the counter. Nobody appears before they are earned.
- Later updates plug in as new recipes, new stock and new jobs, never as a new system.

## 2. How the town opens
| Step | What the player sees | Condition |
|---|---|---|
| 1 | Park sign: "Town. Dogs must know Sit. Geese banned." | always visible |
| 2 | Town opens | game day 3 **and** Sit / Wait / Paw level 1 |
| 3 | Pierrot and the goose (section 3) | first visit to town |
| 4 | "Help wanted" sign on the bakery | after that scene |
| 5 | Bow Shop opens | first finished shift |
| 6 | Curio Shop opens | the first dig find is in her bag |

`opens` in `data/zones.js` + `systems/places.js` needs `day` and `skill` beside today's `friend`. The way back to the park is the **right** edge, because the park's town path leaves left.

**The Help wanted sign (the subtle hint).** A small paper sign that sways, with a paw print on it. No arrow and no pop-up. If it is ignored for a whole game day, Lara trots over and sniffs it once. The same sign appears in another window whenever a new job opens, so the player learns the language once.
Text: "HELP WANTED. Must like bread. Must not be the goose. —B."

**Who is B?** The baker is never seen, only his notes: "Gone napping. You're in charge. —B." He costs no art, he is a running joke, and he can be revealed later.

## 3. Pierrot meets Lara in town (replaces the park scene)
**Why this is right for him.** In *The Freak Circus*, the hero works at a café, meets Pierrot on the way to work while he is handing out circus flyers and being harassed, steps in, and can offer him a bandage. He is silent in public and only speaks when they are alone. Later he sits in the café and watches. Our version keeps those beats and swaps the bully for the goose.

**Scene (`pierrot` in `data/meetings.js`, trigger zone `town`):**
1. Pierrot holds out a flyer, bows, waits. Nobody takes one.
2. The goose runs right into him: *peck!* He throws his hands up and the flyers fly. `HONK.` with the subtitle `[extremely rude]`.
3. It comes back twice more. He shrinks away towards Lara, holds his sore hand and looks to her for help.
4. Bark minigame, 4 taps: she barks the goose off him. It leaves, taking one flyer out of spite.
5. He shows his pecked finger. **One tap: put a plaster on it.** (No blood, just a red finger and stars.)
6. He looks at the plaster far too long, bows very low, and gives her the last flyer.
7. He leaves backwards, still waving, into a lamp post.

**He does not say one word in this scene.** Only pantomime and picture symbols. Today he says "Help?" and "Thank you, little star"; move those to later. His first spoken words come in quest 2, alone in the empty bakery.

**Saves that already met him:** hearts, cards and the circus all stay. The town scene plays once as "The goose is back" with no second first-heart, and then the same quests begin.

**Quest chain** (each +10 friendship unless noted)
| # | Id and title | Do this | What happens | Reward |
|---|---|---|---|---|
| 1 | `pierrot_flyers` Lost flyers | find 4 flyers around town | He counts them. Then counts Lara's paws. | 25 coins. This reaches 2 hearts, so **the circus opens** |
| 2 | `pierrot_table` A table for one | serve him one Berry Tart | The shop empties and he speaks: "You came back. They never come back." | Berry Tart as a gift item, 25 coins |
| 3 | `pierrot_goose` It returns | chase the goose off in 2 shifts | He guards the door with a rubber chicken and is no help | **Goose Attack** Move card |
| 4 | `pierrot_friend` The smallest show | 4 hearts, visit him at the circus | A finger-puppet show: one tiny dog, one tiny clown, one goose. He votes the goose out. | Pierrot plush |

His devotion is that of a performer who found his one audience member. Clingy, jealous, too intense, funny. Never romantic, never a threat, and Lara can always walk off.

## 4. Who may show up (hard rule)
One function decides it for the street, the shifts, the stock and the events: `guests.may(id)`. It is true only when the visitor is live (not `off`), **met**, at the hearts below, the bakery has the stars below, and it is their hour in town (`data/timetables.js`, every friend's day).

| Visitor | Hearts | Bakery stars | Hours in town (about; the days differ a little) | Role in town |
|---|---|---|---|---|
| Pierrot | met | 1 | 13 to 18 | corner table, watches |
| SMG4 | 2 | 2 | 8 to 13, and 20 to 21 at the Noodle Bar | films the bakery |
| Mahito | 2 | 2 | 10 to 15 | reshapes finds at the Curio Shop; orders at 3 hearts |
| Gojo | 2 | 2 | 19 to 24 | clears out the sweets |
| Pomni and Jax | 2 | 3 | Jax 12 to 17, Pomni 15 to 19 | worst fast-food veterans in town |
| Vox | 3 | 3 | 18 to 24 | adverts and the Premium rack |

- One timetable decides where everybody is (`systems/whereabouts.js`), so nobody is in two places. In their hour they also walk about in the street, at most three at once.
- Until friends qualify, customers are **parody townsfolk**: the card characters who are not visitors (table below). They are never official visitors: no friendship, hearts or visits, so the guest rule does not lock them. No animal townsfolk.
- At most 2 visitors in one shift.
- **Lines too:** a line that names another visitor needs `needs: '<id>'` and is skipped until that one is met. Two lines leak today: Mahito's chat names Gojo, SMG4's chat names Vox.
- Stock, recipes and signs that belong to a visitor stay hidden until that visitor qualifies.
- The checker and a test must prove it: a fresh save shows **no** visitor in town except Pierrot's scene.

## 5. Lara's Bakery (the job)
### One shift, about 1 to 2 minutes
3 to 5 customers. For each one:
1. **Order:** a picture bubble (base + topping, later + extra).
2. **Tray:** tap the matching pieces. The bubble shrinks to a small ticket; tap it to look again, no penalty.
3. **One touch:** a single short step from the existing engine (stir, hold, ring or trace), never the same one twice in a row.
4. **Serve:** tap the bell. Lara trots over with it in the `carry` pose. The customer reacts.

Stars: right tray = 2, plus a good touch = 3, wrong tray = 1. Always paid, never a game over, **no countdown timer**. The only new mechanic is `tray` (tap to pick). Everything else exists.

**Daily special:** one item a day tips double. If she has a Wild berry from digging, it can be used for a second special.
**Limits:** 3 paid shifts per game day, 12 energy each, open 8 to 24 (owner, 25 Dec 2026; was 21). After the third: "Sold out. Go home. —B." Once the Noodle Bar hires, one of the three can only be worked there (owner, 23 Dec 2026).

**As built (T2, 22 Dec 2026), small choices the plan left open:** sprinkles open at 3 stars and pumpkin at 4 · from 3 stars an order may want a second topping · Husk's warm milk
lies on the shelf only when he is in the queue, and he leaves 2 coins extra · closing early pays who was served and gives fewer points; an app killed mid-shift counts for nothing · surprises
in T2 are the goose and the power cut (the visitors' ones come with their twists in T4), from the second shift on, in about 1 of 3 · at 5 stars the goose leaves buttons (3 coins) instead of robbing:
he is never a customer in the queue (owner: no animals) · the baker's cap waits for Batch D · visitors order plainly, their twists are T4 · lines = docs/BAKERY_LINES.md
(live in `data/townsfolk.js`) plus a few more per moment; townsfolk may swear mildly and be crude, as in the docs/VOICES.md house rules (owner 22 Dec 2026).

### Every regular changes the round
| Customer | Twist |
|---|---|
| Parody townsfolk | one running gag each (see Parody town) |
| **Pierrot** | mimes his order in symbols. Pays with a flower and a coin |
| **Gojo** | adds "and one more" after the tray is done, twice. Best tips |
| **Mahito** | orders a shape, not a food. The cake wriggles: hold it still |
| **SMG4** | under 3 stars he calls "Take two!" and she gets a free retry |
| **Vox** | wants the cheapest bun with a perfect finish, and reviews it live |
| **Pomni** | panics and changes the order once, to something simpler |
| **Jax** | swaps two labels on the tray, so look at the pictures |

### One surprise per shift at most
The goose robs the counter (bark 3 times) · Pierrot drops a juggling ball when she serves someone else first · Vox's advert (tips doubled for one customer, very loud) · Gojo ate the window display · power cut, bake by lantern.
The goose becomes a paying customer at 5 stars. He pays in buttons.

### Bakery stars (the town's progression)
| Stars | Points (tune) | Also needs | Opens |
|---|---|---|---|
| 1 | 0 | first shift | bun, tart; berry, cream |
| 2 | 10 | Come level 1 | mochi, honey; the baker's cap; Gojo, SMG4 and Mahito may come |
| 3 | 18 | Sit level 3 | 4 customers; pizza bread; Pomni, Jax and Vox may come |
| 4 | 50 | any Puppy Cup won | moon cake; a Noodle Bar Help wanted sign appears |
| 5 | 100 | any Garden Cup won | 5 customers; her name on the sign; the goose pays |

A shift gives 1 to 3 points (its average stars). Training and cups therefore matter in town, and the cups she wins hang in the bakery window.

## 6. The two shops
### The Bow Shop (clothes, toys, home)
Four things a day: 3 clothes or toys and 1 home piece. New stock each game day. Nothing repeats until everything has been shown, owned things never appear, and she can put **one item on hold**, so nothing is ever lost to bad luck.

First batch, all new (prizes from cups and friends are never sold):
- **Head and neck, small:** Berry clip 70, Cream bandana 80, Bell ribbon 80, Daisy crown 90
- **Medium:** Moon beret 150, Star scarf 170, Heart glasses 180, Rain hood 200, Lace bonnet 220, Pearl collar 240
- **Dream items:** Moonlight veil 380, Aurora bow 450, Golden bell crown 600
- **Toys:** Croissant squeaker 90, Ramen tug-noodle 110, Pizza frisbee 120, Honking goose 160
- **Home:** Noodle bowl 140, Bread-loaf bed 380 (the bakery wall art, 160, went with the bedroom's wall art slot)
- **Vox Premium rack** (when he qualifies): "Premium Bow" 777. It is the Cream bow with his logo on it. He insists it is different.

**What she already owns:** existing saves keep every piece of furniture and every toy. In a **brand-new** game, the 15 furniture pieces already marked `shop` in `data/furniture.js` are sold here at their written prices instead of being free.

### The Curio Shop
- **Sell spare finds** (tune): Wild berries 3, Soft feather 4, Wild rose 5, Moonstone 8. Add `sell` to their `uses`. (No seeds any more, owner 25 Dec 2026.)
- **Mahito's reshaping** (when he qualifies): 3 feathers = Feather charm, 3 roses = Rose charm, 3 moonstones = Moon charm, one of each = Locket. 15 coins each. Reshaping is what his power does, so here it is a craft bench with bad manners. Pictures for these exist (`ui/craft56_*`).
- **Friend Packs:** the same packs as in the binder, same price, the same one a day in total. A second counter, not extra packs.

**Cards elsewhere:** the bakery never gives random cards. The town adds exactly one, the Goose Attack Move card.

**As built (T3, 22 Dec 2026), small choices the plan left open:** the Curio Shop stays open from her first find on. Mahito's bench and Vox's rack show once that visitor qualifies and work only in their town hours. A price is tapped twice to buy. The baker's cap is given at two stars. A collar or ruff hides her painted bow with a fur patch (the thin older collars could not cover it). The Goose Attack card waits for T4.

## 7. Money
Checked with a simulation (3 player types, 300 runs each). Days are game days.

| | 1 shift a day | 2 shifts | 3 shifts |
|---|---|---|---|
| Bakery coins a day, 1 star | 23 | 50 | 82 |
| Bakery coins a day, 5 stars | 58 | 123 | 194 |
| First Bow Shop item | day 3 | day 2 | day 1 |
| Points for 5 stars reached | day 54 | day 24 | day 14 |
| Everything bought | day 95 | day 48 | day 29 |

- Pay per customer by star level: 6, 7, 8, 9, 10. Tip: 0, 2 or 4 for 1, 2 or 3 stars.
- **Morning coins drop from 40 to 20 once she has finished her first shift**, never before.
- Serving a regular gives +2 friendship, once per visitor per day.
- The model assumes about 18 to 35 coins a day spent on food. It leaves out packs, and it leaves out the skill and cup gates for stars. Real play will be slower.

## 8. Food: pizza, pasta and ramen
Lara's three favourite meals, cooked at home with the cooking games that exist. `favourite: true` gives extra fun and her own happy line. New ingredients: tomato, cheese, noodles.
| Dish | Needs | Taught by | Why them |
|---|---|---|---|
| **Pizza** | flour, tomato, cheese | Jax and Pomni | they were made to work a fast-food shift in their show |
| **Spaghetti** | noodles, tomato, cheese | SMG4 | Mario. "If he asks, you never had this." |
| **Ramen** | noodles, egg, chicken | Gojo | his student loves noodles. He just came for dessert |

The **Noodle Bar** is the evening job (18 to 21): ramen, spaghetti and pizza with the same shift engine and new trays.

**As built (T5, 23 Dec 2026):** hiring from 4 bakery stars: a Help wanted paper hangs under the noodle lantern (cherry tree, right side of the street) until her first shift there. The lantern always hangs: dark when shut, glowing 18:00 to 21:00;
tap it to go in, or use the Jobs button · shelf: ramen, spaghetti, pizza + egg, chicken, basil, mushrooms, all open from the first shift, no recipe or quest needed · one engine for both jobs (`systems/shiftJob.js`): the 3 paid shifts a day, pay
(`ECONOMY.bakery`), star points and the daily friendship point per visitor are shared, so neither job is worth more · own daily special · visitors keep their guest-rule hours, so in the evening Gojo (19 to 21) and Vox (18 to 21) can come, plus SMG4 from 20:00 (owner, 23 Dec 2026; `at` in `data/guests.js`: this job only, not the rest of town);
all seven have noodle lines and their twists, ready if hours ever change · "at the bakery" quests still count at the bakery only · a shift started before 21:00 may be finished · lines live in `data/noodleLines.js`.

**Signature treats** (from the bakery counter, 25 to 35 coins, +7 friendship instead of +5): Gojo = sweet cream mochi · Pierrot = Berry Tart · Mahito = a bun with no agreed shape · Vox = an éclair with his face on it · Pomni = warm milk bun · Jax = a burger bun, "for old times' sake. I hated old times." · SMG4 = spaghetti in bread.

## 9. Characters: true to the source
**The dial:** light, crude, funny, mature but cute. Swears are punchlines. Fixed limits: nothing sexual or romantic, no cruelty to Lara, no gore, no slurs. Pierrot and Vox come from adult works, so we take personality only.

| Who | At their core | In town | Sample lines |
|---|---|---|---|
| **Pierrot** | silent in public, devoted, jealous | the customer who never leaves | *mimes a tart, then a heart, then you* · "I was here before you opened." |
| **Gojo** | strongest, childish, huge sweet tooth, hates alcohol | eats the profits | "I'll take the left side. Of the shop." · "Too sweet? Kiddo, that's not a thing." |
| **Mahito** | curious, cheerful, cruel; reads, watches films, theorises about souls | reshapes things nobody asked him to | "Bread is just dough that gave up." · "It had a nicer shape inside. I looked." |
| **Vox** | slick salesman, needs the ratings, cracks when ignored | sells her own bakery back to her | "Darling, nobody buys bread. They buy the ad." · "Zero viewers? Check it again. CHECK IT AGAIN." |
| **Pomni** | anxious, kind, trying | flashbacks to working a till | "Do I… tip? Is tipping a test?" · "Okay. It's bread. Bread is safe." |
| **Jax** | bored, smug, hates work and sincerity | the customer from hell | "I'd like to speak to the dog in charge." · "Terrible service. Same time tomorrow." |
| **SMG4** | frazzled perfectionist, everyone else is an idiot | makes her retake a perfect bun | "Great bun. Now again, but with emotion." · "Mario ate the set. The whole damn set." |

**Fixes to make in CHARACTERS.md:**
1. **Pierrot:** source confirmed, and "silent in public, speaks only when alone with Lara" becomes a rule.
2. **Mahito's ladder is too soft.** 6 hearts: his prank backfires on him and he is thrilled ("So THAT'S what it feels like!"), no apology. 10 hearts: "I decided not to reshape you. Do you know how rare that is?"
3. **Gojo:** his sheet says he never swears, the shared rules and his lines say he can. Rare swears are allowed; fix the sheet.

## 10. New quests for the others
New quest needs: `find`, `serve`, `craft`, `shifts`, plus `hearts` as a gate. The plush quest ids below already exist as "pending" in `data/toys.js`.
| Who | Quest | Do this | Reward |
|---|---|---|---|
| **Mahito** | `mahito_shapes` What is it really? | reshape 2 finds | 25 coins |
| | `mahito_cake` It moved | serve him a wriggling cake | 30 coins |
| | `mahito_friend` Better this way | 4 hearts, give a pumpkin | Mahito plush. It blinks once. |
| **Vox** | `vox_advert` Thirty seconds of fame | Sit level 2 | 30 coins |
| | `vox_ratings` Numbers don't lie | 3-star service for 5 customers | 40 coins |
| | `vox_friend` One viewer | 4 hearts, serve him after closing time | Vox plush. His only viewer was Lara. |
| **Pomni** | `pomni_quiet` Just a normal shift | one shift with no wrong trays | 25 coins |
| **Jax** | `jax_shift` Employee of the month | serve him after a label swap, first try | Pizza recipe |
| **SMG4** | `smg4_pasta` Prop food | serve him 2 orders | Spaghetti recipe |
| **Gojo** | `gojo_secret` The strongest dessert | serve him with all his extras | Ramen recipe |

**Hours, reworked 25 Dec 2026 (docs/POLISH_PLAN.md 1b):** the bakery is open 8:00 to 24:00, the Noodle Bar 18:00 to 21:00 as before (`hours` in `data/bakery.js` and `data/noodleBar.js`; no text has an hour typed in, `core/hours.js` writes them). The street door and the lantern carry a small tag with the hours, the Jobs pages begin with the time, the hours and the shifts left, the Map has "Lara's jobs" with open or shut (`systems/jobHours.js`). Every friend who can want to be served is in town at least five hours in a row while the bakery is open (SMG4 8 to 13, Mahito 10 to 15, Jax 12 to 17, Pierrot 13 to 18, Vox 18 to 24, Gojo 19 to 24, an hour or two different on some days) and always at the hour their own words name; a running quest says when they come and how that fits now. Vox's "One viewer" is by the clock (`from: 21`): from 21:00 on the next order is his alone, and like any guest who comes in alone it is not one of the three shifts. A shift that began before midnight counts for the evening it began on.

**As built (T4, 22 Dec 2026), small choices the plan left open:** all of §10 plus Gojo's and Pierrot's quests are live; save v28. A quest guest always comes to a shift when they may. Pierrot pays the normal price and leaves a rose once a day (once the Curio Shop is open). "Serve him a wriggling cake" is any right order (every Mahito order wriggles). Mahito orders at 3 hearts, reshapes from 2. SMG4's "Take two!" keeps the better take. Vox's late visit is from 21:00, costs no shift of the day. Recipes and their ingredients stay hidden until taught. Plushes for Mahito, Pierrot and Vox are no longer in a new game's basket (old saves keep them). Goose Attack is a Legendary move, cost 4: every enemy friend is Stunned, draw 1.

## 11. How it grows
| Later update | What it adds to town |
|---|---|
| Garden | her own crops become daily specials |
| Growing up | Young Lara carries two trays at once |
| Trails | rare ingredients and rare finds for reshaping |
| House upgrades | plans and paint at the Bow Shop |
| Sickness | a small clinic window |
| New jobs | Noodle Bar, flower shop, Vox's studio: one Help wanted sign each |

**Dropped:** the town Arena. Cups already live in the park and the circus, so it would be the same thing twice.

## 12. Art for Astra
**Direction.** The same storybook as the park: blossom pink, cream, lilac, warm gold, golden lamplight, flowers at the edges, open floor in the middle. A small old-Europe shopping street on a sunny morning. The old `town_market`, `town_artisan` and `town_royal` pictures are good for **shapes only** (tall gabled shops, striped awnings, bows, string lights). They are too dark and burgundy, square, and have words baked in.

**Batch A: places** (1080x2400, day and night)
1. **Town street.** Bakery on the left and closest, warm and biggest. Bow Shop in the middle. The shuttered third shop on the right is the Curio Shop: no stall or cart on the street; it stays shut until the first dig find, then tapping it opens the Curio panel. The Bow Shop has no painted door, so its window is the tap target with a small runtime marker. The path leaves on the **right**, level with the park's. Blank signboards, no words.
2. **Bakery inside.** Behind the counter looking out: a wide clear counter across the lower middle, shelves and oven at the sides, door and window to the street, a small corner table for Pierrot.

**Batch B: things that change** (transparent)
Help wanted paper (no words) · open/closed plaque · 5-star plaque, empty and filled star · service bell · tray · bases: bun, tart, mochi, pizza bread, moon cake · toppings: berry, cream, honey, star sprinkles, pumpkin · 7 signature treats · tomato, cheese, noodles · pizza, spaghetti, ramen dishes · flyer · plaster.

**Batch C: who is there** (transparent)
Parody customers wave 1 (Yuji, Panda, Gangle, Kinger, Niffty, Husk, Luigi, Tari): waiting, happy, grumpy (24). Goose: charging, stealing bread, caught, paying (4). Pierrot: holding flyers, admiring his plaster (2).

**Batch D: stock** (transparent)
The 13 clothes, 4 toys and 3 home pieces in section 6, the Premium Bow, the baker's cap, and the Goose Attack card picture.

## 13. Build order (one session each)
| Step | Who | What |
|---|---|---|
| 1 | Astra | Batch A |
| 2 | Code, Sonnet High | **T1:** town street, opening rules, Pierrot's scene, guest rule, line leaks |
| 3 | Astra | Batches B and C |
| 4 | Code, Opus High | **T2:** the bakery job, stars, Help wanted sign, money |
| 5 | Astra | Batch D |
| 6 | Code, Sonnet High | **T3:** Bow Shop, Curio Shop, reshaping |
| 7 | Code, Sonnet High | **T4:** regulars' twists, all quests, recipes, treats |
| 8 | Code | **T5:** Noodle Bar ✔ built (23 Dec 2026) |

Each step is playable on its own. New content stays `off` until its art and its shop exist. Pierrot's quests 2 and 3 need T2, so they switch on in T4; quest 1 works from T1.

## 14. Done means
- Fresh save: no unearned visitor in town, in a shift, in stock or in a line.
- Old save: nothing lost, Pierrot's hearts and the circus intact.
- The money test repeats section 7 within 20%.
- Wave 10 size first, then Samsung. At most 4 views each, in one contact sheet.

## Sources and confidence
Pierrot: The Freak Circus fan wikis, TV Tropes and walkthroughs (high on the first meeting, the plaster and the silence). Gojo: official fanbook facts repeated by several sites (high). Mahito: fan profile citing the fanbook (medium to high). Pomni and Jax: episode 4, "Fast Food Masquerade", listings and a recap (high on the shift, medium on the jokes). Vox: Wikipedia and fan wiki (high on personality). SMG4: IMDb episode list, TV Tropes, a fan encyclopedia (medium). All sample lines are original.

## Parody town (owner, 22 Dec 2026)
The town is a heavy, affectionate parody of the fandoms, seen through Lara's cosy world. Customers, signs, orders and gags should all wink at their source, in original short lines (never quoted from the shows), with mild swearing and crude humour as in the docs/VOICES.md house rules, and true to each personality.

| Wave | Customer | Bakery gag |
| --- | --- | --- |
| 1 | Yuji | orders far too much, thanks Lara every time |
| 1 | Panda | insists he is a perfectly normal customer |
| 1 | Gangle | happy mask on until her order goes wrong |
| 1 | Kinger | hides under the counter, then gives oddly wise advice |
| 1 | Niffty | cleans the counter while waiting |
| 1 | Husk | grumbles, wants warm milk, secretly tips well |
| 1 | Luigi | scared of the oven, very polite |
| 1 | Tari | gets happily distracted by the little duck on the shelf |
| 2 | Megumi, Toge, Ragatha, Zooble, Caine, Charlie, Vaggie, Alastor, Meggy | to be written when their art is made |

