# Card wave 1 — C2a (Astra, 20 December 2026)

Source-only. All four PNGs are native 1254×1254 RGB. The three card sheets have exact 2×2 cells of 627×627 px; each tile is a full-bleed illustration. Crop at x/y=627, then resize each to 512×512. Do not remove the soft painted background or trim to the subject. No baked card frame, stats or text.

| File | Top left | Top right | Bottom left | Bottom right |
|---|---|---|---|---|
| c2a_wave1_01.png | Meadow Bunny | Fluttery Butterfly | Little Hedgehog | Pond Duckling |
| c2a_wave1_02.png | Garden Mouse | Happy Hop | Cosy Bow | Cheeky Fox |
| c2a_wave1_03.png | Wise Owl | Starlight Stag | Gojo (orb) | Moon Sprite |

`c2a_lara_hero.png` is a standalone 1254×1254 hero illustration (not a collectible card); shrink to desired 512×512. Artwork was matched to the staged C1 frame reference and Lara's existing idle sprite for the hero. All artwork is Light Lara only.

Use the actual card IDs from the card data (docs/CARDS.md); suggested snake-case illustration names correspond to the labels in the table. Use separate WebP images, registered through the normal generated manifest, under the group chosen for E3. C1 is a separate rarity-frame layer. Check each crop in the card art window at 412×880, and ensure the hero portrait appears only in the hero slot. No game code or manifest changed by Astra.

**Processed (Claude, 20 Dec 2026):** cropped to 512×512 WebP in `assets/cards/art_<card id>.webp` (+ `art_lara_hero.webp`); sources removed.
