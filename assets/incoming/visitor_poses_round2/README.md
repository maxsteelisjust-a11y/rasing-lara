# Visitor pose kit — Tier 1, Round 2 (Astra, 21 Dec 2026)

Owner approved Round 2 only. Three new 1254×1254 RGBA source sheets (3 columns × 2 rows, nominal 418×627 px cells), six full-body poses each, separate from Round 1. Match the Round 1 proportions and outlines. No game code or manifest changes. Round 3 needs owner approval.

## Files and cell positions

- `pomni_poses_r2.png` — 1254×1254 RGBA, Pomni solo.
- `jax_poses_r2.png` — 1254×1254 RGBA, Jax solo.
- `smg4_poses_r2.png` — 1254×1254 RGBA, SMG4 solo (corrected carrot reaction).

| Cell | Standard moment | Pomni | Jax | SMG4 |
| --- | --- | --- | --- | --- |
| R1C1 | laugh or tease | rare, hand-over-mouth giggle | smug toothy grin and pointing taunt | laughing at a harmless blooper |
| R1C2 | shy / sad | worried, hands clasped, inward feet | sheepish blush, scratching behind head | self-doubt, hand behind neck |
| R1C3 | surprised | wide pinwheel eyes, defensive palms | wide eyes, asymmetric ears, raised hands | open mouth, hands at cheeks |
| R2C1 | gift LIKED reaction | cuddles little star plush | smugly pleased with star cookie | delighted by snack/biscuit pouch |
| R2C2 | gift DISLIKED reaction | recoils from noisy toy cymbals | holds frilly heart gift away, unimpressed | grimaces at carrot, hand on hip |
| R2C3 | play (activity) | balances and juggles three pastel balls | mischievous whoopee-cushion setup | winds up to throw a gold/white camera-flash fetch ball |

These are expressive **moment sprites**, not animation frames. Props illustrate reactions/activities; they do not add items, gift rules or mechanics. Claude's CHARACTERS.md activity definitions take precedence: SMG4's current activity is fetch (“Take two!”), and photo-shoot remains proposed. No actual cruelty, frightening art, or other visitors.

## Processing for Claude

- Extract the six poses from each sheet following the table above. Keep character scale relative to the existing Round 1 sprites (~315 px tall at game art scale, SMG4 ~1.7× Lara); retain common foot baseline and consistent registration. Do not resize a bent-knee pose to the same visible height as a standing pose if doing so changes character scale.
- Inspect alpha and remove generated coloured fringes/stray pixels. **Pomni R2C3** has its highest juggling ball slightly above the nominal row divider, so use a custom crop starting above the ball without capturing R1C3's feet; include all three separate balls. **Jax R1C1** has very little top clearance at the tall ear: preserve the tip and add transparent padding if needed. Keep both Pomni's cymbals and Jax's gift/cushion attached to their corresponding sprites.
- Apply existing moment naming, dimensions, and fallback rules in the game. Keep Round 1, existing four visitors and their original assets. Preview at phone size after integrating.

## Character direction

Followed `docs/CHARACTERS.md` sections 4, 5 and 7 (the project's canon adaptation, including its Light-Lara limits). Brief supplementary references: [GLITCH's official Digital Circus overview](https://www.glitchprod.com/digital-circus), [Digital Circus character descriptions](https://en.wikipedia.org/wiki/The_Amazing_Digital_Circus#Characters) and [SMG4's official comedy filmmaking challenge](https://www.youtube.com/watch?v=PtH3oo9_WFU). The specific gifts, gesture choices and poses are original Raising Lara interpretations of Claude's character notes, not canonical scenes. No art from the shows is copied into these sheets.
