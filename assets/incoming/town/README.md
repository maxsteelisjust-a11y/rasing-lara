# Town street + bakery interior — owner selection (22 Dec 2026)

Four high-quality WebP sources, exactly **1080 × 2400**, day and night pairs. Art only; no labels are baked in.
**22 Dec 2026 (Claude, T1):** the street pair is in the game (`assets/rooms/town_day|night.webp`). **The bakery pair stays here for T2.**

- `town_street_day.webp`, `town_street_night.webp`: the owner's selected first exterior drawing, with pink bakery (left), lilac bow/clothes shop (middle), shuttered shop (right), and the original right-edge park path. Later layout experiments are deliberately excluded.
- `bakery_day.webp`, `bakery_night.webp`: original counter layout with three cosy pendant lamps instead of spotlights, a garden view through the window, and the open doorway showing the shopping street. Matching day/night layout.

**Approximate placement guide (art pixels, not room units):**
- Town: bakery door centre ~ (150, 925); bow-shop display centre ~ (600, 900); shuttered shop ~ (850, 900). The original bow-shop drawing has no separate obvious door; if that shop opens, add a clear runtime interaction marker. Park arch is near right edge; path reaches the cobbles at ~ (1000, 1120). Keep the clear plaza below the buildings walkable; roughly y 1140–1950. Check right-edge taps in the safe zone.
- Bakery: open street doorway centre ~ (745, 865), threshold ~ y 1080; counter top spans width at ~ y 1380–1540, counter front ends ~ y 1870. Shelf left, oven right, small table under the window. Keep open floor and counter clear; position service interaction relative to the painted counter, not on it. Window is scenery only.

The alternate town layouts and separate cart preview are not included in this owner-selected set. Please confirm placement and app integration on both phone sizes; art has not been tested in-game. Keep any new content off until approved per the repo's content rules.
