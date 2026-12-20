# Park training and dig art — Astra, 20 December 2026

Two native 1254×1254 RGBA PNGs, generated with the new park day scene, Lara and a pastel den as style references. Source-only, not yet integrated. Each regular 3×3 cell is 418×418, crop by actual silhouettes rather than blindly at cell boundaries.

**P2 processed (Claude, E2, 20 Dec 2026):** sliced into `assets/furniture/train_*.webp` + `park_gate.webp`, source removed. Only P3 remains here (E3).

## P2 — training_props_p2.png (E2; 7 props/groups)
| | Left | Centre | Right |
|---|---|---|---|
| Top | hurdle | tunnel | three cones |
| Middle | training mat | three weave poles | three-arrow signpost |
| Bottom | open home gate | empty | empty |

- Name appropriately under furniture/items. The cone and pole groups can be separated if needed. Keep all sign boards blank (runtime labels; rotate/mirror arrows if appropriate). Training silhouettes are roughly 345–398 px on their longest edge before trimming; normalize to the 400 px plan size where useful. Mat is deliberately flat and foreshortened.
- Hurdle rail about Lara's shoulder, tunnel opening ~1.2× her height, cone ~0.3×, mat flat large enough for her, poles ~1×, signpost ~1.6×. Use depth-scaled world placement, not source-pixel dimensions as a map size.
- Optional gate is a separate open walk-through prop (about 2× Lara's height, front exit at centre of opening). The current park home exit is bottom centre, x=360 in the 720×720 coordinates; place near existing `exits.down` in `src/data/zones.js` if approved. Keep existing Home and Map controls/return sign until the walk-through behaviour is tested. No background repaint required. The leftmost foliage is close to atlas edge; check crop.
- Use the existing park's day/night tint; no separate night versions needed.

## P3 — dig_loot_p3.png (E3; 7 main props + 8 FX frames)
| | Left | Centre | Right |
|---|---|---|---|
| Top | static sparkle crack | soil mound | blossom seed packet |
| Middle | sprout seed packet | lavender seed packet | closed chest |
| Bottom | open chest | sparkles 1–4 | sparkles 5–8 |

- Main sprites around 300 px or larger. Some chest edges overlap the nominal cell boundary by a few px, so inspect before cropping. Match seed packets to final garden data; no baked text.
- Closed and open chest: align **base/bottom centre**, same width, ground footprint and position. Open lid changes height. Layer soil as needed. Forage sprites already exist (see plan).
- FX: bottom centre and right cells are each 2×2 sub-grids (4 each). Reading order within each cell is top-left, top-right, bottom-left, bottom-right. Crop each sparkle and center in a consistent 96×96 frame, assemble a horizontal 768×96 (8 frames) sheet. Peaks in frames 3–4, then fade. Keep gentle gold light, avoid the surrounding stray haze; test animation and alpha compositing.

## Cleanup / handoff
PNG transparency has residual low-alpha haze and fringe pixels (particularly P3), so clean with normal inbox processing (alpha threshold + island cleanup; preserve sparkle glow). Verify crop, soft outlines, fixed anchors and in-game size at 412×880. No source artwork is currently loaded by the game. E2 can process P2 first; keep P3 for E3. 

**P3 processed (Claude, 20 Dec 2026):** `assets/items/dig_crack, soil_mound, seed_blossom, seed_sprout, seed_lavender, chest_closed, chest_open.webp` (300 px; chests share one canvas, bottom-centre aligned) + `assets/fx/dig_sparkle.webp` (8×96). Source removed; this folder is done.
