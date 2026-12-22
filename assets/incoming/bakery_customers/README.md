# Bakery customer poses — Town Batch C ordinary customers
Owner approved the waiting sheet on 22 Dec 2026. These replace the old ordinary bunny/hedgehog/duckling/fox customer request; existing visitor gating and separately planned goose/Pierrot event poses are not touched.

Three transparent RGBA PNG source atlases, **1344 × 672 each**, 4 columns × 2 rows, equal **336 × 336** cells:
- `sheet_customers_waiting.png` — waiting
- `sheet_customers_happy.png` — happy
- `sheet_customers_grumpy.png` — grumpy/disappointed

Identical cell order on all sheets:
| row / y | x=0 | x=336 | x=672 | x=1008 |
| --- | --- | --- | --- | --- |
| 1 / 0 | Yuji | Panda | Gangle | Kinger |
| 2 / 336 | Niffty | Husk | Luigi (leaf-cap gardener parody) | Tari |

Crop the 336 × 336 cells at exact coordinates. Each front-facing full-body sprite has transparent edges; visible heights roughly 287–322 px, akin to existing visitors (315 px). Preserve each character's size between poses and align feet to the same ground line. Original card illustrations supplied the visual designs, visitor art the plum outline; only tiny bakery accents were added. Character names above are source mapping, not rendered labels.

For Claude: process and connect the 24 poses to T2's ordinary-customer data. Keep game code and manifest untouched until integration; regenerate the manifest with the repo tool after copying art to final assets. Update the old ordinary-customer list in the plan/code to the owner's new roster. Separate goose/Pierrot art remains outstanding.
