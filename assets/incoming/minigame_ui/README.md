# Minigame UI art — owner approved 23 Dec 2026

Seven individual lossless WebP source pictures, matching the game's pearly lavender minigame UI and location palettes. No words, rings, gauges or gameplay controls are baked into these pictures.

| File | Size | Use |
|---|---:|---|
| `bg_bathroom.webp` | 1280×1280 | Bathroom wash surface, pale lilac/aqua tiles with towels and suds at the edges. |
| `bg_brushing.webp` | 1280×1280 | Grooming surface, pale blush blanket with lace and rose/bow corners. |
| `bg_kitchen.webp` | 1280×1280 | Warm cream wooden counter, a jar and folded cloth near the edges. |
| `bg_park.webp` | 1280×1280 | Soft green training lawn, blossom and flowers around the edges. |
| `fur_tangle_knotted.webp` | 724×724 | Knotted cream/blush tuft, transparent. |
| `fur_tangle_smooth.webp` | 724×724 | Brushed smooth version of the same tuft, transparent. |
| `stirring_spoon.webp` | 724×724 | Clean wooden spoon, transparent; bowl up, handle down. |

## For Claude
- Use the four full-bleed square backgrounds behind the existing minigame controls (not as room backgrounds). Keep the open middle for gameplay; fit square without distorting. Controls, Lara's picture and feedback remain separate. Suggested names under `assets/ui/`: `mg_bg_bathroom`, `mg_bg_brushing`, `mg_bg_kitchen`, `mg_bg_park`.
- Fur states have matched 724×724 transparent canvases and a shared central anchor (362, 362). Keep the same display box and pivot during the state swap; do not independently trim/scale each tuft. Visible bounds are approximately 617×583 and 624×583 before padding.
- Spoon is upright with a central anchor; the visible utensil is approximately 212×623. Align the bowl with the mixing point, adapting the rotation pivot to the stirring mechanic. Export the props under `assets/ui/` at appropriate runtime sizes, preserving alpha, then regenerate the manifest when integrating.
- The four backgrounds were painted at 1254×1254 and uniformly resized to the owner's requested 1280×1280. The source WebPs are lossless and were checked against the approved PNGs; transparent sprites have clear padding.
- Art only, not yet integrated or tested in-game. No code or asset manifest changed.
