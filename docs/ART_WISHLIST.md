# Art wish list (kept by Claude; owner makes the art with ChatGPT)
Format: - [ ] what (count, notes) — needed for (roadmap step)

## Needed soon (care loop, house)
- [x] Empty mixing bowl (1, about 1.2x Lara's height wide, 768 px, transparent, NO spoon): same lilac bowl with roses, moon and bow as the crack-egg picture, seen slightly from above, plain cream batter inside — stirring minigame (polish). **IN THE GAME** as `ui/cook_bowl` (Astra's art, processed by Claude 23 Dec 2026).
- [x] Minigame window backgrounds and props (owner 23 Dec 2026): four quiet 1280×1280 square backgrounds for bath, brushing, kitchen counter and park training; matched knotted/smooth fur sprites and clean wooden spoon (transparent). PROCESSED (Claude, 23 Dec 2026): `ui/mg_bg_*`, `ui/mg_tangle`, `ui/mg_tangle_smooth`, `ui/mg_spoon`.
- [x] Minigame feedback kit: praise bubbles (blank in 4 colour tiers, 2-3 shapes; plus lettered hero bubbles "Good girl!", "Perfect!"), combo badge, star burst, sparkle trail, tap ripple, 1-3 star result banner, rosettes, ring/lane/gauge UI pieces, Ready/Go bubbles, step icons (list in docs/MINIGAMES.md) — minigame engine. Updated by Astra to owner's approved pearly lavender theme: 44 pieces plus the exact standalone `good_girl_hero.png`. PROCESSED (Dec 2026): in `assets/ui/` (praise_*, fb_*, award_*, mg_*, cook_*); used when the minigame engine is built. Earlier pink-theme sheets are superseded in `docs/reference/art_sources/minigame_feedback_v1/` (do not use in game).
- [x] Bowl EMPTY versions (food + water, 3 styles each) to pair with Astra's filled ones, since bowls only restore 50% and show empty/full. PROCESSED: `furniture/*_bowl_*_empty`, loaded with each bowl; shown once the care loop fills/empties bowls.
- [x] Bedroom decor variants, 3 per slot (each a separate transparent sprite, room's thin outline): food bowl x3, water bowl x3, carpet x3, toy basket x3, den/bed x3 — IN GAME (Dec 2026): bedroom slots, swappable in Decorate.
- [x] Kitchen mat x3 and wall art x3 (separate transparent sprites) — PROCESSED: `furniture/kitchen_mat_*`, `furniture/wall_art_*`; used when the kitchen is built.
- [x] RE-UPLOAD the care items sheet — generated fresh Light Lara-only replacement `assets/incoming/sheet_care_items_light.png` (3 grooming tools, 3 shampoos, 3 towels, 3 collars; 12 distinct objects). PROCESSED (Session B): `items/brush_*`, `comb_cream`, `shampoo_*`, `towel_*`, `collar_*`.
- [x] Bedroom lamp x3 with matching lit/unlit states (6 sprites): rose petal, cream lace, lilac crescent. IN GAME (Session B): bedroom `lamp` slot, lights at dusk, tap to switch.
- [x] Bedroom wall art x3 (moon, roses, paw), approx 0.6x Lara at placement — IN GAME (Session B): bedroom `wall_art` slot (small, above the plush shelf: the only free wall the dens don't hide).
- [x] Optional Lara poses: trot/carry and braced tug (open mouths to dynamically attach any toy). IN GAME (Session B): `lara/trot` while carrying a toy, `lara/tug` in tug games.
- [x] Food art for the Market/food menu (Session B uses emoji or borrowed pictures until then): ingredient icons x9 (egg, milk carton, flour sack, carrot, chicken, rice, berries, honey jar, pumpkin), finished dish pictures x4 (puppy pancakes, berry milk porridge, chicken carrot stew, pumpkin moon cake), drink icons x2 (fresh water bottle, puppy milk bottle). Cute, pastel, about the size of the snack icons in assets/items. Names to match `src/data/food.js` / `recipes.js` PROCESSED (Session D, Dec 2026): `items/food_*` (11) + `items/dish_*` (4), used in the Market, fridge, food menu, Journal and cooking games.
- [x] Cooking minigame extras: a cooking pot (stew), a cake tin (cake), steam/sizzle fx sheet (8 frames 96x96). Session B reuses the step icons (cook_crack_egg, cook_pour, cook_stir, cook_flip, cook_chop) and the stove picture PROCESSED (Session D, Dec 2026): `items/cooking_pot` (stew simmer), `items/cake_tin` (cake fill/bake), `fx/steam` (8×96, rises from its base; stove + simmer/bake).
- [x] Lounge shell day + night (cosy sofa room) + sofa, TV; collection room approved instead of training corner (see Session C requests). PROCESSED (Session D, Dec 2026): `rooms/lounge_shell_*`, `furniture/lounge_sofa`, `lounge_tv` (lounge slots sofa/tv).
- [x] REDO the den/cage-bed (furniture/den3) with the room's thin soft outline instead of the thick one (owner: it stands out next to shelf, rug, paw cushion). Same design, same size, lantern kept. Candidate replacement `assets/incoming/bedroom_decor/den_01_rose_cage.png` preserves the open cage, lanterns and soft painted outline; IN GAME as `furniture/den_rose` (Dec 2026); old den0-3 are no longer used. Shown at 2.4× Lara (2.5× poked past the wall).
- [x] BEDROOM SHELL: the current bedroom (owner loves it) day + night, but EMPTY of the movable things (bed/den, carpet, bowls, toy basket, loose toys) so they can be separate sprites. Keep walls, window, lanterns, floor, mood — room remake / customisation — IN GAME as `rooms/bedroom_shell_day/night` (Dec 2026).
- [x] Bedroom props, each its own transparent sprite, matching painted style and soft contact shadows: cage-bed/den x3, carpet x3 (rose paw, cream with bows, lilac moon), food bowl x3, water bowl x3, toy basket x3 (open, toys peeking out) — customisation. IN GAME (Dec 2026). Scale bed to about 2.5x Lara, bowl about 1/4 Lara, basket about 1x Lara.
- [x] Toys (six separate sprites): ball, rope, bunny, duck, star, plush bear — fetch / basket. IN GAME as `items/toy_*` (toy basket, fetch, tug; Dec 2026).
- [x] KITCHEN SHELL day + night: matching empty square 1254×1254 room pair, cream + sage + butter yellow accent. PROCESSED (Session B): `rooms/kitchen_shell_day/night`.
- [x] Kitchen interactive furniture: table and stool separately, fridge closed/open, stove off/lit (6 matching sprites) — PROCESSED (Session B): `furniture/kitchen_table`, `kitchen_stool_sage`, `fridge_*`, `stove_*`. Existing kitchen bowl sets and floor mats were processed in Session A.
- [x] True DAY kitchen — provided by new matching square shell pair above; no separate wide kitchen remake needed.
- [x] Bathroom: a bath SPONGE (scrubbing uses the soap bottle for now), a shower head / spray nozzle for rinsing, an empty tub (no foam) to pair with `furniture/tub` (foam) so the tub can show both — bath scene (Session B built the bath with what exists) PROCESSED (Session D, Dec 2026): `items/bath_sponge` (scrub), `items/shower_nozzle` (rinse), `furniture/tub_empty` + `tub_foam` (same picture with a painted foam heap, so the swap never jumps).
- [x] BATHROOM SHELL day + night (empty square room like the kitchen shell, soft aqua-lilac accent): the current `rooms/bathroom_day` shows a NIGHT window in the daytime and has no matching shell, so the tub alcove and decor can't be swapped — bathroom polish PROCESSED (Session D, Dec 2026): `rooms/bathroom_shell_*`, tub fitted in the alcove.
- [x] LOUNGE SHELL day + night (empty, cream/lilac) + sofa, TV, plush dolls display, card binder as separate sprites — the lounge is walkable now but bare (uses the old living room painting) PROCESSED (Session D, Dec 2026): shells + sofa/TV, pink-lilac bookcase `furniture/plush_shelf_lilac` (2nd plush display style), `furniture/card_binder`.
- [x] Day/night pair for the living room and bathroom in the painted style, if the owner wants them to match the kitchen — consistency DONE by the Session C shells (Session D).
- [x] Park scene DAY version — done by P1 (`rooms/park_day`, PROCESSED 20 Dec 2026)

## ChatGPT mockup sheet (Dec 2026) = STYLE APPROVAL ONLY, redo at real size
The owner's contact sheet is good for approving the look, but each item is only ~70-350 px, too small for a phone
(screens are ~3x density: an icon shown 50 px wide needs ~170-250 px of source). Code may use mockup crops as
temporary placeholders. Final art = regenerate in these tiers, keeping the mockup's designs. Always attach the
mockup sheet AND one in-game piece (a bed or the plush shelf) as the style reference. PNG, transparent background
(except shells), item evenly spaced, nothing touching, no text labels on the art.

| Tier | Items | Per image | Minimum size each | Images |
|---|---|---|---|---|
| A. Room shells | bathroom day, bathroom night, lounge day, lounge night (empty rooms; day/night keep identical layout) | 1 | 1254x1254 (like the kitchen shell) | 4 |
| B. Big furniture | sofa, empty bathtub, display shelf (5 plush; kept as 2nd style of the plush-shelf slot, owner likes it), TV; then card binder, journal cover, paper texture (tileable) | 4 per image (2x2) / 3 | 700 px longest side | 2 |
| C. Medium props | bath sponge, shower spray, cooking pot, cake tin, steam puff, 4 dishes (pancakes, porridge, stew, moon cake) | 9 per image (3x3) | 400 px | 1 |
| D. Food icons | egg, milk carton, flour sack, carrot, chicken, rice bowl, berries, honey jar, pumpkin, fresh water bottle, puppy milk bottle | 12 per image (4x3 on a wide canvas) | 300 px | 1 |
| E. Dock + tap-ring icons | Home, Map, Care, Play, Decor, Collection, Dress, Market, Recipes, Pantry, Bath, Brush, Pet, Cuddle, Treat, Talk | 16 per image (4x4 on a square canvas) | 256 px | 1 |
Total about 9-10 generations. Do tier A first (blocks the rooms), then B, then C-E. **All five tiers delivered (Astra, 20 Dec) and processed (Session D).**
Later icons (when those zones are built): Potty, Cards, Train, Cups, Visitors, Shops, Jobs, Arena, Bag, Skills, Camp.
Owner note: bathroom and lounge shells reuse the same arched door/wreath as the bedroom shell; fine for a house, but a different door per room would make rooms feel less samey (optional).
Furniture consistency check (owner wants one look): when processing, Code puts each new prop next to the bedroom pieces in a room screenshot and flags any with a different outline weight, shading or palette; those get regenerated with an in-game piece attached as the style reference.
**Check done (Session D):** the Session C props had a darker, heavier plum outline than the bedroom pieces; Code softened
it toward the bedroom's rosy-brown line while processing. Still different (cooler lilac palette, smoother "sticker"
shading than the warm painted bedroom set); they fit the lilac lounge/bathroom, so this is optional polish:
- [ ] Regenerate with an in-game piece attached as the style reference (`furniture/den_rose` or `furniture/plush_shelf`):
  lounge sofa, lounge TV, bathtub (empty; Code repaints the foam), pink-lilac rose bookcase, card binder. Same designs and
  sizes, warmer pink-peach shading with painted texture, thin soft rosy-brown outline — house polish.

## Added in Session C (Dec 2026)
- [x] Card binder (1 sprite, closed rose/lilac binder with a moon clasp, about 0.5x Lara tall, sits on the lounge wall shelf); the lounge uses the recipe book as a placeholder — lounge collection (house polish) PROCESSED (Session D, Dec 2026): `furniture/card_binder`, leans on the lounge sofa (the recipe-book placeholder is gone).
- [x] Lounge + bathroom DAY pictures show a NIGHT window (moon, dark sky): the shells listed above fix it; until then the day room looks odd — house polish FIXED (Session D): new shell pairs are in.
- [x] Optional: small icons for the dock and the tap-Lara ring in the items-sheet style (Home, Map, Care, Play, Decor, Collection, Dress, Market, Recipes, Pantry, Bath, Brush; pet, cuddle, treat, talk), about the size of a coin icon; emoji are used now — UI polish PROCESSED (Session D, Dec 2026): `ui/icon_*` (16) in the dock and tap ring.
- [x] Optional: Journal book cover + paper page texture (soft lilac cover with a rose and moon) — UI polish PROCESSED (Session D, Dec 2026): `ui/journal_cover` (Journal title + top-bar button), `ui/journal_paper` (tiled page).

## Added in Session D (Dec 2026)
- [ ] Optional: a "Wake" icon for the tap ring (sun over a sleepy paw, same style as `sheet_dock_ring_icons`, 256 px); the
  ring still shows ☀️ while Lara sleeps — UI polish.
- [ ] Optional: bathroom decor, 2-3 separate sprites in the shell's aqua-lilac style: wall shelf with towels + soap
  (about 0.6× Lara wide), bath mat (flat, about 1.2× Lara wide), small potted plant (about 0.5× Lara) — the new bathroom is
  bare apart from the tub; house polish (before potty).

## Park pack + Cards (owner 20 Dec 2026; full table with sizes in docs/PARK_PLAN.md "Art needed")
- [x] P1 Park scene DAY + NIGHT, 1254x1254, path left (town) + right (meadow), scenery continues across edges, clear lawn — PROCESSED (Claude, E1, 20 Dec 2026): `assets/rooms/park_day.webp` + `park_night.webp` (1024 px, like the house shells), in use. Optional open front-gate sprite now staged with P2; the player still returns home by a "Home" sign until integration.
- [x] P2 Training props (hurdle, tunnel, cones, mat, poles, signpost), 400 px, 3x3 sheet — PROCESSED (Claude, E2, 20 Dec 2026): `furniture/train_mat`, `train_hurdle`, `train_cones`, `train_poles`, `train_tunnel`, `train_signpost` (training spot in the park; kit pieces swap in Decorate) + `furniture/park_gate` (sliced, not placed yet: walk-through home gate still to test).
- [x] Dock icon pictures for the park: Train, Cups, Visitors (dock still shows emoji), 256 px, 1 image — PROCESSED (Claude, 20 Dec 2026): `ui/icon_train, icon_cups, icon_visitors` (not wired to the dock yet)
- [x] P3 Dig + loot (sparkle crack + 8-frame fx, soil mound, 3 seed packets, buried chest closed/open), 300 px — SOURCE STAGED (Astra, 20 Dec): `assets/incoming/park_training_dig/dig_loot_p3.png`, native 1254 atlas; see README for 8 FX frame order, alpha cleanup and chest base alignment; process in E3. — PROCESSED (Claude, 20 Dec 2026): `items/dig_crack, soil_mound, seed_*, chest_closed/open`, `fx/dig_sparkle`
- [x] C1 Card frames — DONE with the owner's own new rarity frames (Common sage paw bow, Rare sky diamond, Epic lilac moon + crystals, Legendary gold star) and card back (20 Dec 2026): `assets/cards/frame_*.webp`, `card_back.webp`. Astra's element frames are superseded.
- [x] C2a Card art, wave 1 (needed for the digging stage): 13 pictures, 512 px square, soft pastel, one subject on a soft background: Meadow Bunny, Fluttery Butterfly, Little Hedgehog, Pond Duckling, Garden Mouse, Happy Hop (a hopping paw/bunny trick), Cosy Bow (a bow gift), Cheeky Fox, Wise Owl, Starlight Stag, Gojo throwing an orb, Moon Sprite, + Lara as the hero. Card list: `docs/CARDS.md`. — SOURCE STAGED (Astra, 20 Dec): 12 pictures in 3 native 1254×1254 sheets (627×627 each), plus standalone 1254×1254 Lara hero. See `assets/incoming/card_wave1/README.md`; tick once processed. — PROCESSED (Claude, 20 Dec 2026): `assets/cards/art_*.webp` (12 + Lara hero, 512 px)
- [x] (processed, E4, 21 Dec) C2c Visitor Legendary card art (owner 20 Dec: ALL six visitors get a card, not just Gojo): Mahito, Vox, Pomni (alone), Jax (alone), Pierrot, plus Daddy's Warm Hug; 512 px square, same style as wave 1 but a GOLD/special look (warm glow, gold sparkles, simpler background) so Legendaries feel special. Reference portraits are in `assets/visitors/` (friend58_gojo/mahito/vox/pierrot/duo, mahito_smirk, vox_smug, pierrot_bow, duo); owner attaches them in the ChatGPT chat. Needed by Stage E4 (visitors), not E3. — SOURCE STAGED (Astra, 20 Dec): six illustrations in three 1774×887 PNGs, 887×887 per tile; see `assets/incoming/card_visitors/README.md`.
- [ ] Card art feel (owner 20 Dec: wave 1 is "a little lame"): vary backgrounds per card (pond, meadow, night sky, stage), larger subject, more expressive poses, and give Epic/Legendary a visibly richer background. Applies to C2b too. C2c applied this direction (warm golden light, large poses, distinct backgrounds); keep open for C2b and future art.
- [x] (done or replaced: animals became characters, visitors are in; the five that are left are C6 below) C2b Card art, wave 2 (needed with the duels): 20 pictures, 512 px: Busy Bee, Snuggly Squirrel, Sleepy Snail, Warm Cuddle, Jingle Bell, Meadow Fawn, Rainy Frog, Moonlit Cat, Honey Bear, Tickle Time, Golden Collar, Giant Teddy, Rose Fairy, Wishing Star, Mahito, Vox, **Pomni alone**, **Jax alone** (we only have them as a pair), Pierrot, Daddy's Warm Hug (a big cosy hug, Daddy's hand and Lara). Visitors can start from their existing portraits. The six C2c subjects above already have source art; reuse them rather than regenerating them.
- [x] C3 Card extras: closed card pack, pack-open glow, new-card sparkle, 4 rarity gems (no element icons), 256 px — SOURCE STAGED (Astra, 20 Dec): 7 sprites in 3×3 atlas, see `assets/incoming/park_dock_card_extras/README.md` for cleanup. — PROCESSED (Claude, 20 Dec 2026): `assets/cards/pack, pack_glow, new_sparkle, gem_*`
- [x] C4 Duel table (wanted now, a plain CSS one stands in; theme decided 22 Dec 2026: **moonlight pillow fight at a sleepover**): 1 portrait backdrop 1080x2400, seen from above/front: a big soft lilac-pink quilt on the bedroom floor, pillows, plushies and fairy lights only around the edges, a moonlit window at the very top. The middle stays calm and plain (cards lie there) and **no card slots or text painted in**: the game draws the 3 lanes itself. Soft evening light, never dark. — PROCESSED (Claude, 22 Dec 2026): `assets/mats/quilt`.
- [x] C5 Duel UI pieces (wanted now, emoji and plain circles stand in): 12 icons, 256 px each, one 4x3 sheet: Power (a little pillow), Heart, Star full, Star empty, Moon Energy, Hint (a firefly in a lantern), Scoot (two soft arrows), Bedtime (sleepy moon), Sleepy (Zzz), Zoomies (whoosh), Fluffy (fluffy cloud), pillow-bop burst (feathers). (Cuddle already exists.) — PROCESSED (Claude, 22 Dec 2026): `assets/ui/duel_*`.
- [x] C6 The five missing Move and Gift cards (the duel engine already knows their effects; each goes live when its picture is in): Warm Cuddle, Tickle Time, Wishing Star (Moves), Jingle Bell, Golden Collar (Gifts), 512x512, same style as Happy Hop and Cosy Bow. — PROCESSED (Claude, 22 Dec 2026): `assets/cards/art_*`, cards switched on.
- [x] C7 Swappable table mats (owner 22 Dec 2026): 4 more backdrops in exactly the C4 format (1080x2400, calm plain middle, decoration only round the edges, no slots or text), one per world: Jujutsu (blossom courtyard at dusk), Hazbin (cosy hotel lounge), Digital Circus (big-top playroom floor), SMG4 (bedroom edit studio). Soft Light-Lara style, never dark. The pillow-fight quilt (C4) stays the default. — PROCESSED (Claude, 22 Dec 2026): `assets/mats/` + a picker in the test duel.

- [x] C8 Two small duel icons still shown as emoji: **Duo** (two little hearts linked) and **Gift** (a tiny bow-tied present, the chip on a friend wearing a gift), 256 px, same style as the duel icons, 1 image — card duels polish. — PROCESSED (Claude, 22 Dec 2026): `ui/duel_duo`, `ui/duel_gift`.

## Visitor pose kit (owner 20 Dec 2026: the visitors are important, stay ahead of future mechanics)
Reviewed the existing visitor art on a contact sheet: **Gojo, Mahito, Vox and Pierrot are in good shape** (consistent chibi pixel style, expressive, about 300x315 px). **Do NOT remake them.** The weak spots are **Pomni and Jax** (only one shared "duo" picture plus three tiny low-res duo pictures, a different and thinner style) and **SMG4** (nothing yet). Rule: every visitor gets the same standard set of "moments" (below), so any future quest, gift reaction, group scene or duel works as plain data with no new art requests. The game already maps a moment name to a picture (`sprites` in `src/data/visitors.js`) and falls back to `idle`, so new poses just plug in.
**The standard moments (one pose each, about 315 px tall, transparent, same outline and style as the existing Gojo/Mahito/Vox/Pierrot):**
idle, talk (mouth open), greet/wave, happy/celebrate, laugh or tease, annoyed/sulk, shy or sad (soft, brief), surprised, give a gift, gift LIKED reaction, gift DISLIKED reaction, play (their activity), crouch and pet Lara, sit and rest, sleepy, farewell, plus **2 signature poses** (Gojo: infinity sparkle; Mahito: reshaping a toy; Vox: broadcast screen; Pierrot: jealous side-glance and puppet show; Pomni: panicking; Jax: prank grin; SMG4: filming). For card duels later (B2): **thinking, play a card, win, lose.**
**Tiers (generate in this order; a 1254x1254 sheet fits about 6 poses):**
- [x] **Tier 1, needed first (they are blocked or weak):** **Pomni solo set** and **Jax solo set** (full moments list, redrawn in the style of the other four, keep their signature looks: Pomni's red/blue jester hat with bells, Jax's periwinkle bunny ears and pink overalls), and the **SMG4 set** (already listed in section SMG4, extend it to the full moments list). **9 sheets in 3 rounds (owner approves each round before the next):**
  - **Round 1 (essential, 6 poses per sheet, one sheet per character):** idle, talk, greet/wave, happy/celebrate, annoyed/sulk, give a gift. (SMG4's round 1 also includes his portrait and the other items in section SMG4.) **Round 1 source staged** in `assets/incoming/visitor_poses_round1/` (20 Dec 2026); Claude to slice/process. Round 2 approved 21 Dec 2026.
  - **Round 2:** laugh or tease, shy/sad, surprised, gift LIKED reaction, gift DISLIKED reaction, play (their activity). **Round 2 source staged** in `assets/incoming/visitor_poses_round2/` (21 Dec 2026); Claude to slice/process. Round 3 approved 21 Dec 2026.
  - **Round 3:** crouch and pet Lara, sit and rest, sleepy, farewell, signature pose 1, signature pose 2. **Round 3 source staged** in `assets/incoming/visitor_poses_round3/` (21 Dec 2026). All nine Tier 1 sheets **processed by Claude (21 Dec 2026)** into `assets/visitors/` (`<id>`, `<id>_<moment>`, `friend58_<id>`), sources removed.
  - **Sheet format:** one 1254x1254 transparent PNG per sheet, 3 columns x 2 rows, one pose per cell with clear space around it (nothing touching a cell edge), full body, all poses the same scale and the same ground line, no text or labels in the picture.
- [x] **Tier 2, fill the gaps for the four good ones:** one extra sheet each of 6 missing moments (talk, annoyed or sulk, shy, surprised, liked reaction, disliked reaction, sit). 4 sheets. Existing poses are kept. **All four Tier 2 source sheets staged** in `assets/incoming/visitor_poses_tier2/` (21 Dec 2026); Claude to process. Six new poses per sheet: Gojo/Mahito/Pierrot reuse a suitable existing gesture for talk/mime; Vox reuses existing angry for annoyed. See README for cell mapping; box stays open until Claude processes the art. — **processed 21 Dec 2026, in the game.**
- [ ] **Tier 3, only when the story exists:** one special **heart-scene pose** per visitor at hearts 6, 8 and 10 (written after the quest chains are, so we don't draw scenes we never use). Seasonal outfits (Christmas hats, rain umbrellas) later.
- [x] Head icons (128 px): the dialogue panel has neutral/happy/annoyed for six; add **surprised and shy/sad** for all seven when Tier 1 lands (cheap, big effect on conversations). **14 new source heads staged** in `assets/incoming/visitor_dialogue_heads_extra/` (21 Dec 2026), two atlases. Claude to process and connect moods. — **processed 21 Dec 2026, in the game.**

## SMG4 (owner request 20 Dec 2026; see docs/CHARACTERS.md section 7). Needed before he can go in the game
Owner attaches reference screenshots of SMG4 in the ChatGPT chat (the official look changed over time). Keep his signature: blue cap, white
overalls over a blue shirt, big expressive eyes, a camera or laptop in hand. Recolour to our soft pastel palette (periwinkle blue, cream, a little pink), never grim. About 1.7x Lara's height.
- [x] Portrait like the other visitors (`friend58_*` style, full body, neutral, friendly) + 5 poses on one sheet: idle, wave, **filming** (camera or phone raised), celebrate (thumbs up), **startled** (peeking from behind a laptop, used in his meeting). — **processed** (21 Dec 2026, in the game).
- [x] 3 dialogue head icons, 128 px pixel heads, transparent: neutral, happy, annoyed (sigh face). Same style as the other 18. — **processed** (21 Dec 2026, in the game).
- [x] Legendary card art, 887x887 tile, the same gold/special look as the other visitor Legendaries: SMG4 holding a clapperboard, warm glow, gold sparkles, simple background. Name on the card: SMG4. — **processed** (21 Dec 2026, in the game).
- [x] FX sheets (8 frames 96x96 each): a blue **buffering ring** (a soft spinning loading circle) and a **camera flash** pop. — **processed** (21 Dec 2026, in the game).
- [x] Plush toy: SMG4 plush, same size and style as the Gojo plush (`visitors/gojoPlush`). — **processed** (21 Dec 2026, in the game).
- [ ] Plush shelf: SMG4's plush has no pad (the shelf has five), so it sits in the toy basket. Needs a 6th pad on the plush shelf (new shelf art or a second piece) — lounge.
- [ ] Later, low priority: a gold **director's chair** decoration (heart 10 reward).
- [x] Gojo's academy day/night pair and SMG4's **Edit Bay** (one lighting), three 1080×2400 open-floor portraits — **OWNER APPROVED + SOURCE STAGED** (Astra, 23 Dec 2026), processed 23 Dec 2026 (`rooms/academy_day`, `academy_night`, `edit_bay`).
- [x] Lara Live studio background — **OWNER APPROVED + SOURCE STAGED** (Astra, 23 Dec 2026): owner's chosen fandom-inspired TV studio, one lighting, 1080×2400, processed 23 Dec 2026 as `rooms/lara_live` + `ui/mg_bg_live` (FRIENDS_PLAN §4); Claude to process.

## Moonlit Circus zone (owner mockup 20 Dec 2026, see DESIGN §7.2; small zone BUILT 21 Dec 2026: Tent Gate + Stage processed)
- [x] Portrait approach revision (owner 23 Dec 2026): Willow Bridge + Lantern Lane, 1080×2400, one warm evening each, continuous centre path into the existing gate. **PROCESSED** (Claude, 23 Dec 2026): `rooms/circus_willow_bridge_evening`, `rooms/circus_lantern_lane_evening`, in the game; the sources (old square PNGs too) were removed from the inbox.
- [x] Tent Gate + Stage backgrounds — **processed** (21 Dec 2026, `rooms/circus_tent_gate`, `rooms/circus_stage`).
- [ ] **Circus small, what would make it prettier (all optional, placeholders work now):**
  - **Park circus marker**: a small striped tent or a lantern-lit path marker for the park, so the "🎪 Circus" sign has something to hang on. About 1.3× Lara's height, burgundy/gold, day + night version (the park has both). Appears once Pierrot has 2 hearts. Park place: left of the mat, near x 212 y 322.
  - **Circus cup trophies ×3** (Ticket, Big Top, Starlit Gala), the style of `ui/champ55_*`; they reuse the medal pictures now.
  - **Pierrot as judge**: 2 poses (clapping, lifting the cup) to replace his head icon on the stage show; and a small **circus crowd strip** (balloons, clown, carousel horse), like the dog-show crowd.
  - **Tent Gate props** as separate sprites (so they can be tappable later): two lantern posts, the red carpet, bunting, a balloon bunch. Stage: the two drums as separate sprites + a clean plate.
- [x] PRIORITY ORDER (owner: the scenes flow 1>2>3>4, 3+4 alone is enough to start): first Tent Gate + Stage (2 images), then Lantern Lane, then Willow Bridge. The path must continue across the edges between scenes. 4 scenes in the owner's composition: Willow Bridge (stream, stepping stones, wooden bridge, big weeping willow), Lantern Lane (a painted cart as scenery, lamp post, path to the tent in the distance), Tent Gate (striped big top entrance, banners, red carpet), The Stage (inside: curtains, spotlights, round rug, two drums). 1254x1254 each, ONE lighting (warm evening), no night/day pair. — All four scenes are in the game (gate and stage 21 Dec, bridge and lane 23 Dec 2026).
- [ ] CIRCUS PALETTE (owner correction, 20 Dec): use the owner's burgundy/wine-red and antique gold reference with deep blue-violet moonlight, amber lantern pools, warm stage spotlights and reflective walnut floor. Preserve detailed pixel-storybook rendering, cozy rather than horror. This is a circus-specific exception to the usual pastel environment palette. The prior pastel Gate/Stage sources have been replaced in place; Lantern Lane and Willow Bridge have now been generated in the same palette and lighting.
- [ ] Separate props: lantern post, circus drum x2, red carpet, hanging bunting, balloon bunch; and a closed-eye-free Pierrot pantomime set later.
- [x] Meeting event art: a grumpy goose (cute, not scary), a missing-toy clue (paw prints), TV static face frame for Vox. Goose and Vox TV source staged in the E4b meeting folder; paw-print clue not redrawn in this batch. — **processed 21 Dec 2026, in the game.**

## Grinch + Max (owner request 22 Dec 2026; duo visitors, the Grinch plays Santa; source staged 22 Dec; see docs/CHARACTERS.md 8 and 9)
- [x] **PROCESSED (Claude, 22 Dec):** all 12 Grinch poses, 6 Max poses plus antler sit, 8 heads, 2 portraits, the duo picture and 2 card tiles are in `assets/visitors/` + `assets/cards/` (`grinch*`, `max*`, `head_grinch_*`, `head_max_*`, `friend58_*`, `grinch_max_duo`, `art_grinch|max`); the staging folder is gone. The duo picture is not used by any screen yet. Still open: heart-scene poses, the Grinch + Max plush picture (placeholder: `visitors/grinchMaxPlush` does not exist yet).
Half a pose pass for the Grinch (the owner does not want the full 18). Same pixel-art style, scale, outline and sheet format as the other visitors (1254x1254 transparent PNG, 3 columns x 2 rows, one pose per cell, same ground line, no text).
- **Grinch standard poses (9):** idle, talk, happy (smug grin), angry, laugh (a nasty little chuckle), give a gift, gift LIKED (grudging), gift DISLIKED (scoff), sit and sulk. **Event poses (3), only for the Christmas scene:** sneaking with a sack, idle in a lopsided Santa coat and hat, give a gift in the Santa coat. 12 poses = 2 sheets.
- **Max (6 poses, 1 sheet):** sit, happy tail wag, droopy and sad, head tilt, trot or run, curled asleep. Plus reindeer antlers on the sit pose (event version). Max is small, scruffy, very expressive; he never talks.
- **Head icons (128 px, 1 atlas, 8 heads):** Grinch neutral, happy, annoyed, surprised, soft (a small warm smile); Max neutral, happy, sad.
- **Portraits and duo:** 1 portrait each plus 1 duo picture of both together (for the Friends page and card art), 512 px card art for each.
- Later, when the story exists: heart-scene poses, the Grinch and Max plush (duo).

## Card art swap: characters instead of animals (owner 22 Dec 2026; both batches source staged, awaiting final review)
Pastel, cute, Light-Lara style, one subject on a soft background, 512 px square, keeping each character's signature look; the owner attaches reference screenshots (official looks change). First batch (11): Tari, Niffty, Gangle, Luigi, Megumi, Meggy, Toge, Alastor, Panda, Husk, Caine (the last three are visitor gifts, so they must come with the first swap).
- [x] **Batch 1 source staged (Astra, 22 Dec):** 11 separate 512×512 WebP tiles, `assets/incoming/card_characters1/` (README maps names and card ids). Owner-requested Alastor face and Luigi slot revisions staged; Luigi slot is a distinct original green-and-blue gardener adaptation, not a game asset copy; owner review before activation. Keep all cards OFF. Owner approved Astra researching character references and the Tari example.
- [x] **PROCESSED + LIVE (Claude, 22 Dec, owner go):** both batches are in the game.
- [x] **Batch 2 source staged (Astra, 22 Dec):** Yuji, Ragatha, Kinger, Charlie, Zooble, Vaggie, six individual 512×512 WebP tiles in `assets/incoming/card_characters2/` with README. Owner asked to continue after Batch 1 corrections; keep both batches OFF until activation explicitly authorised. Full mapping and the held-back list: docs/CARDS.md section 5. Card art for the Grinch and Max is in the Grinch + Max block.

## Potty (owner approved 21 Dec 2026; BUILT 22 Dec with the idle pose as a placeholder on the seat)
Lara sitting on the toilet (`furniture/toilet` already exists): 1 pose, same pixel/painted style as her other poses, 2 optional frames of a happy little wiggle, plus an optional tiny flush sparkle (8 frames of 96x96). Not requested from Astra yet; wait for the owner.

## Portrait room art (owner decision 21 Dec 2026; source staged 22 Dec 2026)
Current rooms are square (1024x1024) and phones are tall (owner's Samsung about 19.5:9, the player's Blackview Wave 10 (main phone) 20.5:9), so the screen has empty bands. Plan: remake rooms as portrait pictures,
**1080x2400**, one room at a time, park first (size rule: ART_GUIDE.md "Screen size for new backgrounds", supersedes the earlier 1080x1920 plan). Keep everything you tap (furniture slots, doors, gates, dig spots) inside the central 1080x1920 safe area; leave extra sky and floor above and below that can be trimmed for taller or shorter phones.
Same pastel style, day and night versions. Code re-places slots, digs and exits per room when each new picture arrives. Until then the "Screen fill + exits" board task covers the gap in code.
- [x] **SOURCE STAGED (Astra, 22 Dec):** 14 exact 1080×2400 WebP backgrounds for all seven playable locations: bedroom, cottagecore lounge (owner-selected, open archways on both sides, no front door), kitchen, bathroom, park, circus gate, circus stage. See `assets/incoming/portrait_rooms/README.md` for placement and integration notes. No active art replaced.
- [x] **Code integration (done 22 Dec, Claude):** all 14 processed to `assets/rooms/<place>_day|night`, geometry re-placed, manifest rebuilt. The circus keeps its fixed evening lighting (both its day and night pictures exist; the clock does not switch them yet). Future places require their own briefs.

## Later (park, zones, combat: don't make these before the house art is done)
- [ ] Lounge dock **Cards** icon in the `icon_*` style (stand-in today: the binder picture `furniture/card_binder`).
- [ ] Dock icons for the later zones (Potty, Cards, Train, Cups, Visitors, Shops, Jobs, Arena, Bag, Skills, Camp), same style as `sheet_dock_ring_icons` — owner (20 Dec): wait until each area is built; Train/Cups/Visitors SOURCE STAGED (Astra, 20 Dec) in `assets/incoming/park_dock_card_extras/`. Other later icons remain open.
- [x] Park scene DAY + NIGHT with paths to town and meadow — done (P1)
- [ ] Park training area props (hurdle, tunnel, cones, mat) + dog-show stage with crowd, judge table, scoreboard, rosettes (1st/2nd/3rd), trophies, cup banners — training props DONE (P2); rosettes, 4 skill trophies and the "Cup won" ribbon already existed and are used by the cups (E5, 21 Dec). The stage itself is still open, see "Dog-show cups (E5)" below.
- [ ] Zone backgrounds in order: Meadow (dense flowers), Woods, Deep woods, Lake, Hills. Each with an entrance and exit path, day and night if possible
- [ ] Obstacle props: fallen log, dense flower thicket, stream with stepping stones, swinging branch, rolling rock, loose-soil patch, gate, cliff step
- [ ] Dig-spot sparkle fx, treasure items, seed packets
- [ ] Card game art (later, needs its own design first): card frame by rarity, card back, ~30 first cards (visitors, critters, skills), card pack, binder
- [ ] Villager homes, each with a path to it (Gojo's academy backgrounds staged 23 Dec 2026 above; further homes/routes still open)
- [ ] Skill icons (Sit/Wait/Paw, Come, Jump, Agility, Track, Dig, Swim, Performance) in the items-sheet style
- [x] (processed, 21 Dec) Visitor dialogue head icons (owner 20 Dec, see docs/VOICES.md): 128 px pixel heads, transparent, 3 expressions (neutral/happy/annoyed) x 6 visitors = 18, in the style of the owner's sample lines image (Pomni jester hat, Jax purple bunny ears) — visitors step (E4) — SOURCE STAGED (Astra, 20 Dec): 18 icons in two 1254×1254 RGBA sheets; crop to 128×128 per expression, see `assets/incoming/visitor_dialogue_heads/README.md`.
- [ ] Town shop fronts (market, bakery, atelier, clinic, arena) — town step

## Added after owner feedback (Dec 2026)
- [x] (done, in game Dec 2026) Bed in a 3/4 angled view (rose cage, cream canopy, moon nest), slightly smaller than now; the game turns the front picture in code for now (`yaw`).
- [x] (done, in game Dec 2026) Plush corner: a small shelf or row of pads for 5 plushies (now a reused cushion picture). Phase: house polish.
- [ ] Optional: closed-eye versions of her other open-eyed poses (look, tilt, paw) so they can blink too.
- [ ] Card cost badge: small gold star or moon coin with an empty middle for the number, matching the owner's new frames, 256 px, 1 image (E3 uses a CSS star for now)
- [ ] Lounge dock icon "Cards" (a card binder / fanned cards), same style as the other dock icons, 1 image (dock shows 🃏 for now)
- [x] C2c visitor card art (Mahito, Vox, Pomni, Jax, Pierrot, Daddy's Warm Hug) — PROCESSED early in E3: `assets/cards/art_*.webp`, locked in the binder until E4
- [ ] Optional: dirt splat sprites for tap-to-dig (3 soft brown blobs with specks, 256 px, 1 image) to replace the CSS splats
- [ ] Optional: Gojo dialogue portrait, a round head-and-shoulders bust painted like his card art, 256 px (the panel uses the small framed chibi `friend58_gojo` for now) — E4
- [x] E4b meetings: a grumpy but cute goose (white with orange beak, 2 poses: honking with wings up, waddling away), about 0.75× Lara's height, 1 image (the game draws a plain placeholder goose for now) — **source staged** (21 Dec 2026, `assets/incoming/e4b_meetings/`); Claude to process. — **processed 21 Dec 2026, in the game.**
- [x] E4b meetings: Prank Burrow, a cosy hollow under a tree root with a little stitched flag (Mahito's home in the park), about 1.2× Lara's height, 1 image — **source staged** (21 Dec 2026, `assets/incoming/e4b_meetings/`); Claude to process. — **processed 21 Dec 2026, in the game.**
- [x] Optional: lounge TV "glitch" screen state (static + Vox's grin on the screen), same size as `furniture/lounge_tv`, 1 image — **source staged** (21 Dec 2026, `assets/incoming/e4b_meetings/`); Claude to process. — **processed 21 Dec 2026, in the game.**

## Dog-show cups (Park Stage E5, Claude 21 Dec 2026). The cups work now with CSS placeholders; this art makes them pretty
- [ ] **Dog-show stage backdrop**, 1 image, 1254x1254, ONE lighting (warm afternoon with lanterns): a small outdoor stage in the
  pastel park style, lilac-pink curtains at both sides, round cream rug in the middle where Lara stands, warm spotlight, bunting
  and a hanging cup banner at the top, empty floor in the middle (Lara is about 1/3 of the image's height). Replaces the CSS stage in `ui/cupShow.js`.
- [ ] **Judge** at a little judge table: a cute bunny judge ("Judge Biscuit") with a rosette pin and a clipboard, 2 poses (neutral, clapping),
  about 0.8x Lara's height, transparent, same pixel scale for both. The stage shows a 🐰 emoji for now.
- [ ] **Crowd row**: 6–7 small critter spectators seen from behind/side (bunny, fox, hedgehog, duckling, mouse, squirrel), one transparent
  strip about 1254x300, so it can bob as one piece (two frames: normal, cheering with paws up). Emoji for now.
- [ ] Optional: **trophy per cup level** (Puppy, Garden, Moon, Star) in the style of `ui/champ55_*`, 256 px, 4 on one image. Today each skill
  has one trophy picture for all four cups.
- [ ] Optional: a **park stage prop** (small wooden stage with a cup banner, ~2x Lara wide) to stand in the park as the place you tap to enter, like the training mat.

## Approved extras (owner yes 21 Dec 2026, see DESIGN section 18). NOT started: Astra waits for the owner to say which block. Same style, sizes as a share of Lara's height
**Christmas present (first, small; the game already has data + PLACEHOLDER pictures for it, all switched off with `CHRISTMAS_OFF` in `src/data/seasons.js`: tree = a planter, the 3 dress-up pieces = other pieces' pictures, plush = none, so swap the `img` lines when the art arrives):** 1 decorated tree with gift pile (furniture, about Lara's height x1.6), 3 dress-up pieces (santa hat, scarf, reindeer antlers, same format as other accessories), 1 wrapped gift box (item) + open version, snow overlay (soft flakes, tileable), optional string lights on the lounge wall.
**Visitor costumes (7 pieces, one per visitor):** jester hat, bunny ears, ribbon, patch bow, TV-glow headset, star hat, blue cap. Same format and head anchor as existing accessories.
**Visitor decorations (7 furniture pieces):** circus corner, director's chair, mini TV studio, patchwork cushion, star lantern, juggling-ball bowl, prank crate. Furniture format with one style each.
**Park animals (6 critters):** bunny, hedgehog, duckling, fox, owl, stag. Each: idle, walk or hop (2 frames), sleep, plus one tiny heart-pop fx shared by all. Small (about 0.5 to 0.8 of Lara).
**House upgrades:** attic nursery and library nook first (day + night shell each, 4 images), then balcony garden (2 images); the bigger kitchen is a shell restyle (2 images). Furniture for each room later, via the normal slot list.
**Group events:** only props: picnic blanket, popcorn bowl, a cosy movie-night blanket. The visitors' existing poses do the rest.


## Card add-ons (owner yes 22 Dec 2026, CARDS.md §14)
- [x] 4 Gift card pictures, 512x512, same style as `art_jingle_bell`: Gojo's blindfold, Alastor's vintage microphone, Gangle's comedy mask, SMG4's blue cap. — SOURCE STAGED (Astra, 22 Dec 2026) — PROCESSED (Claude, 22 Dec 2026): `cards/art_<id>`, `cards/friend_pack`, `cards/friend_pack_open`.
- [x] 1 Friend Pack wrapper (closed + torn open), pastel, for the card pack reveal. — SOURCE STAGED (Astra, 22 Dec 2026) — PROCESSED (Claude, 22 Dec 2026): `cards/art_<id>`, `cards/friend_pack`, `cards/friend_pack_open`.
- [ ] 1 duel icon **Infinity** (Gojo's Blindfold: the next hit does nothing): soft blue-lilac loop or shield sparkle, 256x256, transparent, same finish as the other duel icons (`ui/duel_*`). A 🌀 sign stands in. Card battles, small, optional.

## Petting and bedtime (22 Dec 2026)
Made by Astra, PROCESSED and in the game (Claude, 22 Dec 2026).
- [x] 1 **Praise** button icon for the tap-Lara ring (gold star with a pink bow or a heart), 256x256, transparent, same finish as `ui/icon_pet` / `ui/icon_cuddle`.
- [x] Optional: Lara **startled** pose (tail touched: little jump, wide eyes, looking back at her tail), same size as her sitting pose.
- [x] Optional: Lara **ear scratch** pose (head leaning into a hand, one eye closed, blissful), sitting.
- [x] Optional: Lara **sleeping with a smile** (curled like `lara/sleep`, content face) for the cuddle.
- [x] Optional: 4 small dream pictures (about 256x256, transparent): a dirt hole with a sparkle (digging), a gold trophy with a bow (cup day), a gold star (praise), a heart hug (cuddle).

## Town (docs/TOWN_PLAN.md §12; heights are next to Lara = 1)
- [x] Noodle Bar (T5, owner 23 Dec 2026): warm evening interior 1080×2400, hanging lantern noodle-bowl sign, three plain order bases (ramen, spaghetti, pizza) and four toppings (egg, chicken, basil, mushrooms), transparent sprites. **IN THE GAME** (Claude, 23 Dec 2026).
- [x] Batch A, places: town street + bakery inside, day and night — SOURCE STAGED (Astra); street PROCESSED (Claude, T1, 22 Dec 2026), bakery PROCESSED (T2).
- [x] Batch B, things that change (for T2): Help wanted paper (no words, about 0.5) · open/closed plaque · 5-star plaque + empty and filled star · service bell · tray · bases: bun, tart, mochi, pizza bread, moon cake · toppings: berry, cream, honey, star sprinkles, pumpkin · 7 signature treats · tomato, cheese, noodles · pizza, spaghetti, ramen dishes. — SOURCE STAGED (Astra, 22 Dec 2026) — PROCESSED (Claude, T2, 22 Dec 2026), in the game.
- [x] Batch B, already used by T1: **flyer** (a little circus flyer with a tent, no words, about 0.4 wide) and **plaster** (about 0.25). — SOURCE STAGED (Astra, 22 Dec 2026) — PROCESSED (Claude, T2, 22 Dec 2026), in the game.
- [x] Lamp post for the town street (pastel gold, lantern on top, pink bow, about 1.7 tall): Pierrot walks backwards into it. (Not in the plan's list; small.) — SOURCE STAGED (Astra, 22 Dec 2026) — PROCESSED (Claude, T2, 22 Dec 2026), in the game.
- [x] Batch C, parody customers wave 1 (for T2): Yuji, Panda, Gangle, Kinger, Niffty, Husk, Luigi, Tari; waiting, happy, grumpy (24), about 1 tall like the visitors — SOURCE STAGED (Astra, owner approved the waiting sheet) — PROCESSED (Claude, T2, 22 Dec 2026): `assets/townsfolk/`. No animal customers (owner, 22 Dec 2026).
- [x] Batch C, the rest (for T2): goose charging, stealing bread, caught, paying (4); Pierrot holding flyers, admiring his plaster (2). — SOURCE STAGED (Astra, 22 Dec 2026) — PROCESSED (Claude, T2, 22 Dec 2026), in the game.
- [ ] Parody customers wave 2 (later, after T2): Megumi, Toge, Ragatha, Zooble, Caine, Charlie, Vaggie, Alastor, Meggy; same three moods each (27).
- [x] Batch D, stock (for T3): the 13 clothes, 4 toys and 3 home pieces in TOWN_PLAN §6, Premium Bow, baker's cap and Goose Attack card (23). Owner replaced Lace bonnet with Lace flower headband. — SOURCE STAGED (Astra, 22 Dec 2026) in `assets/incoming/town_stock/`; PROCESSED (Claude, T3, 22 Dec 2026), in the game.
- Used by T4 (Claude, 22 Dec 2026): 7 signature treats (`treat_*`), tomato, cheese, noodles (`food_*`), pizza, spaghetti, ramen (`dish_*`), the Goose Attack card art. Still waiting: the wordless 5-star plaque (`plaque_stars`) for the shops.
- [x] Optional, T4 polish (emoji stand-ins now): 3 finger puppets for Pierrot's show (tiny dog, tiny clown, goose; each about as tall as Lara's head), 1 red juggling ball and 1 rubber chicken (about a paw's size). — **SOURCE STAGED (Astra, owner approved 23 Dec 2026)** in `assets/incoming/circus_acts/`; Claude to process. — **PROCESSED (Claude, 23 Dec 2026)**: in the game, `assets/items/`.
- [x] Circus acts (owner 23 Dec 2026): three distinctly coloured juggling balls (red, violet, gold) with identical centred 300×300 canvases; three matching front-view inverted shuffle hats, closed side down. — **SOURCE STAGED** in the same folder (six extra sprites, hats byte-identical); Claude to process. — **PROCESSED (Claude, 23 Dec 2026)**: in the game, `assets/items/`.

## Town shops (after T3, 22 Dec 2026; all optional, placeholders work)
- [ ] 4 craft charms repainted (feather, rose, crescent moon, locket) in the same soft finish as the town clothes, transparent, about 256x256, pendant on a short loop. Today's are the small `craft56` pictures.
- [ ] 1 filled noodle bowl (Lara's food bowl, same drawing as the empty `noodle_bowl`): today's full bowl is pieced together by code.
- [ ] Lara poses **without the neck bow** (same drawings, plain fluffy chest), 25 poses that show it. Today the bow is patched out with soft fur under a collar.

## Town and circus floor props (owner approved 22 Dec 2026)
- [x] **SOURCE STAGED (Astra, 22 Dec):** `assets/incoming/town_props/` — town fountain, bench, two street lantern posts, two flower tubs, café table + chairs group (7); circus gate ticket booth, popcorn cart, balloon stand, two striped barrels, string-light post (6); circus stage juggling trunk, balance ball, spotlight, three-seat row (4). Three scene mockups with actual Lara approved. Placement/size suggestions in README; Claude to process. Does not replace other older circus requests (red carpet, bunting, separate drums etc.). PROCESSED (Claude, 22 Dec 2026): in `assets/scenery/`, placed in the town, gate and stage. Later removed by the owner (too big): fountain, café set, bench, popcorn cart, string-light post, seat row.

## Strolling customers (nice to have, 22 Dec 2026)
- [ ] A walking pose for each of the 8 bakery customers (side or three-quarter view, same size as their standing pictures, nothing to do with bread in hand). 8 pictures. Until then they hop along in their standing picture.

## Friends update (after steps A and B, 23 Dec 2026; all optional, stand-ins work)
- [ ] 1 small hat bell for Pomni (gold jester bell, transparent, about 256x256, shown about a sixth of Lara's height). Today the small gold juggling ball plays it in Jax's quest scene.
- [ ] 1 orb for Gojo's throw (round, soft blue, transparent, about 256x256, about a quarter of Lara's height), clearly different from the orb painted by the academy door. Today it is a blue glow drawn by code.
- [ ] 3 dock icons in the same pink style as the others: orb, TV set, film strip. Today they are emoji.
