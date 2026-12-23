# Lounge repaint — owner approved (Astra, 23 Dec 2026)

Final source art only (not integrated). The owner picked the pastel pink day painting
with the scalloped lilac sofa, paw cushions, and smaller wall lanterns, then approved
the matching cosy night painting and fitted Vox screen. These supersede the earlier
rough layouts and repaint drafts. Keep the two backgrounds together.

| Source | Size | Description |
| --- | --- | --- |
| `lounge_day.webp` | 1080 × 2400 | Opaque day painting, low fire, daylight garden |
| `lounge_night.webp` | 1080 × 2400 | Opaque night painting, moonlit garden, lit lamps and brighter fire |
| `lounge_tv_vox_screen.webp` | 145 × 94 | Transparent, screen-only overlay from the existing `assets/furniture/lounge_tv_vox.webp` face; mask follows the inner glass and clears the bow |

Both backgrounds have the same planned furniture/door locations, with slight painterly
variation in night shading. Use the same coordinates on both. The room is the
owner-approved exception to separate large furniture: the sofa, fireplace and
TV casing, shelves, frames, books, plant, yarn basket and folded corner blankets
are already painted in. Don't render duplicate sofa/TV sprites or a floor card binder.
Blank screen, frames, shelf faces and mantel space allow separate overlays/interactions.
The closed lilac moon binder is painted in the bottom right keepsake shelf.

## Placement

Source art pixels, origin top-left, x right / y down. **Room units = pixels × 2/3**
(720 × 1600 room). Boxes/stand points below are measured approximate painting bounds
unless marked exact. Use existing scene anchors and verify on the two target phones.

| Painted element / interaction | Source pixels | Notes |
| --- | --- | --- |
| Wall-floor seam | y ≈ 1200–1240 | Keep floor accessible; two side arches stay open |
| Sofa | approved bottom-centre (630,1365); painted footprint approx x360–865, y1015–1387 | Wide open cushion: x410–812, y1190–1295; Lara foot/seat point about (600,1240) in approved mockup; companion can sit alongside. No separate blanket painted on seat. |
| Fireplace / hearth | x80–378, y1205–1410; opening x133–315, y1250–1387 | Fire centre around (225,1325), hearth bottom (225,1400); leave floor in front for Lara's nap. |
| TV casing on mantel | x123–320, y1015–1205 | Blank front-facing screen. Existing dynamic full TV sprite must not overlap it. |
| TV screen: Vox overlay | **top-left (151,1075), 145 × 94 exact** | Room-unit top-left (100.67,716.67), size (96.67 × 62.67), centre (223.5,1122) px = (149,748) units. If bottom-centred origin: (223.5,1169) px = (149,779.33) units. Place at native scale; alpha follows the glass including the shape below the bow. Omit when inactive. No casing in the overlay. |
| Mantel / small ornament | x84–366, y1199–1237; free right end x320–362 | For a small ornament use base roughly (341,1204); keep TV uncovered. |
| Left frame 1 | outer x121–230, y524–651; inner x137–216, y547–632 | Empty, front-facing. |
| Left frame 2 | outer x237–348, y524–651; inner x253–332, y547–632 | Empty, front-facing. |
| Left trophy shelf (two levels) | outer x117–350, y664–870 | Upper open bay x137–337, y688–742, base y742; lower bay x137–337, y755–825, base y825. Keep both empty until trophies are rendered. |
| Right keepsake shelf (three levels) | outer x850–968, y664–890 | Upper open bay x865–950, y688–730, base y730; middle bay y740–792, base y792; bottom bay y801–866, base y866, closed binder already painted here. Upper and middle levels empty. |
| Painted lanterns | left x318–382, y416–534; right x813–875, y434–552 | Reduced size; left no longer touches the frame. Do not duplicate. |
| Upper beam and fairy lights | **approved strand top-left (108,382), 864 × 75 px** | Room top-left (72,254.67), size 576 × 50; one separate seasonal wall sprite. Hangs just below the beam. The active old lounge had art y693; use this NEW art alignment as starting point and check top HUD at both phone sizes. |
| Bedroom/kitchen signs | left/right archway-adjacent wall bands at y880–1040 | No baked signs or lettering; keep existing dynamic signs and check edge-camera positions. |

## Separate moveable pieces (not painted)

Retain the owner's agreed bottom-centre anchors and sizes from the scale-check mockup.
For live props use room data/depth scaling; these are static reference measurements.

| Piece / space | Source bottom-centre | Room-unit bottom-centre | Mockup / note |
| --- | --- | --- | --- |
| Plush shelf | (818,1515) | (545.33,1010) | 316 × 232, top-left (660,1283); keep separate, plush toys rendered normally. |
| Christmas tree | (288,1823) | (192,1215.33) | 382 × 440 approx, top-left (97,1383); keep separate, seasonal. |
| Former floor card binder | (435,1478) | (290,985.33) | Now intentionally empty; card binder is painted into the right shelf. No side table. |
| Left friends' present | (240,1992) | (160,1328) | Empty reserved floor slot. |
| Right friends' present | (843,1977) | (562,1318) | Empty reserved floor slot. |
| Rug / centre scene lane | centre floor from sofa down towards bottom | same safe central lane | No rug painted; future independent rug. Keep walking/visitor access and bottom exit clear. |

The approved night mockup used Lara on the sofa, Vox aligned to the TV, existing
plush shelf, tree and lights, at the positions above. All three source sizes and
transparent screen were checked; previews are not game assets. No game code,
manifest, scenes, save or active room assets changed. Claude to process and check
runtime alignment, hit areas, scene/nap positions and camera/HUD clearance.
