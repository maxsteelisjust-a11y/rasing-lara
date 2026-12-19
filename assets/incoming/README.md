# Art inbox (from the owner, Dec 2026)

New art waits here until a session "processes" it: slice sheets, remove backgrounds, trim,
resize, convert to webp, name, file under assets/<group>/, add to manifest.js, colour-match to
ART_GUIDE.md, then delete the source from this folder. Use what helps the game; skip what doesn't.
Never use the DARK versions on any sheet (Light Lara only).

| File | What it is | Suggested use |
|---|---|---|
| kitchen_shell_day.png | Square 1254×1254 empty cream/sage/butter kitchen shell with daytime sky | New kitchen day background, replace old wide room only once slots are ready. |
| kitchen_shell_night.png | Same 1254×1254 empty shell at night, lanterns lit | Pair with day; check crossfade alignment. |
| sheet_kitchen_furniture_states.png | Six isolated sprites, 1246×1263: table and stool, fridge closed/open, stove off/lit | Interactive kitchen furniture. |
| sheet_care_items_light.png | Twelve separate Light Lara care objects, 1254×1254 (4 rows x 3) | Missing care sheet replacement; actual visual contents verified. |
| sheet_bedroom_lamps_states.png | Three matching lamps, lit and unlit states (6), 1536×1024 | Bedroom lamp slot; code glow and bedtime toggling. |
| sheet_bedroom_wall_art.png | Three bedroom-specific framed pictures, 2172×724 | Moon, roses, paw; distinct from kitchen pictures. |
| sheet_lara_toy_poses.png | Two optional, transparent right-facing character poses, 1930×815 | Trot/carry and braced tug; keep toy separately pinned to mouth. |

### Session B art handoff

The five sheets contain 29 objects/pose states. They use alpha; slice by actual bounds (not equal cell blindly), clean low-alpha haze, trim, convert to WebP and regenerate manifest. The bedroom shell and existing processed art remain unchanged. Reading order:
- Kitchen furniture: top row table and stool; middle fridge closed/open (open door extends right of fridge body); bottom stove off/lit. Use common body/feet anchor on paired states, not full-image center for fridge. Preserve table/stool separate; place stool about Lara's height, table/fridge/stove proportional to her and room.
- Care items: brushes/comb (rose, cream, lilac), shampoo pumps (rose, cream, lilac), folded towels (rose, cream, lilac), flat collars (paw, rose, moon). Collars are standalone inventory art; fitting may need the accessory rig/anchors.
- Lamps: top lit, bottom unlit, columns rose petal, cream lace and lilac crescent. Common feet anchor, about Lara's height. Local glow may need cleaning from alpha; animate warm room light/glow in code instead of baking it onto the floor.
- Wall art: moon, roses, paw (one row), approx 0.6x Lara. Use distinct bedroom slot assets, retain previous kitchen wall art.
- Lara poses: left trotting with mouth open, right braced/playful tug with mouth open. No baked toy; re-pin the current toy to mouth. Compare outlines/proportions to actual canonical Lara; right pose is a crouched/braced tug candidate, not an exact backward lean. Test rig anchors before replacing/adding pose entries.

Both new kitchen backgrounds are square, generation used day as edit target for night, and are close composition matches (not mathematically pixel-identical). Keep door exit functional and leave enough space for appliances, fridge open door and Lara. Verify all pairs and placement at phone size.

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
**care/toys sheet** (bowls, brushes, shampoo, towels, beds, collars) never arrived under that name; the specific needed items now have a new verified replacement `sheet_care_items_light.png` above. Other care toys, bowls and beds already exist.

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
