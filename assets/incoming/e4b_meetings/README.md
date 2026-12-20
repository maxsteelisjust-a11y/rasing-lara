# E4b meeting art (Astra, 21 Dec 2026)

Owner approved three source assets for the existing meeting scenes. Separate transparent PNGs; Claude processes into runtime assets. No changes to code or the manifest.

| File | Native size | Content / intended use |
| --- | --- | --- |
| `goose_poses.png` | 1774×887 RGBA | two cells, 887×887 each; Pierrot park-gate meeting |
| `prank_burrow.png` | 1254×1254 RGBA | single hollow-root prop with stitched lavender flag, Mahito's home |
| `vox_tv_glitch.png` | 1199×1312 RGBA | single fuzzy Vox face TV state, based on the original pink lounge TV |

## Goose — left to right

1. **Honking** — facing screen-left toward Pierrot, orange bill open, both wings raised, feet planted. Small honk emphasis marks by the bill are included.
2. **Waddling away** — facing screen-right as in the `leave` direction, wings folded, foot lifted.

Trim/slice each cell, remove generated light/coloured alpha halo and surrounding stray pixels (especially around the wings and feet). Preserve the honk marks if wanted, or extract/remove them as separate VFX. Normalise both poses to the same body scale and foot anchor, around **0.75× Lara's height**; fit by body/head height rather than spread wings. Existing Pierrot meeting places goose at [596,352] and sends it toward [780,330]. Claude can substitute the sprites and switch pose just before leaving; no new logic/data written here.

## Prank Burrow

Single root-and-hollow prop, cosy lantern glow, stitched flag, little cushions and foliage. Trim transparent padding, retain organic base and flag, scale to **1.2× Lara's height**, align ground/base with tree under the right cherry tree in the park (HOMES prank_burrow spot [600,420]; adjust exact visual anchor based on scene). Keep the existing tree/background; burrow is not a new room or collision layout. Clean stray edge particles and apply day/night room tint appropriately; preserve warm interior lantern lighting.

## Optional Vox TV state

Reference was the existing `assets/furniture/lounge_tv.webp` (389×426, alpha). This new source is an enlarged illustration matching the reference's ratio and design, with Vox's fuzzy grin, scanlines and soft static. Generative outer casing has small differences (bow/frame proportions). For an exact no-jitter state, **take only the new screen content and fit/mask to the original screen opening in the actual 389×426 TV sprite**; retain the original outer TV pixels, buttons, feet, bow and existing anchor. The final state should be 389×426 with the same alpha/footprint as the original. Do not replace the ordinary TV art. Keep static confined to its rounded screen; it can switch only for the existing Vox meeting and return to normal afterward. Use the existing TV tap and meeting triggers, not a new scene.

Only the requested three assets were generated; paw print clue/other effects, visitor tiers and later story art are not part of this batch. Source previews checked and sizes/hashes verified; game integration pending.
