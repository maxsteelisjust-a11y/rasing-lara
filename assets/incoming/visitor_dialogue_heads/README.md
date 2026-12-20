# Visitor dialogue heads — Astra, 20 December 2026

Source-only pixel-style head icons for the dialogue panel (E4 and later). Six visitors, three expressions each, 18 sprites total. Both source PNGs are native 1254×1254 RGBA, nominal 418×418 grid cells.

## File and reading order

| File | Top row | Middle row | Bottom row |
|---|---|---|---|
| dialogue_heads_01.png | Gojo | Mahito | Vox |
| dialogue_heads_02.png | Pomni | Jax | Pierrot |

**Each row, left to right: neutral, happy, annoyed.** Pomni and Jax have separate icons. Gojo's blindfold always stays on.

## Processing
- Crop the nine head silhouettes separately from each sheet; nominal boundaries at 418 and 836. Inspect each crop by actual silhouette; some hair, hats, or bell fringes are close to adjacent cells. Remove outside alpha haze/stray islands without cutting off the ears, hats or bells.
- Normalize to **128×128 pixels** with a consistent transparent square, padding, alignment and expression swapping anchor for each visitor. Preserve the pixel-art look (test nearest-neighbour/pixel-friendly resize against clean downsampling). Mouth/eyes alone should change expression without jitter.
- Suggested IDs: `visitors/head_<gojo|mahito|vox|pomni|jax|pierrot>_<neutral|happy|annoyed>`; match the actual dialogue data IDs when integrating.
- Check all expressions in the dialogue panel at phone size (412×880). Use normal asset processing and regenerate the manifest; these source sheets are not runtime assets.
- References: existing `assets/visitors/friend58_*.webp`, duo, character portrait poses, `docs/reference/visitor_speech_bubbles.jpg`, `docs/CHARACTERS.md` and `docs/VOICES.md`. The separately named visitor_references.png was not available at the checked reference paths.
- No game code or manifest edits.

**Processed (Claude, 21 Dec 2026):** 18 heads → `assets/visitors/head_<gojo|mahito|vox|pomni|jax|pierrot>_<neutral|happy|annoyed>.webp` (128 px; the three moods of each visitor share one crop, so faces do not jump). Sources removed.
