# Park priority art — Astra, 20 December 2026

Owner asked for P1 and C1 first to conserve credits. These are source assets, not yet integrated. See `docs/PARK_PLAN.md`.

| Source | Size | Contents |
|---|---|---|
| card_frames_elements_01.png | 1400 × 1960 | 2 × 2 atlas: water, fire / grass, light |
| card_frames_special_02.png | 2100 × 980 | 3 × 1 atlas: dark (gentle plum/moon), star rarity, card back |

**P1 processed (Claude, E1, 20 Dec 2026):** `park_day.png` / `park_night.png` are now `assets/rooms/park_day.webp` / `park_night.webp` (1024 px) and removed from this folder. Only the C1 card frames remain here.

## Processing notes for Claude
- P1, Stage E1: town path leaves at left, meadow path at right, both at about 40% height. Broad lawn foreground for walking and future props. Verify day/night spatial alignment and collision/exit anchors at phone size; no exact pixel registration test has been done.
- C1: every atlas cell is 700 × 980. Art generator returned smaller native atlases (1060 × 1484 and 1836 × 857); cells were resampled to plan size, not natively rendered at 700 × 980. Source designs remain intact.
- Slice in the listed order; clean alpha haze and stray islands especially inside artwork windows (not clean yet), align window and stat banner anchors, and preserve common frame proportions. Keep text, values and card contents runtime-rendered. Star frame is an alternate rarity treatment. No illustration or title text baked in. Check at phone size before filing into runtime assets.
- No changes to game code, manifest, or old park assets. P2/P3/C2/C3 deferred to save credits.

**C1 superseded (owner, 20 Dec 2026):** the owner chose new rarity frames + card back (sources in `docs/reference/art_sources/cards_v2/`), processed to `assets/cards/frame_common|rare|epic|legendary.webp` (all aligned on one 487×694 canvas: art window at x 86.6, y 175.1, 306×282) and `card_back.webp`. The element frames here are no longer used; kept until the owner says they can go.
