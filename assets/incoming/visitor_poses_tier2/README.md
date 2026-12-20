# Visitor pose kit — Tier 2 gap-fills (Astra, 21 Dec 2026)

Owner approved the four Tier 2 sheets only. Four native 1254×1254 transparent RGBA PNGs, 3 columns × 2 rows (nominal 418×627 px cells), 24 new full-body moment sprites. Used the existing visitor sprite references and Claude's character notes, and checked preferences in `src/data/visitors.js`. Keep all pre-existing art, including portraits, activities and signature poses.

The wishlist says six new moments per visitor / four sheets, but lists seven possible moments. We used six per visitor, preserving existing pose fallbacks for the seventh: Gojo's existing wave/idle gesture and Mahito's existing laugh for talk; Pierrot is silent and can use existing bow for conversational mime; Vox already has `vox_angry` for annoyed. These are proposed mappings/fallbacks, not code edits or three new dedicated talk poses.

## Source files

- `gojo_poses_tier2.png` — 1254×1254 RGBA, Gojo solo.
- `mahito_poses_tier2.png` — 1254×1254 RGBA, Mahito solo.
- `pierrot_poses_tier2.png` — 1254×1254 RGBA, Pierrot solo.
- `vox_poses_tier2.png` — 1254×1254 RGBA, Vox solo.

## Exact cell order

Gojo, Mahito and Pierrot share the same six moments. Vox uses talk rather than a new annoyed sprite in R1C1.

| Cell | Gojo | Mahito | Pierrot | Vox |
| --- | --- | --- | --- | --- |
| R1C1 | annoyed/sulk — crossed arms | annoyed/sulk — pout | annoyed/sulk — jealous tight grin | talk — open presenter gesture |
| R1C2 | shy/sad — bashful head scratch | shy/sad — plays with own hair | shy/sad — hands clasped, tender smile | shy/sad — sad screen face, fiddles with tie |
| R1C3 | surprised — raised palms and open mouth, blindfold stays | surprised — eyes wide, palms up | surprised — theatrical hands at cheeks | surprised — wide TV eyes, palms up |
| R2C1 | gift LIKED — star biscuit | gift LIKED — berries | gift LIKED — berry gift | gift LIKED — honey jar |
| R2C2 | gift DISLIKED — carrot | gift DISLIKED — rice bowl | gift DISLIKED — carrot | gift DISLIKED — egg |
| R2C3 | sit and rest — cross-legged | sit and rest — cross-legged | sit and rest — quiet elegant sitting pose | sit and rest — cross-legged, happy screen |

The depicted gifts correspond to the existing data preferences, not new items or mechanics. Expressions reflect the game's cozy interpretations, not exact show scenes.

## For Claude — processing

- Extract using the moment mapping above. Maintain existing adult visitor physical scale (~315 px tall standing, according to wishlist), baseline and outline; seated figures should remain naturally shorter. Do not upscale sit to standing height.
- Use the existing names and fallback conventions. Existing runtime mappings and art remain untouched. Reuse an existing appropriate gesture for talk when needed (Gojo wave/idle, Mahito laugh, Pierrot bow/mime); confirm visually during integration. Vox's existing angry sprite is retained rather than duplicated.
- Clean generated alpha fringe/noisy specks, particularly near Gojo's hair and Mahito's hair. At least a few elements are close to source or nominal cell edges: preserve Gojo surprise hair at top; keep Pierrot liked gift's left bell (nearly touching image edge; add padding if needed). Custom-crop Mahito R2C2 to include the rice bowl slightly to the left of the cell boundary, and Vox R1C1 to include the outstretched hand into the clear gutter right of the cell; keep Vox's top antenna tips and isolated surprise accents. Verify against original sheets before converting to webp. Do not merge any neighbouring poses.
- No game code, manifest, portrait replacements, added dialogue heads or Tier 3 heart scenes in this batch. The additional surprised/shy dialogue heads for seven visitors are still a separate art task. Heart-scene art stays gated on written story.
