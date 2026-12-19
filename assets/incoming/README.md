# Art inbox (from the owner, Dec 2026)

New art waits here until a session "processes" it: slice sheets, remove backgrounds, trim,
resize, convert to webp, name, file under assets/<group>/, add to manifest.js, colour-match to
ART_GUIDE.md, then delete the source from this folder. Use what helps the game; skip what doesn't.
Never use the DARK versions on any sheet (Light Lara only).

| File | What it is | Suggested use |
|---|---|---|
| (empty) | Nothing waiting right now. | Upload new art here, then ask a session to "process the art inbox". |

### Processed (Dec 2026, Claude)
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
**care/toys sheet** (bowls, brushes, shampoo, towels, beds, collars) never arrived: upload it again if wanted.

### Minigame feedback notes (kept for the minigame session)
Use the timing/heat/power/ring art as decorative skins; draw the live fill, needle, exact hit windows and progress in code.
Blank praise bubbles get runtime text from `src/data/praise.js`; `ui/fb_good_girl_hero` is the owner's preferred Good girl!
popup. The old pink kit is archived in `docs/reference/art_sources/minigame_feedback_v1/` and is not used in the game.

Reference only (in docs/reference/, not game art):
- `lara_poses_01-12.png`, `lara_poses_13-24.png`: source pose sheets. Use for anchor tuning and to check
  which poses exist; the game already has the individual pose images.
- `minigame_cooking_style.jpg`: optional cooking minigame style (pancake flip with a heat gauge,
  "PERFECT!" timing, star counter). Adapt to our pastel look.
- `visitor_speech_bubbles.jpg`: visitor dialogue look + voice (portrait + pastel bubble, framed panel).
  Use the style for visitor speech; Pomni (anxious, sweet) and Jax (smug prankster) lines show the tone.

(See docs/ART_WISHLIST.md for art still needed.)
