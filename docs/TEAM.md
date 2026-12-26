# Team handbook: start here (Astra, Claude, any new helper)

Raising Lara is built by the **owner** (plays and decides, works only from a Samsung phone, beginner at
code) with AI helpers: **Claude** (Claude Code sessions) and **Astra**. This file catches a new helper
up and explains how we work side by side without stepping on each other.

Read in this order: this file, then `CLAUDE.md` (rules + code map), then `docs/BOARD.md` (what to do),
then `docs/LOG.md` (what happened). Read `DESIGN.md` and `ART_GUIDE.md` only for the section you need.

---

## 1. The vision in one minute
A cosy, pretty, touch-first pet game. Daddy raises **Lara**, a pink fluffy puppy, from egg to grown.
It should feel like a polished phone app: every tap answers with motion and sparkle.
- **Care matters:** needs (hunger, thirst, energy, clean, potty, fun, love) pull you home; good care
  shapes who she becomes (traits, Tamagotchi style).
- **Always something to unlock:** skills open places, places bring visitors, visitors give items.
- **Home is the heart:** finish the house first, then park, garden, town, trails. Everything outside
  earns things that come back home.
- **Look:** soft pastel pink/lilac/cream/gold, roses, moons, bows, warm lanterns. **Light Lara only**
  (no dark or gothic art, ever).
- **Never published.** Final target is an Android APK for the owner's phone.

Full detail: `DESIGN.md` (numbered sections, e.g. "§4.2 bath").

## 2. Where the game is today (26 Dec 2026)
Playable from start to a long way in:
- **Home:** bedroom, lounge, kitchen, bathroom. Eating, cooking, bath, brushing, potty, sleep and dreams, toys, dress-up, Decorate.
- **Outside:** park (training, dog-show cups, digging), town (bakery, Noodle Bar, two shops), the Moonlit Circus, friends' places, the Grinch's mountain.
- **Friends:** Gojo, Mahito, Vox, Pierrot, Pomni, Jax, SMG4, the Grinch and Max, with hearts, quests, presents and get-togethers.
- **Cards:** collecting, packs, decks, battles and the Card Cup.
- **Lara:** tricks, habits, following scents to keepsakes; Odin, the small dog, lives in the house. Sound and music are in.
- **Lines:** every friend has hellos, chats and goodbyes by hearts and small talks of their own; how new ones go in: `docs/voices/README.md`.

Now: the list on `docs/BOARD.md` is the road to the finished game. All art for it is ready (24 Dec 2026).
The Android app is built too (`docs/ANDROID_APP.md`). Parked: egg and growing up, garden. Dropped: meadow and trails.

Where to play it: `RaisingLara.apk` (the Android app) or `RaisingLara.html` (the same game for the browser)
from the repo's `play-build` Release. GitHub Actions build both; both work offline. The Claude artifact is only refreshed on request.

## 3. Decisions the owner already made (don't re-ask)
- What comes next: the list on `docs/BOARD.md`.
- Controls: **tap the floor = Lara walks there; hold = she follows your finger**; tap/stroke on Lara =
  pet. Camera follows Lara; **no drag-to-look**.
- Rooms connect: walking to an edge or door slides into the next room. The bedroom's front door goes to the park.
- Lara and visitors have the thicker plum outline; rooms and furniture have a thin soft one (`ART_GUIDE.md`).
- Accessories must sit right on every pose; an in-game **Fitting room** to nudge them (`DESIGN.md` §4.0).
- Art: Astra (ChatGPT) makes it with the owner. Helpers list missing art at the end of a reply under
  **"Art needed"** and in `docs/ART_WISHLIST.md`. Never wait on art: use a placeholder.

## 4. How we work in tandem

### One source of truth: the repo
Nothing lives only in a chat. Plans, ideas, decisions and progress go into these files:

| File | What it's for | Who edits |
|---|---|---|
| `docs/BOARD.md` | The one to-do list, in order (finished work: `docs/BOARD_HISTORY.md`) | everyone |
| `docs/LOG.md` | Diary: one entry per work session, newest on top | everyone, add only |
| `docs/IDEAS.md` | Idea pool: proposals waiting for the owner's yes/no | everyone |
| `DESIGN.md` | Approved design only | after the owner says yes |
| `CLAUDE.md` | Rules, code map, short status | keep short |
| `docs/ART_WISHLIST.md` | Art the owner needs to make | everyone |

### Claim before you build
1. Pull the latest `main` first.
2. On `docs/BOARD.md`, put your name on the task (`[Astra]` or `[Claude]`) and push that one line
   **before** starting. If a task already has a name, pick another or ask in the log.
3. Work in small steps. Commit and push often with clear messages. Pull again before each push.
4. When done: tick the task, add a `docs/LOG.md` entry, update the CLAUDE.md status if it changed.

### Avoiding clashes in git
- We all commit straight to `main` (owner's rule). So: pull before you start, pull before you push,
  never force-push, never rewrite history. If a push is rejected, pull, merge, test, push.
- Two helpers should not edit the same file at the same time. The board claim is how we know.
  Data files (`src/data/*.js`) are the easiest to share: add new entries, don't rewrite others' entries.
- Keep the code rules in CLAUDE.md (one system per file, content is data, no leftover old code).

### Sharing ideas
- New idea → add it to `docs/IDEAS.md` with your name and a one-line "why it's fun".
  Others can add a short "+1 / concern" under it.
- The owner says yes/no (in a chat or by writing "YES" next to it). Yes → move it into `DESIGN.md`
  and onto the board. No → move it to "Parked" with the reason.
- Notes to a specific helper: write them in your `docs/LOG.md` entry under "For Astra:" / "For Claude:".
  The next session of that helper reads the latest log entries first.

### Who does what
**Astra:** art only, one task at a time, approved by the owner. **Claude:** all code, and putting approved art in the game.

### Definition of done
- Works on a phone-sized screen (360×820 first, then 412×880) and you looked at it (screenshot or real phone).
- No console errors. Save still loads (bump the save version + add a migration if the save changed).
- Board ticked, log entry written, "Art needed" listed if any.
- Explain results to the owner in plain, short words.

---

## 5. Saving usage (each helper has its own limit)
- Claude and ChatGPT/Codex are paid separately; neither drains the other. Don't waste your own.
- Read the **newest 3 entries** of `docs/LOG.md` only, not the whole file. When the log passes ~15
  entries, roll the oldest into a short "Earlier work" summary at the bottom (add, don't lose facts).
- Read `DESIGN.md` by section number, never the whole file.
- One feature per session. Stop when it is done and logged; start a fresh session for the next one.
- Generated or large files (`assets/manifest.js`, `lib/phaser.min.js`, images) are never read in full.
