# Playtest 2: what the owner found (26 Dec 2026)
## 1. Lara starts with an accessory on
A new game puts `collar12` round her neck (`wear.neck` in core/state.js). **A new game starts with nothing on:** only her painted bow. The starter pieces stay in the wardrobe. Old saves keep what she wears. Look at whatever counts on a worn collar (tests, hints, first ten minutes, the love letter, neck pictures).

## 2. Her blink looks broken
`actors/laraBlink.js` lays two pale discs over her open eyes (idle only). They are too small and the right one sits too low, so her upper lashes and half an iris stay visible, with a second lash line under them.
Her open eyes in `lara/idle`, lashes included (shares of the picture): left x 0.357 to 0.533, y 0.350 to 0.497; right x 0.660 to 0.825, y 0.312 to 0.462. She tilts her head: the right eye is higher.
**Wanted:** a real blink. The whole eye with its lashes disappears under a patch in her own fur colours (taken from around the eye, no pale disc, like `make_bare.py` does for the bow), and one thick soft plum line in the colour and thickness of her lashes, curved down, with a small flick at the outer corner, tilted with her head. Two steps: half shut, shut; about 150 ms in all. As small pictures made once, not drawn over with a gradient. Brows, cheeks and nose stay as they are.
The other seated or standing poses with open eyes that stay on screen for long (`look`, `tilt`, `settle` …) get the same if it is easy; a pose without a good blink does not blink.
**Check** at 4 x size: open, half, shut, for each pose, flipped too, by day and at night, with something on her head.

## 3. NOT TO BE BUILT: three weak special cards (looked at 26 Dec 2026)
**The owner decided: the balancing is fine, everything stays as it is.** Kept only as a note, in case it is wanted one day.
Measured with 158,000 battles of random decks, plus `test_duel`. Nothing is broken and nothing is far too strong (best: Moon Sprite, Jax, Gojo, all Legendary). But three of the most special cards were among the very weakest. **Only these three change; no friend plays them, so the fair battles stay nearly as they are.** The words on the card are part of the change:
| Card | Now | New |
|---|---|---|
| Daddy’s Got You | 5 ★, heal 4 to all | **4 ★**, "Heal 4 to Lara and every friend you have. Each friend gets +1 Power and +1 Heart." |
| Goose Attack | 4 ★, stun all, draw 1 | **3 ★**, "HONK. Every enemy friend is Stunned and loses 1 Power. Draw 1." |
| Wishing Star | 4 ★, draw 3 | **2 ★**, "Draw 2. The next friend you play costs 2 less." |

All three use effects the engine has (`heal`, `boost` on allFriends, `sleepy`, `weaken`, `draw`, `ticket`), so saves and decks are safe. Auto-fill's `size()` reads cost: check that it still values them sensibly.
**The player is meant to win most battles (owner, 26 Dec 2026). No opponent gets stronger because of this change,** no extra Hearts, no better decks. The goals in `test_duel` move instead, for the ordinary player: Clever 60 to 75%, Tricky 55 to 70%, Friend’s rules 55 to 72%, a whole Card Cup rank 35 to 50%. Below the lower number a friend is made easier; above the upper one is only a note, not a failure. Correct the goals in docs/CARDS.md and docs/POLISH_PLAN.md too. If somebody has already been given more Hearts for this step, take them back. **Don’t touch the ordinary cards:** changing Kinger, Vaggie, Charlie or Ragatha was tried and made friends unfair, because they play them too.
Check: `test_duel`, `test_cards`, `test_battle_screen`, content check, the three texts on the card at 360, their moments (`cardMoments`) still fit, docs/CARDS.md.
