# Bedroom refresh source art

Owner requested these for the current bedroom/pose update. Source PNGs have transparency and await slicing, WebP conversion, manifest regeneration and in-game integration. Do not package the original source sheets.

| File | Layout / use |
|---|---|
| `sheet_beds_angled.png` | 3 left-to-right: rose cage/den, cream rose canopy, lilac crescent nest. Angled three-quarter view with lowered compact proportions. Try a modest decrease in in-game display size (about 2× Lara vs previous larger beds), common base anchors, inspect entrance/sleep position. |
| `sheet_beds_cute_v1.png` | 3 left-to-right: rosebud nest, sweet dreams cloud/moon bed, bunny cuddle bed. Alternate cute designs, source only. |
| `sheet_beds_cute_v2.png` | 3 left-to-right: strawberry shortcake, lavender pearl seashell, teddy bear cuddle bed. Latest alternate cute designs, source only. |
| `plush_display_shelf.png` | One empty low display shelf with five padded slots; top row 3, bottom row 2. Replace temporary cushion, retain separate plush sprites (positions relative to the pad centers, depth-order and scale at placement). |
| `sheet_blinks_01.png` | 2×2: awakened, bow / look, paw (reading order). |
| `sheet_blinks_02.png` | 2×2: pounce, run / sniff, tilt. |
| `sheet_blinks_toy_play.png` | 2 side by side: trotting/carry, braced tug. |

The existing idle blink remains. Closed-eye candidates were generated from canonical pose sprites, preserving mouth positions and general pose. They are **not guaranteed pixel-identical** to open-eye frames. Align each frame to its existing pose before use; ideally composite just the eye regions onto original pose textures or use an eye overlay/mask to avoid accessory/outline jitter. Existing seated idle blink and naturally closed-eye poses do not need duplicate assets. Keep original open poses and remove no runtime assets until tested. Owner requested no Git verification in this session.

## Bed concept refresh
Both additional sets are preserved for selection: six cute alternatives plus the three earlier angled bed styles. Owner asked to upload all concepts; this is not a request to install nine runtime beds. Claude: choose the final three with owner preference (latest set is the most recent), slice and clean transparent edges/stray pixels, trim and convert to WebP, fit to Lara at roughly 1.9–2× her height, remove the artificial yaw for art already drawn at an angle if appropriate, align sleep pose/bed anchor, and run the manifest generator. Retain the original source sheets until the selected art is placed and visually checked. No in-game beds replaced in this art-only session.

## Decorated open-door crate
`crate_fairy_floral_open.png` — single rose-gold wire crate based on owner's reference, with right-side hinged open door, fitted pink/cream bed, paw blanket, bow, floral lights, water cup and toy pocket. Intended body height about 2× Lara's height, width to fit her lying pose; use crate body, not the widened door, as the scale and placement anchor. Back/roof and mattress should render behind Lara; front sill/posts and door should render in front where appropriate. Separate those layers if necessary. Visual source has an alpha channel, but some door-grid openings and edge halo retain tinted pixels; clean those before WebP/manifest and phone-size placement testing. Keep as an optional bed/den variant pending owner choice; do not install duplicate drafts.

## Processed (Claude, Dec 2026)
In game: all 3 angled beds, 6 cute beds, the floral crate (`furniture/den_*`, `bed_*`) and the plush shelf. Not used: the closed-eye pose sheets (the lid blink in `actors/laraBlink.js` replaces them). Sources kept here.
