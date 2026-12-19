# Art inbox (from the owner, Dec 2026)

New art waits here until a session "processes" it: slice sheets, remove backgrounds, trim,
resize, convert to webp, name, file under assets/<group>/, add to manifest.js, colour-match to
ART_GUIDE.md, then delete the source from this folder. Use what helps the game; skip what doesn't.
Never use the DARK versions on any sheet (Light Lara only).

| File | What it is | Suggested use |
|---|---|---|
| `minigame_feedback/` | Five transparent lavender atlas PNGs, 44 feedback/UI pieces: 12 blank praise bubbles, 8 feedback effects/badges, 9 awards, 9 mechanics UI pieces, 6 cooking step icons; plus the owner-approved standalone Good girl! hero | Shared minigame engine; see layout below. Slice carefully, convert to WebP, draw dynamic text and animations in code. |

### Processed (Dec 2026, Claude)
Everything else that was here is now in the game's asset folders (webp, listed in `assets/manifest.js`):
bedroom shell day/night → `rooms/bedroom_shell_*`; dens, carpets, baskets, food/water bowls (+ `_empty`) →
`furniture/`; six toys → `items/toy_*`; kitchen mats + wall art → `furniture/kitchen_mat_*`, `wall_art_*`;
kitchen props sheet (17) → `furniture/kitchen_*`; den crate sheet, LIGHT half only (7) → `furniture/crate_*`;
pixel fx sheet → `particles/px_*` (45) and the six need icons without the bat-wing frame → `ui/need_*`;
pixel park → `rooms/park_pixel_night`; pixel bedroom → `rooms/bedroom_pixel_day`; painted kitchen (4:3, kept
uncropped) → `rooms/kitchen_painted_night`. The canonical poses sheet went to `docs/reference/lara_canonical_poses.png`.

**Heads-up for uploads:** several files arrived under the wrong names (the park was `sheet_den_crate.png`, the
den crates were `sheet_fx_icons.png`, the fx were `sheet_items_care_toys.png`, the pixel bedroom was
`park_pixel_night.png`, the poses sheet was `bedroom_pixel_day.png`). They were filed by what they show. The
**care/toys sheet** (bowls, brushes, shampoo, towels, beds, collars) never arrived: upload it again if wanted.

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
