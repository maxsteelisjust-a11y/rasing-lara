# Friend rewards and movie night art — Astra (23 Dec 2026)

Owner approved all three sheets: 22 individual RGBA lossless WebP sprites, cropped from the 1254×1254 transparent approval atlases and proportionally resized to match existing assets. No readable words or real logos. Technical alpha haze cleared, no painted background. Only these individual pictures are staged; no character overlays or game code.

## Sheet 1 — Head costumes (306 px wide, variable height)

Use the existing head/hat anchor. The blindfold ribbon is worn on the forehead/crown, never over Lara's eyes; keep her ear bows and eyes clear. Idle-pose static mockups looked good at the suggested relative fit widths (starting points, tune per pose in the fitting room; not runtime-validated).

| Source | Friend / feature | Starting fit |
| --- | --- | --- |
| `costume_pomni_jester_hat.webp` | Red-blue jester cap, gold bells | 0.85 |
| `costume_jax_bunny_ears.webp` | Periwinkle bent bunny ears/headband | 0.76 |
| `costume_gojo_blindfold_ribbon.webp` | Dark navy folded ribbon, little blue sparkle | 0.84 |
| `costume_mahito_patch_bow.webp` | Stitched lilac/blue patch bow and mischievous smile | 0.60 |
| `costume_vox_tv_headset.webp` | Compact glowing TV headband | 0.79 |
| `costume_pierrot_star_hat.webp` | Red/black checkered jester cap with gold stars | 0.82 |
| `costume_smg4_blue_cap.webp` | Blue cap with original wordless star badge | 0.80 |

## Sheet 2 — House decorations

| Source | Size (px) | Use / character detail |
| --- | --- | --- |
| `reward_pierrot_circus_corner.webp` | 358×400 | Compact puppet theatre, checked curtains, rose gift |
| `reward_smg4_directors_chair.webp` | 318×360 | Blue canvas folding chair, tape, patch repairs |
| `reward_vox_mini_tv_studio.webp` | 389×391 | Gold-framed TV, spotlight, buttons/spiral |
| `reward_mahito_patchwork_cushion.webp` | 300×217 | Creepy-cute embroidered faces, patch seams |
| `reward_gojo_star_lantern.webp` | 247×347 | Warm-gold star lantern, soft blue glow |
| `reward_pomni_juggling_bowl.webp` | 240×202 | Jester-trim bowl, red/blue/gold balls |
| `reward_jax_prank_crate.webp` | 330×375 | Spring-mounted carrot, cheeky crate |

Single grouped props; no movable elements separated. Use matching house furniture slots and relative scales, per DESIGN §18.3. Thin soft object outlines.

## Sheet 3 — Group scenes and extras

| Source | Size (px) | Use |
| --- | --- | --- |
| `event_picnic_blanket.webp` | 708×374 | Flat rose gingham blanket; characters over the top |
| `event_popcorn_bowl.webp` | 240×228 | Moon/star lilac popcorn bowl |
| `event_movie_night_blanket.webp` | 705×368 | Flat pink/lilac moon quilt; characters over the top |
| `pomni_hat_bell.webp` | 256×256 | Gold jingle bell, tiny jester trim; render about 1/6 Lara's height |
| `gojo_throw_orb.webp` | 256×256 | Soft round blue swirl orb, clearly separate from the painted academy orb; render about 1/4 Lara's height |
| `icon_orb.webp` | 153×160 | Pink/gold crescent cradle, blue orb |
| `icon_tv.webp` | 153×160 | Pink retro TV |
| `icon_film_strip.webp` | 160×138 | Curling lilac/gold filmstrip |

Blankets were scaled proportionally up from the atlas crops to the existing carpet widths; no stretching or synthetic detail added. Dock icons use the existing 160px longest-edge convention. Lossless WebP checked against the resized RGBA crops; alpha and final visual contact sheet checked. Only static costume placement checked; the real pose rig, furniture locations, rewards and movie-night/picnic mechanics are for Claude. No manifest changes.
