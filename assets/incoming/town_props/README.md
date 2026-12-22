# Town & Moonlit Circus floor props — Astra, 22 Dec 2026

**Owner approved all three scene mockups.** 17 individually trimmed, wordless, lossless WebP sprites with clear alpha. The existing room backgrounds and Lara art are unchanged. No game code or manifest was changed. Process into the appropriate active asset group, then remove the source inbox as usual.

The table records the approved mockups in **1080 × 2400 art pixels**. Each anchor is the bottom-centre ground position (x, y); H is the displayed art height in the mockup, not the source size. Convert art units to room units by multiplying by 2/3. These are starting suggestions, not final placement data: check overlap, camera edges, visitor positions, quest finds, exits, signs, walking routes and tap zones before wiring anything. Preserve the centre aisle. Apply the scene's existing depth and light tint/contact shadow at runtime.

| Source file | Source dimensions | Ground anchor (x, y) | H |
|---|---:|---:|---:|
| **Town** (cream stone, rose and lilac, warm gold) | | | |
| town_fountain.webp | 532×537 | (213, 1705) | 246 |
| town_bench.webp | 565×410 | (829, 1520) | 176 |
| town_lamp_moon.webp | 139×696 | (141, 1400) | 348 |
| town_lamp_star.webp | 138×698 | (948, 1295) | 322 |
| town_flower_tub_rose.webp | 556×364 | (268, 1418) | 126 |
| town_flower_tub_lilac.webp | 519×328 | (185, 1950) | 130 |
| town_cafe_set.webp | 586×405 | (780, 1860) | 206 |
| **Circus gate** (burgundy, cream, antique gold) | | | |
| gate_ticket_booth.webp | 596×873 | (200, 1380) | 295 |
| gate_popcorn_cart.webp | 688×817 | (880, 1630) | 240 |
| gate_balloon_stand.webp | 319×612 | (866, 1350) | 315 |
| gate_barrel_short.webp | 424×449 | (170, 1630) | 135 |
| gate_barrel_tall.webp | 314×573 | (235, 1850) | 180 |
| gate_string_light_post.webp | 388×615 | (880, 1945) | 310 |
| **Circus stage** (velvet, walnut, antique gold) | | | |
| stage_juggling_trunk.webp | 578×641 | (205, 1425) | 216 |
| stage_balance_ball.webp | 522×532 | (870, 1480) | 178 |
| stage_spotlight.webp | 370×672 | (876, 1820) | 270 |
| stage_audience_seats.webp | 1432×810 | (260, 1930) | 180 |

The café table and two chairs form one grouped sprite; each flower tub, lamp post and barrel is separate. Keep the existing Pierrot story lamp post — the two new town posts are ornamental alternatives/additions. The spotlights and string lights have warm lens/bulb art, no baked glow on the ground; the stage seats are one modular, rear-facing three-seat row (can mirror if future placement needs it).

Town day/night mockups used identical geometry and a modest dusk tint; the circus mockups used the existing fixed-evening approximation (60% night). These are illustrative composited previews, not in-game screenshots. The newly approved ART_PERSPECTIVE.md is for **new backgrounds**; these overlays extend existing scenes. Use actual safe-zone and priority rules when placing props, particularly the foreground seat row and the town quest finds. No layout or collision data was authored in this art task.
