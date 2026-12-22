# Petting and bedtime — Astra, 22 Dec 2026

Eight individual transparent RGBA PNG sources, no slicing needed. The Praise and dream assets are 256×256; the two upright poses use the current idle 297×296 canvas, and the curled sleeping pose matches the existing sleep 330×202 canvas. No game code or active art modified.

| Source | Suggested target | Use |
|---|---|---|
| praise_icon.png | ui/icon_praise | Gold star and pink bow; match the Cuddle/Pet tap-ring icon display size. |
| lara_startled.png | lara/startled | Tail touch: small hop, looking towards tail, surprised expression. |
| lara_ear_scratch.png | lara/ear_scratch | Sitting, leaning and winking contentedly; no baked-in hand. |
| lara_sleep_smile.png | lara/sleep_smile | Curled smiling sleep for sleeping cuddle. |
| dream_dig.png | ui/dream_dig | DREAMS dig: dirt hole and sparkle. |
| dream_trophy.png | ui/dream_trophy | DREAMS cup: gold trophy with pink bow. |
| dream_star.png | ui/dream_star | DREAMS praise: gold star without bow. |
| dream_hug.png | ui/dream_hug | DREAMS cuddle: two hearts hugging. |

For Claude: convert to WebP and register in manifest using the usual script; keep dream art about one-third of Lara's displayed height. Wire the Praise ring and four dream keys in `data/ring.js` and `data/bedtime.js`. For the new reaction poses, verify per-pose rig anchors/accessory fits, facing and ground line, and add petting ellipses in ZONE_SHAPES; the new images are not pixel-identical to the old ones. Use the existing sleep scale and confirm the smiling sleep still fits the bed/cuddle. New outlines, proportions and side angles are close rather than exact; check at both phone sizes. The source previews were inspected on light pink, all files are RGBA at the sizes above. No in-game testing by Astra.
