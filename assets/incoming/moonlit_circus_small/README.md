# Moonlit Circus small zone — approved lighting revision (Astra, 20 December 2026)

**These two PNGs replace the previous pastel versions at the same paths.** The owner supplied a two-panel reference and requested its rich burgundy/wine-red, antique gold and deep violet moonlight; warm amber pools and stage spotlight beams. This is the chosen circus-specific palette. One fixed warm-evening/night lighting, no day/night pair. Source-only, native 1254×1254 RGB.

| File | Dimensions | Scene / use |
|---|---|---|
| tent_gate.png | 1254×1254 | Scene 3, striped big top entrance, central embroidered red carpet, banners, gold lanterns; Pierrot greeting spot |
| circus_stage.png | 1254×1254 | Scene 4, indoor velvet curtains, two pink spotlights, reflective walnut floor, circular red/gold rug and two drums; performance cups, minigames and puppet stories |

## Placement and exits
- **Gate:** center x≈627. Bottom edge connects to park (small zone) or Lantern Lane. Center grass is clear and has a subtle worn path up toward the carpet; entrance hotspot around x≈627, y≈700, carpet ends around y≈810.
- **Stage:** centered bottom edge returns to Gate. Empty wood floor extends to the bottom; the carpet/rug is at the back-middle around x≈627, y≈850 (source pixel coordinates). Use round rug plus open floor for performance and visitor spots.
- Adjust coordinates to scaled runtime world; test actor visibility in the dark background and warm rim lighting, depth, camera and exits at 412×880. Do not apply a second global night tint to the already-lit scenes. Two drums are baked decorative props; if interactive later, request separate sprites and a clean plate.
- Suggested IDs `rooms/circus_tent_gate`, `rooms/circus_stage` or the scene IDs chosen by code. Convert to WebP and regenerate manifest during normal inbox processing.
- Lantern Lane and Willow Bridge are now staged in `assets/incoming/moonlit_circus_approaches/` in this same style, with matching path connections. No game code or runtime manifest changed by Astra.
