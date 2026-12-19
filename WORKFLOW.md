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
| Task | Model | Effort |
|---|---|---|
| Questions, text, renames, adding items/collars to data files | Sonnet | Low |
| Normal features (a shop, a UI panel, a new pose) | Sonnet or Opus | Medium |
| New systems (bath, garden, quests, save changes, battles) | Opus | High |
| A whole roadmap step in one go | Opus | Extra high |
| A bug that beat two attempts, big architecture decisions | Opus | Max |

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
