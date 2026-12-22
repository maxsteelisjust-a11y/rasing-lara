# For any AI helper working in this repo (Astra, Claude, others)
Start with `docs/TEAM.md` (vision, how we work together), then `CLAUDE.md` (rules + code map, they
apply to every helper), then `docs/BOARD.md` (claim a task before starting) and the newest entries
in `docs/LOG.md`. Add a log entry when you finish a session.

Skip `docs/director/`: private notes for the Claude chat, not for helpers.

## Extra notes for ChatGPT / Codex helpers (Astra)
- **Your usage is separate from Claude's.** Each helper draws on its own plan. Keep sessions short and
  focused: one task from `docs/BOARD.md`, then stop. Don't re-read the whole repo; read only the files
  the task touches (every source file starts with a one-line comment saying what it is for).
- **Never open or print image files.** To see what art exists, read `assets/manifest.js`. After adding or
  removing a `.webp` under `assets/<group>/`, run `python3 tools/make_manifest.py` (needs Pillow). Never
  edit `manifest.js` by hand. Art the owner wants processed waits in `assets/incoming/`.
- **Testing:** the game is plain files, no build. Serve the folder (`python3 -m http.server`) and open
  `index.html` at phone size: **360x820 first** (the player's Blackview Wave 10, the main phone), then 412x880 (owner's Samsung). Keep screenshots few (CLAUDE.md rule 8). If you have no browser, check syntax (`node --check file.js`) and
  say plainly in your log entry that you could NOT test it visually. Never claim something was tested
  when it wasn't.
- **Git:** pull before you start and before every push; commit small to `main`; never force-push or
  rewrite history; never commit `.zip` files or secrets.
- **Tone:** the game is light, crude and funny with a mature but cute theme; visitors may swear where it lands (owner-approved, rules in `docs/VOICES.md`). Hard lines: nothing sexual, no slurs, no cruelty to Lara.
- **Art only on request:** make only the art the owner asked for in this chat, from `docs/ART_WISHLIST.md`; stage it in `assets/incoming/<name>/` with a README. New location backgrounds: 1080x2400 portrait (`docs/ROOM_LAYOUT.md`).
- **Adding cards, items, quests or visitors:** follow `docs/CONTENT_RULES.md` (new content waits switched off).
- **Light Lara only**, pastel style (see `ART_GUIDE.md`). Don't generate or add dark/gothic art.
- The owner is a beginner who works only from a phone: explain results in plain, short words, and never
  ask them to run commands.
