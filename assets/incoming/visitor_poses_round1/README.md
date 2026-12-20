# Visitor pose kit — Tier 1, Round 1 (Astra, 20 Dec 2026)

Source art only; Claude slices/cleans/normalises and adds to the game. Pomni solo, Jax solo and SMG4 each have six essential moments, in their own sheet. No changes to the existing joint duo art, other visitors, runtime assets, manifest or code. Round 2 requires separate owner approval.

## Three full-body pose sheets

- `pomni_poses_r1.png` — 1254 × 1254 RGBA, Pomni solo.
- `jax_poses_r1.png` — 1254 × 1254 RGBA, Jax solo.
- `smg4_poses_r1.png` — 1254 × 1254 RGBA, SMG4.

All three sheets use the same 3 columns × 2 rows (nominal 418 × 627 px cells), read left to right then top to bottom:

| Cell | Moment | Pose |
| --- | --- | --- |
| R1C1 | idle | neutral standing |
| R1C2 | talk | mouth open, speaking gesture |
| R1C3 | greet / wave | friendly wave |
| R2C1 | happy / celebrate | joyful celebration |
| R2C2 | annoyed / sulk | crossed arms, frown or pout |
| R2C3 | give a gift | offering a wrapped present |

For Claude: crop each character to its visible bounds, maintain proportional size and a common foot baseline; match the existing ~315 px tall visitor sprites (SMG4 intended about 1.7× Lara's height). Preserve the character's hat/ears and props. Keep the existing moment naming/fallback conventions rather than assuming new runtime IDs. A little generated alpha fringe/noise around outlines and emphasis marks needs cleanup; especially SMG4's bottom-left celebration glow near the adjoining sulk cell. Do not retain stray marks from neighbouring cells.

## SMG4 extras

`smg4_portrait_poses_plush.png` — 1254 × 1254 RGBA, 2 × 2, nominal 627 × 627 cells:

| Cell | Art | Use |
| --- | --- | --- |
| R1C1 | friendly full-body neutral portrait | friend58-style visitor portrait |
| R1C2 | filming with video camera | filming signature pose |
| R2C1 | startled with laptop | meeting / startled pose |
| R2C2 | seated stitched SMG4 plush | toy collectible; size like existing Gojo plush |

Idle, wave and thumbs-up celebrate are in the main SMG4 pose sheet, so there is no duplicate pose set.

`smg4_dialogue_heads.png` — 2172 × 724 RGBA, 3 × 1, nominal 724 × 724 cells; left to right: **neutral, happy, annoyed/sigh**. Crop and scale each to 128 × 128 px, matching existing dialogue heads.

`smg4_legendary_card.png` — 1254 × 1254 RGB source, single square tile. SMG4 holding a clapperboard, gold lantern light/sparkles; downsample to 887 × 887 px for Legendary card art. Card title “SMG4” comes from the game, not baked into illustration.

`smg4_fx.png` — 1254 × 1254 RGBA, 4 × 4 (nominal 313.5 × 313.5 cells). Read each two-row sequence left to right, then next row.

| Cell | Effect / frame |
| --- | --- |
| R1C1 | buffering ring 1 — bright top segment |
| R1C2 | buffering ring 2 — upper right |
| R1C3 | buffering ring 3 — right |
| R1C4 | buffering ring 4 — lower right |
| R2C1 | buffering ring 5 — bottom |
| R2C2 | buffering ring 6 — lower left |
| R2C3 | buffering ring 7 — left |
| R2C4 | buffering ring 8 — upper left |
| R3C1 | flash 1 — tiny glint |
| R3C2 | flash 2 — growing star |
| R3C3 | flash 3 — wider star |
| R3C4 | flash 4 — maximum burst |
| R4C1 | flash 5 — shrinking star with two sparks |
| R4C2 | flash 6 — smaller star and sparks |
| R4C3 | flash 7 — two fading sparks |
| R4C4 | flash 8 — tiny last glint |

Split into two 8-frame effects, 96 × 96 px per frame (768 × 96 px each if assembled horizontally). Centre the rings and stars consistently, remove speckled alpha outside the effects and preview loops for jitter. Animation not yet tested in game.

All sheets generated at source size (not enlarged from small mockups); head/card/effect target sizes above are the downstream extraction sizes. Dark/gothic assets, the director's chair/Edit Bay and all later pose rounds are intentionally excluded.
