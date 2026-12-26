# DIRECTOR ONLY. Code, Astra and any other helper: do not read or act on files in docs/director/.

# Playbook: who does what, and what is already decided (cleaned up 25 Dec 2026)
State, next steps and prompts: `BRIEF.md`. How to answer and hand over prompts: `FORMAT.md`.

## The helpers
- **Claude Code** builds and tests. One step per chat, only one chat at a time, always straight to `main`.
- **Astra (ChatGPT)** makes art and sounds, approved by the owner, staged in `assets/incoming/`. Never game code. Out of credits since 25 Dec 2026. She can push by herself.
- **Gemini (free)**, used by the owner: icons, objects and Lara poses since 26 Dec 2026. How: BRIEF.md.
- **The director chat** plans, checks, keeps these notes and the board current, and wrote the last five voices.

## The loop
1. Plan in a doc on git. 2. One prompt. 3. The owner says "Code is done". 4. Check it for real. 5. Tell them, give the next prompt, update BRIEF.md in the same turn.

## Which model for which job
| Job | Model + effort |
|---|---|
| **Major mechanic = a new system with rules** (card duel engine, card AI, garden growth, town shops and economy, trails and exploring, aging and sickness) | **Opus, High** |
| Design chats with Claude (town, trails, garden plans, new characters) | Opus, Medium |
| New content on systems that exist (a zone, the circus, visitors, quests, recipes) | Sonnet, High |
| Small features (potty, sleep via lamp, petting zones, a new Journal page) | Sonnet, Medium |
| Processing Astra's art, cleanup, tweaks, docs | Sonnet, Medium or Low |
| A bug that Sonnet failed to fix twice | Opus, Medium |
Opus for everything with rules, stories or many files at once; Sonnet for small, clear jobs. Extra high or Max only when the job really needs it, and say why.

## Decisions the owner has made (so no helper asks again)
- **Prepare, don't switch on (22 Dec):** new cards and items are made ready in the data but stay off until the owner says go. Nothing may give, ask for or use an item it was not meant for (docs/CONTENT_RULES.md). Animal cards and today's visitor gifts stay live.
- **Fewer screenshots (21 Dec):** Code looks at only what changed, at most 4 views per phone size, joined into one scaled contact sheet (CLAUDE rule 8). The quality gate stays: Wave 10 first, then Samsung.
- **New locations (21 Dec):** Astra makes the backgrounds for every new place going forward, portrait 1080x2400 with day and night versions (ART_GUIDE size rule). Code builds the zone only after the art is processed, or with a placeholder if the owner says so. Do not ask Code to invent backgrounds.
- **Potty (21 Dec):** approved as a small feature (DESIGN 4.4, board task, Sonnet Medium). Daddy's lines "Hold it, hold it. Go" and "Good girl". Cute and clean, nothing shown beyond sitting on the toilet.
- **Screen size (21 Dec):** square room art leaves empty bands on tall phones (about 9:16). Stretching is never used (blurs the art). Now: fill bands + easier exits + smaller visitors in code (board task, Sonnet Medium, no art). Phones: MAIN = the player's Blackview Wave 10 (720x1640, 20.5:9, entry-level chip: keep effects light, test 360x820 first), second = owner's Samsung S26 Ultra (about 19.5:9, test 412x880). When they conflict the Wave 10 wins (CLAUDE rule 8). Later: portrait 1080x2400 room art (ART_GUIDE) from Astra, one room at a time, park first (ART_WISHLIST). Open: after playing the code fix, decide if Lara and props should also shrink a bit.
- Cards: **no elements**; rarity Common / Rare / Epic / Legendary; Legendary = the nine visitors plus Moon Sprite and Daddy's Warm Hug (docs/CARDS.md).
- **Card roster (22 Dec):** Common, Rare and Epic friends are characters from the fandoms we have (Jujutsu Kaisen, Hazbin Hotel, The Amazing Digital Circus, SMG4), not animals; stats are unchanged, each old animal card maps to a character (CARDS section 5). Swap in batches only when each card's art exists. Held back: Angel Dust, Valentino (adult canon, red line), Sukuna, Geto (too dark unless the owner wants a gentle take). Park animals (DESIGN 18.2) stay as friends (them giving Move or Gift cards is only the director's suggestion, not confirmed).
- **Grinch + Max (22 Dec):** the Grinch replaces Santa in the Christmas event and, with Max, becomes a Duo visitor pair (Legendary cards at 4 hearts). Half pose pass for the Grinch (9 standard + 3 event poses), 6 for Max, 8 head icons. Max never talks (bark and emote bubbles). Scene and ladder: CHARACTERS 8 and 9, DESIGN 18.5.
- Visitors are met through **events** (DESIGN 7.1), not just by turning up; the Moonlit Circus (DESIGN 7.2) can be built small first.
- **Tone (20 Dec, owner re-confirmed 22 Dec):** the game is light, crude and funny with a mature but cute theme. Swearing is explicitly approved, but only where it lands (a punchline, not filler); jealousy (Pierrot) is approved; hard lines unchanged (nothing sexual, no cruelty to Lara, no slurs, no gore).
- **Tone details (20 Dec):** characters keep their original edge: rude, smug, sarcastic, crude humour and in-character swearing are fine; Pierrot is
  possessive and jealous (creepy-cute, never threatening). Overall the game stays nice.
  Hard lines: nothing sexual, no real harm or cruelty to Lara or animals, no gore, no self-harm, no slurs (docs/CHARACTERS.md golden rule 2).
- SMG4 was added at someone's request (he is not Mario; Mario is only a running joke).
- Every visitor gets the same set of poses ("moments"); the older four are not remade.
- Credits are limited: Sonnet for almost everything, Opus for major mechanics, one task per Code session, new Claude chat when this one is long.
- How to hand over prompts: **one plain paste-ready prompt per step, in order, with the model and effort, no extra options.**

- **22 Dec, later:** do not soften characters or development (Mahito = puppet master); in battle banter there is no minimum of kind lines. Card battles use normal battle words plus praise for Lara, who loves praise.
  Collecting, holding a card to see it (also mid-battle) and battling must stay fun; cards should feel unique, interactive and rewarding. Every new card world brings one famous item as a Gift card.
  Do not bring up the Christmas present event unless the owner does.

**Newer than the list above; where they disagree, these win:**
- **23 Dec:** shops only in the town. Outside only small edge details, no big furniture. Growing up and the egg are parked.
- **24 Dec:** the meadow, trails, park animals and house upgrades are dropped. Odin joined.
- **25 Dec, playtest:** quicker, less waiting, a long sleep, faster training; Settings gets its own button; the doll stand goes; Lara's breathing stays.
- **25 Dec, voices:** each friend sounds like the original and has a part in the story; the friendship grows step by step, they may mock and tease all the way. Swearing wherever it fits the original; **Gojo, Pierrot, Max and the Ticket Master never swear.** Mahito is a little creepy, that is his character. The Grinch stays grand and strong. Max is cuddly and clever. Jokes when they make sense. Length follows the moment.
- **25 Dec, sounds:** soft and cute, close to the originals, no flutes; no sniffing and no eating sounds; sliders for music and effects.
- **25 Dec, evening:** the story leads, caring is the cosy part; no seeds; the bakery is open 8:00 to 24:00; every quest and heart scene has something to do.
- **26 Dec:** the love letter at the start of a new game, only then; a new game starts with nothing on; painted icons instead of weak emoji; cards, battles, Odin and Potty stay as they are; bath, brushing and cooking are the last thing that gets better, then the game is finished.

## A fresh director chat
"Raising Lara. You are my director. Attach the repo maxsteelisjust-a11y/rasing-lara, pull, and read docs/director/BRIEF.md first. It tells you what else to read."
