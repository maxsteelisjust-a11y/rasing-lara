# Park dock and C3 card extras — Astra, 20 December 2026

Source art only; Light Lara, matching the existing game's pearly lavender and pink theme. These are native high-resolution PNG atlases with alpha. Do not load them directly as runtime assets.

## Park dock: `park_dock_icons.png`
2172×724 pixels, one row of three equal 724×724 cells.

| Left | Centre | Right |
|---|---|---|
| Train (agility hurdle + cone) | Cups (gold trophy) | Visitors (two puppy faces + heart) |

Crop the individual silhouettes, remove residual alpha haze and stray pixels, and normalize into 256×256 transparent square icons with consistent padding and visual weight. Suggested IDs: `ui/icon_train`, `ui/icon_cups`, `ui/icon_visitors`; check actual zone dock IDs before wiring. Compare with existing processed dock icons.

## C3: `c3_card_extras.png`
1254×1254 pixels, regular 3×3 grid of 418×418 cells; seven occupied cells.

| | Left | Centre | Right |
|---|---|---|---|
| Top | Closed Friend Pack | Pack-open glow | New-card sparkle |
| Middle | Common sage gem | Rare sky gem | Epic lilac/moon gem |
| Bottom | Legendary gold star gem | Empty | Empty |

Normalize each sprite to a 256×256 transparent square appropriate to the UI (pack upright, centered gems, centered FX). Crop by each cell; art contains visible alpha haze and apparent grid/fringe artifacts, especially around the effects. Use normal inbox process to clear unwanted background and edge remnants; use a gentler alpha cleanup or mask for the glow and sparkle so the intended soft lighting is preserved. Ignore both empty bottom cells. Keep natural gem rarity hues consistent with C1. No labels baked into art.

Use card system IDs when named and generate WebP/manifest in normal processing, not by editing source art manifest manually. Test runtime visual scale and alpha on the actual pastel UI at 412×880. No code, card data, or asset manifest modified here.

**Processed (Claude, 20 Dec 2026):** dock icons → `assets/ui/icon_train|icon_cups|icon_visitors.webp` (160 px like the other dock icons); C3 → `assets/cards/pack, pack_glow, new_sparkle, gem_common|rare|epic|legendary.webp` (256 px). Sources removed.
