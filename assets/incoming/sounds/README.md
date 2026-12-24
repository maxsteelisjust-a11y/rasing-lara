# Sounds for Raising Lara (24 Dec 2026)
**In the game since 24 Dec 2026:** the files are in `assets/sounds/`, the table below lives on in `src/data/sounds.js`.
Made by code for this game, no samples from anybody else, so no credits are needed. OGG, mono, 44.1 kHz, about 0.4 MB together. The two tunes loop without a gap: play them as decoded buffers with `loop`, not as an `<audio>` tag.

| File | When it plays | Loudness (1 = as it is) |
|---|---|---|
| `tap` | any button | 0.7 |
| `open` | a sheet, the Journal, a page opens | 0.8 |
| `paws` | she changes room or place | 0.9 |
| `coin` | coins come in (once per pay-out) | 0.8 |
| `heart` | a friend's new heart, a cookie-jar kind of nice moment | 0.9 |
| `perfect` | Perfect! in a minigame | 0.8 |
| `miss` | a miss in a minigame | 0.7 |
| `stars` | the result card, a cup won, a level gained | 0.9 |
| `card` | a card is played, drawn or turned | 0.8 |
| `sizzle` | the pan on the stove, cooking steps with heat | 0.7 |
| `bubbles` | bath, foam, popping a bubble | 0.8 |
| `splash` | sink, tub, rinsing, wet paws | 0.8 |
| `sniff` | she sniffs, a scent, before a dig | 0.8 |
| `eat` | she eats or drinks | 0.8 |
| `curious` | she tilts her head, looks, "…?" | 0.9 |
| `happy` | happy, petted, praised, her "Woof!" | 0.9 |
| `want` | she asks for something, a low need (once, not again and again) | 0.8 |
| `sleep` | asleep, now and then, very soft | 0.6 |
| `music_day` / `music_night` | background, change over softly with the light | 0.5 |

**The owner approved all of them on 24 Dec 2026, in this softer version.** `happy`, `want` and `sleep` have three versions each (`happy`, `happy_2`, `happy_3`): pick one at random, never the same one twice in a row.

**Loudness:** the files are already soft, so stay close to the table and never above 1. If in doubt, quieter.

**Settings: two sliders, "Sound effects" and "Music"**, each 0 to 100 with a small speaker that switches it off and on. Effects start at 70, music at 50. The final volume = the table's number x the slider. They work at once while sliding, a soft tap sounds when the effects slider is let go, and both are remembered. At 0 nothing plays at all.
