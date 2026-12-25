# 26 icons instead of emoji (Gemini, for the owner, 26 Dec 2026)
256 x 256, transparent, same style as `ui/icon_*`. For step P6.
**Buttons** (→ `ui/icon_<name>`): `sit come jump dig track` = the five lessons (data/skills.js, training cards, Skills page, cups where the emoji stands) · `guide` = the 🧭 button · `shops acts` = docks (data/zoneDocks.js). **`icon_potty` is not used: Potty keeps the sign it has, in the dock and in the Care menu (owner).**
**Places** (→ `ui/place_<name>`, Map cards and place names): bedroom (her cosy cage), lounge, kitchen, bathroom, park, town, bridge = Willow Bridge, lane = Lantern Lane, bakery, noodle = Noodle Bar, academy, burrow, studio = Lara Live, editbay, mountain = the Grinch's ledge, circus = Tent Gate, stage. The Grinch's den keeps its emoji (it has no card of its own on the Map).
- A picture where there is one, the emoji stays only as the stand-in and inside running text (messages, hints).
- Small files (WebP, at most 192 px), asked for with `ensure()`, memory as before. Faces and the nose on the Map cards must not cover the picture.
- Check `place_bedroom` (between the bars), `place_lane` and `place_noodle` (steam) for green at the edges.

**The Care menu too (owner, 26 Dec 2026)**, everywhere `data/careMenu.js` shows an icon (Care sheet, the buttons on the needs card). All pictures are there:
Cook a meal = `place_kitchen` (the pot) · Snacks & drinks = `ui/icon_pantry` · Bath = `ui/icon_bath` · Brush her fur = `ui/icon_brush` · To bed = `place_bedroom` (her cosy cage) · Toys = `ui/icon_play`.
**Only the weak ones (owner):** what is a plain emoji button in the places named here gets a picture. Icons that are painted already stay as they are, and so do layout, words and the small signs of her needs (🍖 💧 ⚡ …).
