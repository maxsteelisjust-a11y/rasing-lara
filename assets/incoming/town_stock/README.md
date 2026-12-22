# Town Batch D — owner-approved shop stock (22 Dec 2026)

All 23 individual lossless WebP source sprites are transparent and wordless, matching the original Raising Lara town and Lara art. No slicing needed. The owner approved four review sheets, including live-looking previews composited directly on the three existing Lara pose images (not new Lara drawings).

## Wearables (15)

The 13 shop clothes are `berry_clip`, `cream_bandana`, `bell_ribbon`, `daisy_crown`, `moon_beret`, `star_scarf`, `heart_glasses`, `rain_hood`, `lace_flower_headband`, `pearl_collar`, `moonlight_veil`, `aurora_bow`, `golden_bell_crown`. Special: `premium_bow`, `bakers_cap`. All have .webp extension. The owner explicitly replaced **Lace bonnet** with the **Lace flower headband** (same intended shop slot/price); no bonnet file. The golden bell crown is a headpiece.

**Important fitting decision:** Lara's pink neck bow + moon are baked into her poses. The six neck pieces below have broad, fully opaque fronts to cover it. Use neck-front overlay, no rear band; start with `cut: 0` rather than the old collar default. Head pieces sit above her eyes between the ears; do not mask her original ear bows. Glasses go on forehead, not over eyes. Hood and veil are open-front head pieces (not full face frames). Premium Bow is a cream neck bow with a tiny wordless TV-face emblem. All clothes are wholesome puppy accessories.

### Fitting reference (tested in static composites, not game runtime)

The actual `assets/lara/idle.webp` is 297×296, `happy.webp` 295×289, `walk.webp` 344×267. Below are approximate **visible sprite** top-left `(x,y,width)` placements in those respective pose-image pixels. Preserve image aspect ratio. Negative y sits above the pose canvas; allow this in the runtime accessory layer. Files have 3 px of transparent padding around the cutouts, so compensate when using full file bounds. Translate these preview values into the existing fit/ox/oy/dx/dy/anchor system; refine other poses in `tools/rig.html` and keep the base bow covered. Not a game-data patch.

| Asset | Slot | Idle (x,y,w) | Happy (x,y,w) | Walk (x,y,w) |
|---|---|---|---|---|
| berry_clip | head | 130,23,55 | 120,17,52 | 224,12,48 |
| cream_bandana | neck | 111,164,128 | 99,151,128 | 190,140,105 |
| bell_ribbon | neck | 118,163,116 | 99,151,128 | 190,140,105 |
| daisy_crown | head | 114,-7,122 | 97,-5,109 | 207,-8,91 |
| moon_beret | head | 119,-22,115 | 99,-23,105 | 205,-21,96 |
| star_scarf | neck | 113,163,126 | 99,151,128 | 190,140,105 |
| heart_glasses | head | 116,30,116 | 106,26,94 | 215,24,78 |
| rain_hood | head | 115,-17,132 | 101,-16,101 | 210,-15,92 |
| lace_flower_headband | head | 115,-6,122 | 100,-7,104 | 210,-6,92 |
| pearl_collar | neck | 111,163,128 | 99,151,128 | 190,140,105 |
| moonlight_veil | head | 116,-8,126 | 98,-7,106 | 207,-7,96 |
| aurora_bow | neck | 115,163,120 | 99,151,122 | 190,140,105 |
| golden_bell_crown | head | 118,-16,116 | 100,-14,105 | 208,-15,92 |
| premium_bow | neck | 118,163,116 | 99,151,122 | 190,140,105 |
| bakers_cap | head | 116,-26,122 | 99,-23,108 | 208,-25,94 |

## Toys (4)
- `toy_croissant_squeaker.webp` (206×144): small croissant rubber squeaker.
- `toy_ramen_tug_noodle.webp` (206×109): wavy knotted rope.
- `toy_pizza_frisbee.webp` (206×142): molded pizza flying disc.
- `toy_honking_goose.webp` (206×206): soft squeaky goose toy, distinct from the visitor goose.
Match existing ~200 px toy art scale, then tune Lara's carry/tug anchors in code.

## Home pieces (3)
- `noodle_bowl.webp` (246×159): empty pastel ceramic dog bowl with noodle motif. Match existing bowl scale.
- `bakery_wall_art.webp` (312×316): hanging bakery window picture, match wall decoration scale.
- `bread_loaf_bed.webp` (514×426): plush loaf bed with clear cream mattress, similar size to cloud bed. Tune resting/ground anchor.

## Card picture (1)
- `goose_attack.webp` (512×512): the grumpy honking goose in a playful dramatic action pose, transparent outside the figure and motion accents. Card frame/title are runtime. Use as the Goose Attack Move illustration.

## Handoff
23 separate sprites; visually checked on pale pink, verified alpha and dimensions; low-alpha edge haze cleaned. Fit previews tested on idle, happy, walk but actual game rig and other poses are not tested. No active art or game code changed. Claude: process into the right groups, register via manifest generator, line up all pose anchors, and test 360×820 first, then 412×880. Keep new content off until the owner approves enabling it.
