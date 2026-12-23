# Raising Lara — Art guide

Keeps every new image looking like it belongs in Lara's world. Used by the owner when
generating art with an image AI, and by Claude when processing art (assets/incoming/).

## The look
- **Cosy, soft, pastel, girly-magical.** Pinks, lilac, cream, warm gold. Roses, crescent moons,
  stars, bows, paw prints, lace, lanterns.
- **Home (bedroom, kitchen, bathroom, living, garden):** soft painted look, warm lantern light, gold trim.
- **Outside (park, town, trails):** may be crisper pixel art, but SAME palette, same moons/roses/bows,
  same warm lanterns at night. Outside should feel like the same storybook, not another game.
- No dark/gothic versions (Light Lara only). No bat wings; use angel wings, hearts, bows instead.

### Feedback and notification UI (owner-approved lavender theme)
- The owner's preferred popup is `assets/incoming/minigame_feedback/good_girl_hero.png`: pearly pale lavender, soft orchid/lilac satin bows, cream lace, pale pink roses, restrained champagne-gold moons and stars, legible violet lettering. Match that reference for all praise, result, notification and minigame UI art.
- Keep functional distinctions (rating hue, filled stars, medal ranks, heat-gauge zones) and natural ingredient colours. The room-specific palettes and existing furniture stay as approved; this is a feedback/UI art direction, not a global recolour of rooms or Lara.
- New lavender source atlases supersede the archived earlier pink feedback kit. Only process the new kit for the playable app.

## Palette (base colours)
| Role | Hex |
|---|---|
| Blush pink | #F7C6DC |
| Rose | #D9789F |
| Lilac | #C9B3F0 |
| Cream | #FFF7FB |
| Warm gold | #E8C27A |
| Plum (outlines, text) | #7A3B66 |
| Night indigo | #3A2C6E |
| Leaf green (plants only) | #8DBF7A |

## Characters vs. world (why Lara looked "bold")
Lara is drawn like a sticker: thick dark outline, bright colours. Rooms are softer, with no outline.
The rule from now on:
- **Only Lara (and visitors/characters)** get the thicker sticker-style plum outline. They move, so they
  may stand out a little.
- **All furniture and props, even interactive ones (den/cage-bed, bowls, toy basket, fridge, stove)**
  use the SAME thin, soft outline as the painted room: a slightly darker shade of the object's own colour,
  about 1px at room size, never dark plum, never thicker than the rug/shelves/wardrobe in the room.
  Owner feedback (Dec 2026): the den's outline looked heavier than the shelf, rug and paw cushion. It must
  look like it was painted in the same session as them. Interactivity is shown by a tiny sparkle or a
  gentle bounce on tap, never by a heavier outline.
- **Backgrounds** stay soft. In game, Lara and props get the room's light tint, a soft contact shadow,
  and a slight warm rim light, so she sits in the room instead of floating on top.

## Making new art with an image AI (owner's recipe)
1. **Always attach references:** the Lara pose sheet + one room + one prop sheet from this project.
2. **Paste this style block** at the start of every prompt:
   > Cute cozy pastel game asset in the exact style of the attached references. Soft pink, lilac,
   > cream and warm gold palette, crescent moons, roses, bows, paw prints. Thin soft plum outline,
   > gentle shading, light from the top-left. Three-quarter front view matching the room perspective.
   > No dark or gothic version.
3. **Props/items:** "a sheet of N separate items in a grid with lots of space between them, on a plain
   flat white background, no shadows on the background, no text". One kind of thing per sheet.
4. **Rooms/places:** 1080 x 2400 portrait, big furniture painted in, middle of the floor open for the characters. A **day**
   and a **night** version of the same drawing ("same image, now at night with lanterns lit"). Example: `assets/rooms/lounge_day.webp`.
5. **Size check:** ask for items "sized relative to the puppy in the reference".
6. Upload results to `assets/incoming/` (GitHub › Add file › Upload files) or attach them in the
   planning chat. Then tell a Code session: "process the art inbox".

## Processing rules (Claude)
Slice → remove background → trim → resize to scale with Lara → apply the plum outline +
colour-match to the palette if needed → webp → name `group/thing_variant` → manifest.js →
delete the source from incoming/. Report anything that couldn't be made to fit.

## Screen size for new backgrounds (owner decision, 21 Dec 2026)
**For every new place, use [docs/ART_PERSPECTIVE.md](docs/ART_PERSPECTIVE.md) and its measured 1080×2400 template. Show the rough layout with Lara and one visitor and get owner approval before painting.** The new perspective guide takes precedence over older square-room and door-size examples.

Phones are tall: the owner's Samsung is about 19.5:9, the player's Blackview Wave 10 (the main phone) is 20.5:9 (720x1640 screen). A 9:16 image leaves empty bands on both.
- Layout, exits and what is painted versus separate: `docs/ROOM_LAYOUT.md` (+ template image in docs/reference). New room and zone backgrounds: **1080 x 2400**, portrait, one day and one night version. Keep one visual style per room (same as before).
- **Safe area:** everything that matters (doors, gates, furniture slots, paths, props, characters' floor) stays inside the middle **1080 x 1920**. The top and bottom 240 px are only sky, ceiling, grass or shadow that can be cropped on some phones.
- No text and no important detail in the outer 240 px bands. Never stretch art to fit.
- The game scales by width; a 1080-wide image is already sharper than these screens need, so do not go bigger.
