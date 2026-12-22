# Room layout guide for new backgrounds (director plan, 21 Dec 2026)
For Astra (art) and Code (placing things). Size and safe area come from ART_GUIDE.md ("Screen size for new backgrounds"): 1080x2400 portrait, day and night, important things in the central 1080x1920.
Template to attach when making a room: `docs/reference/room_layout_template_1080x2400.png` (guide only, never paint the boxes).

## Paint it in the background, or make it separate?
- **Paint into the background (scenery that never changes):** walls, trees, fences, the arch or doorway FRAME of every exit, the path that leads to it, fountains, rugs painted into the floor, light and shadow, sky.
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

## Room feel benchmark: the bedroom (owner, 22 Dec 2026)
The owner loves the portrait bedroom. Match it in every room and place:
- **Roomy:** things sit around the walls and corners, the middle stays open for Lara.
- **Framed edges:** flowers and leaves round the perimeter and lower corners.
- **A window with a view** that sets the mood (and changes day/night).
- **Plants** in pots and on shelves.
- **Soft floor:** warm planks or grass with a big soft rug or patch.
- **Warm light:** a lamp or lanterns with a gentle glow.
This wins over "add more furniture": if dressing a room makes it feel crowded, use less.
