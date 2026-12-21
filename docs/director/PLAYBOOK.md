# DIRECTOR ONLY. Code, Astra and any other helper: do not read or act on files in docs/director/.
(Private notes for the Claude chat that directs the project. Anything you are meant to build is in DESIGN.md, docs/BOARD.md and docs/ART_WISHLIST.md.)

# Owner playbook: who to tell what, in what order (written 20 Dec 2026 by Claude chat; ask Claude chat to update it)
You run three helpers. **One task per session, then stop.** Cheap sessions, clear results.
- **Astra (ChatGPT)** makes art and stages it in `assets/incoming/`. Never touches game code.
- **Code (Claude Code tab)** processes art and builds. Opus = big new systems, Sonnet = art processing and smaller work.
- **Claude chat (here)** plans, reviews git, writes docs and prompts. Say "review git", "plan next" or "prompt for X".

## Handoff format (fixed by the owner, 21 Dec 2026; follow it exactly)
Every prompt for Code or Astra is shown like this and nothing else around it, except one short line of context before it:

**Send to Claude Code, new session. Model: Sonnet, effort: High:**

> the full prompt, in one quoted block, ready to paste

(For Astra: **Send to Astra:** then the quoted block.) One prompt per step, in order. Always the model and effort in that bold line. Never offer options, never explain inside the prompt block.
The owner's other things (decisions, questions) go before or after, kept short. Do not rewrite the format in your own words.

## How we talk (owner preferences, for any Claude chat reading this)
- Plain words, short, phone-sized; the owner is a beginner and works only from a Samsung phone. No jargon, no commands for the owner to run.
- Answer first. Tables and lists only when they help scanning.
- **Handing over a prompt = one plain, paste-ready prompt per step, in order, with the model (Sonnet or Opus) and effort, no extra options or explanation.**
- End any reply that needs art with **Art needed** (what, how many, size vs Lara, which phase).
- Be honest about uncertainty (research confidence, what was or was not tested). Flag a concern once, then follow the owner's call.
- Owner decisions beat earlier docs. When something changes, update the docs the same turn.

## The path we are moving towards (full table: DESIGN section 15)
Cups and Moonlit Circus small (done 21 Dec) > cleanup audit + screen fill and exits (now) > approved extras (art first) > card duels (engine, AI, practice with Gojo) > remaining care features (potty, sleep, petting, sickness, egg hatch, ages)
> garden and cooking > town (shops, jobs, packs) > trails and more visitors > polish and the Android APK. Home stays the heart: everything outside earns things that come back home.

## Old ideas vs new ideas (checked 21 Dec 2026, nothing conflicts any more)
- Card elements: scrapped, rarity only. Companion hatching and incubators: scrapped; Lara's own egg hatch stays.
- Dark Lara: removed; Light Lara only. The circus art is wine red and gold on purpose (owner-approved) but is a separate place.
- Visitors: nine (Gojo, Mahito, Vox, Pomni, Jax, Pierrot, SMG4, the Grinch, Max); 35 cards (11 Legendary). Old "six", "seven", "32" and "33" wording must be fixed whenever you see it. Common, Rare and Epic friends are fandom characters, not animals (22 Dec).
- Tone: sharp and rude characters, nice overall (see decisions below). Old "soft edges" rule is replaced.
- The build order in DESIGN section 6 still holds: house, park, garden, town, trails. The circus and card duels slot in after the park.

## The loop for anything new
1. Claude chat writes the plan and the art list. 2. Astra makes the art. 3. You look at it and say "good" or "fix X".
4. Code processes the art and builds. 5. You play it on your phone and tell Claude chat what felt wrong.

## Every Code prompt starts the same way
"Read CLAUDE.md, docs/TEAM.md, pull, read the newest LOG. Claim <task> on the board." and ends with
"Test with screenshots (sizes per CLAUDE.md rule 8: 360x820 first, then 412x880), commit to main, update Status + LOG + wishlist, end with Art needed."

## Which model for which job (owner confirmed 21 Dec 2026: Opus stays for major mechanics)
| Job | Model + effort |
|---|---|
| **Major mechanic = a new system with rules** (card duel engine, card AI, garden growth, town shops and economy, trails and exploring, aging and sickness) | **Opus, High** |
| Design chats with Claude (town, trails, garden plans, new characters) | Opus, Medium |
| New content on systems that exist (a zone, the circus, visitors, quests, recipes) | Sonnet, High |
| Small features (potty, sleep via lamp, petting zones, a new Journal page) | Sonnet, Medium |
| Processing Astra's art, cleanup, tweaks, docs | Sonnet, Medium or Low |
| A bug that Sonnet failed to fix twice | Opus, Medium |
Rules: one task per session. Never Extra high or Max. Opus only when the job really invents new rules or logic.
Note: park Stage E5 (cups) was started on Sonnet; if it turns out buggy, the fix session can be Opus Medium.

## The queue (status as of 22 Dec 2026; the older lines below are partly done, trust BOARD.md and the LOG first)
- **22 Dec order:** 1) Code: integrate the portrait backgrounds (Sonnet High). 2) Astra: Grinch + Max art set (the owner said go; needs about 3 sheets + heads + portraits). 3) Code: potty on the new bathroom (Sonnet Medium). 4) Code: Grinch + Max + Christmas scene (Sonnet High, after the art; if late, ship as a New Year surprise). 5) Code: small UI fixes. 6) Astra: card art batch 1, then Code swaps the cards (Sonnet High, one batch at a time). Card duels (Opus High) still wait until the owner has seen the new cards on a phone.

## Older queue (21 Dec 01:10)
DONE: park E1-E4b (park, training, dig + cards, Gojo, meeting events) · dialogue head icons · visitor pose kit Tier 1 and Tier 2 processed ·
SMG4 added (data, meeting, card, plush) · goose, Prank Burrow and Vox TV art processed.
- [x] **Done 21 Dec, Code:** park Stage E5, the dog-show cups (see LOG; stage, judge and crowd art are on the wishlist).
- [x] **Done 21 Dec, Code:** Moonlit Circus small (Tent Gate + Stage, Pomni + Jax meeting, circus cups). Lantern Lane and Willow Bridge art is staged for later growth.
- [ ] **Next, Code, Sonnet Medium:** Screen fill + exits (board task; no art). Can run beside the cleanup audit.
- [ ] **Christmas present (owner wants it small, ideally by 25 Dec; waiting for the owner's go):** art list in docs/ART_WISHLIST.md "Christmas present", scope in DESIGN 18.5. Astra art first, then Code (Sonnet Medium). If there is no time, ship it as a New Year surprise.
- [ ] **Approved extras (DESIGN 18), in this order, each its own Code session:** park animals as friends (Sonnet High) > visitor costumes + visitor decorations, per visitor as hearts allow (Sonnet High) > group events (Sonnet High) > house upgrades (Sonnet High; the balcony needs the garden). Art for each is in the wishlist; give Astra one block at a time, only when the owner says.
- [ ] **Cleanup audit, Code, Sonnet Medium (after E5, deletes nothing):** see `docs/CLEANUP_PLAN.md`; then a second small session removes only what you approve.
- [ ] **Then, Code, Opus High:** card duel engine B1 (docs/CARDS.md section 10). Only after you have seen the cards on your phone.
- [ ] **Then, Code, Sonnet Medium:** small care features one at a time (potty, sleep via lamp, petting zones; list in docs/BOARD.md).
- [ ] **Then, Code, Opus High:** card AI + practice duel with Gojo (B2).
- [ ] **Later, Code, Opus High each (major mechanics):** garden and cooking growth system, town shops and economy, trails and exploring, aging and sickness. Plan each with Claude chat first (Opus Medium).
- [ ] Later design chats (Opus Medium, chat only): town, trails, garden.
- Astra: **caught up, no work queued.** Do not give it anything until you decide (candidates: Tier 3 heart-scene poses after the quests are written, a
  6th plush shelf pad, wave-1 card art with more variety, duel table and UI pieces, Lantern Lane props, Edit Bay).

## Prompts to paste (Code, new session each time)
**E5 cups (Sonnet, High):**
> Read CLAUDE.md, docs/TEAM.md, pull, read the newest LOG. Claim "Park Stage E5: cups" on the board. Do ONLY stage E5 in docs/PARK_PLAN.md (cups, DESIGN 5.2): stage show, 3 rounds, rosettes, prizes, tier gates on skill levels. Put numbers in `src/data/economy.js` and content as data. Test at 412x880 with screenshots, commit to main, update Status + LOG + wishlist, end with "Art needed".

## Decisions the owner has made (so no helper asks again)
- **Fewer screenshots (21 Dec):** Code looks at only what changed, at most 4 views per phone size, joined into one scaled contact sheet (CLAUDE rule 8). The quality gate stays: Wave 10 first, then Samsung.
- **New locations (21 Dec):** Astra makes the backgrounds for every new place going forward, portrait 1080x2400 with day and night versions (ART_GUIDE size rule). Code builds the zone only after the art is processed, or with a placeholder if the owner says so. Do not ask Code to invent backgrounds.
- **Potty (21 Dec):** approved as a small feature (DESIGN 4.4, board task, Sonnet Medium). Daddy's lines "Hold it, hold it. Go" and "Good girl". Cute and clean, nothing shown beyond sitting on the toilet.
- **Screen size (21 Dec):** square room art leaves empty bands on tall phones (about 9:16). Stretching is never used (blurs the art). Now: fill bands + easier exits + smaller visitors in code (board task, Sonnet Medium, no art). Phones: MAIN = the player's Blackview Wave 10 (720x1640, 20.5:9, entry-level chip: keep effects light, test 360x820 first), second = owner's Samsung S26 Ultra (about 19.5:9, test 412x880). When they conflict the Wave 10 wins (CLAUDE rule 8). Later: portrait 1080x2400 room art (ART_GUIDE) from Astra, one room at a time, park first (ART_WISHLIST). Open: after playing the code fix, decide if Lara and props should also shrink a bit.
- Cards: **no elements**; rarity Common / Rare / Epic / Legendary; Legendary = the nine visitors plus Moon Sprite and Daddy's Warm Hug (docs/CARDS.md).
- **Card roster (22 Dec):** Common, Rare and Epic friends are characters from the fandoms we have (Jujutsu Kaisen, Hazbin Hotel, The Amazing Digital Circus, SMG4), not animals; stats are unchanged, each old animal card maps to a character (CARDS section 5). Swap in batches only when each card's art exists. Held back: Angel Dust, Valentino (adult canon, red line), Sukuna, Geto (too dark unless the owner wants a gentle take). Park animals (DESIGN 18.2) stay as friends and now give the Move or Gift cards.
- **Grinch + Max (22 Dec):** the Grinch replaces Santa in the Christmas event and, with Max, becomes a Duo visitor pair (Legendary cards at 4 hearts). Half pose pass for the Grinch (9 standard + 3 event poses), 6 for Max, 8 head icons. Max never talks (bark and emote bubbles). Scene and ladder: CHARACTERS 8 and 9, DESIGN 18.5.
- Visitors are met through **events** (DESIGN 7.1), not just by turning up; the Moonlit Circus (DESIGN 7.2) can be built small first.
- **Tone (20 Dec, owner re-confirmed 22 Dec):** the game is light, crude and funny with a mature but cute theme. Swearing is explicitly approved, but only where it lands (a punchline, not filler); jealousy (Pierrot) is approved; hard lines unchanged (nothing sexual, no cruelty to Lara, no slurs, no gore).
- **Tone details (20 Dec):** characters keep their original edge: rude, smug, sarcastic, crude humour and in-character swearing are fine; Pierrot is
  possessive and jealous (creepy-cute, never threatening). Overall the game stays nice: a third of every line pool is plainly kind.
  Hard lines: nothing sexual, no real harm or cruelty to Lara or animals, no gore, no self-harm, no slurs (docs/CHARACTERS.md golden rule 2).
- SMG4 was added at someone's request (he is not Mario; Mario is only a running joke).
- Every visitor gets the same set of poses ("moments"); the older four are not remade.
- Credits are limited: Sonnet for almost everything, Opus only for the duel engine and AI, one task per Code session, new Claude chat when this one is long.
- How to hand over prompts: **one plain paste-ready prompt per step, in order, with the model and effort, no extra options.**

## Open questions (not decided yet; none blocks the queue)
- Pierrot's source (matches *The Freak Circus*, 18+): owner to confirm; his sheet is already adapted.
- Docs/CARDS.md review flags: rename card health "Hearts" to Fluff or Bonds, duel "Stars" to Sparkles, fix for duels that stall, draw-vs-hand-limit.
- Ideas waiting for a yes in docs/IDEAS.md: merge minigame (Suika style), SMG4 photo shoot "Blooper reel".
- The dark-mode fix on the owner's phone was never confirmed. If the game looks dark again, ask which app opens it.
- Wave-1 card art is "a little lame": optional redo with more variety.

## Starting a fresh Claude chat
Paste: "Raising Lara. Attach the repo `maxsteelisjust-a11y/rasing-lara`. Read CLAUDE.md, docs/director/BRIEF.md and docs/director/PLAYBOOK.md, review git, and tell me the next step."

## Handy things to say to Claude chat
"review git" · "plan the next step" · "give me the prompt for step N" · "this felt wrong: ..." · "add <character or idea>" · "what art is still missing?"
