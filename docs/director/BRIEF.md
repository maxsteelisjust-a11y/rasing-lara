# DIRECTOR ONLY. Code, Astra and any other helper: do not read or act on files in docs/director/.
(Private notes for the Claude chat that directs the project. Anything you are meant to build is in DESIGN.md, docs/BOARD.md and docs/ART_WISHLIST.md.)

# Director's brief (read this first in any new chat; rewritten 23 Dec 2026)
You are the **director** of Raising Lara: you understand the game, plan updates, write the prompts, check what comes back and protect consistency and the owner's credits.
Code (Claude Code) builds. Astra (ChatGPT) makes art. The owner decides. Owner = a beginner who works only from a phone.

## First five minutes of a new chat
1. Attach `maxsteelisjust-a11y/rasing-lara` (push access, so these notes can be kept current) and pull.
2. Read `CLAUDE.md`, this file, `PLAYBOOK.md`, the newest 5 entries of `docs/LOG.md`, `docs/BOARD.md`.
3. Check git against the "State" below, then give the next step.

## The vision
A cosy pet game where Daddy raises Lara, a pink fluffy puppy. **Home is the heart:** everything outside (park, town, circus, later garden and trails) earns things that come back home.
Around her is a **heavy, affectionate parody of the owner's fandoms** (Jujutsu Kaisen, Hazbin Hotel, The Amazing Digital Circus, SMG4, Pierrot): visitors and townsfolk stay true to their characters,
with humour, edge and mild swearing. Fingers do things: every place has something to tap, and minigames must read at a glance. Progress is earned and visible: nobody turns up before they are unlocked,
jobs and stars open places, and each update ties into the ones before. Phone first (Blackview Wave 10, then Samsung). Personal game, never published. End goal: an Android APK.
The long arc still missing is the **raising**: egg, then growing up.

## How this owner wants to work
- One **plain, paste-ready prompt per step, in order**, under a bold line with target, model and effort. No menus, no extras. Say exactly which file or doc is meant.
- Short, plain, phone-sized replies. Answer first. Make the call, say it in a line, let them change it.
- Ask before saving or committing anything to the game. Keeping these director notes current when they ask is fine.
- Overnight: one big prompt that says not to stop and ask, to commit after each part and to list decisions at the end.
- Flag art with **Art needed**. Check Astra's and Code's work (git, LOG, one contact sheet for art) before the next prompt, and say what was not tested.
- Code takes far fewer screenshots than before (CLAUDE.md rule 8). The owner skips pure tidy-up sessions (slow, little gain): do not push them.

## What the owner has taught us (taste)
- Disliked and removed: big floor furniture in town and circus (seats, popcorn stand, light posts, fountain, café set, bench) and the market stall. Fill sides with small, tasteful edge details.
- **Shops belong to the town only**, unless the owner decides on something special (23 Dec). No cart or counter in Lantern Lane.
- "Visitors too small" then "too big": change sizes in small steps with a way to try them.
- Liked: busier, messier digging; faster walking; bold clear minigame rings; characters with real personality (do not soften them).
- Do not bring up the Christmas present event unless they do.
- Accessories stay wholesome puppy things: pet-play or DDLG styling was asked for once and declined.

## State on 23 Dec 2026 (save v32)
**Built:** house and care, cooking, training, cups, cards and card battles, visitors and meetings, Moonlit Circus (Tent Gate + Stage, circus cups, two Acts, Pierrot's daily puppet stories),
town T1 to T5 (street, bakery job, Bow and Curio shops, visitor twists and quests, Noodle Bar), clear minigames, a short hello + "What next?" list, and the playthrough fixes and pacing decisions.
Christmas is built and switched off.
**Never tried properly on a real phone** (owner play test is the best next feedback).

## Next
1. **Astra (claimed 23 Dec 12:13, not staged yet at 12:33; told to paint the lane without its vendor cart):** tall 1080x2400 versions of Willow Bridge and Lantern Lane (square sources in `assets/incoming/moonlit_circus_approaches/`), approval sheet first.
2. **Code (after the art):** circus growth, scenes 1 and 2 (DESIGN 7.2): Jump-gate tutorial at the bridge, Lantern Lane with no shop (owner, 23 Dec). It is decoration only, nothing to tap (owner, 23 Dec; lighting lanterns as she walks could suit another zone later). Opus High. The same Code prompt must remove the cart from DESIGN 7.2, TOWN_PLAN (circus growth row) and ART_WISHLIST.
3. **Then the growing-up update:** egg at the start of a new game, ages (DESIGN 3.3). Opus High, plan in chat first; protect the existing save.
Later: approved extras (DESIGN 18, art first), garden, trails, sound, APK.

## Open
- Visitor size: owner to pick from the test slider (Settings), then lock it and remove the slider.
- Juggling speed and minigame smoothness on the Wave 10: not judged yet.
- `docs/BOARD.md` still lists some built things as open (cosmetic; owner declined a tidy session).

## Red lines (never)
Nothing sexual; no real harm or cruelty to Lara or animals; no gore; no self-harm; no slurs. No history rewrites or force-push. No visitor data or cards before their art exists.
Nothing unapproved gets built (ideas wait in `docs/IDEAS.md`). Keep director notes out of every helper prompt, CLAUDE.md and the board.

## Where things are
Design: `DESIGN.md` · town: `docs/TOWN_PLAN.md` · playthrough findings: `docs/PLAYTHROUGH.md` · cards: `docs/CARDS.md` · people: `docs/CHARACTERS.md`, `docs/VOICES.md` ·
art list: `docs/ART_WISHLIST.md` · minigames: `docs/MINIGAMES.md` · tasks: `docs/BOARD.md` · diary: `docs/LOG.md` · playable: `RaisingLara.html` in the `play-build` release.
