# Visitor pose kit — Tier 1, Round 3 (Astra, 21 Dec 2026)

Owner approved Round 3. Finishes the **54 standard pose sources** for Pomni, Jax and SMG4 (18 per visitor across three rounds; SMG4's separate Round 1 extras remain). Three native transparent 1254×1254 RGBA PNGs, 3 columns × 2 rows, nominal 418×627 px cells, same character design as Rounds 1–2. Source-only; no game code/manifest changes.

## Files and positions

- `pomni_poses_r3.png` — 1254×1254 RGBA, Pomni solo.
- `jax_poses_r3.png` — 1254×1254 RGBA, Jax solo.
- `smg4_poses_r3.png` — 1254×1254 RGBA, SMG4 solo.

| Cell | Standard moment | Pomni | Jax | SMG4 |
| --- | --- | --- | --- | --- |
| R1C1 | crouch and pet Lara | kneels and reaches out gently, looking down | kneels and pets with a secretly fond grin | kneels, cheerful, reaching down |
| R1C2 | sit and rest | quiet cross-legged sit | relaxed seated pose, one knee raised | content cross-legged sit |
| R1C3 | sleepy | tired standing yawn | lazy yawn with one drooping ear | overworked filmmaker's sleepy yawn |
| R2C1 | farewell | shy backward wave, stepping away | jaunty goodbye/peace sign, stepping away | cap-tip goodbye, stepping away |
| R2C2 | signature 1 | characteristic spiral-eyed panic | sly wide prank grin, hands behind back | low-angle film-camera pose |
| R2C3 | signature 2 | happy theatrical jester bow | mischievous treat-jar swap | focused laptop editing |

Signature 2 choices are original visual interpretations of Claude's character sheets. The bow is a general circus gesture, not a bespoke heart scene. SMG4’s low-angle pose is an alternative to the Round 1 standing filming pose; his focused laptop pose is distinct from the startled meeting pose. No new items, quests, mechanics or rewards are implied.

## For Claude — processing

- Extract six cells from each sheet, preserving the existing visitor proportions. Use standing reference from Rounds 1/2 for physical scale (~315 px tall; SMG4 about 1.7× Lara); retain naturally lower sit/crouch silhouettes on an identical foot/seat baseline. **Do not stretch or scale shorter seated figures to standing height.**
- Petting sprite depicts reaching toward an implied puppy. Lara is deliberately **not baked in**, so Claude can place the real Lara at the hand in a future interaction. Pomni and Jax reach screen-right; SMG4 reaches screen-left. Keep sitting sprites independent of any furniture or background.
- Check alpha/waterline for stray pixels and remove coloured fringe especially Jax's ears/glove edges and Pomni outlines. The two tiny accent marks near Jax's upper lifted jar can be retained as part of the pose or cleaned with the alpha specks; do not capture neighbouring sprites.
- Preserve the existing moment naming, mapping and fallback conventions. Preview all three sets at phone size after integration. The source art is not yet a playable-game test.

Rounds 1 and 2 are in `assets/incoming/visitor_poses_round1/` and `assets/incoming/visitor_poses_round2/`. Tier 2 gap-fills, additional dialogue heads, heart scenes and card-duel poses remain separate future art tasks. No other visitor art changed.
