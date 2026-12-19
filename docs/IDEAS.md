# Idea pool
Anyone can add an idea. The owner decides. Yes → moves into DESIGN.md + BOARD.md. No → "Parked".
Format:
```
### Idea title · proposed by Name · date
What: one or two lines.  Why it's fun: one line.  Cost: small / medium / big.
Comments: - Name: +1 / concern …
Owner: (YES / NO / later)
```
Older idea list from the start of the project: DESIGN.md §16 (backlog).

## Waiting for the owner

### Day/night in-game notification motion · proposed by Astra · 2026-12-19
What: owner asked whether daytime vs night-time notifications could be animated without bloating the game. Use the same lavender popup WebP and existing sparkle FX both times. Day: cheerful short bounce and warm sparkles; night: slower gentle float/fade, cool lilac moonlight tint and a few soft twinkles. Read existing game clock phase, animate scale/position/opacity/tint in code (Phaser tweens or CSS transform/opacity), never make separate large sprite frames/GIFs/videos. Keep text readable, respect reduced motion, avoid persistent particles, cap concurrent effects, dispose tweens after fade; verify both phases on the 412×880 phone build. Why it's fun: notifications feel alive and match Lara's room mood. Cost: small; almost no extra art or download size.
Owner: pending confirmation


### Lara's diary page · proposed by Claude · 2026-12-19
What: at the end of each game day, a short diary entry in Lara's voice ("Daddy gave me a new collar!")
built from what happened. Lives in the Journal.  Why it's fun: makes care feel remembered.  Cost: small.
Owner:

### Photo mode · proposed by Claude · 2026-12-19
What: a camera button that hides the HUD, adds a cute frame + stickers, and saves a picture
(saving to the phone works in the APK).  Why it's fun: dress her up and keep the moment.  Cost: medium.
Owner:

### Outfit sets · proposed by Claude · 2026-12-19
What: matching sets (e.g. Moon set: Cloud Moon collar + Starlight charm + halo). Wearing a full set
gives a sparkle and a tiny mood bonus. Pure data in `src/data/accessories.js`.
Why it's fun: a reason to collect.  Cost: small.
Owner:

## Parked
(none yet)
