# Art inbox (from the owner, Dec 2026)

New art waits here until a session "processes" it: slice sheets, remove backgrounds, trim,
resize, convert to webp, name, file under assets/<group>/, add to manifest.js, colour-match to
ART_GUIDE.md, then delete the source from this folder. Use what helps the game; skip what doesn't.
Never use the DARK versions on any sheet (Light Lara only).

| File | What it is | Suggested use |
|---|---|---|
| bedroom_shell_day.png | Painted empty bedroom shell, 1254×1254, bright blue daytime sky and unlit lanterns | New modular bedroom day background; pair with bedroom_shell_night. Keep current live bedroom until slots and props are ready. |
| bedroom_shell_night.png | Same painted empty bedroom shell, 1254×1254, indigo sky and glowing lanterns | Matching night room background; convert both to the same room-size WebP and check alignment during crossfade. |
| `bedroom_decor/` | 27 separate transparent painted PNG sprites: three each of dens, carpets, filled food bowls, filled water bowls and toy baskets; six toys; six matching empty bowls | New bedroom's customisable slots, bowl refill states, basket and fetch/tug. See notes below; already sliced, not yet converted or wired into the live game. |
| `kitchen_decor/` | Six separate transparent PNGs: 3 mats (cream rose, sage bows, butter moon) and 3 framed wall art pieces (botanical rose, lilac moon, tea and roses) | Kitchen customisation. Already sliced; place mats in floor perspective and wall pictures at sensible height. |
| `minigame_feedback/` | Five transparent lavender atlas PNGs, 44 feedback/UI pieces: 12 blank praise bubbles, 8 feedback effects/badges, 9 awards, 9 mechanics UI pieces, 6 cooking step icons; plus the owner-approved standalone Good girl! hero | Shared minigame engine; see layout below. Slice carefully, convert to WebP, draw dynamic text and animations in code. |
| kitchen_painted_night.png | Painted pink/gold kitchen, night, 4:3 | Replace/upgrade kitchen room (needs a day version or day tint; crop/extend to the room format) |
| sheet_kitchen_props_painted.png | Painted kitchen props: double bowl stand, food/water bowl pairs, treat jar, canisters, mixing bowl, stand mixer, cookie tray, recipe book, stool, pantry shelf, island cart, utensil rack, tin, basket | Kitchen furniture + cooking minigame props (matches the painted kitchen) |
| bedroom_pixel_day.png | Pixel-art bedroom (crate den, window seat, toy basket, bowls), true DAYTIME | Owner likes it. Candidate for a true day bedroom or a second bedroom style; compare with current bedroom and pick the one that fits best |
| park_pixel_night.png | Pixel-art park at night (bench, rose arch, agility ramp + tunnel, toy basket, pond, castle on hill) | **Owner wants this as the park to play.** First park scene; needs a day version or day tint |
| sheet_den_crate.png | Den/crate in closed, half-open, open states + cushions + name plaque + door; top half DARK (ignore), bottom half LIGHT | Lara's den with opening-door animation, name plaque shows "Lara" |
| sheet_fx_icons.png | Pixel fx: hearts, sparkles, Zzz, dust puffs, yellow burst lines, water splashes, bubbles, paw prints, run dust, star bursts, moon/star trails; bottom row = need icons (food, water, brush, yarn, pillow, dumbbell) in frames | Particles/reaction emotes and HUD need icons. Frames have dark bat wings: recolour to Light style or use icons without the frame |
| sheet_items_care_toys.png | Bowls (food/water), auto feeder, treat jars, balls, rope, plush bunny, squeaky heart/bone, brushes, shampoo, towels, beds, collars; dark + light pairs | Use the pink/lilac (light) ones only: care tools for bath/brush/feed, toys for play, shop items |

### Bedroom decor handoff

The `bedroom_decor/` folder contains three coordinated Light Lara palettes (01 rose/paw, 02 cream/roses or bows, 03 lilac/moon) and separate `toy_ball`, `toy_rope`, `toy_bunny`, `toy_duck`, `toy_star`, `toy_bear` PNGs. Each image has alpha and a soft, local contact shadow; carpets are drawn top-down for perspective placement. Dens: open rose cage with lanterns, cream rose canopy, lilac crescent nest. Baskets include toys peeking out. Filled bowl sprites now have corresponding `*_empty.png` partners cropped identically from the matching edited atlas. Sizes match the filled versions; art is very close, but not guaranteed pixel-identical. Use a common center/base anchor for each pair and check swaps on phone; the mechanic uses empty/full states. Use anchors and scales from DESIGN §10.1 (bed ≈2.5× Lara, bowl ≈¼× Lara, basket ≈1× Lara). Convert and place under the appropriate asset group, generate manifest, and test at phone size with the new shell. Check the cage variant against the original before replacing `den3`. Do not stretch all objects to a uniform size or bake them back into the room.

### Minigame feedback handoff (art batch 3 — owner-approved lavender revision)

**Use ONLY the new lavender art here for minigame feedback and popups.** Owner likes the pearl-lavender `good_girl_hero.png` (1536×1024) as the exact master reference and preferred hero popup. Old pink-theme atlas originals are preserved under `docs/reference/art_sources/minigame_feedback_v1/`; do not include them in the game or process both sets. If old art has already been processed locally, Claude should replace its files/manifest entries with the new set. Five replacement RGBA sheets, same layout and dimensions as before, and the standalone PNG are in `minigame_feedback/`. Layouts below are in reading order, left to right, top to bottom. Slice by the actual object bounds, not blindly by equal cells: some decorations extend across nominal grid lines. Preserve isolated sparkles/soft alpha, and remove any remaining low-alpha haze if necessary during normal processing. Keep blank bubbles for runtime text from `src/data/praise.js`. Lettered hero versions are optional alternatives.

| Atlas | Layout | Contents, in row order |
|---|---|---|
| sheet_praise_bubbles.png (1448×1086) | 4 rows × 3 | Perfect pale pearl-lavender, Great rose-orchid, Good lilac, Almost cool periwinkle; pill, cloud, rounded rectangle in each row. Approximate row separations y=277,540,805; inspect tight edges between adjacent objects. |
| sheet_feedback_fx.png (1774×887) | 2 × 4 | Good girl! (atlas alternative; prefer standalone hero), Perfect!, blank combo badge, star burst / sparkle trail, tap ripple, Ready?, Go! |
| sheet_result_awards.png (2172×724) | 3 × 3 | 1/2/3 star banners / gold, lilac-silver, peach-bronze rosettes / Recipe complete, Cup won, blank ribbon. Rows are unequal in height; approximate gaps y=233 and 514. |
| sheet_mechanics_ui.png (1254×1254) | 3 × 3 | Closing ring, target ring, rhythm lane / note token, heat gauge, power gauge / progress arc, skip button, retry button. Heat gauge extends left of nominal middle cell; use actual bounds. |
| sheet_cooking_steps.png (1536×1024) | 2 × 3 | Chop, stir, pour / flip, plate, crack egg. Step prompt icons, not the standalone cookable props. |

Use the timing/heat/power/ring art as decorative skins; draw the live fill, needle, exact hit windows and progress in code. Check ring interiors and track opacity against the background; the new ring and track centers are clearer, but the mechanism sheet contains residual semi-transparent haze around some assets: trim/clean during normal processing; ensure actual hit windows remain visible. No hard-coded scoring or rating text except pre-lettered hero/ribbons. Test at 412×880. See `docs/MINIGAMES.md` for the mechanics and rating policy.

Reference only (in docs/reference/, not game art):
- `lara_poses_01-12.png`, `lara_poses_13-24.png`: source pose sheets. Use for anchor tuning and to check
  which poses exist; the game already has the individual pose images.
- `minigame_cooking_style.jpg`: optional cooking minigame style (pancake flip with a heat gauge,
  "PERFECT!" timing, star counter). Adapt to our pastel look.
- `visitor_speech_bubbles.jpg`: visitor dialogue look + voice (portrait + pastel bubble, framed panel).
  Use the style for visitor speech; Pomni (anxious, sweet) and Jax (smug prankster) lines show the tone.

(See docs/ART_WISHLIST.md for art still needed.)
