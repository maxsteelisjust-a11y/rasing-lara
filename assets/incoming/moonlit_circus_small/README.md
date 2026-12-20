# Moonlit Circus small zone — Astra, 20 December 2026

Two source-only native 1254×1254 RGB square paintings, scene 3 and scene 4. One fixed warm-evening lighting, no day/night pair. The layout follows DESIGN §7.2 and the Moonlit Circus wishlist. Existing park and lounge artwork guided the pastel palette; the original dark wine-colored composition mockup was not available at checked reference paths.

| File | Dimensions | Scene / use |
|---|---|---|
| tent_gate.png | 1254×1254 | Scene 3, striped big-top entrance and Pierrot's greeting area, banners, lanterns and continuous pale rose runner |
| circus_stage.png | 1254×1254 | Scene 4, indoor stage, curtains, spotlights, round rug, two decorative drums; performance cups, circus minigames and puppet stories |

## Placement and exits
- The Gate runner is centered at x≈627. Its bottom edge is the future Lantern Lane connection (or park in the small zone). Tent entrance/opening is around x≈627, y≈570 in source coordinates; use a walkable hotspot near the doorway rather than trying to walk onto the backdrop itself.
- Stage arrival and return exit are centered along the lower edge x≈627; the rose runner meets the round performance rug at y≈755. Rug center x≈627, y≈650; use the open rug/floor for performance and visitor spots.
- Adjust coordinates to the runtime scaled world and test depth/edge travel in the phone layout. Preserve matching central carpet alignment and broad lower walkable floor. Keep the two baked-in drums purely decorative for now; if they become interactive, request separate sprites and a clean background instead of layering duplicates.
- Use suggested names `rooms/circus_tent_gate` and `rooms/circus_stage` or the appropriate scene IDs. Convert to WebP and rebuild the manifest during normal art inbox processing. Do not apply a second night tint onto these one-lighting scenes.
- Lantern Lane and Willow Bridge remain future scenes, with connecting paths centered consistently. No code, manifest, or runtime asset changes by Astra.
