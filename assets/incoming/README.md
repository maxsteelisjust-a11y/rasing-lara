# Art inbox (from the owner, Dec 2026)

**Cleared 25 Dec 2026 (Claude):** the folders whose pictures and sounds are all in the game are gone (bathroom, bedroom, kitchen and lounge repaints, trophies, cards set 2, Christmas, mountain, circus residents, sounds). Their notes are in the git history; where everything stands is in `src/data/`. Finished pictures nothing uses yet: `docs/reference/art_sources/not_used_yet/`.

**Waiting for Claude right now:** `final_set/` (the app icon for board step C3; its 8 keepsakes are in the game), owner-approved, README included.

**Processed 24 Dec 2026 (Claude):** from `final_set/`: `mahito_burrow_*` → `rooms/mahito_burrow_day|night`; `burrow_outside` → `scenery/burrow_door_*` and, with the curtain drawn, `scenery/burrow_shut_*`; `training_ring` → `scenery/training_ring_*` + `training_cones_*` (what stands in front of her); the night ones tinted to match the lawn; `trophy_card_*` → `items/trophy_card_*`. Made from the burrow's picture: `scenery/burrow_chair_*` (its front), `burrow_lamp_*` (bent), `burrow_bunny_*` (one shelf up). Those sources and `preview_park` removed, the README stays.

**Processed 24 Dec 2026 (Claude):** `circus_residents/` → `visitors/jester_*`, `visitors/ticket_master_*`, their heads (`head_*`, 128), `items/poster_*`, `items/staff_in_bed`. `jester_no_staff` was made from the annoyed picture (for the scene where Lara has his staff). Sources removed, the README stays.

**Processed 24 Dec 2026 (Claude):** `cards_set_2/` → `cards/art_<id>` (9 pictures, as they were; the old Gojo picture is `cards/art_gojo_day_off` now). The README stays.

**Processed 24 Dec 2026 (Claude):** `sounds/` → `assets/sounds/` (26 files, moved as they were). What plays when: `src/data/sounds.js`. The README with the owner's volumes stays.

**Processed 24 Dec 2026 (Claude):** `bedroom_revamp/` and `bathroom_revamp/` → `rooms/bedroom_day|night`, `rooms/bathroom_day|night`, copied as they were. The tub's foam (`furniture/bathroom_tub_foam_day|night`) is drawn by code. Sources removed.

**Processed 24 Dec 2026 (Claude):** `kitchen_revamp/` → `rooms/kitchen_day`, `rooms/kitchen_night` (quality 90), plus `furniture/kitchen_table_front_*`, `kitchen_fridge_open_*`, `kitchen_stove_lit` made from it. `lounge_trophies/` → `items/trophy_<name>` (trimmed). Sources removed, the placement READMEs stay.

**Owner-approved kitchen revamp staged 24 Dec 2026 (Astra):** `kitchen_revamp/` → `kitchen_day.webp`, `kitchen_night.webp` (1080×2400). Large full-width fitted fridge, sink counter and stove, large curtained window, cosy pendant lamps, no painted archways, low table/cushion left. Claude to process; placement and edge-exit notes in README.

**Owner-approved lounge trophies staged 23 Dec 2026 (Astra):** `lounge_trophies/` → 7 separate transparent 256×256 pastel dog-show cups / circus medals, with shelf fit notes. Claude to process.

**Processed 23 Dec 2026 (Claude, lounge overhaul):** `lounge_repaint/` → `rooms/lounge_day`, `rooms/lounge_night` (as they were), `furniture/lounge_tv_vox_screen`. The old loose sofa, TV and Vox TV pictures are removed. Sources removed, the placement README stays.

**Owner-approved Christmas string lights staged 23 Dec 2026 (Astra):** `christmas_lights/` → `christmas_string_lights.webp` (864×75 transparent), rose/cream/lilac bulbs and tiny bows. Day/night placement approved; use README's upper-wall coordinates. Claude to process.

**Owner-approved mountain sources staged 23 Dec 2026 (Astra):** `christmas_mountain/` → `snowy_mountain_ledge.webp`, `mountain_den.webp` (1080×2400) and `handmade_hat.webp` (256×169 transparent). See README floor/exit notes; Claude to process for REFINE_PLAN §2 step 1b and replace gift stand-in.

**Processed 23 Dec 2026 (Claude, Christmas / mountain Sheet 1):** nine Christmas WebPs in the game (tree, three dress-up pieces, neat/badly wrapped/open gift, sack and chewed sock); source history retained.

**Owner-approved sources staged 23 Dec 2026 (Astra, Friend rewards and movie night):** `friend_rewards/` → 22 separate transparent WebPs for seven head costumes, seven house decorations, three group-event props, Pomni's bell, Gojo's throw orb and three dock icons; sizes, fit hints and placement notes in README. Not yet processed.

**Owner-approved sources staged 23 Dec 2026 (Astra, Friends' places):** `friends_places/` → four clean 1080×2400 WebP backgrounds for academy day/night, Edit Bay and the owner's chosen fandom-inspired Lara Live studio, with placement README. Not yet processed.

**Processed 23 Dec 2026 (Claude, circus approaches):** `moonlit_circus_approaches/` → `rooms/circus_willow_bridge_evening`, `rooms/circus_lantern_lane_evening` (1080×2400, re-saved at quality 90). Sources and the old square PNGs removed.

**Processed 23 Dec 2026 (Claude, Town T5):** `noodle_bar/` → `rooms/noodle_bar_evening`, `scenery/noodle_lantern_sign`, `items/noodle_base_<ramen|spaghetti|pizza>`, `items/noodle_topping_<egg|chicken|basil|mushrooms>` (trimmed), `ui/cook_bowl` (the spoon-free mixing bowl, replaces the repaint). Sources removed.

**Processed 23 Dec 2026 (Claude):** `minigame_ui/` → `ui/mg_bg_<bathroom|brushing|kitchen|park>` (720 px), `ui/mg_tangle`, `ui/mg_tangle_smooth` (256 px, same canvas and centre), `ui/mg_spoon` (trimmed). Sources removed.

**Processed 23 Dec 2026 (Claude):** `circus_acts/` → `items/puppet_<dog|clown|goose>`, `items/juggling_ball`, `items/rubber_chicken` (T4), `items/act_ball_<red|violet|gold>`, `items/shuffle_hat` (one picture, shown three times). Trimmed and scaled; sources removed.

**Processed 22 Dec 2026 (Claude):** `town_props/` → `assets/scenery/` (17 props, trimmed; placed as `scenery` in `data/zones.js`).

**Processed 22 Dec 2026 (Claude):** `card_addons/` → `cards/art_<id>` (4 world Gifts), `cards/friend_pack`, `cards/friend_pack_open` (as they were).

**Processed 22 Dec 2026 (Claude):** `duel_polish/` → `ui/duel_duo`, `ui/duel_gift` (96 px).

**Processed 22 Dec 2026 (Claude):** `duel_art/` → `mats/<id>` (810×1800) + `<id>_thumb` (the top scene), `cards/art_<id>` (5 Move/Gift pictures), `ui/duel_<name>` (12 icons, trimmed, 96 px; the burst 160 px).

**Processed 22 Dec 2026 (Claude):** `card_characters1/` + `card_characters2/` (17 character card pictures, already 512×512) → `cards/art_<id>`; the 8 animal card pictures were removed.

New art waits here until a session "processes" it: slice sheets, remove backgrounds, trim,
resize, convert to webp, name, file under assets/<group>/, add to manifest.js, colour-match to
ART_GUIDE.md, then delete the source from this folder. Use what helps the game; skip what doesn't.
Never use the DARK versions on any sheet (Light Lara only).

**Processed 22 Dec 2026 (Claude):** `petting_bedtime/` → `lara/startled`, `lara/ear_scratch`, `lara/sleep_smile` (trimmed, same scale), `ui/icon_praise` (160 px), `ui/dream_dig|trophy|star|hug` (192 px).

**Processed 22 Dec 2026 (Claude, Town T1):** `town/town_street_day|night` → `rooms/town_day`, `rooms/town_night` (copied as they were).

**Processed 22 Dec 2026 (Claude, Town T2):** `town/bakery_*` → `rooms/bakery_day|night`; `bakery_customers/` → `townsfolk/<id>_waiting|happy|grumpy` (24, trimmed, same scale); `bakery_items/` → `items/help_wanted`,
`plaque_open|closed|stars`, `star_empty|full`, `service_bell`, `tray`, `bake_*` (10), `treat_*` (7, for T4), `food_tomato|cheese|noodles`, `dish_pizza|spaghetti|ramen` (T4), `flyer`, `plaster`, `lamp_post`, `visitors/goose_charge|steal|caught|pay`, `visitors/pierrot_flyers|plaster`.

### Processed (Portrait rooms, 22 Dec 2026, Claude)
14 backgrounds (1080×2400 webp, copied as they were) → `rooms/<place>_day` + `rooms/<place>_night` for bedroom, lounge, kitchen, bathroom, park, circus_gate, circus_stage. The old square shells, `circus_tent_gate` and `circus_stage` pictures were removed; the source folder was deleted (git history keeps it).

### Processed (Moonlit Circus small, 21 Dec 2026, Claude)
Tent Gate + Stage (1254 → 1024 webp) → `rooms/circus_tent_gate`, `rooms/circus_stage` (one lighting each, so day and night are the same picture);
the sources were removed.

### Processed (Session D, Dec 2026, Claude)
Astra's approved Session C sources (`session_c_art/`, 11 PNGs) are in the game and the sources were removed (git history
keeps them). Shells (887 → 1024) → `rooms/bathroom_shell_day/night`, `rooms/lounge_shell_day/night`. Lounge sheet →
`furniture/lounge_sofa`, `lounge_tv`, `plush_shelf_lilac` (2nd plush display style, a pad per board), `card_binder`.
Bath/cooking sheet → `items/bath_sponge`, `shower_nozzle`, `cooking_pot`, `cake_tin`, `furniture/tub_empty` + `tub_foam`
(the empty tub with a painted foam heap; replaces the old pixel `furniture/tub`). Steam → `fx/steam` (8 × 96, shared
bottom-centre window). Market sheet → `items/food_<egg|milk|flour|carrot|chicken|rice|berries|honey|pumpkin|water|pupmilk>`;
dishes → `items/dish_<pancakes|porridge|stew|cake>`. Dock/ring sheet → `ui/icon_<home|map|care|play|decor|collection|dress|
market|recipes|pantry|bath|brush|pet|cuddle|treat|talk>`. Journal sheet → `ui/journal_cover`, `ui/journal_paper` (mirrored
seamless tile). Alpha haze (< 24) and stray islands cleared; room props' dark outlines softened toward the bedroom line.
The old `rooms/living_*` / `rooms/bathroom_day|night` paintings moved to `docs/reference/art_sources/old_rooms/`.

### Processed (Session B, Dec 2026, Claude)
Square kitchen shell pair → `rooms/kitchen_shell_day/night` (1024). Kitchen furniture → `furniture/kitchen_table`,
`kitchen_stool_sage`, `fridge_closed` / `fridge_open` (same scale; the open picture's body middle is at 0.31 of its width),
`stove_off` / `stove_lit`. Care items → `items/brush_rose`, `comb_cream`, `brush_lilac`, `shampoo_*`, `towel_*`, `collar_paw/rose/moon`
(collars are inventory pictures only; not wearable yet). Lamps → `furniture/lamp_<rose|cream|moon>_<on|off>` (same scale per
pair). Bedroom wall art → `furniture/bedroom_art_moon/roses/paw`. Toy poses → `lara/trot` (walking with a toy) and `lara/tug`.
Bedroom refresh: beds, crate and plush shelf were already in the game; their sources are deleted. The closed-eye pose sheets
are not used (the lid blink covers it) and were moved to `docs/reference/art_sources/closed_eye_poses/`.

### Processed (Session A, Dec 2026, Claude)
Everything that was here is now in the game's asset folders (webp, listed in `assets/manifest.js`):
bedroom shell day/night → `rooms/bedroom_shell_*`; dens, carpets, baskets, food/water bowls (+ `_empty`) →
`furniture/`; six toys → `items/toy_*`; kitchen mats + wall art → `furniture/kitchen_mat_*`, `wall_art_*`;
kitchen props sheet (17) → `furniture/kitchen_*`; den crate sheet, LIGHT half only (7) → `furniture/crate_*`;
pixel fx sheet → `particles/px_*` (45) and the six need icons without the bat-wing frame → `ui/need_*`;
pixel park → `rooms/park_pixel_night`; pixel bedroom → `rooms/bedroom_pixel_day`; painted kitchen (4:3, kept
uncropped) → `rooms/kitchen_painted_night`. Lavender minigame kit → `ui/praise_*` (12 blank bubbles: tier × pill/cloud/rect),
`ui/fb_*` (Good girl!, hero, Perfect!, combo badge, star burst, sparkle trail, tap ripple, Ready?, Go!), `ui/award_*` (stars 1-3,
rosettes gold/silver/bronze, ribbons recipe/cup/blank), `ui/mg_*` (rings, rhythm lane, note token, heat/power gauges, progress
arc, skip/retry buttons; faint veil + grey smudges removed) and `ui/cook_*` (6 step icons). The canonical poses sheet went to `docs/reference/lara_canonical_poses.png`.

**Heads-up for uploads:** several files arrived under the wrong names (the park was `sheet_den_crate.png`, the
den crates were `sheet_fx_icons.png`, the fx were `sheet_items_care_toys.png`, the pixel bedroom was
`park_pixel_night.png`, the poses sheet was `bedroom_pixel_day.png`). They were filed by what they show. The
**care/toys sheet** (bowls, brushes, shampoo, towels, beds, collars) never arrived under that name; the specific needed items now have a new verified replacement `sheet_care_items_light.png` above. Other care toys, bowls and beds already exist.

### Minigame feedback notes (kept for the minigame session)
Use the timing/heat/power/ring art as decorative skins; draw the live fill, needle, exact hit windows and progress in code.
Blank praise bubbles get runtime text from `src/data/praise.js`; `ui/fb_good_girl_hero` is the owner's preferred Good girl!
popup. The old pink kit is archived in `docs/reference/art_sources/minigame_feedback_v1/` and is not used in the game.

## Processed: friend rewards (Claude, 23 Dec 2026)
`friend_rewards/` (22 pictures) became: 7 head costumes in `assets/accessories/`, 7 house pieces in `assets/furniture/`, `items/picnic_blanket`, `movie_quilt`, `popcorn_bowl`, `hat_bell`, `throw_orb`,
and `ui/icon_orb`, `icon_tv`, `icon_film`. The lossless originals are in the git history.

## Processed: town stock (Claude, T3, 22 Dec 2026)
`town_stock/` became: 15 wearables in `assets/accessories/`, 4 toys in `assets/items/toy_*`, 3 home pieces in `assets/furniture/`
(`bed_bread_loaf`, `bakery_wall_art`, `food_bowl_noodle` + `_empty`; the full bowl is the empty one with `dish_ramen`'s soup laid in),
`assets/cards/art_goose_attack` (its card comes with T4). The four `ui/craft56_*` plates became `assets/accessories/charm_*`.

Reference only (in docs/reference/, not game art):
- `lara_poses_01-12.png`, `lara_poses_13-24.png`: source pose sheets. Use for anchor tuning and to check
  which poses exist; the game already has the individual pose images.
- `minigame_cooking_style.jpg`: optional cooking minigame style (pancake flip with a heat gauge,
  "PERFECT!" timing, star counter). Adapt to our pastel look.
- `visitor_speech_bubbles.jpg`: visitor dialogue look + voice (portrait + pastel bubble, framed panel).
  Use the style for visitor speech; Pomni (anxious, sweet) and Jax (smug prankster) lines show the tone.

(See docs/ART_WISHLIST.md for art still needed.)
