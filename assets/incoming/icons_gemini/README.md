# 26 icons instead of emoji (Gemini, for the owner, 26 Dec 2026)
256 x 256, transparent, same style as `ui/icon_*`. For step P6.
**Buttons** (→ `ui/icon_<name>`): `sit come jump dig track` = the five lessons (data/skills.js, training cards, Skills page, cups where the emoji stands) · `guide` = the 🧭 button · `potty shops acts` = docks (data/zoneDocks.js), potty in the Care menu too.
**Places** (→ `ui/place_<name>`, Map cards and place names): bedroom (her cosy cage), lounge, kitchen, bathroom, park, town, bridge = Willow Bridge, lane = Lantern Lane, bakery, noodle = Noodle Bar, academy, burrow, studio = Lara Live, editbay, mountain = the Grinch's ledge, circus = Tent Gate, stage. The Grinch's den keeps its emoji (it has no card of its own on the Map).
- A picture where there is one, the emoji stays only as the stand-in and inside running text (messages, hints).
- Small files (WebP, at most 192 px), asked for with `ensure()`, memory as before. Faces and the nose on the Map cards must not cover the picture.
- Check `place_bedroom` (between the bars), `place_lane` and `place_noodle` (steam) for green at the edges.
