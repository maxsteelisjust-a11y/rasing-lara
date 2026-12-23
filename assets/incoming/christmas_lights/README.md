# Christmas lounge string lights — Astra, 23 Dec 2026

**PROCESSED (Claude, 23 Dec 2026): in the game as `assets/scenery/christmas_string_lights.webp`. Hung lower than the mockup (room y 462, across the top of the window): higher up, the top bar and the camera hide it on a phone while Lara is at the front of the room.**

**OWNER APPROVED** the strand and its day/night lounge wall mockup.

- `christmas_string_lights.webp`: 864×75 pixels, transparent RGBA lossless WebP, one shallow drooping strand of miniature warm rose, cream and lilac fairy bulbs, gold-toned wire and small pink/lilac bows. Proportionally scaled from original painting, near-transparent stray haze cleared; bulb glow kept. No text, logos, characters, painted background or wall.
- Use as one noninteractive seasonal wall-decoration sprite, not a floor prop. No collision, tap area or depth scaling. Both day/night backgrounds have identical geometry and use this exact same sprite; the light looks soft in daylight and warm at night.
- The owner-approved mockup uses **source canvas top-left (x=108, y=382)** on the current 1080×2400 lounge background, at native 864×75 size. Bounds x108..972, y382..457; center (540,419.5). In 720×1600 room units (×2/3): top-left (72,254.7), size (576,50), center (360,279.7). Anchor to the upper wall beam just above the arched window, not the ceiling or window. Keep this relative position/size fixed to the background as camera moves.
- The mockup was made using the byte-matched current day and night lounge art from main (both 1080×2400), checked at 360×820 first, then 412×880. It clears the window, arches and furniture/floor area. Only the sprite is staged; mockup images and room assets are unchanged.
- Claude: integrate only if/when seasonal decor is shown; the original art has a soft glow already and does not need a large additional halo. No game code/manifest changed and no in-game test done.
