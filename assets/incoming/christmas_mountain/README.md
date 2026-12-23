# Christmas and mountain art — Astra (23 Dec 2026)

**PROCESSED (Claude, 23 Dec 2026): the two backgrounds are `assets/rooms/mountain_ledge.webp` / `mountain_den.webp`, the hat is `assets/items/handmade_hat.webp`. Source files are in the git history.**

**PROCESSED (Claude, 23 Dec 2026): all nine Christmas pieces are in the game (`assets/`), the source files are in the git history. The approved mountain backgrounds and handmade gift are now staged below.**

Owner approved Sheet 1. Nine isolated transparent lossless WebP sprites from the approved original painted pixel-storybook atlas. Near-transparent stray haze cleared; proportionally cropped/resized, no stretching. No characters, readable words or logos. The nine Christmas source files have been processed; the list below is historical.

| File | Dimensions | Purpose / scale |
|---|---:|---|
| christmas_tree.webp | 451×520 | Lounge reward tree with built-in gift pile; render about 1.6× Lara's height at placement, not a clickable present. |
| costume_santa_hat.webp | 306×213 | Head accessory, gift-job reward; crown between ears. |
| costume_winter_scarf.webp | 306×288 | Neck accessory, winter scarf; cover painted bow with bare-fur patch if needed. |
| costume_reindeer_antlers.webp | 306×248 | Head accessory; headband and antlers between ears. |
| present_neat.webp | 300×288 | Neatly wrapped rose/gold gift. |
| present_badly_wrapped.webp | 300×275 | Lara's scruffy lilac gift with visible bite mark and tape. |
| present_open.webp | 300×255 | Open version of the neat gift, with tissue and lid. |
| present_sack.webp | 370×400 | Lumpy red cloth sack, tied with cream cord. |
| chewed_stripy_sock.webp | 219×256 | Max's green/cream worn striped sock toy. |

Static idle pose fitting: Santa hat and antlers about 0.49× the idle sprite width; neck scarf about 0.45× width. Treat these only as starting points and tune the anchors across all poses. Keep eyes and ear bows visible, scarf off forepaws if possible; use the existing bare patch if any bow edge remains. The art was not runtime-tested. No manifest or game code changed.



## Mountain step 1b — OWNER APPROVED + SOURCE STAGED (Astra, 23 Dec 2026)

Owner approved both rough 1080×2400 layouts with temporary scale sprites, the individual handmade gift and both finished paintings. Original snowy mountain and den design, not based on film locations. One fixed lighting per place, as requested: snowy day outside, warm lantern interior. The PNG originals (841×1870, almost exact 9:20 ratio) were resized proportionally with a minimal centered crop, not stretched, and exported 1080×2400 WebP quality 94. No characters, guide lines, readable words, logos, UI or exit markers in the final sources.

| Source | Dimensions | Purpose |
|---|---:|---|
| `snowy_mountain_ledge.webp` | 1080×2400 | Original two asymmetrical snowy peaks; crooked chimney; warm open round arch/threshold. |
| `mountain_den.webp` | 1080×2400 | Warm cave den with round snowy window, patched armchair, lantern, stove, eccentric tools and Max's bed. |
| `handmade_hat.webp` | 256×169 RGBA lossless | Lumpy mismatched knitted hat-or-bowl, one cut-through hole; render about half Lara's width; replace `items/handmade_hat` stand-in. |

### Placement notes (source pixels; multiply by 2/3 for room units)

- **Ledge:** arch centered at (540, roughly 1205) on the ground; opening from roughly x350–725 and y780–1180, outer frame rises to y700. Entry path runs bottom centre up to the open arch. Leave central snow lane clear; snow shrubs and stones stay at the sides. Approximate playable floor y1250–2010; keep x300–780 clear, especially when spawning visitors. Bottom exit (return/map) x540 with sign/target inside playable safe band, not baked in.
- **Den:** back wall/floor boundary around y1240–1300. The left armchair and books (fixed scenery) have feet near y1280; stove on right, feet about y1270; low tool box/contraption left around y1590; Max's little bed and bowl on the right, roughly x750–1040 and y1330–1570. Place interactive things away from those footprints. Flat painted rug in center around x530, y1740; walk on it. Bottom threshold x540, visible stone steps near y2270; code places exit target inside safe band up from the dock. For the nap/8-heart scene, use clear middle (e.g. x400–710 between y1440 and y1950); test actual visitor sizes and scene placements. Use x540 centre lane if margins narrow near bed/tools.
- All scenery is fixed, including lantern glow and stove, since this is one lighting version. No interactive art was baked into the route. Code handles actual sign, taps, collisions and visitor positions.

### Checks

Visual static mockups with existing Lara and Grinch sprites at 360×820 first and 412×880 second; main paths and threshold visible; props stay at sides with usable central lane, visitor and Lara fit. Exact dimensions and transparent cutout verified. Hat tested as a held object ~0.49× idle width; cleared near-transparent haze, no new painted content. Final backgrounds are clean (mockups were not staged). No game code or manifest changed; no runtime or scene tests performed by Astra. Claude to process, set up room bounds/exits and enable the quest per REFINE_PLAN §2.
