# Owner playbook: who to tell what, in what order (written 20 Dec 2026 by Claude chat; ask Claude chat to update it)
You run three helpers. **One task per session, then stop.** Cheap sessions, clear results.
- **Astra (ChatGPT)** makes art and stages it in `assets/incoming/`. Never touches game code.
- **Code (Claude Code tab)** processes art and builds. Opus = big new systems, Sonnet = art processing and smaller work.
- **Claude chat (here)** plans, reviews git, writes docs and prompts. Say "review git", "plan next" or "prompt for X".

## The loop for anything new
1. Claude chat writes the plan and the art list. 2. Astra makes the art. 3. You look at it and say "good" or "fix X".
4. Code processes the art and builds. 5. You play it on your phone and tell Claude chat what felt wrong.

## Every Code prompt starts the same way
"Read CLAUDE.md, docs/TEAM.md, pull, read the newest LOG. Claim <task> on the board." and ends with
"Test at 412x880 with screenshots, commit to main, update Status + LOG + wishlist, end with Art needed."

## The queue, in order (tick as you go)
- [ ] **1. Astra, Round 1** of the visitor pose kit (Pomni solo, Jax solo, SMG4: 6 poses each + SMG4 extras). Attach SMG4 screenshots,
  `visitor_references.png`, the art kit. Prompt: see below. You approve before Round 2.
- [ ] **2. Code, Sonnet Medium:** "Process Astra's art in `assets/incoming/visitor_poses_round1/` and the SMG4 items, then add SMG4 as data
  (spec in docs/CHARACTERS.md section 7, VOICES.md, DESIGN 7.1, CARDS.md)." Rebuild the manifest.
- [ ] **3. Code, Sonnet High:** "Do ONLY park Stage E5 (cups) in docs/PARK_PLAN.md and DESIGN 5.2. Numbers go in `src/data/economy.js`."
- [ ] **4. Astra, Rounds 2 and 3** (when you want more poses), then Tier 2 (gap-fill for the four older visitors).
- [ ] **5. Code, Sonnet High:** the Moonlit Circus (small zone = Tent Gate + Stage; the art is already staged), Pomni + Jax meeting,
  circus cups. Process the circus art first.
- [ ] **6. Code, Opus High:** card duel engine B1 (docs/CARDS.md section 10). Only after you have seen the cards on your phone.
- [ ] **7. Code, Sonnet Medium:** small care features one at a time (potty, sleep via lamp, petting zones; list in docs/BOARD.md).
- [ ] **8. Code, Opus High:** card AI + practice duel with Gojo (B2).
Later design chats (Opus Medium, chat only): town, trails, garden.

## Prompts to paste
**Astra, Round 1** (new chat, attach the pictures):
> You are Astra, the art helper for a cosy pastel pixel-art pet game, Raising Lara (private GitHub repo `maxsteelisjust-a11y/rasing-lara`). You don't remember earlier work. 1) Read AGENTS.md, ART_GUIDE.md, docs/TEAM.md, pull, read the newest LOG. 2) Claim "Visitor pose kit Tier 1" on docs/BOARD.md. 3) Read the "Visitor pose kit" and "SMG4" sections of docs/ART_WISHLIST.md and docs/CHARACTERS.md; my attached pictures are the references. Match the style of the existing Gojo, Mahito, Vox and Pierrot art. 4) Do Round 1 ONLY: Pomni solo, Jax solo, SMG4, one 6-pose sheet each in the wishlist's sheet format, plus SMG4's extras. 5) Stage in `assets/incoming/visitor_poses_round1/` with a README (cell position and name of every pose), commit to main, add a LOG entry. 6) Stop and tell me. Don't start Round 2 until I say so. Short plain replies; I'm a beginner on a phone.

**Code step 2 (Sonnet, Medium):**
> Read CLAUDE.md, docs/TEAM.md, pull, read the newest LOG. Claim "Add SMG4" on the board. Process Astra's art in `assets/incoming/visitor_poses_round1/` and the SMG4 items (portrait, head icons, card art, fx, plush) into `assets/`, rebuild the manifest. Then add SMG4 as data only, following docs/CHARACTERS.md section 7 (data spec), docs/VOICES.md, DESIGN 7.1 and docs/CARDS.md: a `visitors.js` entry, a `meetings.js` meeting, `HOMES.glitch_studio` and the `smg4` card in `cards.js`. Give Pomni and Jax their new solo pictures in `visitors.js`. Test at 412x880 with screenshots, commit to main, update Status + LOG + wishlist, end with "Art needed".

**Code step 3 (Sonnet, High):**
> Read CLAUDE.md, docs/TEAM.md, pull, read the newest LOG. Claim "Park Stage E5: cups" on the board. Do ONLY stage E5 in docs/PARK_PLAN.md (cups, DESIGN 5.2): stage show, 3 rounds, rosettes, prizes, tier gates on skill levels; numbers in `src/data/economy.js`, content as data. Test at 412x880 with screenshots, commit to main, update Status + LOG + wishlist, end with "Art needed".

## Handy things to say to Claude chat
"review git" · "plan the next step" · "give me the prompt for step N" · "this felt wrong: ..." · "add <character or idea>" · "what art is still missing?"
