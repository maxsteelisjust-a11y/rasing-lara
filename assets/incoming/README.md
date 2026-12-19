# Art inbox (from the owner, Dec 2026)

New art waits here until a session "processes" it: slice sheets, remove backgrounds, trim,
resize, convert to webp, name, file under assets/<group>/, add to manifest.js, colour-match to
ART_GUIDE.md, then delete the source from this folder. Use what helps the game; skip what doesn't.
Never use the DARK versions on any sheet (Light Lara only).

| File | What it is | Suggested use |
|---|---|---|
| bedroom_shell_day.png | Painted empty bedroom shell, 1254×1254, bright blue daytime sky and unlit lanterns | New modular bedroom day background; pair with bedroom_shell_night. Keep current live bedroom until slots and props are ready. |
| bedroom_shell_night.png | Same painted empty bedroom shell, 1254×1254, indigo sky and glowing lanterns | Matching night room background; convert both to the same room-size WebP and check alignment during crossfade. |
| `bedroom_decor/` | 21 separate transparent painted PNG sprites: three dens, carpets, filled food bowls, filled water bowls and toy baskets, plus six toys | New bedroom's customisable slots, basket and fetch/tug. See notes below; already sliced, not yet converted or wired into the live game. |
| kitchen_painted_night.png | Painted pink/gold kitchen, night, 4:3 | Replace/upgrade kitchen room (needs a day version or day tint; crop/extend to the room format) |
| sheet_kitchen_props_painted.png | Painted kitchen props: double bowl stand, food/water bowl pairs, treat jar, canisters, mixing bowl, stand mixer, cookie tray, recipe book, stool, pantry shelf, island cart, utensil rack, tin, basket | Kitchen furniture + cooking minigame props (matches the painted kitchen) |
| bedroom_pixel_day.png | Pixel-art bedroom (crate den, window seat, toy basket, bowls), true DAYTIME | Owner likes it. Candidate for a true day bedroom or a second bedroom style; compare with current bedroom and pick the one that fits best |
| park_pixel_night.png | Pixel-art park at night (bench, rose arch, agility ramp + tunnel, toy basket, pond, castle on hill) | **Owner wants this as the park to play.** First park scene; needs a day version or day tint |
| sheet_den_crate.png | Den/crate in closed, half-open, open states + cushions + name plaque + door; top half DARK (ignore), bottom half LIGHT | Lara's den with opening-door animation, name plaque shows "Lara" |
| sheet_fx_icons.png | Pixel fx: hearts, sparkles, Zzz, dust puffs, yellow burst lines, water splashes, bubbles, paw prints, run dust, star bursts, moon/star trails; bottom row = need icons (food, water, brush, yarn, pillow, dumbbell) in frames | Particles/reaction emotes and HUD need icons. Frames have dark bat wings: recolour to Light style or use icons without the frame |
| sheet_items_care_toys.png | Bowls (food/water), auto feeder, treat jars, balls, rope, plush bunny, squeaky heart/bone, brushes, shampoo, towels, beds, collars; dark + light pairs | Use the pink/lilac (light) ones only: care tools for bath/brush/feed, toys for play, shop items |

### Bedroom decor handoff

The `bedroom_decor/` folder contains three coordinated Light Lara palettes (01 rose/paw, 02 cream/roses or bows, 03 lilac/moon) and separate `toy_ball`, `toy_rope`, `toy_bunny`, `toy_duck`, `toy_star`, `toy_bear` PNGs. Each image has alpha and a soft, local contact shadow; carpets are drawn top-down for perspective placement. Dens: open rose cage with lanterns, cream rose canopy, lilac crescent nest. Baskets include toys peeking out. Bowl sprites depict the filled state; empty/partial state art or overlays may be required by the care mechanic. Use anchors and scales from DESIGN §10.1 (bed ≈2.5× Lara, bowl ≈¼× Lara, basket ≈1× Lara). Convert and place under the appropriate asset group, generate manifest, and test at phone size with the new shell. Check the cage variant against the original before replacing `den3`. Do not stretch all objects to a uniform size or bake them back into the room.

Reference only (in docs/reference/, not game art):
- `lara_poses_01-12.png`, `lara_poses_13-24.png`: source pose sheets. Use for anchor tuning and to check
  which poses exist; the game already has the individual pose images.
- `minigame_cooking_style.jpg`: optional cooking minigame style (pancake flip with a heat gauge,
  "PERFECT!" timing, star counter). Adapt to our pastel look.
- `visitor_speech_bubbles.jpg`: visitor dialogue look + voice (portrait + pastel bubble, framed panel).
  Use the style for visitor speech; Pomni (anxious, sweet) and Jax (smug prankster) lines show the tone.

(See docs/ART_WISHLIST.md for art still needed.)
