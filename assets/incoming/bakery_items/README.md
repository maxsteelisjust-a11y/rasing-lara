# Bakery items, event poses and street lamp (22 Dec 2026)

Owner requested the full Town Batch B, the remaining six event poses from Batch C, and the street lamp post. 40 pieces in six transparent, lossless WebP atlases plus one single sprite. Matches the existing town/bakery; no baked words. **The eight parody customer sets are already in `../bakery_customers/` and are not duplicated here.**

## Exact sheet map
Read cells left to right, then top to bottom. All grid cut lines have zero alpha. Trim each sprite after slicing, preserve its aspect ratio; discard the blank cell in B3. Artwork has been cleaned of low-alpha background haze; don't erase opaque cream/pink highlights.

| File | Dimensions | Cell size / layout | First row | Second row |
|---|---:|---|---|---|
| `batch_b1_signs_tools.webp` | 1985×794 | 397×397, 5×2 | Help wanted paper; open plaque; closed plaque; five-star plaque (five empty sockets); empty star | filled star; service bell; tray; circus flyer; plaster |
| `batch_b2_bases_toppings.webp` | 1985×794 | 397×397, 5×2 | bun; tart shell; plain mochi; plain pizza bread; mooncake | berries; cream; honey; star sprinkles; pumpkin |
| `batch_b3_signature_treats.webp` | 1776×888 | 444×444, 4×2 | Gojo sweet cream mochi; Pierrot berry tart; Mahito misshapen bun; Vox TV-face éclair | Pomni warm milk bun; Jax burger bun; SMG4 spaghetti in bread; **empty** |
| `batch_b4_ingredients_meals.webp` | 1536×1024 | 512×512, 3×2 | tomato; cheese; noodles | pizza; spaghetti; ramen |
| `batch_c_goose.webp` | 1280×1344 | 640×672, 2×2 | charging; stealing bread | caught; paying with buttons |
| `batch_c_pierrot.webp` | 1776×888 | 888×888, 2×1 | holding flyers; admiring his plaster | — |
| `town_lamp_post.webp` | 87×543 | standalone, visible height ~535 px | pastel gold/cream lantern post with pink bow | — |

## Processing and use
- B1: use plaque illustrations as visual state indicators; add any readable status text at runtime. Five-star plaque has five blank sockets; overlay the empty/filled stars. Help wanted paper ~0.5 Lara height, flyer ~0.4 Lara width, plaster ~0.25. Bell and tray can be scaled to their counter spots. The flyer/plaster are for the existing T1 meeting too.
- B2–B4: slice as separate food/order icons, use roughly 256 px source scale or match existing food art. B2 bases have no toppings. B3 uses the seven distinct signature treats in TOWN_PLAN §8. B4 has three ingredients and three favourite dishes (equivalent ingredient/dish art IDs can be named during processing).
- Goose: use existing `visitors/goose_honk` / `goose_waddle` as the height/anchor reference (~315 px). Scale and trim to match, keeping charging in the lower running stance and allowing the other poses their natural height. Paying pose holds sewn buttons, not coins.
- Pierrot: match existing `visitors/pierrot_offer_gift` / `pierrot_surprised` at ~315 px visible height; preserve coat and cap. The sprites are silent, with no text.
- Lamp: separate scenery sprite, approximately 1.7× Lara's height. Ground the base on the street and keep the hit/collision placement compatible with Pierrot's backwards-walk beat. Glass is already softly warm, usable by day or night. Do not add a baked ground shadow.

Six source atlases and the lamp were visually reviewed and checked for transparent cut lines, dimensions, and Git hashes. No in-game testing, no manifest or active code changes. Process and test both phone sizes (Wave 10 first). Keep new content off unless the owner approves enabling it.
