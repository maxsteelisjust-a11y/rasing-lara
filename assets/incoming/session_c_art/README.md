# Session C — owner-approved art sources (20 Dec 2026)

Astra produced the approved concept board as production source art using that board and established in-game art references. Only these new approved designs are included; do not import the earlier private UI/town/food experiments. The 11 PNGs contain 4 room shells and 50 isolated sprite elements/FX frames. All seven sheets have RGBA transparency, but may need alpha-fringe cleanup. The individual square room shells are native 887×887 crops of matched, side-by-side 1774×887 generations; the geometry is very closely matched, not pixel-registered. Convert/resize as appropriate for the game's 1024 room convention. Day windows show the blue sky; night windows show moon/stars. Night includes lit wall lanterns, so be mindful of the night-art tint correction.

| File(s) | Layout and suggested integration |
|---|---|
| `bathroom_shell_day.png`, `bathroom_shell_night.png` | Identical-layout aqua/lilac empty shells, left door, rear window, right tub alcove; no movable furniture. Fit tub to alcove and preserve walkable lower floor. Keep the old art until placements checked. |
| `lounge_shell_day.png`, `lounge_shell_night.png` | Empty matching pink/cream/lilac room pair; left door, curtain window; leave walking floor clear. Sofa / TV / plush display / binder are separate. |
| `sheet_lounge_props.png` | 2×2: sofa, TV / **approved pink-lilac rose shelf**, closed card binder. The empty shelf has four compartments, so place five plushies on shelf surfaces (2+1+1+1 or similar), retain the separate plush art and update pad anchors as needed. Binder about 0.5× Lara height, TV about 1×, sofa sized relative to room. |
| `sheet_bath_cooking_props.png` | Top row: sponge, shower nozzle, empty bathtub. Bottom row: cooking pot, round cake tin. Empty tub is visually based on existing `furniture/tub` with foam, but not exact pixel registration: align base/rim/tap and check swap, or make foam overlay on same empty tub. |
| `sheet_steam_fx_8frames.png` | 4×2 reading order, eight sequential steam/sparkle wisps; slice to eight equal 96×96 frames, consistent lower-centre anchor. Cleanup stray alpha, tune fade and timing; not a final registered animation atlas. |
| `sheet_market_drinks.png` | 4×3, last cell blank: egg, milk, flour, carrot / chicken, rice, berries, honey / pumpkin, water, pupmilk. Match IDs in `src/data/food.js`. |
| `sheet_cooked_dishes.png` | 2×2: pancakes, porridge / stew, cake. Match IDs in `src/data/recipes.js`. |
| `sheet_dock_ring_icons.png` | 4×4 reading order: home, map, care, play / decor, collection, dress, market / recipes, pantry, bath, brush / pet, cuddle, treat, talk. Care = lilac paw, Pet = pink paw. These are standalone illustrations for the existing functional dock/tap ring, not replacement UI panels. |
| `sheet_journal_cover_paper.png` | Left closed lilac moon/rose journal; right blank cream paper texture. Separate journal UI art from the card binder. |

Processing: slice, remove any residual alpha haze and stray pixels, trim, convert to WebP, match the established thin furniture outline and Lara-relative size, set positions in data, regenerate manifest using `tools/make_manifest.py`, and test day/night crossfade, collection, bath states, meals, dock and Journal at 412×880. Do not package the original source sheets. No gameplay or UI logic altered by Astra.
