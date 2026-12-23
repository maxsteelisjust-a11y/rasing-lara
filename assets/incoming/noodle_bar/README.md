# Noodle Bar and mixing bowl — owner approved 23 Dec 2026

Ten individual lossless WebP source pictures. The rough layout with Lara and Gojo, nine props, and finished warm-evening room were approved separately. No words or characters baked into the final art.

| File | Source size | Use |
|---|---:|---|
| `noodle_bar_evening.webp` | 1080×2400 | Noodle Bar interior, fixed evening light. |
| `mixing_bowl.webp` | 768×768 | Lilac rose/moon/bow mixing bowl, plain cream batter, no spoon; transparent. |
| `noodle_lantern_sign.webp` | 840×840 | Small hanging illuminated noodle-bowl pictogram, transparent; hang by chain ends. |
| `base_ramen.webp` | 724×724 | Plain ramen noodles in broth, no added toppings. |
| `base_spaghetti.webp` | 724×724 | Plain spaghetti on a plate, no sauce or toppings. |
| `base_pizza.webp` | 724×724 | Plain pizza crust, no sauce or toppings. |
| `topping_egg.webp` | 627×627 | Half boiled egg. |
| `topping_chicken.webp` | 627×627 | Chicken slices. |
| `topping_basil.webp` | 627×627 | Basil leaf cluster. |
| `topping_mushrooms.webp` | 627×627 | Mushroom slices. |

## For Claude
- Use `rooms/noodle_bar_evening` (or your zone naming) as the Noodle Bar's single evening picture. Bakery-style counter has a clean serving surface approximately y=1375–1545, almost level with the bakery; the decorated front reaches y≈1920. Open rear floor around y=1080–1370 and foreground floor below the counter. Back door arch roughly x=625–820, threshold y≈1080. The sign is a separate street sprite, not in the interior. Set taps and walking bounds to the actual new art; keep the serving surface clear of permanent props.
- Keep an open centre for orders and visitor placement. The artwork contains fixed side shelves, two steaming pots and lanterns, not additional interactive furniture. The approved mock placed actual Gojo behind the counter and Lara in the foreground; these are not in the source picture. Check phone layout at 360×820 first, then 412×880.
- Replace the temporary `ui/cook_bowl` with the spoon-free mixing bowl, preserving the existing stir target and spoon alignment. Match the wishlist's about 1.2× Lara's height wide. Trim transparent padding before runtime scaling as needed.
- Suggested order sprites: `items/noodle_base_<ramen|spaghetti|pizza>` and `items/noodle_topping_<egg|chicken|basil|mushrooms>`; trim to visible bounds and size like the bakery `bake_*` pieces. Each topping is separate, no food has a plate except the intended base. Align toppings over the food surface, not over the rim. Use the existing tray/bell where needed. Suggested street sign `scenery/noodle_lantern_sign`; small, chain top anchor.
- The room was painted at 819×1920, proportionally enlarged and lightly vertically cropped to 1080×2400 (no stretching). Sources preserve approved visible pixels through lossless WebP encoding; props have true alpha. Art only; not integrated or run in-game. No code or asset manifest changed.
