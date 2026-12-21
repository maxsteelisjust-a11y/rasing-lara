# Raising Lara — brief for Claude (read this first, every session)

A cosy pet simulator. Daddy (the player) raises Lara, a pink fluffy puppy, from egg to adult.
Personal project, never published. Owner works ONLY from a Samsung phone. Final target: Android APK.
Full design lives in DESIGN.md — read only the section you need.

## Golden rules
1. **Never open image files** unless the task is about that image. To know what art exists,
   read `assets/manifest.js` (names + sizes). Never base64-embed images in code.
2. **Read only the files the task touches.** Every file starts with a one-line comment saying
   what it does — use `grep -n "^// " src -r` to find the right file instead of reading everything.
3. **Content is data, not code.** New items, foods, accessories, visitors, quests, skills, rooms
   go in `src/data/*.js`. Systems read the data. Adding content should never need new logic.
4. **No patching on top of old code.** Replace the old version. Never leave "legacy", "replaced by"
   or duplicate systems behind.
5. **One system per file, under ~400 lines.** Split when it grows.
6. **Light Lara only.** Dark Lara was removed. No theme switching.
7. **Keep the art style:** soft pastel pink/lilac pixel art, warm lantern light, roses, moons, bows.
8. Test in headless Chrome and look at a screenshot before saying it's done. **Main target phone = the player's Blackview Wave 10** (720x1640, 20.5:9, 6.88 in, 120 Hz, entry-level chip): test at 360x820 FIRST and keep effects light. Owner's Samsung S26 Ultra (about 19.5:9) is the second target: also check 412x880. Both must look right; when they conflict, the Wave 10 wins. Never design for one shape only.
9. At the end of a session, update the "Status" section below in 3–6 lines.
10. **Commit straight to `main`** with a clear message (solo project, no pull requests needed).
    Owner works from a phone: never ask them to run commands; do it yourself.
11. Owner is a beginner: explain results in plain words, short, no jargon.
12. **Art requests:** the owner makes new art with ChatGPT using a separate art kit (not in this repo).
    Whenever work needs art that doesn't exist (a new room, props, poses, icons, a visitor, a day/night
    version, fixes to size or colour), say so clearly at the END of your reply under **"Art needed"**:
    what, how many, size relative to Lara, and which phase of the roadmap needs it. Also keep a running
    list in `docs/ART_WISHLIST.md` (add new items, tick off processed ones). Don't block on missing art:
    use a simple placeholder and keep going.
13. **Teamwork (Claude + Astra):** read `docs/TEAM.md` once, then each session: pull, read the newest
    `docs/LOG.md` entries, claim your task on `docs/BOARD.md` before building, add a LOG entry at the end.
    New ideas go to `docs/IDEAS.md` until the owner says yes.

## Tech
- Phaser 3 (vendored in `lib/phaser.min.js`), plain ES modules, **no build step**.
  World/animation = Phaser canvas. Menus, HUD, journal = HTML/CSS overlay in `src/ui/`.
- Runs from any static host (Claude artifact link / GitHub Pages). Later wrapped with Capacitor → APK.
- Save = `localStorage` key `raisingLara.save`, versioned, with migrations in `src/core/save.js`.

## Map
```
index.html            loads lib + src/main.js, holds UI overlay root
src/main.js           boots Phaser, registers scenes
src/core/             state, save, clock (day/night), event bus, asset loader, scene manager
src/systems/          needs, decor (furniture per slot), wallet (coins), fridge, cooking, bowls, care (bath/brush),
                      rewards (star bonus for care minigames), skills (XP, levels, gates, training), cards (owned, new,
                      spares → coins), dig (crack per zone, loot rolls, starter chest), friends (hearts, quests), meetings
                      (meeting triggers + results), cups (dog-show + circus gates, rounds, rosettes, prizes, cap lifts), places (zones that must be earned: `opens`); later: aging, garden, shop…
src/actors/           Lara.js = Lara's rig (poses, accessories on anchors, carried toy), laraLook.js = soft
                      outline + rim light + shadow, brain.js = her behaviour, toyPlay.js = toy games
src/scenes/           Boot (loading), Room (every home room, from data/rooms.js; runs as 'Room' + 'RoomB' so the
                      next room slides in) + roomCamera, roomInput (touch), roomProps (furniture in slots),
                      roomBackdrop (shell, lanterns, particles), roomExits (doors/edges), roomLamp, roomBowls,
                      roomCare (eating, fridge door, stove, after-bath), plushShelf, needBubble (low need by Lara),
                      digSpots (sparkle crack outside), digAction (tap-to-dig), visitors (friends in a zone),
                      meetingScene (first-meeting scenes); the Moonlit Circus (Tent Gate + Stage) are room-shaped zones in data/zones.js;
                      Town, Trail… get their own scene later
src/minigames/        shared minigame engine (overlay scene), rating, feedback kit, mechanics/ (ring, stir, rub,
                      hold, trace) — see docs/MINIGAMES.md
src/ui/               hud (slim top bar: face → needs card, coins, sun/moon, Journal cover with "!"), dock (5 slots,
                      zone-aware from data/zoneDocks.js), ring (tap Lara: pet, cuddle, treat, play, talk; data/ring.js), icon
                      (picture-or-emoji for buttons),
                      journal + journalPages (one book: profile, diary, collection, settings…; data/journal.js),
                      sheets (dress-up, decorate, toys, map, care, kitchen = fridge + Market + food menu, bowls
                      prompt, training = skill picker, cups = cup picker, dog-show or circus), cupShow + cups.css (the stage show), cardView + cards.css (one card in HTML), cardsPage (binder),
                      cardReveal (finds), dialogue + dialogue.css (visitor panel), visitorTalk, friendsPage, full screen
src/data/             all content tables (zones = places outside the house, poses, accessories, needs, rooms, furniture, toys, food, recipes, care,
                      minigames, praise, economy = every price/reward number, camera, sky, speech…)
tools/rig.html        dev page: every pose wearing accessories, to tune anchors in data/lara.js
tools/test_save_migration.mjs  loads an old save in headless Chrome and checks it upgrades (see its header)
tools/make_manifest.py  rebuilds assets/manifest.js after adding/removing images (python3 tools/make_manifest.py)
tools/trace_assets.mjs  walks every screen in headless Chrome, records which images load (+ screenshots); --check = fail on a 404.
                      Findings: docs/CLEANUP_REPORT.md (+ picture sheets in docs/cleanup_shots/)
assets/<group>/       webp images: lara, rooms, items, furniture, accessories, visitors, fx, particles, ui, cards
assets/manifest.js    generated list of every image (name → file, w, h, frames)
assets/incoming/      owner's new art waiting to be processed (see its README + ART_GUIDE.md)
docs/reference/       reference images (pose sheets, minigame + dialogue style); not game art
docs/MINIGAMES.md     minigame engine, mechanics, rating, feedback kit (read before building any minigame)
docs/CARDS.md         the card game: cards, rarity, duel rules, odds, art list (read before any card work)
docs/CHARACTERS.md    the seven visitors: personality, likes, never-lists, heart ladders; docs/VOICES.md = line standard (read before ANY visitor text)
docs/director/       private planning notes for the Claude chat. Code, Astra and other helpers: skip this folder
docs/TEAM.md          how helpers work together; docs/BOARD.md tasks, docs/LOG.md diary, docs/IDEAS.md ideas
ART_GUIDE.md          look, palette, character-vs-world rule, how new art is made and processed
```
Rooms = an empty shell pair (`<room>_shell_day` / `_night`) + furniture slots filled from data; props are sized
as a share of Lara's height, never baked into the room. fx sheets are 8 frames of 96×96.
Full-screen layout: the canvas is as tall as the screen; the camera shows ~70% of the room (Zoom slider in
Journal → Settings, 50–100%) and only glides when Lara nears a screen edge. Hold a piece of furniture = Decorate.
Accessories: only pastel pieces that match Light Lara (dark collars collar0–11 stay out of the game).

## Status
- Session 1 (Dec 2026): assets sorted, design doc, Phaser skeleton.
- Session 2 (Dec 2026): **Roadmap step 1 done.** Lara rig (25 poses, breathing, blinking, hops, facing,
  accessories pinned per pose), behaviour brain (wanders, naps, sleeps in her den at night, talks when a
  need is low), needs with moods/conditions, save v2 (migrations, backup, autosave, offline catch-up),
  smooth clock with phases, HUD v2 + bell + dress-up + settings, full-screen layout with camera follow.
- Astra (Dec 2026): offline phone build/release automation complete; matching bedroom day/night shell art, 27 separate bedroom decor/toy/bowl sprites, six kitchen decorations and five minigame feedback atlases (44 pieces) recoloured to owner's approved pearly lavender theme plus exact Good girl! hero, all processed into the game by Claude; superseded pink atlas art archived outside runtime.
- Session A (Dec 2026, Claude): camera (70% view, edge follow, Zoom setting), tap to walk / hold to be followed /
  tap to pet, Lara 20% smaller + size slider + soft outline, room tint, shadow, rim light; art inbox processed
  (429 images); rooms are shell + slots (bed, carpet, bowls, toy basket, 3 styles each, Decorate screen, all
  unlocked for testing); toy basket (favourite toy, fetch, tug); Home button.
- Astra (Dec 2026): all Session B requested source art staged: square kitchen day/night, table/stool and fridge/stove states, 12 care items, 3 lamps with on/off states, 3 bedroom pictures, two candidate toy poses. See inbox README; not yet integrated.
- Session A2 (Dec 2026, Claude): owner feedback: basket bottom-left, smaller angled bed, lid blink, 💬 talk box (nap
  phrases), plush corner (5 plushies), hold-to-aim fetch with dotted arch + impatience lines. Then Astra's bedroom art went in: 10 beds as Decorate
  styles + a plush shelf slot. Save is now v5.
- Astra (Dec 2026): three angled bed concepts, plush display, blink candidates and six additional cute bed designs staged in `assets/incoming/bedroom_refresh/`; Claude to select and process.
- Astra (Dec 2026): decorated floral open-door crate source staged with scaling and layer notes; clean transparency before integration.
- Session B (Dec 2026, Claude): **care loop in the house.** Inbox processed (kitchen shells + furniture states, lamps,
  wall art, care items, trot/tug poses). Shared minigame engine (5 mechanics, Perfect→Almost, 1-3 stars, combo, no
  game over). Rooms connect: walk/slide bedroom ↔ lounge ↔ kitchen ↔ bathroom, Map sheet, front door "Park opens
  soon". Kitchen: fridge Market, food menu with buy-missing, 4 cooking minigames (always full, stars = bonus). Bowls
  fill to 50% and refill after a cooldown, prompt to the kitchen. Bath (scrub, rinse, towel, shake) + brushing,
  Care menu. Prices/rewards in data/economy.js, morning coins 40/day. Save v8.
- Session C (Dec 2026, Claude): **UI pass + fixes.** Night lighting fixed (no more glowing rugs/props, lamp warm).
  Bedroom/kitchen/bathroom re-spaced (owner: basket front-left, lamp back-left). Plush display + card-binder spot
  moved to the lounge. Zoom is a slider (50–100%). DESIGN §12 UI: slim top bar, need bubble by Lara, zone dock,
  tap-Lara ring, Journal book (Settings + diary inside). Minigame Ready/Go line + praise above finger/Lara. Save v10.
- Astra (Dec 2026): all approved Session C art sources staged in `assets/incoming/session_c_art/` (4 room shells + 50 sprite/FX elements); layout/IDs and integration notes in the folder README.
- Session D (Dec 2026, Claude): **Astra's Session C art processed.** Bathroom + lounge on new shell pairs (tub in the
  alcove; lounge TV + sofa + plush display + moon card binder, pink-lilac bookcase as 2nd plush style). Sponge, shower
  nozzle, foam/empty tub, cooking pot, cake tin, steam fx in bath/cooking; food + dish pictures in Market/menu; picture
  icons in dock + tap ring (`ui/icon.js`); Journal cover + paper. New props' outlines softened to the bedroom look. Save v11.
- Astra (20 Dec 2026): P1 park day/night and C1 seven card-frame designs staged in `assets/incoming/park_priority/`; source-only, see README for sizes and card transparency cleanup. Owner prioritised these two tiers only.
- Cards (Dec 2026, Claude): **card game designed, not built** (DESIGN §8, docs/CARDS.md): 33-card first set (incl. SMG4), 4 rarities, lane duels, packs, art list.
- Park E1 (20 Dec 2026, Claude): **the park is open.** P1 art processed (`rooms/park_day/night`); `data/zones.js` (park = a room-shaped zone merged into ROOMS); bedroom door ↔ park by fade (`entries`), "Home" sign at the bottom, Map pin, town "soon", meadow locked ("Lara needs Track 2"); wider view outside; picnic basket for fetch. Save unchanged.
- Astra (20 Dec 2026): P2 training props + optional open home gate and P3 dig/loot (including 8 sparkle frames) staged in `assets/incoming/park_training_dig/` with slice/placement notes. Source-only; alpha cleanup pending.
- Park E2 (20 Dec 2026, Claude): **training.** `data/skills.js` + `systems/skills.js` (Sit/Wait/Paw, Come, Jump; Track = soon; XP, levels
  capped at 3 until cups), training mat + hurdle + cones (P2 art) in the park, Train button / mat → skill picker (`ui/training.js`),
  3 training minigames (step `grow` makes higher levels harder), skills in the Journal, meadow gate = real `{ skill, level }`. Save v12.
- Park E3 (20 Dec 2026, Claude): **dig spots + cards.** Owner's new card frames + back; `data/cards.js` (12 wave-1 cards + the 6
  visitor Legendaries, locked until E4), `data/loot.js`, `systems/cards.js` + `systems/dig.js`; a sparkle crack in the park
  (`scenes/digSpots.js`, needs Dig 1, new Dig lesson), dig minigame, reveal overlay (`ui/cardReveal.js`: chest with the Starter
  Deck, card flip, coins, seeds/forage), Cards page in the Journal = the lounge binder (`ui/cardsPage.js`, `ui/cardView.js`,
  `ui/cards.css`), spares → coins, park dock picture icons. Save v13. No duel rules yet.
- Owner feedback (20 Dec 2026, Claude): **tap-to-dig** (`scenes/digAction.js`: keep tapping, clods fly, dirt splats slide down the
  screen, proud turn, stars by tap speed; dig minigame removed), softer crack (faded edges, flattened, day/night light), park basket
  removed: **Play** on the tap-Lara ring = her favourite toy anywhere; favourite picked with ⭐ in the house toy sheet. Save v14.
- Park E4 (20 Dec 2026, Claude): **Gojo visits.** `data/visitors.js` (hours, spot, gifts, lines in his voice, heart scenes 2/4/6 →
  Cheeky Fox / Gojo / Starlight Stag cards, 3-quest chain ending in the Gojo plush), `systems/friends.js` (points → hearts, daily
  chat/gift/play, quests), `scenes/visitors.js` (in the park 9–19h, "!" for quests, orb fetch), `ui/dialogue.js` panel +
  `ui/visitorTalk.js`, Friends page in the Journal = park dock Visitors. Save v15.
- Park E4b (20 Dec 2026, Claude): **meeting events.** `data/meetings.js` + `systems/meetings.js` + `scenes/meetingScene.js`: visitors
  visit only once met. Gojo at the blocked meadow gate, Mahito's paw-print trail (day 5, after a dig), Vox on the lounge TV (day 4,
  visits from the next day), Pierrot + placeholder goose at the park gate (day 3, bark minigame). "!" marks a due meeting; each plays once,
  waits if missed, first heart + coins, home pinned on the Map (Prank Burrow teleports). Pomni, Jax, circus = locked data. Save v16.
- Dialogue heads (21 Dec 2026, Claude): Astra's 18 pixel heads (`visitors/head_<id>_<neutral|happy|annoyed>`, 128 px, one crop per
  visitor so faces don't jump) in the talk panel: mood per kind of line (`MOODS` in data/visitors.js), per-line `[mood]` tag, meeting
  steps take `mood`; neutral fallback, then the portrait. Friends page shows the heads (locked visitors as a dark silhouette).
- Visitor poses (21 Dec 2026, Claude): Astra's Tier 1 sheets processed (Pomni, Jax, SMG4: 18 poses each, one pixel scale, `standScale`), poses shown
  by kind of line (`MOMENTS` in data/visitors.js). **SMG4 added as data**: visitor, "park buffers" meeting (day 6 + 2 digs), Edit Bay home, Legendary card, plush (basket). Tier 2 sheets still to process.
- Tier 2 + heads + E4b art (21 Dec 2026, Claude): Gojo/Mahito/Vox/Pierrot got their 6 extra poses each, all seven visitors the `surprised` + `shy` heads (`[surprised]`/`[shy]`/`[sad]` tags);
  real goose (`ACTORS` in data/meetings.js) replaces the placeholder, Prank Burrow = park slot `burrow`, Vox's face shows on the lounge TV during his meeting (`{ prop, state }` step).
- Park E5 (21 Dec 2026, Claude): **dog-show cups.** `data/cups.js` (Puppy/Garden/Moon/Star per skill, prizes, judge words), numbers in
  `ECONOMY.cups`, `systems/cups.js`, Cups on the park dock (`ui/cups.js`) → stage show (`ui/cupShow.js`: curtains, judge, crowd, 3 rounds
  of the skill's minigame at the cup's level, rosette scoreboard, results). 2 rosettes win and lift the skill's cap (3 → 6 → 10, `skills.cap`);
  gates = skill level; prize at 3 rosettes; Moon Cup gives Moon Sprite. Stage/judge/crowd are CSS + emoji until art comes. Save v17.
- Moonlit Circus small (21 Dec 2026, Claude): **the circus is open.** Tent Gate + Stage art processed (`rooms/circus_tent_gate`, `circus_stage`), two zones in `data/zones.js` with one fixed lighting (`sky`) and
  `opens` (Pierrot 2 hearts → `systems/places.js`; park sign "🎪 Circus", Map pin "Later" until then). Pomni + Jax meeting at the gate (moon trail + Jax off the roof), both now real visitors (lines, hearts 2/4 + cards, a quest each,
  duo plush). Circus cups = `data/circusCups.js` (Ticket / Big Top / Gala, 3 acts of Sit / Come / Jump, Pierrot judges) on the existing cup system + show. Save stays v17 (circus records under `state.cups.circus`).
- Cleanup audit (21 Dec 2026, Claude): **nothing deleted.** `tools/trace_assets.mjs` walks every screen at 412x880: 379 of 672 images load, 0 404s, 0 game errors.
  `docs/CLEANUP_REPORT.md` sorts the other 293 (A1 very likely dead 28, A2 old pixel art 75, F decor stock 38, B planned 118, built names 20, mid-play 14), lists
  inbox folders ready to go (5 README-only + `park_priority/` after OK) and 10 UI notes (edge signs cut off, stale Quests tab…; bands + visitor overlap are in "Screen fill + exits"). Clean session waits for the owner.
- Next (roadmap, DESIGN §15): the approved extras in DESIGN §18 (art first), card duels; circus growth (Lantern Lane, Willow Bridge art is staged), circus minigames with Pomni + Jax and Pierrot's stories.
- Playable build: download `RaisingLara.html` from the `play-build` release, or use Claude artifact slug 98751c60-4e41-4679-aa02-dadadb45b7d9.
