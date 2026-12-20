# Park priority art — Astra, 20 December 2026

Owner asked for P1 and C1 first to conserve credits. These are source assets, not yet integrated. See `docs/PARK_PLAN.md`.

| Source | Size | Contents |
|---|---|---|
| park_day.png | 1254 × 1254 | Native daytime park, open training lawn |
| park_night.png | 1254 × 1254 | Native night edit of day scene, same layout |
| card_frames_elements_01.png | 1400 × 1960 | 2 × 2 atlas: water, fire / grass, light |
| card_frames_special_02.png | 2100 × 980 | 3 × 1 atlas: dark (gentle plum/moon), star rarity, card back |

## Processing notes for Claude
- P1, Stage E1: town path leaves at left, meadow path at right, both at about 40% height. Broad lawn foreground for walking and future props. Verify day/night spatial alignment and collision/exit anchors at phone size; no exact pixel registration test has been done.
- C1: every atlas cell is 700 × 980. Art generator returned smaller native atlases (1060 × 1484 and 1836 × 857); cells were resampled to plan size, not natively rendered at 700 × 980. Source designs remain intact.
- Slice in the listed order; clean alpha haze and stray islands especially inside artwork windows (not clean yet), align window and stat banner anchors, and preserve common frame proportions. Keep text, values and card contents runtime-rendered. Star frame is an alternate rarity treatment. No illustration or title text baked in. Check at phone size before filing into runtime assets.
- No changes to game code, manifest, or old park assets. P2/P3/C2/C3 deferred to save credits.
