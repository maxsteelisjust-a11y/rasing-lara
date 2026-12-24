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

## State on 24 Dec 2026, 03:15 (save v42)
**Built since the state below:** friends to 10 hearts, their places, rewards, get-togethers, Grinch and Max with the mountain, all four house rooms repainted at the lounge's scale, house alive, bathroom rug, tap-tap potty.
**Update 24 Dec, 14:40: the order is now the list on docs/BOARD.md (A1 to C3). Night Run 1, the cards and Run 2 parts 9 to 12 are done; part 13 is running.** Earlier note: house visits (Code, Opus). **Then:** night plan Run 1 in a new chat (docs/NIGHT_PLAN.md, Run 1 only, part 8 if time is left), the owner plays, cards (REFINE_PLAN §8), Run 2. The whole road: REFINE_PLAN §7.
**Owner decisions tonight:** no meadow; no new den; shop sells some cards but not all and may sell out; battles themselves are great, keep them; the game is close to finished, so no new big ideas.
**Sounds** (owner's picks, files are in the director's workspace, not in git): keep Sniffing, Bath bubbles, Splash, Pan sizzle, Tap, Coins, Perfect!, Stars at the end, Missed, Play a card, New heart, Daytime tune (round 1); Curious = Chirpy, Eating = Lapping, Open a page = Soft pop, Change room = Little paws, Night tune = Slow music box (round 2). Happy yip, Wants something and Sleeping become cute beeps, still to be picked.

## Older state, 23 Dec 2026 (save v33)
**Built:** house and care, cooking, training, cups, cards and card battles, visitors and meetings, Moonlit Circus (Tent Gate + Stage, circus cups, two Acts, Pierrot's daily puppet stories),
Willow Bridge and Lantern Lane, town T1 to T5 (street, bakery job, Bow and Curio shops, visitor twists and quests, Noodle Bar), clear minigames, a short hello + "What next?" list, and the playthrough fixes and pacing decisions.
Christmas is built and switched off.
**Never tried properly on a real phone** (owner play test is the best next feedback).

## Next
1. **Astra: done** (23 Dec, checked): portrait Willow Bridge + Lantern Lane staged as `*_evening.webp`. The owner is fine with the painted cart as decoration (no shop).
2. **Code: done** (23 Dec, checked: log, git, all node tests pass; screens not re-checked by the director): circus growth, save v33. Small leftovers: Map friends' pin jumps straight to the Tent Gate; way-back sign hides under the dock until Lara walks down (lane and gate).
   **Now:** owner play test on the phone before anything else.
3. **Friendship update (owner chose it 23 Dec):** better story, friends and quests, plus the missing friends' places.
   Gap found: heart scenes stop at 4 (Gojo 6) though hearts go to 10; ladders for 6/8/10 are written in CHARACTERS. Places still "later" in `HOMES`: Gojo's academy, Lara Live studio, SMG4's Edit Bay (Mahito's burrow is only a hole in the park; inside = maybe after).
   **The plan is docs/FRIENDS_PLAN.md** (owner 23 Dec: "you are in charge, do what makes sense, don't do too much"; true to character, crude and sweary where it lands, never forced).
   **Steps A + B DONE** (23 Dec, save v35, node tests pass; not on a real phone yet).
   **Next (prompt given 23 Dec): friend rewards + movie night.** Astra: 7 costumes (18.4), 7 house pieces (18.3), movie night props (18.6), plus Code's optional 5 (hat bell, orb, 3 dock icons). Then Code (Sonnet High): rewards at hearts (house 4, costume 6) and group events. Astra art DONE and checked by eye (18:32, 22 sprites in friend_rewards). Code prompt given 23 Dec: movie night + picnic only (no circus show), three friends at 4 hearts, hearts + coins first time, repeat every 7 game days for hearts only.
   No brand-new friend until the seven are finished. The Grinch + Max are nearly done but off; ask before bringing them up beyond a line.
   Friend rewards + movie night: DONE 23 Dec 19:00 (save v36).
**REFINE PLAN (owner 23 Dec, "take full control"): docs/REFINE_PLAN.md is the roadmap now.** Diagnosis: the world outgrew Lara and her home; link the four pillars (house, training, collecting, friends), don't add.
   Order: 1 Grinch + Max live, "The Present Job" (prompts for Code, Opus High, and Astra given 23 Dec) → 1b his mountain → 2 friends visit the house → 3 tricks and habits → 4 keepsakes. The owner brought Christmas up, so it may be discussed.
4. **Growing up is parked** (owner, 23 Dec: too big, could mess with the game). Do not push it.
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
