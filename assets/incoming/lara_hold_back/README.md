# Lara, holding back (Gemini, approved by the owner 26 Dec 2026)
One new pose, `lara/hold_back`: she looks sideways at a biscuit and will not take it. Background is cut out already, 760 x 793.
**Use: only Vox's biscuit scene** (`vox_no_biscuit`, data/questTwists.js), while she is held and the biscuit comes closer. Nowhere else.
- Make her outline a little thicker, like `lara/idle` (about 1 px at game size), check the edge for green.
- Eyes look to HER left (right in the picture): the biscuit comes from that side, else flip her.
- Anchors and chin line for accessories (data/lara.js, laraChin), `make_bare.py`, `check_fit.py`, manifest. Same height as `idle`.
