# Playtest 2: what the owner found (26 Dec 2026)
## 1. Lara starts with an accessory on
A new game puts `collar12` round her neck (`wear.neck` in core/state.js). **A new game starts with nothing on:** only her painted bow. The starter pieces stay in the wardrobe. Old saves keep what she wears. Look at whatever counts on a worn collar (tests, hints, first ten minutes, the love letter, neck pictures).

## 2. Her blink looks broken
`actors/laraBlink.js` lays two pale discs over her open eyes (idle only). They are too small and the right one sits too low, so her upper lashes and half an iris stay visible, with a second lash line under them.
Her open eyes in `lara/idle`, lashes included (shares of the picture): left x 0.357 to 0.533, y 0.350 to 0.497; right x 0.660 to 0.825, y 0.312 to 0.462. She tilts her head: the right eye is higher.
**Wanted:** a real blink. The whole eye with its lashes disappears under a patch in her own fur colours (taken from around the eye, no pale disc, like `make_bare.py` does for the bow), and one thick soft plum line in the colour and thickness of her lashes, curved down, with a small flick at the outer corner, tilted with her head. Two steps: half shut, shut; about 150 ms in all. As small pictures made once, not drawn over with a gradient. Brows, cheeks and nose stay as they are.
The other seated or standing poses with open eyes that stay on screen for long (`look`, `tilt`, `settle` …) get the same if it is easy; a pose without a good blink does not blink.
**Check** at 4 x size: open, half, shut, for each pose, flipped too, by day and at night, with something on her head.
