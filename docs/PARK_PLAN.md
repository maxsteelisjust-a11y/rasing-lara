# Park plan (owner asked 20 Dec 2026: "set up for the park", with cards in mind)
Goal: leave the house, play and train outside, dig up the first cards. Built in small stages so each one is a cheap
session (Sonnet Medium unless noted). Read DESIGN §5, §6, §8 first. No stage needs the one after it.

## Stage E1: the park scene (walk out, walk back)
- `src/data/zones.js` (new): zone list, each = scene art day/night, exits (left/right), spots, gates. Park first.
- Park scene reuses Room (shell + slots + camera), but wider (DESIGN §4.0: outside is shown wider). Front door in the
  bedroom opens it (replaces "Park opens soon"). Exit toward the town = "Town opens soon"; toward the meadow = locked
  ("Lara needs Track 2").
- Map sheet gets a Park pin; Home button works from the park. Zone dock for the park is already in `zoneDocks.js`.
- Art: the real park (`rooms/park_day/night`) is in the game since E1. The small 720 px early sketches (`park_meadow_*`, `park_fountain_*`,
  `park_woodland_*`, `park_grove_night`, `park_lake_night`) were removed in the cleanup (21 Dec 2026; git history keeps them). Final art = wishlist "Park pack" below.
- Done when: bedroom door → park → back works, day/night, Lara walks, fetch works there.

## Stage E2: training (3 skills first) — DONE 20 Dec 2026 (see LOG)
- `src/data/skills.js`: Sit/Wait/Paw, Come, Jump (rest of the list later). XP, levels 1-10, tier caps (cup gates come in E5).
- Training spot in the park (mat + hurdles). Each skill is a minigame in `data/minigames.js` using the existing
  mechanics (ring, hold, trace). Levels make it harder. Skill levels show on the Journal profile page.
- Done when: train 3 skills, see them level, a "Lara needs Jump 2" message appears at a gate.

## Stage E3: dig spots + CARD groundwork (the owner's card idea starts here) — DONE 20 Dec 2026 (see LOG)
- `src/data/cards.js`: the **12 wave-1 cards** of `docs/CARDS.md` §5 as data only: id, name, rarity (common/rare/epic/legendary;
  legendary = visitors + specials), type (friend/move/gift), cost, power, heart, keywords/effects, text, art. No elements (owner scrapped them). Cards are friends (characters from the fandoms, owner 22 Dec 2026; no longer animals), moves and gifts. NO battle rules yet.
- Collection: the card binder in the lounge opens a Collection page in the Journal (grid, locked = silhouette,
  count "7/12", new-card "!" badge). Save stores owned cards + counts; duplicates give coins.
- Dig spots in the park: sparkle crack appears; tap Lara near it, Dig minigame (needs Dig skill 1, so add Dig to
  E2 if easy); loot table in `data/loot.js` (coins, seeds, forage, cards by rarity).
- Done when: dig a spot, a card pops up with a reveal animation, it shows in the binder.
- Card battles (rules, deck, AI) = separate Opus design session later (DESIGN §8). Don't build rules in E3.

## Card design session — DONE (20 Dec 2026): decisions are in DESIGN §8 and `docs/CARDS.md`
(original brief kept below for the record)
Owner direction (20 Dec): no elements; rarity Common / Rare / Epic / Legendary; Legendary = visitors (+ other special
things). Opus should decide and write into DESIGN §8 + `docs/CARDS.md`: card types and effects, stat scale per rarity,
how many starter cards (about 12) and their names, drop rates per source (dig, quests, cups, shop packs), duplicate
rules, hero card for Lara, how Moon Energy fits, a first draft of battle rules (hand, energy, turns, win condition,
how much strategy a beginner/cosy audience wants), and the list of card art still needed. Keep it simple and gentle.

## Stage E4: first visitor (Gojo chain) — DONE 20 Dec 2026 (see LOG)
- Visitor system (`data/visitors.js`), dialogue panel, friendship hearts, first quest. DESIGN §7. Opus Medium.

## Stage E4b: meeting events (owner idea 20 Dec, DESIGN §7.1) — DONE 20 Dec 2026 (see LOG); Pomni + Jax + circus wait
- `src/data/meetings.js` + `src/systems/meetings.js`: trigger conditions (day, skill, first-time flags, TV on, dig count,
  zone entered), short scene steps (dialogue + optional tiny minigame), results (unlock visitor, first heart, home zone,
  map teleport). Data only per visitor.
- Build the ones that need no town: **Gojo at the meadow gate**, **Mahito's missing toy + clue trail**, **Vox on the lounge TV**,
  and a **stand-in Pierrot goose scene** at the park gate. Pomni and Jax and the Moonlit Circus zone come after E5 and the circus art.
- Done when: each triggers once at its condition, never twice, survives save/load, and visitors unlocked this way show in the Friends page.

## Stage E5: cups (needs E2 + E4) — DONE 21 Dec 2026 (see LOG)
- Park stage show, 3 rounds, rosettes, prizes, tier gates. DESIGN §5.2.
- Built: `data/cups.js` (Puppy / Garden / Moon / Star for every trainable skill, prizes per skill, the show's words), numbers in
  `ECONOMY.cups`, `systems/cups.js`, `ui/cups.js` (Cups on the park dock) + `ui/cupShow.js` (the stage). Save v17 (`state.cups`).

## Art needed (add to docs/ART_WISHLIST.md "Park pack"; owner gets ChatGPT/Astra to make it)
Real size from the start (lesson from the house): scenes 1254x1254, other pieces see tiers.
| Tier | Items | Size each |
|---|---|---|
| P1 Park scene | park DAY + NIGHT, matching layout: wide grassy park, fountain, a PATH leaving left (to town) and right (to the meadow), scenery that continues across both edges, a clear empty lawn for walking, a spot for a training mat | 1254x1254 each, 2 images |
| P2 Training props | hurdle, tunnel, cones, training mat, 2-3 low agility poles, a signpost with 3 arrows | 400 px, 1 image (3x3) |
| P3 Dig + loot | dig-spot sparkle crack (1 static, 8-frame 96x96 fx sheet), mound of soil, seed packet x3, buried chest (closed/open), 4 forage items exist already | 300 px, 1 image |
| C1 Card frames (DONE: the owner supplied the final frames, nothing to reuse any more) | 4 rarity frames (Common, Rare, Epic, Legendary) + card back. Astra already made 5 element frames + star + back (staged in `assets/incoming/park_priority/`): REUSE them as placeholders now (Common=grass/sage, Rare=water/blue, Epic=dark/plum, Legendary=star; fire + light spare). Only regenerate if the owner wants them to look more distinct per rarity | staged, 700x980 |
| C2a Card art (wave 1) | 12 card pictures + Lara hero: bunny, butterfly, hedgehog, duckling, mouse, Happy Hop, Cosy Bow, fox, owl, Starlight Stag, Gojo orb, Moon Sprite (done with animals; since 22 Dec the animals are replaced by characters, mapping in `docs/CARDS.md` §5; full lists: `docs/CARDS.md` §12; the other 20 = C2b later). Dark-free, cute | 512 px, 13 on 3 images |
| C3 Card extras | card pack (closed), pack opening glow, new-card sparkle, 4 rarity gems (no element icons now) | 256 px, 1 image |
| C4 / C5 (later, with the duels) | duel table backdrop 1254x1254, duel UI icons (Power, Heart, Star gem, Cuddle, Moon Energy, End turn, Hint) 256 px | see `docs/CARDS.md` §12 |
Later (not now): meadow, woods, lake, town scenes; more cards; dock icons Train/Cups/Visitors.

## Session prompts (paste into Code, one per stage; say which)
> Read CLAUDE.md, docs/TEAM.md, pull, read newest LOG. Claim "Park Stage E<N>" on the board. Do only docs/PARK_PLAN.md
> stage E<N> (and the DESIGN sections it names). Data in src/data, no new logic where data will do. Test at 360x820 first, then 412x880,
> commit to main, update Status + LOG + wishlist, list "Art needed".
