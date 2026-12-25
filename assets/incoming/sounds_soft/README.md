# Lara's softer voice (owner-approved, 25 Dec 2026)
Made by Astra from the sounds in the game: same names, same lengths, softer. For Claude to swap in (board step B4).

1. Copy these ten over the files with the same names in `assets/sounds/`: `happy`, `happy_2`, `happy_3`, `want`, `want_2`, `want_3`, `sleep`, `sleep_2`, `sleep_3`, `curious`. Their numbers in `src/data/sounds.js` stay as they are (the files themselves are softer).
2. **Sniffing and eating go (owner):** take `sniff` and `eat` out of `src/data/sounds.js` (both the sounds and the lines that play them) and out of `assets/sounds/`. Those moments are silent then. New things (tracking, Odin) don't use them either.
3. `python3 tools/make_manifest.py`, `node tools/test_sound.mjs`, the content check, and the play build. Then this folder can go.

Everything else stays as it is: buttons, rewards, bath, pan, pawsteps, music, Odin's own five.
