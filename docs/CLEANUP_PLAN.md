# Careful cleanup plan (owner request 21 Dec 2026; audit by Claude chat, nothing deleted yet)
Rule: **delete nothing until a run of the real game proves it is never loaded.** Name searches are not enough: many pictures are loaded by built names
(`head_<id>_<mood>`, `cards/art_<id>`, `rooms/<zone>_day|night`). Deleting is a single reversible commit (git keeps every file). Do not rewrite git history.

## What the audit found (21 Dec 2026)
- Size: the game's own images are 48 MB (this is what an APK would carry); `.git` history is 229 MB (harmless, never touch); `docs/reference/art_sources` 28 MB
  and `assets/incoming` 19 MB are working files, not part of the game.
- 670 images in the manifest; **322 are not named literally in code.** Many of those are fine (built names, or saved for later). Sorted by my confidence:
  - **A. Very likely dead (remove after the trace confirms):** dark collars `collar0-11` and the other unreferenced `collar*` (21 files, 1.6 MB; accessories.js says the
    dark art is not used); old room backgrounds replaced by the shell system (`bedroom_full_night`, `bedroom_night`, `bedroom_pixel_day`, `kitchen_day/night/empty/painted`,
    `park_pixel_night`, old `park_*` variants: about 7 MB); staged sources already processed: `assets/incoming/park_priority/*.png` (7.7 MB).
  - **B. Keep, planned for later:** `town_*`, `garden*`, `lane` rooms (town and garden stages); `px_*` particles; award/champ/rosette UI (cups, E5); `bath_foam`, `hatch_glimmer`,
    `dream_swirl`, `rain_window`, `door_knock` fx; `bowl_royal_*` and other shop variants; `badge*` (achievements); duo pictures (`duo*`, `friend58_duo`) for duo scenes.
  - **C. Used by built names (not dead):** all `head_*`, `cards/art_*`, visitor poses.
  - **D. Identical copies (placeholders):** `ear_starlets = happy_bounce = pierrot_stars`, `agility_dust = landing_poof = sniff_puff`, `food0 = water0`. Keep until real art replaces them.
  - **E. Do not touch yet:** `assets/incoming/moonlit_circus_*` (not processed, needed for the circus).
- Code: no "legacy / replaced by / deprecated" markers, every system file is under 400 lines, three CSS files. Nothing obviously bloated.
- UI: not audited yet (needs screenshots of every screen on a phone-size window).

**Step 1 done (21 Dec 2026):** findings in `docs/CLEANUP_REPORT.md` (they correct a few numbers above: 12 dark collars, not 21; the D copies are only half unused).

## Plan (two small Code sessions, Sonnet Medium, only AFTER E5 is finished so they don't collide)
1. **Audit session (deletes nothing):** write `tools/trace_assets.mjs` (headless Chrome at 412x880 walks every room and zone day and night, opens every Journal page, dock sheet, dialogue, card binder,
   cups, minigame and records which image keys the loader fetches), then writes `docs/CLEANUP_REPORT.md` listing: never-loaded images, grouped as above; screens with clutter or
   overlaps (screenshot of each); duplicate code/CSS; dead data entries. Also a screenshot review of every screen for UI problems (overlaps, unused buttons, "soon" labels that are no longer true).
2. **Clean session (after the owner approves the report):** one commit per category, `git rm` only the approved files, rebuild the manifest, run `tools/test_save_migration.mjs`,
   `tools/test_play_build.mjs` and the trace again (nothing must 404), then screenshots of every room. If anything looks wrong, `git revert`.
Anything in group B stays. Anything the owner is unsure about stays.

## Removal session (21 Dec 2026, Claude; owner approved in the chat after reading `docs/CLEANUP_REPORT.md`)
Owner's answers: A1 yes; A2 yes **except everything in `assets/items/`** (kept for future toys and foods); F and B keep; `park_priority/` yes; 5 README-only inbox
folders yes; Quests tab dropped (later, "Small UI fixes"); Lara's size not locked yet. Git history keeps every removed file (`git revert` brings it back). One commit each:
1. **Inbox:** remove `assets/incoming/card_visitors/`, `card_wave1/`, `park_dock_card_extras/`, `park_training_dig/`, `visitor_dialogue_heads/` (README only); fix the stale
   "Waiting (Astra, 20 Dec)" line and the `moonlit_circus_small/` mention in the circus README.
2. **`assets/incoming/park_priority/`** (the two old element card-frame sheets, 7.7 MB + README).
3. **A1 (28 files, 4.2 MB):** accessories/collar0, accessories/collar1, accessories/collar10, accessories/collar11, accessories/collar2, accessories/collar3, accessories/collar4, accessories/collar5, accessories/collar6, accessories/collar7, accessories/collar8, accessories/collar9, fx/agility_dust, fx/ear_starlets, fx/effects, fx/pierrot_stars, items/food0, items/water0, lara/blink, rooms/bedroom_day, rooms/bedroom_full_night, rooms/bedroom_night, rooms/bedroom_pixel_day, rooms/kitchen_day, rooms/kitchen_empty_night, rooms/kitchen_night, rooms/kitchen_painted_night, rooms/park_pixel_night.
4. **A2 without `items/` (35 files, 2.5 MB):** furniture/bed, furniture/cushion, furniture/den0, furniture/den1, furniture/den2, furniture/den3, furniture/kitchenBook, furniture/kitchenMixer, furniture/kitchenOven, furniture/kitchenTray, furniture/living_chest, furniture/living_display, furniture/living_lamp, furniture/living_sofa, furniture/royalMat, furniture/tv, rooms/park_fountain_day, rooms/park_fountain_night, rooms/park_grove_night, rooms/park_lake_night, rooms/park_meadow_day, rooms/park_meadow_night, rooms/park_woodland_day, rooms/park_woodland_night, ui/need_brush, ui/need_food, ui/need_play, ui/need_sleep, ui/need_train, ui/need_water, visitors/broadcast, visitors/mahito, visitors/mahitoMini, visitors/vox, visitors/voxMini. (`items/*` of A2 stay.) The park plan's note that `park_meadow_*` is a placeholder is updated.
After each commit: `python3 tools/make_manifest.py`, `node tools/test_save_migration.mjs`, `node tools/trace_assets.mjs --check`, screenshots of every room at 360x820 and 412x880.

**Done (21 Dec 2026):** all four commits made and checked (manifest, save test, trace --check, room screenshots). Manifest 672 → 609 images. `tools/test_play_build.mjs` needs esbuild (not installed here): run it where esbuild exists.
