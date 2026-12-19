# Bedroom refresh source art

Owner requested these for the current bedroom/pose update. Source PNGs have transparency and await slicing, WebP conversion, manifest regeneration and in-game integration. Do not package the original source sheets.

| File | Layout / use |
|---|---|
| `sheet_beds_angled.png` | 3 left-to-right: rose cage/den, cream rose canopy, lilac crescent nest. Angled three-quarter view with lowered compact proportions. Try a modest decrease in in-game display size (about 2× Lara vs previous larger beds), common base anchors, inspect entrance/sleep position. |
| `plush_display_shelf.png` | One empty low display shelf with five padded slots; top row 3, bottom row 2. Replace temporary cushion, retain separate plush sprites (positions relative to the pad centers, depth-order and scale at placement). |
| `sheet_blinks_01.png` | 2×2: awakened, bow / look, paw (reading order). |
| `sheet_blinks_02.png` | 2×2: pounce, run / sniff, tilt. |
| `sheet_blinks_toy_play.png` | 2 side by side: trotting/carry, braced tug. |

The existing idle blink remains. Closed-eye candidates were generated from canonical pose sprites, preserving mouth positions and general pose. They are **not guaranteed pixel-identical** to open-eye frames. Align each frame to its existing pose before use; ideally composite just the eye regions onto original pose textures or use an eye overlay/mask to avoid accessory/outline jitter. Existing seated idle blink and naturally closed-eye poses do not need duplicate assets. Keep original open poses and remove no runtime assets until tested. Owner requested no Git verification in this session.
