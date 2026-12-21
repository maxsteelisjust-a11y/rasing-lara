# Moonlit Circus approaches — Astra, 20 December 2026

Two native 1254×1254 RGB source-only backgrounds, scenes 1 and 2. They match the owner-approved wine-red, antique gold, cool blue-violet moonlight and warm amber lantern lighting of the remade Tent Gate/Stage (now `rooms/circus_tent_gate` and `rooms/circus_stage`). One fixed lighting; no night/day pair.

| File | Dimensions | Scene / use |
|---|---|---|
| willow_bridge.png | 1254×1254 | Scene 1: creek, large willow, wooden footbridge, separate stepping-stones for Jump gate |
| lantern_lane.png | 1254×1254 | Scene 2: approach to the big top, vendor cart shop spot, lantern post, distant tent |

## Walking and placement notes (source pixels)
- **Willow Bridge**: enter/exit lower edge x≈627 from park; bridge spans the stream near x=350–870, y=450–675. Path continues toward center/back at x≈650, y≈410 (Lane). Stepping stones are on the right, approximately x≈910–1130, y≈580–700, so the Jump route can be a separate hotspot/animation. Keep water non-walkable except bridge or stone animation.
- **Lantern Lane**: arrive at lower center x≈627, path curves toward distant tent x≈745, y≈410; Gate connection near that forward path. Vendor cart at left midground, roughly x=105–480, y=300–710; tap spot in front of cart, not on wheels. Lantern at right, keep fixed. Both cart and lantern are baked background decorations, not isolated sprites.
- The full chain is Willow Bridge → Lantern Lane → Tent Gate → Stage; small = scenes 3+4, medium = scenes 2+3+4. Adjust world-coordinate anchors to actual camera, scale and floor bounds; test at 412×880. Preserve the existing lit effects, do not apply a second night tint.
- Suggested IDs `rooms/circus_willow_bridge`, `rooms/circus_lantern_lane` (or actual zone IDs). Convert to WebP and regenerate manifest during normal inbox processing. No code or asset manifest modified by Astra.
- Separate shop cart/lantern/other props still on wishlist if necessary; request clean background plates to avoid duplicating baked art.
