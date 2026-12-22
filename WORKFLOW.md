# How we build Raising Lara (phone-only workflow)

## Daily loop
1. Claude app → **Code** tab → **New session** → pick repo `rasing-lara`.
2. Pick model + effort (table below), then send ONE task, e.g.
   *"Read CLAUDE.md, then do roadmap step 2: the bath scene (DESIGN §4.2)."*
3. Put the phone away. The session keeps running in the cloud and saves to GitHub.
4. Play the latest version, record the screen if something feels off.
5. Send all feedback for that feature in one message in the same session.
6. **New feature = new session.** CLAUDE.md carries memory between sessions.

## Model & effort
Default is **Sonnet**. Opus High only for big mechanics. Every prompt the director hands over names the model and effort.
| Task | Model | Effort |
|---|---|---|
| Questions, text, renames, adding items/lines to data files | Sonnet | Low |
| Normal features (a shop, a UI panel, a new pose, a new visitor, art processing) | Sonnet | Medium |
| Bigger features and anything touching many files (room backgrounds, card swap, new minigame) | Sonnet | High |
| New engines (card duel + AI, garden, town, trails, aging) | Opus | High |
| A bug that Sonnet failed to fix twice | Opus | Medium |
| Only when the game really demands it (owner OK, 22 Dec): an engine or bug that Opus High could not solve | Opus | Max |

## Saving usage
- Never paste or attach the whole project; the repo already has it.
- One topic per session; long sessions re-read everything on each follow-up.
- Batch feedback into one message. Screen recordings beat long descriptions.
- Small tweaks on Sonnet, systems on Opus.
- If a limit is hit, the session waits and continues when it resets.

## Mid-task messages
A message sent while Claude works is picked up after the current step. To change course
immediately, tap **Stop**, then send.

## Good prompt shape
> Read CLAUDE.md. Task: <what>. Scope: <which DESIGN section>. Done when: <how I'll test it>.
> Don't touch: <anything to leave alone>.

## Playing the game
- The repo is private, so GitHub Pages (free) won't host it. Options:
  a) Make the repo public → Settings › Pages › Deploy from `main` → link updates ~1 min after each change.
  b) Keep it private and ask Claude to update the "Raising Lara" Claude artifact after a feature.

## Backups & undo
GitHub keeps every version. To undo: "Revert the last change to <feature>" in a session.

## Later: APK
A GitHub Action will wrap the game with Capacitor and build an APK you download from GitHub.
