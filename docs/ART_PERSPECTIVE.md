# Raising Lara — Perspective for new backgrounds

Owner direction, 22 Dec 2026. Use this guide for **every new room or outdoor place**. It extends ART_GUIDE.md (appearance, palette, lighting and image format) and docs/ROOM_LAYOUT.md (exits, safe area and placement). For new backgrounds, the exact coordinates below supersede the older 375 px door example and the older advice to leave the whole width of the ground bare. Do not remake finished backgrounds just because these rules changed.

**Exception, the bedroom revamp:** keep the original bedroom's own angles and floor lines (docs/REFINE_PLAN.md §3).

**Reference:** [1080 × 2400 layout template](reference/art_perspective_1080x2400.png). Attach it as a guide with an existing matching room, a Lara pose and suitable prop art. The marks, numbers, house block and character positions in the template explain geometry; never paint them into the final background.

## 1. Composition and perspective

All measurements are in **source image pixels**, measured from the top left of a 1080 × 2400 portrait image, not in game units. Keep the day and night layouts identical.

- **Camera:** eye-level three-quarter view; horizon at **y = 950**. Light comes from the **top left**. Use gentle contact shadows and warm lanterns where appropriate.
- **Main buildings or features:** bring them toward the player so their ground-level **bases land at y = 1200–1300** (illustrated at y = 1250). Do not push them far into the background. A feature can be a house wall, shop front, gate, tent or other focal point.
- **Doorways:** **420–480 px tall** from ground threshold to top of opening, so visitors fit comfortably beside them. The template uses a 450 px door. Door frames can be painted; anything that opens, closes or moves is separate.
- **Walking lane:** keep **x = 300–780** clear of fixed or movable obstacles through the walkable middle ground. Paths continue to their exits without obstructions. Lara and visitors can stand and move in this lane.
- **Side scenery:** fill both sides of the middle ground, **y = 1150–2000**; the central walk lane stays clear. Build visual interest around the perimeter with flowers, greenery, stonework or room-appropriate scenery; don't leave a full-width bare expanse. **Side fill is small, tasteful details like lamps and lanterns, never large furniture** (owner, 22 Dec 2026).
- **Horizontal safe area:** all important pictures and features stay inside **x = 100–980**. Nonessential scenery can extend to the image edges. Retain the existing vertical safe area **y = 240–2160**; tappable items and their tap targets should sit in the tighter **y = 450–1950** range (see ROOM_LAYOUT.md). Keep them clear of the HUD, dock, visitors, exits and each other.
- **Bottom framing:** use flowers, leaves, a rug edge, small soft details or appropriate decorative framing at the sides of the lower image. Never leave the whole lower half as bare floor. The center must stay clear; outer 240 px top and bottom are decorative only and may be cropped.

## 2. Painted scenery vs separate sprites

Paint scenery that never changes into the background (architecture, fixed trees, fences, borders, arch frames, permanent path and ground texture). **Anything tappable, movable, changeable, light-state-dependent or replaceable is a separate transparent sprite**. Never bake Lara, a visitor, an exit arrow or a text label into the background. Stage separate sprite sources with clear filenames and a README with approximate ground anchors and scale relative to Lara.

Use the same soft painted, thin-outline world style and room-specific palette in ART_GUIDE.md. Light Lara only; the established burgundy and gold circus is its own approved palette, not a dark version of Lara.

## 3. Mandatory rough-layout approval, before painting

1. Read the brief and identify the intended exits, important features, fixed scenery and separate props.
2. Make a **rough 1080 × 2400 layout** based on the perspective template. Place an actual **Lara sprite and one actual visitor sprite** in it as temporary scale/placement references. Show the building or main feature, doorway size, clear lane, side scenery and bottom framing. Mark approximate floor anchors and scale as needed.
3. Show the layout to the owner and **wait for approval**. Revise any feedback before generating finished art. This is a separate approval from approval of the painted background.
4. Only after layout approval, paint the day and night background pair with the same geometry, including the agreed framing. Keep all interactive/movable sprites separate. No guide marks, words or characters in the painted pictures.
5. Show the finished place with Lara and one visitor, checking perspective and size, open exits, overlap and framing. Check the phone compositions (360×820 first, then 412×880). Stage approved sources in assets/incoming/ with a README. Code handles integration.

This guide is a composition contract, not a rigid house design; use scenery and architecture specific to each location.
