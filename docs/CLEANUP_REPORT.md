# Cleanup audit report (21 Dec 2026, Claude): nothing was deleted
> **Update, same day:** the owner approved this report and the removal was done (see `docs/CLEANUP_PLAN.md`, "Removal session"): inbox folders, A1, and A2 except `items/` are gone; F, B, `items/` stay. The lists below describe the state **before** the removal.
Follows `docs/CLEANUP_PLAN.md` step 1. **Nothing was removed or changed in the game.** This report lists what looks unused, so the owner
can say yes or no before the clean session (step 2).

## In short (for the owner)
- The game's images come to **29.9 MB in 672 files**. A full walk-through of the game used **379 of them (14.8 MB)**. The other 293 were never shown.
- Of those 293: **28 are very likely dead** (dark collars, old room pictures from before the room shells, unused copies, one raw sheet: 4.2 MB).
  **75 more look unneeded** (first-batch pixel art the rooms never used: 3.3 MB). Have a look at the picture sheets below and say what can go.
  The rest are **planned for later** (town, garden, particles, badges…), **decor stock** that was never placed, or pictures the game builds by name. Those stay.
- **assets/incoming:** 5 folders hold only a README (their art is in the game already) and can go. `park_priority/` (7.7 MB) holds the old card
  frames you replaced, so it can go once you say so. `moonlit_circus_approaches/` is **not** processed yet and must stay.
- **Screens** (checked at 412×880 and at 360×820): no broken screens, no missing pictures (0 failed image loads) and no game errors. 10 things worth fixing,
  mainly: the park shows flat colour bands above and below the picture, visitors stand on top of each other at noon (both already in the
  "Screen fill + exits" task), the side exit signs are cut off at the screen edge, and the Quests tab still says "coming soon".

## 1. How it was checked
`tools/trace_assets.mjs` (new, deletes nothing) opens the real game in headless Chrome at **412×880**, gives it a "finished" save (every visitor
met, every card owned, skills at 3, all meetings marked done), then walks through:
- every place by day and by night (4 rooms, the park, the circus gate and stage)
- the tap ring, the talk box and the needs card
- every dock sheet: Care, Toys, Map, Dress (every tab), Recipes, Market, Pantry, Training, dog-show and circus cups
- Decorate in every room with every tab, then every furniture style placed in every slot at night (lamps lit), plus empty bowls
- all 8 Journal pages and a big card
- the talk panel of all 7 visitors (Chat, Gift)
- all 11 minigames and both cup shows
- a full card reveal (chest, starter deck, new card, spare, coins, seeds, forage)
- all 6 meeting scenes

It writes down every picture the browser fetches and takes 111 screenshots. Then it compares that with `assets/manifest.js` and searches `src/`
for each picture's name.

Result of the final run: **672 images, 379 loaded, 293 never loaded, 0 failed requests (no 404), 0 game errors.** The only console lines were GPU warnings
from headless Chrome. Run it again any time (see the file's header). `--check` makes it fail if any picture the game asks for is missing.

What the tour cannot see: effects that only play halfway through a minigame or a toy game, and rare loot. Those 14 pictures are named in the
code and **are used** (list in 2.1). Four of the six meeting scenes don't reach their very end with auto-taps (the little tap
minigames inside them need real aiming), but each scene loads its pictures when it starts. Pictures the game builds from a name (`head_<visitor>_<mood>`, `cards/art_<card>`, `award_rosette_<colour>`)
were checked by hand.

## 2. Pictures

| Group | What it is | Images | MB | Suggestion |
|---|---|---|---|---|
| Loaded in the tour | in use | 379 | 14.8 | keep |
| 2.1 Named in code, not reached | in use (mid-minigame effects, rare finds) | 14 | 0.2 | keep |
| C | used by a built name | 20 | 0.2 | keep |
| **A1** | very likely dead | **28** | **4.2** | remove after the owner's OK |
| **A2** | probably not needed (old first-batch pixel art) | **75** | **3.3** | owner picks from `unused_A2.jpg` |
| F | decor + care-item stock never placed in a room | 38 | 1.1 | owner decides: future Decorate/shop styles, or remove |
| B | planned for a later stage | 118 | 6.3 | keep |

Picture sheets (thumbnails with names) so the owner can decide from the phone: `docs/cleanup_shots/unused_A1.jpg`, `unused_A2.jpg`, `unused_F.jpg`,
`unused_B.jpg` (B without the 45 tiny pixel particles).

### 2.1 Named in the code but not reached by the tour (keep, all used)
- `fx/brush_glint`, `rinse_shake`, `water_splash`, `food_crumbs`, `tug_streak`, `happy_bounce`: care, eating, toys, dig celebration
- `cards/gem_common`, `gem_epic`: only show when a common or epic card is revealed
- `items/forage_berry`, `forage_feather`, `forage_moonstone`, `seed_lavender`, `seed_sprout`: random dig finds
- `ui/award_ribbon_cup`: shown when a cup is won

### A1. Very likely dead: old, replaced, dark or raw source (28 images, 4.23 MB)
- `accessories/`: collar0, collar1, collar2, collar3, collar4, collar5, collar6, collar7, collar8, collar9, collar10, collar11
- `fx/`: agility_dust, ear_starlets, effects, pierrot_stars
- `items/`: food0, water0
- `lara/`: blink
- `rooms/`: bedroom_day, bedroom_full_night, bedroom_night, bedroom_pixel_day, kitchen_day, kitchen_empty_night, kitchen_night, kitchen_painted_night, park_pixel_night

### C. Used by a built name: not dead (20 images, 0.15 MB)
- `ui/`: award_rosette_bronze, award_rosette_silver (`ui/award_rosette_<colour>` in the cup show)
- `visitors/`: head_gojo_annoyed, head_gojo_shy, head_gojo_surprised, head_jax_annoyed, head_jax_shy, head_jax_surprised, head_mahito_annoyed, head_mahito_shy,
  head_mahito_surprised, head_pierrot_annoyed, head_pierrot_shy, head_pomni_annoyed, head_pomni_shy, head_pomni_surprised, head_smg4_annoyed, head_smg4_shy,
  head_vox_annoyed, head_vox_shy (`head_<visitor>_<mood>` in the talk panel, by line mood)

### A2. Probably not needed: first-batch pixel art the shell-and-slot rooms never used (75 images, 3.25 MB; owner confirms from the picture sheet)
- `furniture/`: bed, cushion, den0, den1, den2, den3, kitchenBook, kitchenMixer, kitchenOven, kitchenTray, living_chest, living_display, living_lamp, living_sofa, royalMat, tv
- `items/`: bow, bowl_angel_water, bowl_water_0, bowl_water_1, bowl_water_2, bowl_water_3, brush, bunny, crate0, crate1, crate2, crate3, disc, duck, food1, food2, food3,
  hurdle, jug, kibble, meal0, meal1, meal2, meal3, orb0, orb1, orb2, orb3, orb4, orb5, premium, ribbon, rope, sack, soap, tennis, towel, water1, water2, water3
- `rooms/`: park_fountain_day, park_fountain_night, park_grove_night, park_lake_night, park_meadow_day, park_meadow_night, park_woodland_day, park_woodland_night
- `ui/`: need_brush, need_food, need_play, need_sleep, need_train, need_water
- `visitors/`: broadcast, mahito, mahitoMini, vox, voxMini

### F. Processed but never placed in a room: decoration and care-item stock (38 images, 1.06 MB; owner decides)
- `furniture/`: art67_light_chest, art67_light_sofa, art67_plinth, crate_closed, crate_cushion, crate_cushion_round, crate_door, crate_half, crate_open, crate_plaque,
  kitchen_basket, kitchen_bowl_stand, kitchen_canister_1, kitchen_canister_2, kitchen_canister_3, kitchen_cookie_tray, kitchen_food_bowls, kitchen_island_cart,
  kitchen_mixing_bowl, kitchen_pantry_shelf, kitchen_recipe_book, kitchen_stand_mixer, kitchen_tin, kitchen_treat_jar, kitchen_utensil_rack, kitchen_water_bowls,
  wall_art_moon, wall_art_rose, wall_art_tea
- `items/`: brush_lilac, collar_moon, collar_paw, collar_rose, shampoo_cream, shampoo_lilac, shampoo_rose, towel_cream, towel_lilac

### B. Keep: planned for a later stage (118 images, 6.28 MB)
- `cards/`: art_lara_hero, pack
- `furniture/`: art67_tunnel, park_gate, planter58_light0, planter58_light1, planter58_light2, planter58_lightberry, planter67_light0, planter67_light1, planter67_light2,
  planter67_lightberry, toilet
- `fx/`: bath_foam, coin_reward, curiosity_bubble, door_knock, dream_swirl, fetch_trail, gentle_retry, hatch_glimmer, pet_glow, rain_window
- `items/`: bowl_royal_food_0, bowl_royal_food_1, bowl_royal_food_2, bowl_royal_food_3, bowl_royal_water_0, bowl_royal_water_1, bowl_royal_water_2, bowl_royal_water_3
- `lara/`: awakened
- `particles/`: all 45 `px_*` (bubbles, burst, dust, hearts, moon, moon_trail, paws, puff, sparkle, splash, star, star_burst, twinkle, zzz)
- `rooms/`: garden2_day, garden2_night, garden_day, garden_night, lane, town_artisan_day, town_artisan_night, town_market_day, town_market_night, town_royal_day, town_royal_night
- `ui/`: badge0, badge1, badge2, badge3, badge4, badge5, champ55_banner, champ55_scentkit, champ55_tunnel, cook_plate, craft56_feather, craft56_locket, craft56_moon,
  craft56_rose, fb_sparkle_trail, g61_frame, m60_bloom, m60_lantern, m60_pearl, m60_relic, mg_gauge_heat, mg_note_token, mg_progress_arc, mg_rhythm_lane, mg_ring_closing
- `visitors/`: duo, duoGreeting, duoMischief, duoReward, friend58_duo

### Notes on the groups
- **A1** includes:
  - the dark collars `collar0–11` (12 files). `data/accessories.js` says the dark art is not used. `collar12–23` **are** used in Dress, so the plan's "21 files" was too many.
  - the old full room paintings from before the shell + slot rooms (9 files, 1.9 MB). `rooms/bedroom_day` is only named in a code comment.
  - the raw 1254 px `fx/effects` source sheet
  - the unused closed-eye `lara/blink` (the lid blink replaced it)
  - the unused half of the identical copies
- **Correction to the plan's group D (identical copies):** `happy_bounce`, `sniff_puff` and `landing_poof` **are used**. Their copies `ear_starlets`,
  `pierrot_stars` and `agility_dust` are not used, and neither are `food0` / `water0` (empty-bowl pixel art). Those five are in A1 now.
- **A2** is pixel art from the first asset sort that the shell rooms never used:
  - old dens and crates, old lounge and kitchen pieces, old bowls and food
  - the six orb frames, and toys (tennis ball, disc, duck…)
  - the six old need icons (the top bar uses emoji now)
  - the 720 px park variants (meadow, fountain, woodland, grove, lake). The park plan only used them as placeholders before Astra's park.
  - the old Vox and Mahito standing sprites and minis

  Some could become future toys or foods (orbs, tennis ball, kibble bag): **the owner picks**.
- **F** = pieces that were processed and named but never got a slot:
  - 17 kitchen decorations and 3 kitchen wall pictures
  - the 7-piece light crate set
  - 3 lounge pieces (`art67_light_chest`, `art67_light_sofa`, `art67_plinth`)
  - spare care items (lilac brush, cream and lilac towels, three shampoos, three collar pictures)
- **B** = backgrounds, effects and items for later stages:
  - town, garden and lane backgrounds
  - the 45 pixel particles
  - unused fx for later features (bath foam, dream swirl, hatching, rain, door knock, coin reward, gentle retry…)
  - badges, crafting and relic icons, and the minigame skins kept for later (`mg_*`)
  - the royal bowls (shop), the potty toilet, the optional park gate, the garden planters (grow stages) and the agility tunnel
  - the card pack and Lara's hero picture (duels)
  - the "awakened" age pose and the duo pictures

## 3. assets/incoming (the art inbox)

| Folder | What is in it | Status |
|---|---|---|
| `card_visitors/` | README only | processed (E3), **ready to remove** |
| `card_wave1/` | README only | processed (E3), **ready to remove** |
| `park_dock_card_extras/` | README only | processed (E3), **ready to remove** |
| `park_training_dig/` | README only | processed (E2 + E3), **ready to remove** |
| `visitor_dialogue_heads/` | README only | processed (21 Dec), **ready to remove** |
| `park_priority/` | README + 2 PNGs (7.7 MB) | P1 is processed. The C1 element card frames were **replaced by the owner's new frames** (sources in `docs/reference/art_sources/cards_v2/`), and the README says "kept until the owner says they can go". **Remove after the owner's OK.** |
| `moonlit_circus_approaches/` | README + Lantern Lane + Willow Bridge (5.7 MB) | **not processed, keep** (circus growth) |
| `README.md` | inbox guide | keep. Its top "Waiting (Astra, 20 Dec)" line is out of date (P3 is processed), and the circus folder's README points to `moonlit_circus_small/`, which is gone. Fix both in the clean session. |

Not part of the game and not touched: `docs/reference/art_sources/` (28 MB of sources) and the git history (177 MB).

## 4. Screens (UI review at 412×880)
All screens open, sheets and Journal pages fit the width, text is readable, and the art style is consistent. Pictures:
`docs/cleanup_shots/ui_issues.jpg` (U1–U8), `ui_places.jpg` (every place), `ui_sheets.jpg` (every sheet) and `ui_360.jpg` (the 360×820 pass, 4b).

| # | Where | What | Idea (for a later session) |
|---|---|---|---|
| U1 | Park, most visible at night | The park picture doesn't reach the top and bottom of a tall phone. Above it there is a flat purple band, below it a flat grey-green band, with a hard edge. (The house rooms have bands too, but their colours blend in.) | **already planned:** board task "Screen fill + exits" (1), later portrait art (wishlist) |
| U2 | Park, 12:00–17:00 | Gojo, Vox and SMG4 are all there at once. Vox (spot 500,580) and SMG4 (330,590) overlap, and Gojo (x 140) is cut off by the left edge. Between 17:00 and 19:00 four visitors can stand in the park, covering the mat and the signs. | **already planned:** "Screen fill + exits" (2) shrinks visitors and spaces their spots. Also worth it: stagger the hours, or allow at most 2 at once |
| U3 (FIXED 22 Dec) | Park meetings | Other visitors stay standing while a meeting scene plays (Mahito's paw trail at 17:30 with Gojo, SMG4 and Pierrot around). | hide other visitors during a meeting |
| U4 | Circus gate, park | Lara's speech bubble sits on top of place signs ("Stage"; the park's "🎪 Circus" sign over her head). | draw signs above bubbles, or nudge the bubble |
| U5 (FIXED 22 Dec) | Journal → Quests | Still says "coming soon", but quests exist now: they show on the Friends page and give the plush rewards. | list the active quests there, or drop the tab |
| U6 (FIXED 22 Dec) | Journal tabs | 8 tabs don't fit 412 px. The row scrolls and cuts tabs at both ends. | 7 tabs (drop Quests), or icon-only tabs |
| U7 (FIXED 22 Dec) | Journal → Settings | Test-only rows are still shown: "Lara size: testing, tell Claude the number you like" and "Fast-forward ×60, for testing". TEAM.md says to lock Lara's size once chosen. | owner picks the size (80% now), then hide the test rows |
| U8 (FIXED 22 Dec) | Minigames (Berry milk porridge, Come here) | The gauge covers Lara's little corner picture. | move Lara up or the gauge to the right |
| U9 (FIXED 22 Dec) | Park "Meadow ›" sign | It says "Lara needs Track 2", but Track can't be trained yet (it shows "soon" in Training), so this is a dead end for now. | say "The meadow opens later" until Track exists |
| U10 | Edge signs in every room | The side exit labels are cut off by the screen edge: "‹ Park" shows as "rk", "Lounge ›" as "Loun" at 412 px, and at 360 px "Lou", "Kit", "Bath", "Me". | keep labels inside the screen (pin them to the visible edge); fits with "Screen fill + exits" (3) |

### 4b. Check at 360×820 (the player's Blackview Wave 10, now the main phone)
Rule 8 changed during this session: 360×820 comes first. A shorter second pass at 360×820 (all 7 places, park at night, Care, Dress, Recipes, Map, 4 Journal pages,
talk panel, cup show, a minigame; 0 errors) shows everything fits the narrower width, and sheets, Journal, talk panel and cup show all read fine.
The same notes get stronger there: the bands are taller (U1), the park visitors cover Lara (U2), and more edge-sign text is cut off (U10).
Picture: `docs/cleanup_shots/ui_360.jpg`. Which images load doesn't depend on the screen size, so section 2 holds for both phones.

"Soon" labels that are still true (fine as they are):
- Potty (bathroom dock and Care sheet)
- circus "Acts"
- Track in Training and Skills
- "Card duels come later"
- the Map's "Later" pins (Gojo's academy, Lara Live studio, SMG4's Edit Bay)
- Town

One is out of date: the Quests page (U5). The Friends page's "More friends visit later" is fine if the park animals (DESIGN 18.2) count as friends.
The lounge dock's **Cards** button is the only dock button still using an emoji (🃏) instead of a picture.

## 5. Code, CSS and data
- No "legacy / replaced by / TODO" leftovers. Every JS file is under 400 lines (the biggest is `actors/toyPlay.js` at 374, close to the limit).
- CSS (4 files: `style.css`, `cards.css`, `cups.css`, `dialogue.css`): every class in them is used somewhere in `src/` or `index.html`.
- Small copies:
  - the one-line `pick()` random helper is written out in 6 files (`brain`, `toyPlay`, `listen`, `cupShow`, `friends`, `feedback`), and the same thing is `rnd()` in `dig.js`
  - `now()` (game minutes) is in both `systems/dig.js` and `systems/bowls.js`
  - there are two different `between()`s

  A tiny shared helper file would tidy this up (about 10 lines, low priority).
- Data: no dead entries.
  - `daddys_hug` (card) has no way to get it yet (wave 2: "care for Lara 7 days in a row").
  - The lamps `lamp_cream` / `lamp_moon`, the stool and mats `stool_rose`, `mat_cream`, `mat_sage` and the toys `rope`, `bunny`, `bear` can only be had because
    everything is owned in test mode (their shop / explore unlocks don't exist yet). That's expected for now.
- The meeting scene's paw-trail loop keeps running if the room changes in the middle of the trail. A player can't do that: the meeting layer covers the
  dock (I checked by tapping Home during the trail). So it isn't a real bug. It only showed up because the tour jumps rooms by code, and the tool now
  reloads between meetings.

## 6. Suggested clean session (step 2 of the plan, only after the owner's yes)
One commit per item, so any one can be undone:
1. Remove the 5 README-only inbox folders and fix the two out-of-date README lines.
2. Remove `assets/incoming/park_priority/` (owner OK needed).
3. Remove group **A1** (28 files).
4. Remove the parts of **A2** the owner ticks.
5. F and B stay unless the owner says otherwise.

After each: `python3 tools/make_manifest.py`, `node tools/test_save_migration.mjs`, `node tools/trace_assets.mjs --check` (no 404), screenshots of every room.

**Owner decisions needed:**
1. OK to remove A1?
2. Which of A2 can go (picture sheet `unused_A2.jpg`)?
3. F: keep as future decor, or remove?
4. OK to remove the old card frames in `park_priority/`?
5. Quests tab: fill it or drop it? And lock Lara's size at 80%?
