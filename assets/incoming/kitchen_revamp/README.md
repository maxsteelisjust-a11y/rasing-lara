# Kitchen revamp — approved source artwork (24 Dec 2026)

Owner approved **both** this final daytime and nighttime pair. Earlier kitchen drafts are cancelled. Use these two files only.

- `kitchen_day.webp` — 1080 × 2400, full portrait daytime painting.
- `kitchen_night.webp` — 1080 × 2400, same composition, crescent moon sky and warm lanterns.
- Both lossless WebP, opaque, no characters, text, rug, stool or UI.

## Owner's final layout
The kitchen matches the finished lounge's nearer scale. It keeps its cream, sage, roses, moon, curtain bows, tiles, wooden floor and two warm ceiling pendants. At the owner's final request, **both painted archways were removed**, allowing the large fridge, sink counter and oven to fill the back wall, with a large window. No loose rug or stool. The low table and pink cushion, kitchen units and corner flowers/towel baskets are already painted in.

Approximate bounds in 1080 × 2400 source pixels (origin top-left):

| Feature | Bounds / position |
|---|---|
| Fridge | x 10–310, y 730–1330 |
| Sink counter | x 305–755, y 910–1330; worktop around y 1000 |
| Stove/oven | x 750–1075, y 870–1330; cooktop near countertop height |
| Large curtained window | x 250–850, y 400–920 |
| Low table and cushion | x 100–380, y 1450–1665, table feet about y 1645 |
| Walking space | central and right floor, from y 1350 down; keep corner decor clear |
| Bottom corner decor | decorative only, around y 1970+ |

## Claude integration
Replace the active kitchen day/night backgrounds during processing, not now. Use the painted appliances/table for interaction zones; don't duplicate them with the old loose sprites. Keep existing fridge, cooking, table and care interactions and any saved furniture data compatible. The owner removed the visual archways; **retain the functional room exits at the screen edges** with clear labels/safe tap zones; do not reintroduce painted archways. Match the revised back-wall layout and make hit areas fit the phone safe zone. Test 360×820 first, then 412×880, including day/night transitions, navigation and save reload. The two illustrations are very close composition matches but not pixel-identical, so check the crossfade.

Astra verified the 1080×2400 dimensions, compared both lighting variants and checked scale against the lounge with identical 200×199 Lara previews. No in-game testing, code changes or active asset changes were performed.
