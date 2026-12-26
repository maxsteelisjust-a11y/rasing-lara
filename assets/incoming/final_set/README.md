# The last art set — owner-approved (24 Dec 2026)

What to build with it: `docs/REFINE_PLAN.md` section 10 (park and burrow), section 6 (keepsakes).

| File | What | Where it goes |
|---|---|---|
| `mahito_burrow_day` / `_night` | Inside of Mahito's burrow, 1080x2400, layouts lined up | a new place, like the other friends' homes |
| `burrow_outside` | His front door in the park, 1369 wide, transparent | replaces `furniture/prank_burrow` |
| `training_ring` | One arranged training corner, 1439 wide, transparent | replaces the loose hurdle, cones and mat in the park |
| `keepsake_*` (8), IN THE GAME: `assets/items/` | gojo sweet box, mahito duck sock, vox framed TV, jax bitten spoon, pomni drawn door, smg4 taped video, pierrot pressed flower, grinch card (shared with Max); 256x256 | the little right shelf in the lounge, with tracking (not before) |
| `trophy_card_*` (4) | Card Cup trophies, 256x256, same names as today's | swap for `items/trophy_card_*` |
| `app_icon_lara`, `_background`, `_full` | Android icon in two layers, 1024x1024; the middle two thirds is what phones show | IN THE APP: `tools/make_app_icon.py` makes the layers from these files, so they stay here; `_full` may be the page icon |
| `preview_park` | A mock-up only, not game art | where the ring and burrow stand |

**Burrow inside, room units (720x1600):** way out = round tunnel on the left, x 0 to 125, y 455 to 785. Armchair x 150 to 530, y 430 to 810, seat about y 690. Flower lamp x 130 to 330, y 305 to 460. Shelf x 510 to 720: duck teapot y 425, sock bunny y 545, clock teddy y 680. Strings with moon, star, bunny x 270 to 640, y 60 to 330. The wall meets the floor about y 790. Corner cushions from about y 1300 down. Please check these on the picture.
**Park, room units:** ring 470 wide, middle x 243, bottom y 1125, so the mat's middle is about (238, 1050) and Lara sits on it. Burrow 248 wide, middle x 590, bottom y 850.
