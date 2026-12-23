# Moonlit Circus approaches — portrait revision, owner approved 23 Dec 2026

Two new 1080×2400 lossless WebP sources in the approved wine-red, antique gold, blue-violet and golden evening lighting of `rooms/circus_gate_night`. One fixed lighting each, no day/night pair. The original 1254×1254 `willow_bridge.png` and `lantern_lane.png` remain here only as historical design references; process the new portrait files, not those old square pictures.

| File | Dimensions | Scene |
|---|---:|---|
| `willow_bridge_evening.webp` | 1080×2400 | Willow, stream, wooden footbridge, stepping stones at right. |
| `lantern_lane_evening.webp` | 1080×2400 | Grassy approach toward distant big top; small fixed scenic cart, lantern, bunting. |

## For Claude — suggested layout (source pixels, origin top-left)
- **Route:** Park → Willow Bridge → Lantern Lane → existing Tent Gate → Stage. Enter both new scenes from the lower centre (x≈540). The forward route stays near centre and gently curves toward the next scene. Return transitions use the same path. Gate picture unchanged; its golden grassy centre is the continuation of the Lane.
- **Willow Bridge:** main bridge deck spans approximately x=285–790 at the front threshold (y≈1230), narrowing to x≈405–660 at rear threshold (y≈1000). Keep the deck and centred path traversable; keep the creek and rails non-walkable. Right-bank stepping stones x≈860–1060, y≈1070–1340 are scenery/possible later route only; do not make a new interaction or gate just from this art. Forward path around x≈540, y≈850–1000.
- **Lantern Lane:** path enters x≈540 and leads toward the tent entrance near x≈600, y≈820; use a clear forward transition spot on the open path before the distant tent. Scenic cart and lantern sit at the outer edges (cart x≈20–345, lantern x≈900–1060). They are decoration only, not a shop, tap target or new activity. The central open grass is for walking and visitor placement.
- Suggested IDs `rooms/circus_willow_bridge` and `rooms/circus_lantern_lane` or actual zone IDs. Adapt world units/entries/exits, walk limits and interaction bounds to the painted features. Preserve existing evening light, avoid double night tint. Do not duplicate painted decor with runtime props.
- The original approved layouts were repainted at 841×1870 and proportionally resized/cropped by at most a pixel to 1080×2400, without stretching. Compared with the existing gate and actual Lara/Pierrot sprites at both phone sizes (360×820, 412×880). Art only; not run in-game. No code, gate picture or manifest changes.
