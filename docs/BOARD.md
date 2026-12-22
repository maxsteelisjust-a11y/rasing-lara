# Task board
Claim a task by putting your name in brackets, push that change, then start. Tick `[x]` when done.
Format: `- [ ] [Name] task — where it's described`. No name = free to take. Owner can reorder anything.

## Now (owner decisions waiting to be built on top of step 1)
- [x] [Astra] C8 duel polish icons: Duo and Gift — SOURCE STAGED 22 Dec in `assets/incoming/duel_polish/`; Claude to process.
- [x] [Claude] Duel art in + table mats (done 22 Dec 2026): 5 mats with a saved picker (looks only), the 5 Move/Gift cards live, 12 duel icons in, save v20 — CARDS.md §13.
- [x] [Claude] Sharpen visitor lines + battle words (Code, Sonnet High): Mahito as the puppet master, others sharper (docs/VOICES.md, docs/CHARACTERS.md); duel wording goes normal with praise for Lara (CARDS.md §13).
- [x] [Claude] Card duels B2 (done 22 Dec 2026): into the real game (deck screen + Auto-fill, guided practice with Gojo, visitors as opponents, small rewards, care bonus) — docs/CARDS.md §9, §13.
- [x] [Astra] Duel art C4, C7, C6, C5 — SOURCE STAGED 22 Dec in `assets/incoming/duel_art/`: five portrait mats (including owner-approved themed revisions), five card pictures and one 12-icon atlas; Claude to process and integrate.
- [x] [Claude] Card duels: final rules + challenge (done 22 Dec 2026; the owner handed over the decisions): moonlight pillow fight, 5 or 6 turns each, 3 opponent levels, Hint — docs/CARDS.md §7.
- [x] [Claude] Card duels B1 (done 22 Dec 2026) (owner 22 Dec 2026): duel rules engine + stand-in opponent (no real AI, no new art, no rewards, no save change), "Try a duel (test)" button in Settings, plain-Node rules test — docs/CARDS.md §4, §6, §7, §10.
- [x] [Astra] Character card art batch 2 (6) + two Batch 1 refinements — SOURCE STAGED 22 Dec in `assets/incoming/card_characters2/` and revised Alastor and Luigi in `assets/incoming/card_characters1/`; all 17 source tiles available, owner review pending; switches OFF.
- [x] [Astra] Character card art swap batch 1 — 11 source tiles staged in `assets/incoming/card_characters1/`; owner-requested Alastor expression and more recognisable original green gardener (Luigi slot) refinements staged 22 Dec; review before active use. Keep switches OFF.
- [x] [Claude] Room safe zone (owner 22 Dec 2026): every tappable prop, exit sign, dig spot and visitor fully on screen at 85% zoom, none overlapping (tap areas too), clear of the top bar and dock; fix park dig vs Home sign, Meadow sign vs Mahito's burrow, lounge plush shelf + bathroom tub cut off, bedroom Lounge sign on the crate; overlap check in tools/check_content.mjs; rule in docs/ROOM_LAYOUT.md; every decorate option fits — DONE 22 Dec: `core/layout.js` + checker rules, ROOM_LAYOUT 'Safe zone'; house + park fixed with data only.
- [x] [Claude] Backgrounds polish (done 22 Dec 2026) (owner 22 Dec 2026): dress edges and corners of each room like the bedroom (docs/ROOM_LAYOUT.md "Room feel benchmark") with non-tappable decor from existing art, keep exits clear (fridge vs Lounge door), clearer bedroom Lounge doorway, Lara wanders between favourite spots, light ambience (Wave 10 smooth); park path art waits for Astra.
- [x] [Astra] Approved park entrance patch — SOURCE STAGED 22 Dec in `assets/incoming/park_path/`; day/night final pair with small feathered bottom-centre dirt patch, clear lawn and rear gate paths retained. Claude to process during Backgrounds polish.
- [x] [Astra] Grinch + Max source art (12 Grinch poses, 6 Max poses + antler event sit, 8 heads, 2 portraits, duo and 2 card tiles) — SOURCE STAGED 22 Dec in `assets/incoming/grinch_max/`; README lists cell order and cleanup; Claude to process.
- [x] [Claude] Grinch + Max as visitors + the Christmas scene (owner 22 Dec 2026, Code, Sonnet High, art is staged in `assets/incoming/grinch_max/`, process it first; the scene also needs the small Christmas art block, use placeholders if it is missing): CHARACTERS 8 and 9, DESIGN 18.5, CARDS (Legendary Duo pair), line pools in VOICES. Data only after the art exists. — DONE 22 Dec: art processed, all data built and switched OFF with `CHRISTMAS_OFF` (data/seasons.js), tested with the switch flipped at runtime; turn on only when the owner says go.
- [x] [Claude] Content safety (done 22 Dec 2026): "ready but off" + item uses + checker (owner 22 Dec 2026, Code, Sonnet High, AFTER "Integrate portrait backgrounds"): build docs/CONTENT_RULES.md sections 1 to 3, fix the label slip in section 4, then add the 17 character cards as `off: true`. The game must look and play exactly the same afterwards.
- [x] [Claude] Card roster swap (done 22 Dec 2026): all 17 characters on, the 8 animal cards gone, save v18 moves owned copies, six visitor gifts swapped (Gojo 6 = Alastor for now), starter deck + digs updated — docs/CARDS.md §5.
- [x] [Claude] Visitor line fixes (done 22 Dec 2026) (Code, Sonnet Low, text only in `src/data/visitors.js`): the list in docs/VOICES.md "Line check". Includes a real mix-up: Jax's quest asks for a bone biscuit but needs the Chew bone. Do it AFTER "Integrate portrait backgrounds": visitor spots live in the same file.
- [x] [Astra] Portrait backgrounds for all seven playable places — 14 owner-approved day/night WebP sources (1080×2400) staged in `assets/incoming/portrait_rooms/` with placement README (22 Dec 2026); cottagecore lounge selected, no active art changed.
- [x] [Claude] Integrate portrait backgrounds (done 22 Dec 2026) (Code) — process `assets/incoming/portrait_rooms/` using README and ROOM_LAYOUT, re-place furniture, exits, floor/depth, entries, digs, visitors and ambient glows; regenerate manifest, verify day/night and transitions at 360×820 first and 412×880 second. Circus fixed evening remains until director decides clock lighting.
- [x] [Claude] Trim CLAUDE status — 21 older entries moved to docs/STATUS_HISTORY.md, 6 kept, rule 9 updated (21 Dec 2026)
- [x] [Claude] Small UI fixes (done 22 Dec 2026) (Code, Sonnet Medium, AFTER "Integrate portrait backgrounds" and the potty, because it touches the same room and exit files): CLEANUP_REPORT section 4 items U3 (hide other visitors during a meeting), U5+U6 (drop the Journal Quests tab, 7 tabs fit), U7 (hide only the Fast-forward test row; keep the Lara size slider for now), U8 (minigame gauge covers Lara's corner picture), U9 (park meadow sign says "The meadow opens later" until Track can be trained), lounge Cards dock button gets a picture instead of the emoji. Test 360x820 first, then 412x880.
- [x] [Claude] Screen fill + exits (done 21 Dec 2026, numbers in `src/data/bands.js`) (owner 21 Dec 2026, Code, Sonnet Medium): rooms are square 1024x1024 art on tall phones (about 9:16), so there are empty bands above and below. (1) Fill the bands in code with art-matched sky above and soft floor below, no stretching; lower band = walkable floor; keep all slots and spots working. (2) Shrink visitors a little and space their park spots so they do not cover the gate, hurdle and cones; move the need bubble off the cones. (3) Easy exits: soft pulsing arrow or sparkle at each door, gate and edge, bigger tap area, Lara walks to the exit when tapped, edge labels pulse when she is near, Map shows a you-are-here pin. Numbers in src/data. No new art. Also from the cleanup audit (docs/CLEANUP_REPORT.md section 4): U2 park visitors overlap at noon and Gojo is cut off at the left edge; U4 signs vs Lara's speech bubble; U10 side exit labels are cut off at the screen edge (pin them inside the visible edge; worst at 360). Test at 360x820 FIRST (the player's Blackview Wave 10, the main phone, taller and thinner, 20.5:9) AND 412x880 (owner's Samsung S26 Ultra): the filled bands must look right on both; the Wave 10 wins if they conflict.
- [x] [Claude] Moonlit Circus (small): Tent Gate + Stage processed, zone with 2 places (opens at Pierrot 2 hearts), Pomni + Jax meeting + visitors, circus cups — done 21 Dec 2026, DESIGN 7.2; Lantern Lane / Willow Bridge, circus minigames and Pierrot's stories are later
- [ ] [ ] Approved extras (owner yes 21 Dec 2026), each its own task, after the circus. Spec in DESIGN section 18, art in the wishlist. Do not start a block until its art is processed: Christmas present (18.5) · park animals (18.2) · visitor costumes (18.4) + decorations (18.3) · group events (18.6) · house upgrades (18.1)
- [x] [Claude] Park Stage E5: cups (stage show, 3 rounds, rosettes, prizes, tier gates) — done 21 Dec 2026, save v17; stage/judge/crowd art on the wishlist
- [x] [Claude] Cleanup audit (deletes nothing): asset-usage trace + UI screenshot review → `docs/CLEANUP_REPORT.md` — done 21 Dec 2026, `tools/trace_assets.mjs`; plan in `docs/CLEANUP_PLAN.md`
- [x] [Claude] Cleanup removal — done 21 Dec 2026: 4 commits (5 inbox folders, `park_priority/`, group A1, group A2 without `items/`), manifest 672 → 609; the Quests tab goes in "Small UI fixes"
- [x] [Claude] Process Tier 2 poses, extra heads and E4b meeting art — wired (21 Dec)
- [x] [Astra] E4b meeting art: grumpy goose (2 poses), Prank Burrow and optional Vox TV glitch state — source staged in `assets/incoming/e4b_meetings/` (21 Dec); Claude to process
- [x] [Astra] 14 additional visitor dialogue heads (7 visitors × surprised/shy-sad) — source staged in `assets/incoming/visitor_dialogue_heads_extra/` (21 Dec); Claude to slice/register and connect moods
- [x] [Astra] Visitor pose kit Tier 1: Pomni solo + Jax solo + SMG4 — 54 standard pose sources across all 9 sheets staged in `assets/incoming/visitor_poses_round1/`, `visitor_poses_round2/` and `visitor_poses_round3/`; Claude to slice/process (21 Dec)
- [x] [Astra] Visitor pose kit Tier 2 gap-fill for Gojo, Mahito, Vox and Pierrot — 24 new pose sources across four sheets staged in `assets/incoming/visitor_poses_tier2/`; Claude to slice/process (21 Dec); existing talk/annoyed fallbacks retained as explained in README
- [x] [Astra] SMG4 art set (portrait + 5 poses, 3 head icons, Legendary card art, buffering ring + flash fx, plush) — source art staged in `assets/incoming/visitor_poses_round1/`; Claude to process
- [x] [Claude] Add SMG4 (done 21 Dec 2026; art processed too): `visitors.js` entry + `meetings.js` meeting + `HOMES.glitch_studio` + `cards.js` card, all specified in `docs/CHARACTERS.md` section 7, VOICES.md and CARDS.md
- [x] [Astra] Moonlit Circus owner-approved wine/gold lighting revision + Lantern Lane and Willow Bridge — all four sources staged in the two Circus inbox folders
- [x] [Astra] Moonlit Circus small zone art — Tent Gate + Stage staged, processed by Claude (21 Dec 2026)
- [x] [Astra] 18 visitor dialogue head icons (6 visitors × neutral/happy/annoyed) — source staged in `assets/incoming/visitor_dialogue_heads/`
- [x] [Astra] C2c visitor Legendary art + Daddy's Warm Hug — source staged in `assets/incoming/card_visitors/`; for E4, not E3
- [x] [Astra] C2a wave-1 card art and Lara hero — source PNGs staged for E3 in `assets/incoming/card_wave1/`
- [x] [Astra] C3 card extras — source staged in `assets/incoming/park_dock_card_extras/`
- [x] [Astra] Park dock art: Train, Cups, Visitors — source staged in `assets/incoming/park_dock_card_extras/`
- [x] [Claude] Session C UI pass + fixes: slim top bar, zone dock (docs in DESIGN §12), tap-Lara ring, bubble needs, Journal book, zoom slider, furniture spacing, house lighting bug, minigame Ready/Go + praise placement, plush dolls to the lounge
- [ ] [ ] Fitting room in Settings: pick pose + item, drag/pinch/rotate, Save + Copy numbers — DESIGN §4.0

## Next (roadmap step 2: care loop, house)
- [ ] [ ] Quests that give the plush rewards (data is `quest:` in `toys.js`; everything owned for testing) — DESIGN §4.8
- [ ] [ ] Unlocks for decor: shop / friendship / quest / explore (data is in `furniture.js` `unlock`; everything owned for testing now) — DESIGN §4.8
- [x] [Claude] Potty / toilet mechanic (done 22 Dec 2026) (owner approved 21 Dec 2026, Code, Sonnet Medium, AFTER "Integrate portrait backgrounds", so the toilet goes into the new bathroom): toilet slot in the bathroom (`furniture/toilet`), tap it or the Potty dock button, Lara sits, Daddy says "Hold it, hold it… Go!" and "Good girl!" (several variations), bladder refills, small bonus, oops if the need hits 0. Full spec DESIGN §4.4. Art for the sitting pose is on the wishlist (placeholder until then)
- [ ] [ ] Sleep via lamp + dream bubbles, cuddle bonus — DESIGN §4.5
- [ ] [ ] Petting zones (head, ears, chin, belly, tail) — DESIGN §3.4, §4.7
- [ ] [ ] Sickness + conditions with effects — DESIGN §3.2
- [ ] [ ] Egg hatch + ages (puppy → young → grown) — DESIGN §3.3
- [ ] [ ] Content: more foods + recipes (tables exist: `food.js`, `recipes.js`), more speech lines, daily wish — DESIGN §3.4, §4.1

## Later (roadmap steps 3–8)
- [ ] PARK PLAN in docs/PARK_PLAN.md: stages E1 scene, E2 training, E3 dig spots + cards (data, collection, no battles), E4 visitor, E5 cups. Claim a stage before starting.
- [ ] Skills data + park training area: Sit/Wait/Paw, Come, Jump, Agility, Track, Dig, Swim, Performance minigames — DESIGN §5.1
- [ ] Cups: staged dog-show on the park stage, tier gates on skill levels, prizes — DESIGN §5.2
- [ ] Training / cup / job numbers in `src/data/economy.js` (care-loop numbers are there) + diminishing returns — DESIGN §13
- [ ] Zones data (`zones.js`): Park → Meadow → Woods → Deep woods → Lake, skill-gated obstacles, dig spots, villager homes + teleport map, friend-quest item spawns — DESIGN §5.3, §6.2
- [ ] Lounge as the collection area: plush display (2 styles), sofa, TV and the moon card binder are in (Session D); the binder opens when cards exist — DESIGN §4.8, §8
- [x] [Claude] Card design session (20 Dec 2026): rarity, 32-card first set, battle rules, odds, art list — DESIGN §8, `docs/CARDS.md`
- [ ] Card game build (design is final, see `docs/CARDS.md` §10): E3 collection + 12 wave-1 cards (park plan), then B1 duel engine, B2 AI + practice + deck screen, B3 packs + shop, B4 wild duels + cups
- [ ] Garden (+ garden minigames; cooking is done) — DESIGN §9
- [ ] Town: shops, decorating, jobs, competitions — DESIGN §6.1, §10
- [ ] Trails, card finds, card duels — DESIGN §6.2, §8
- [ ] Sound, haptics, notifications, APK — DESIGN §15 step 8

## Done
- [x] [Claude] Visitor pose Tier 1 processed (Pomni/Jax/SMG4, 54 poses + SMG4 extras), poses wired to moments, SMG4 added as data: visitor, meeting, card, plush, home (21 Dec 2026)
- [x] [Claude] 18 dialogue head icons processed and shown in the talk panel by line mood (21 Dec 2026)
- [x] [Claude] Park Stage E4b (20 Dec 2026): meeting events as data (Gojo gate, Mahito trail, Vox TV, Pierrot goose stand-in), visitors unlocked by meetings, Friends' places on the Map, Pomni/Jax/circus locked data, save v16
- [x] [Claude] Park Stage E4 (20 Dec 2026): Gojo visits the park (9–19h), dialogue panel, hearts 0–10 (chat / gift / orb fetch daily, quests), heart scenes with cards (2 Cheeky Fox, 4 Gojo, 6 Starlight Stag), 3-quest chain → Gojo plush, Friends page, save v15
- [x] [Claude] Owner feedback (20 Dec 2026): tap-to-dig with dirt splats + proud turn, softer crack, Play on the tap-Lara ring with her favourite toy (picked in the house toy sheet), park basket removed, save v14
- [x] [Claude] Park Stage E3 (20 Dec 2026): owner's card frames, `data/cards.js` (12 W1 + 6 visitor Legendaries locked), loot table, dig crack in the park + Dig skill/lesson + dig minigame, reveal (starter chest, card flip, finds), Cards page = lounge binder, spares → coins, park dock icons, save v13
- [x] [Claude] Park Stage E2 (20 Dec 2026): P2 training props processed; `data/skills.js` (Sit/Wait/Paw, Come, Jump; Track listed as soon) with XP + levels capped at 3; training mat + hurdle + cones in the park; Train dock button + mat open a skill picker; 3 training minigames that grow harder per level; skills on the Journal profile + Skills page; meadow gate reads the skill data; save v12 + `tools/test_save_migration.mjs`
- [x] [Astra] Park P2 training props + optional home gate and P3 dig/loot source art staged; Claude to process in E2/E3 (20 Dec 2026)
- [x] [Claude] Park Stage E1 (20 Dec 2026): park scene from Astra's P1 art (day/night), bedroom front door ↔ park, Home sign, Map pin, town = soon, meadow = locked ("Lara needs Track 2"), fetch with a picnic basket; `src/data/zones.js`
- [x] [Astra] Park plan P1 + C1 priority source art staged; Claude to process — docs/PARK_PLAN.md (20 Dec 2026)
- [x] [Claude] Session D (Dec 2026): processed Astra's Session C art (bathroom + lounge shells, lounge sofa/TV/bookcase/binder, bath + cooking props, steam fx, food/dish pictures, dock/ring icons, Journal cover + paper) + furniture consistency check (outlines softened; regeneration list in ART_WISHLIST)
- [x] [Astra] Produced approved Session C art batch: 4 room shells + 50 sprite/FX elements in 7 sheets, staged in the art inbox (Dec 2026)
- [x] [Claude] Session B (Dec 2026): art inbox processed (kitchen shells + fridge/stove states, table/stool, 3 lamps on/off, 3 wall art, 12 care items, trot/tug poses); bedroom lamp + wall art slots
- [x] [Claude] Minigame engine + feedback kit + 5 mechanics (ring, stir, rub, hold, trace), all minigames as data, Practice in Settings (Dec 2026)
- [x] [Claude] Room exits: doors + edge slide bedroom ↔ lounge ↔ kitchen ↔ bathroom, Map sheet, "Park opens soon" (Dec 2026)
- [x] [Claude] Kitchen on shell + slots (fridge, stove, table, stool, mat); fridge Market, food menu with buy-missing, 4 cooking minigames; `src/data/economy.js` (Dec 2026)
- [x] [Claude] Bowls fill 50% + refill cooldown, empty/full pictures, Lara eats/drinks there (also by herself), kitchen prompt; fridge drinks (Dec 2026)
- [x] [Claude] Bath (scrub, rinse, towel, shake) at the bathroom tub + brushing; Care menu on the bar (Dec 2026)
- [x] [Claude] Installed all 10 beds as Decorate styles + plush shelf slot; removed code bed-turn (Dec 2026)
- [x] [Astra] Decorated pastel open-door puppy crate source from owner reference (Dec 2026)
- [x] [Astra] Cute bed concept refresh: two new three-design sheets (six alternatives) staged for Claude in the bedroom art inbox (Dec 2026)
- [x] [Claude] Owner feedback pass (Dec 2026): basket bottom-left, smaller angled bed, softer lid blink, talk box with nap phrases, plush corner (5 plushies, quest-unlock data), hold-to-aim fetch with dotted arch + impatience lines
- [x] [Astra] Generated Session B art: matching square kitchen shells, six furniture sprites/states, twelve care items, six lamp sprites/states, three bedroom wall art variants and two toy-play poses (art inbox; Dec 2026)
- [x] [Claude] Session A (Dec 2026): camera (70% view, edge follow, Zoom setting), tap-to-walk / hold-to-follow / tap-to-pet, Lara 20% smaller + size slider + soft outline, room tint, contact shadow, rim light
- [x] [Claude] Art inbox processed: bedroom shell pair, 27 bedroom pieces, kitchen decor + props, fx, need icons, lavender feedback kit (429 images in manifest) (Dec 2026)
- [x] [Claude] Room shell + slots system, 3 styles per slot, Decorate screen, carpets flattened to the floor, bedroom rebuilt on the shell (Dec 2026)
- [x] [Claude] Toy basket: favourite toy on her own; toy sheet with fetch and tug (Dec 2026)
- [x] [Claude] Home button on the bottom bar (Dec 2026)
- [x] [Astra] Recoloured all 44 feedback/UI pieces in owner's preferred lavender theme; included exact approved Good girl! hero and archived the five superseded sheets (Dec 2026)
- [x] [Astra] Generated art batch 3: 44 minigame feedback/UI pieces, six empty bowls and six kitchen decorations (art inbox; Dec 2026)
- [x] [Astra] Generated 21 separate bedroom decor and toy sprites (art inbox; Dec 2026)
- [x] [Astra] Generated matching bedroom shell day/night PNGs (staged in art inbox; Dec 2026)
- [x] [Astra] Play-build GitHub Action: tested single-file HTML and automated latest Release (Dec 2026)
- [x] [Claude] `tools/make_manifest.py` regenerates `assets/manifest.js` (Dec 2026; the manifest said "generated" but no script existed)
- [x] [Claude] Step 1 Foundation: rig, needs, save v2, clock, HUD v2, full screen (Dec 2026)
- [x] [Claude] Design notes: controls, build order, art guide, art inbox (Dec 2026)
