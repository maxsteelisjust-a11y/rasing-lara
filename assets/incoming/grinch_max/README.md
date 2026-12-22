# Grinch + Max — visitor source art (22 Dec 2026)

Owner approved this one art batch. Visual direction: the owner's choice of the live-action *How the Grinch Stole Christmas* movie, adapted into Light Lara's soft pastel/chibi pixel-painted look, with warm gold light. Everyday Grinch is an original cosy burgundy knit sweater, cream scarf, olive trousers and boots; his Santa outfit is for the event only. Max is a scruffy tan dog with floppy ears and cream muzzle and chest. No movie stills used as game art. Keep the existing character and Christmas story rules in the docs.

## Source files and grid order
All indexes below are row/column, 1-based, left to right. No text is baked into the images. These are source sheets, not manifest-ready sprites.

### `grinch_poses_1.png` — 1254 × 1254 RGBA, 3 columns × 2 rows
Nominal cells 418 × 627.
| Cell | Pose |
|---|---|
| R1C1 | idle — neutral standing |
| R1C2 | talk — expressive open hand |
| R1C3 | happy — smug grin |
| R2C1 | angry — arms crossed |
| R2C2 | laugh — hand to chin, chuckling |
| R2C3 | give_gift — holding a wrapped gift |

### `grinch_poses_2.png` — 1254 × 1254 RGBA, 3 × 2
Nominal cells 418 × 627.
| Cell | Pose |
|---|---|
| R1C1 | gift_liked — grudging happiness, pancakes |
| R1C2 | gift_disliked — scoff, jingle bell |
| R1C3 | sit_sulk — knees hugged |
| R2C1 | santa_sneak — sack over shoulder |
| R2C2 | santa_idle — lopsided Santa hat and coat |
| R2C3 | santa_give_gift — Santa outfit, wrapped gift |

Bottom row is Christmas scene only.

### `max_poses.png` — 1254 × 1254 RGBA, 3 × 2
Nominal cells 418 × 627.
| Cell | Pose |
|---|---|
| R1C1 | sit |
| R1C2 | happy_wag |
| R1C3 | sad_droop |
| R2C1 | head_tilt |
| R2C2 | trot_run |
| R2C3 | curled_asleep |

Max does not talk. Event antler sit is in the portrait atlas below.

### `dialogue_heads.png` — 1774 × 887 RGBA, 4 × 2
Extract each head to a transparent 128 × 128 icon, centred with padding. Nominal grid cuts x=0/443/887/1330/1774 and y=0/443/887.
| Cell | Head |
|---|---|
| R1C1 | Grinch neutral |
| R1C2 | Grinch happy |
| R1C3 | Grinch annoyed |
| R1C4 | Grinch surprised |
| R2C1 | Grinch soft smile |
| R2C2 | Max neutral |
| R2C3 | Max happy |
| R2C4 | Max sad |

### `portraits_duo_antlers.png` — 1254 × 1254 RGBA, 2 × 2
Nominal cells 627 × 627.
| Cell | Use |
|---|---|
| R1C1 | Grinch solo full-body Friends portrait |
| R1C2 | Max solo Friends portrait |
| R2C1 | Grinch and Max duo Friends picture |
| R2C2 | Max event sit — single crooked reindeer antler tied with a red ribbon |

### `legendary_cards.png` — 1774 × 887 RGB, 2 × 1
| Cell | Card art |
|---|---|
| Left 887 × 887 | Grinch (warm hearth, wrapped gift, golden sparkles) |
| Right 887 × 887 | Max (snowy lavender garden, lantern, golden sparkles) |

Extract the two halves separately and export each to 512 × 512. Artwork only; use existing Legendary frame/UI, no baked title or border.

## Claude processing notes
- Source images were created at full sheet size; final icons and card tiles should be cropped and exported at the requested 128/512 pixel sizes respectively.
- Clean up the generated alpha fringes and isolated specks outside the silhouettes on the transparent sheets; especially the red/yellow pixels around hair, hats, props and Max's tails. Some of Grinch's top-row hair reaches the top of the source; check the cutouts and add transparent padding. Preserve real scarf/fur edges. Max's bottom-middle running tail extends slightly left of the nominal x=418 cut; use a custom crop for that pose rather than clipping the tail. Check the Santa sack and all head silhouettes against cell boundaries.
- Keep a common ground line, feet/body registration and scale across the poses. Keep seated, sneaking and sleeping poses naturally shorter than standing. Match other visitors' runtime height for Grinch; Max should be visibly smaller, dog-sized (roughly Lara's size). Do not enlarge Max's body to fill the antler sprite; use the same body scale and paw baseline as the regular sit. Duo source is for a composed picture, not an independently scaled room rig.
- This is source staging only. No active art or manifest changed, and no phone integration test yet. Follow the board/character docs for implementation.
- Later heart-scene art and plushes are not included.
