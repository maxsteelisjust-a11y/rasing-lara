# Room layout guide for new backgrounds (director plan, 21 Dec 2026)
For Astra (art) and Code (placing things). Size and safe area come from ART_GUIDE.md ("Screen size for new backgrounds"): 1080x2400 portrait, day and night, important things in the central 1080x1920.
For all new backgrounds, use [ART_PERSPECTIVE.md](ART_PERSPECTIVE.md) and `docs/reference/art_perspective_1080x2400.png` (guide only, never paint the boxes). Its exact door sizes, feature bases, walking lane, side scenery bands and approval workflow supersede the older examples below. Rough layout with Lara and one visitor needs owner approval before painting.

## Paint it in the background, or make it separate?
- **Paint into the background (scenery that never changes):** walls, trees, fences, the arch or doorway FRAME of every exit, the path that leads to it, fountains, rugs painted into the floor, light and shadow, sky.
- **Big furniture may be painted in when the owner approves it** (the lounge, 23 Dec 2026: sofa, TV, fireplace, shelves, frames, binder). Code gives each a tap box (`painted` in `data/rooms.js`, played by `scenes/roomPainted.js`) and draws only what changes on top: the TV picture, trophies, photos. Astra's README lists the spots in pixels.
- **Separate sprite (anything that can change, move, open or be swapped):** furniture in slots (Decorate), doors and gates that open, close or lock, lanterns and lamps that glow, dig spots, training kit, signs and labels, visitors, Lara.
- **Gate or door that can be locked (like the Meadow gate):** paint the open archway and the path continuing out. The closed or locked gate leaf is a separate small sprite drawn over the opening and removed when unlocked. Do not paint a closed gate into the background.
- **Exit marker:** never baked in. Code draws the soft glowing arrow, label and tap area from data.

## Layout rules (so every room feels like the same world)
- Same camera in every room: eye level, three-quarter view, light from the top left. Horizon about 40% down (y about 950) in every room so Lara's size looks right everywhere.
- One clear, flat walkable floor band (about y 1000 to 1950) with no props painted on it, so furniture and visitors can stand anywhere.
- Keep taps, exits and anything important between y 450 and y 1950: the top bar and dock cover the rest on phones (the Wave 10 shows the whole 2400 height, 9:16 phones show only y 240 to 2160).
- Extra sky above and extra floor below are just decoration: simple, no detail that matters.
- **Exits** (a visible cue for each): left or right edge = a path or opening leaving the picture, big enough for a thumb; forward = a gate, door or arch on the back wall; home or back = bottom centre, always the same place. Same exit positions across rooms build muscle memory.
- Day and night are the same drawing with different light (lanterns lit at night).
- Wide scenery may continue past the edges, but keep the picture a single screen. No scrolling rooms for now.

## How a new place gets made
1. Director writes a short room brief: what the place is, which exits (where they lead), which furniture slots or kit, mood, props that must be separate sprites.
2. Astra paints day and night from the template and the brief, and stages them with a README (exits and slots described in words, with approximate pixel positions).
3. Owner approves ("good" or "fix X").
4. Code processes the art, then adds the zone as data (floor, depth, slots, exits, entries). Transitions stay as they are: fade between different places (`entries`), slide between neighbouring house rooms.

## Lara's size in a room (measured by Code, 22 Dec 2026)
Room units = art pixels × 2/3 (the 1080x2400 picture is 720 x 1600). Lara is 216 units tall at the front of the floor (art ≈ 324 px) and about 119 units at the back (0.55, art ≈ 178 px); the floor band runs about y 760–1340 units (art 1140–2010 px). Keep doors about 2× her back height (≈250 units, art 375 px) and the lawn / floor free of detail so she and the furniture read clearly. Furniture is sized as a share of her height at its spot.

## Safe zone (owner, 22 Dec 2026; checked automatically)
Phone view at the default zoom (85%, the park 95%) shows about 612 of the room's 720 units across (54..666 with the camera centred; the camera also starts on Lara at home, so both positions count). Rules for every tappable thing:
1. **Fully on screen.** Every standing piece, carpet with a tap, exit sign, dig spot and visitor sits inside the screen with the camera centred and with it on Lara at home (8 units of air at the edge). Edge signs (Town, Kitchen…) slide in from the screen edge on their own; a painted doorway only needs its middle on screen.
2. **Nothing tappable overlaps anything tappable**, tap areas included (a sign's tap area is 132x96, a doorway's is its door plus 36). That covers props with a tap, exit signs (swept over every camera position, because they ride the screen edge), dig spots (any of them can appear at any time), visitors (a friend with a spot of their own; in the park and in town they walk about and only stop where nothing is, `systems/strollPlan.js`). Also: a sign or a dig crack never sits on a standing piece or on scenery, and a visitor never stands inside a piece (hold = Decorate). Least gap 4 units. A plain carpet lies under everything and is exempt. A loose piece may stand in front of a painted one if at least half of the painted one's tap box stays free (the tree by the fireplace).
3. **Clear of the top bar and the dock** when Lara stands beside the thing (the camera follows her, so a thing near the top of a room is only a problem when the camera stops against the room's top or bottom). The bar covers the top 70 and the dock the bottom 84 CSS px on 360x820 and 412x880.
4. **Every Decorate option fits too**: each piece that can go into a slot is tried in turn. Make a piece smaller (`size` in data/furniture.js) or move the slot; never leave an option that covers a sign.
How it is tested: `core/layout.js` repeats the scene sizing in plain numbers (numbers in `data/roomFit.js` `SAFE`; visitors are measured at the biggest "Visitor size" setting; it must be changed together with roomProps / roomExits / digSpots / visitors) and `node tools/check_content.mjs` fails with a plain sentence for each break. `tools/make_manifest.py` stores each picture's visible box (`ink`) so the check measures the real picture. When you move or add a slot, sign, dig spot or visitor spot, run the checker; it is also the quickest way to find a free spot (a throw-away search script can move things until the problem list is empty).

## Room feel benchmark: the bedroom (owner, 22 Dec 2026)
The owner loves the portrait bedroom. Match it in every room and place:
- **Roomy:** things sit around the walls and corners, the middle stays open for Lara.
- **Framed edges:** flowers and leaves round the perimeter and lower corners.
- **A window with a view** that sets the mood (and changes day/night).
- **Plants** in pots and on shelves.
- **Soft floor:** warm planks or grass with a big soft rug or patch.
- **Warm light:** a lamp or lanterns with a gentle glow.
This wins over "add more furniture": if dressing a room makes it feel crowded, use less.

## Outdoor places: depth and fill (owner, 22 Dec 2026)
Every new place must feel full and close, not a wide empty floor. Numbers are room units (`data/zones.js`).
- **Far is small, not tiny:** `depth.topScale` 0.65 to 0.7, the front about 1. A far visitor stays easy to read.
- **Camera close:** `wider` 0.05 at most.
- **Side fill is small, tasteful details** like lamps and lanterns, **never large furniture** (owner, 22 Dec 2026: the fountain, café set, bench, audience seats, popcorn cart and string-light post were taken out).
- **Fill in layers:** a few `scenery` props down both sides, from the back of the floor to the front, tall ones (lamps, booths) further back, low ones (tubs, barrels) further forward. Fewer is better than crowded. A few passers-by (`STROLL`, data/townsfolk.js) where a place is public.
- **Keep the middle open:** x 200 to 520 stays free for walking, visitors and scenes, from the doors to the bottom.
- **Never in front:** a prop may stand behind a visitor, a doorway, a shop window or a lost thing, never in front of it (the checker says so). No prop on an exit sign.
- **Then play every scene there** at 360x820: nobody stands on anybody, and nothing high up is cut off (use a `look` step).
