# Duel art — C4, C7, C6 and C5
Source art staged by Astra, 22 Dec 2026. All art is Light Lara pastel, warm evening light, no card slots or title lettering. No game code or manifest changes. C4, revised C7 and C6 were approved by the owner; C5 was shown as the final batch.

## Table mats (C4 and C7)
Each file is an opaque 1080 × 2400 WebP, full-bleed portrait, same layout. Set the quilt as the default. Keep game-drawn lanes/cards/UI on top; the central area is deliberately calm.
| File | Use |
| --- | --- |
| `table_pillow_quilt.webp` | Default moonlight pillow fight / quilt sleepover |
| `table_blossom_courtyard.webp` | Jujutsu Kaisen — blossom courtyard, blue/red lanterns, curled white/black Divine Dogs, blindfold, Panda, rice balls and paper seals |
| `table_hotel_lounge.webp` | Hazbin — cosy hotel, vintage radio/mic, TV, rubber duck, hotel key, pig plush |
| `table_circus_playroom.webp` | Digital Circus — big-top playroom, jester hat, bunny plush, chess king, ribbons/masks, top hat and toys |
| `table_edit_studio.webp` | SMG4 — bedroom edit studio, blue cap, duck, goggles/beanie, controller, filming gear |

## Move and Gift card illustrations (C6)
Each is a standalone 512 × 512 opaque WebP. No card frame or text is baked in.
| File | Card |
| --- | --- |
| `art_warm_cuddle.webp` | Warm Cuddle (Move) |
| `art_tickle_time.webp` | Tickle Time (Move) |
| `art_wishing_star.webp` | Wishing Star (Move) |
| `art_jingle_bell.webp` | Jingle Bell (Gift) |
| `art_golden_collar.webp` | Golden Collar (Gift) |

## Duel UI icons (C5)
`sheet_duel_icons.png` is a transparent RGBA PNG, 1024 × 768. 4 columns × 3 rows, 256 × 256 cells; no background or grid lines. Slice at exact multiples of 256 pixels. Retain the per-cell padding and alpha. Sleepy uses the requested symbolic Zs; no titles or labels.
| Row | Column 1 (x=0) | Column 2 (x=256) | Column 3 (x=512) | Column 4 (x=768) |
| --- | --- | --- | --- | --- |
| 1 (y=0) | Power (pillow) | Heart | Star full | Star empty |
| 2 (y=256) | Moon Energy | Hint (firefly lantern) | Scoot (arrows) | Bedtime |
| 3 (y=512) | Sleepy | Zoomies | Fluffy | Pillow-bop burst |

Cuddle already exists; reuse it. All cut lines checked fully transparent. Claude to copy/process into the final asset groups, regenerate the manifest using the repo tool, and integrate the art using the existing code/content plan. No active card switches changed by Astra.
