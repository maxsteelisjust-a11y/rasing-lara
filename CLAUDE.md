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
   go in `src/data/*.js`. Systems read the data. Rules for new content (ready but off, item uses, checker): `docs/CONTENT_RULES.md`. Adding content should never need new logic.
4. **No patching on top of old code.** Replace the old version. Never leave "legacy", "replaced by"
   or duplicate systems behind.
5. **One system per file, under ~400 lines.** Split when it grows.
6. **Light Lara only.** Dark Lara was removed. No theme switching.
7. **Keep the art style:** soft pastel pink/lilac pixel art, warm lantern light, roses, moons, bows.
8. Test in headless Chrome and look at a screenshot before saying it's done. **Main target phone = the player's Blackview Wave 10** (720x1640, 20.5:9, 6.88 in, 120 Hz, entry-level chip): test at 360x820 FIRST and keep effects light. Owner's Samsung S26 Ultra (about 19.5:9) is the second target: also check 412x880. Both must look right; when they conflict, the Wave 10 wins. Never design for one shape only. **Save tokens on screenshots:** look at only what the task changed, at most 4 views per phone size, put several views in ONE contact-sheet image (scaled to about 50%, cropped to the changed area), look at each image once, and never re-shoot an unchanged screen. Still check the Wave 10 first.
9. At the end of a session, add your entry (3–6 lines) just above the two pinned lines; when the list passes 8 entries, move the oldest into docs/STATUS_HISTORY.md.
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
src/core/             state, save, clock (day/night), event bus, asset loader, scene manager, content (the `off` switch + item `uses`, see docs/CONTENT_RULES.md)
src/systems/          needs, decor (furniture per slot), wallet (coins), fridge, cooking, bowls, care (bath/brush),
                      rewards (star bonus for care minigames), skills (XP, levels, gates, training), cards (owned, new,
                      spares → coins), dig (crack per zone, loot rolls, starter chest), friends (hearts, quests), meetings
                      (meeting triggers + results), potty (trip, reward, oops), cups (dog-show + circus gates, rounds, rosettes, prizes, cap lifts), places (zones that must be earned: `opens`); later: aging, garden, shop…
src/actors/           Lara.js = Lara's rig (poses, accessories on anchors, carried toy), laraLook.js = soft
                      outline + rim light + shadow, brain.js = her behaviour, toyPlay.js = toy games
src/scenes/           Boot (loading), Room (every home room, from data/rooms.js; runs as 'Room' + 'RoomB' so the
                      next room slides in) + roomCamera, roomInput (touch), roomProps (furniture in slots),
                      roomBackdrop (shell, lanterns, particles), roomExits (doors/edges), roomLamp, roomBowls, roomPotty (potty trip + oops),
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
                      minigames, praise, economy = every price/reward number, camera = world size + zoom + follow, roomFit = exit sign + visitor size numbers, sky, speech…)
tools/rig.html        dev page: every pose wearing accessories, to tune anchors in data/lara.js
tools/test_save_migration.mjs  loads an old save in headless Chrome and checks it upgrades (see its header)
tools/check_content.mjs  content checker (ids, off content, item uses, art, one-owner rewards, quests): `node tools/check_content.mjs`, run after any data change
tools/make_manifest.py  rebuilds assets/manifest.js after adding/removing images (python3 tools/make_manifest.py)
tools/trace_assets.mjs  walks every screen in headless Chrome, records which images load (+ screenshots); --check = fail on a 404.
                      Findings: docs/CLEANUP_REPORT.md (+ picture sheets in docs/cleanup_shots/)
assets/<group>/       webp images: lara, rooms, items, furniture, accessories, visitors, fx, particles, ui, cards
assets/manifest.js    generated list of every image (name → file, w, h, frames)
assets/incoming/      owner's new art waiting to be processed (see its README + ART_GUIDE.md)
docs/reference/       reference images (pose sheets, minigame + dialogue style); not game art
docs/MINIGAMES.md     minigame engine, mechanics, rating, feedback kit (read before building any minigame)
docs/CARDS.md         the card game: cards, rarity, duel rules, odds, art list (read before any card work)
docs/CHARACTERS.md    the visitors (seven plus the Grinch and Max): personality, likes, never-lists, heart ladders; docs/VOICES.md = line standard (read before ANY visitor text)
docs/director/       private planning notes for the Claude chat. Code, Astra and other helpers: skip this folder
docs/TEAM.md          how helpers work together; docs/BOARD.md tasks, docs/LOG.md diary, docs/IDEAS.md ideas
ART_GUIDE.md          look, palette, character-vs-world rule, how new art is made and processed
```
Rooms = an empty portrait picture pair (`rooms/<place>_day` / `_night`, 1080x2400 shown 720 x 1600 units) + furniture slots filled from data; props are sized
as a share of Lara's height, never baked into the room. fx sheets are 8 frames of 96×96.
Full-screen layout: the canvas is as tall as the screen; the camera shows ~85% of the room's width (Zoom slider in
Journal → Settings, 50–100%), glides sideways when Lara nears a screen edge and follows her up and down. Hold a piece of furniture = Decorate.
Accessories: only pastel pieces that match Light Lara (the dark collars collar0–11 were removed from the assets).

## Status
Older status entries: docs/STATUS_HISTORY.md (read only if a task needs the history).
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
- Cleanup removal (21 Dec 2026, Claude): owner approved, so **63 images + 6 inbox folders are gone** (git history keeps them): 5 processed inbox folders, `park_priority/`,
  A1 (28: dark collars, old room paintings…) and A2 without `items/` (35: old pixel furniture, early park sketches, old need icons, old Vox/Mahito sprites). Kept: all `items/`
  pictures (future toys/foods), F (decor stock), B (later stages), `moonlit_circus_approaches/`. Manifest 672 → 609 images; trace: same 379 images load, 0 404s, no errors.
- Screen fill + exits (21 Dec 2026, Claude): visitors drawn at 70%, park spots respaced; exits got a pulsing glow + drifting arrows, door sparkle, 132x96 tap area, edge labels pinned inside the screen edge,
  brighter when she is near, faded when over her or her bubble; Map shows "📍 You are here". Numbers in `data/roomFit.js`. (Its sky/floor bands were replaced by the portrait art below.)
- Portrait backgrounds (22 Dec 2026, Claude): **all seven places use Astra's 1080x2400 day/night pictures** (`rooms/<place>_day|night`, old square shells deleted). A room is now `WORLD` 720 x 1600 units (`data/camera.js`; art px x 2/3):
  the camera zooms to the width setting (default 85%), follows Lara up and down, and always covers the screen (no bands). Slots, floors, depth, exits, entries, digs, visitor spots, meeting spots and glows re-placed in
  `data/rooms.js`, `zones.js`, `visitors.js`, `meetings.js`. Lounge/kitchen/bedroom edges are open arches (edge slide + a sign); bathroom keeps its left door; the park circus sign is at the open back arch.
  The circus keeps its fixed evening light (`sky`). Lara is 216 units tall at the front, 119 at the back (docs/ROOM_LAYOUT.md). Tested 360x820 + 412x880, save v17 unchanged.
- Backgrounds polish (22 Dec 2026, Claude): `scenery` (corner decor), `favourites` (Lara rests at rug / window / sunbeam / flowers, behaviour `favspot`), `beams` + dust motes + breathing lanterns, bedroom Lounge arch marker (`door.mark`); fridge moved off the Lounge arch.
- Content safety (22 Dec 2026, Claude): `core/content.js` = the one `off` switch + `canUse(item, use)`; `uses` on foods, finds, toys (recorded as the game behaves today); the 17 character cards are in `data/characterCards.js`, all off (batches);
  `tools/check_content.mjs` passes. The game plays the same (binder still 19 cards). Odd uses listed in docs/CONTENT_RULES.md §5. Card swap + new gifts stay off.
- Potty (22 Dec 2026, Claude): toilet in the bathroom, `systems/potty.js` + `scenes/roomPotty.js`; tap the toilet / dock Potty / Care sheet; Daddy coaches (lilac bubbles), refill + small bonus, gentle oops at 0. Placeholder pose (idle on the seat). Numbers `ECONOMY.potty`.
- Small UI fixes (22 Dec 2026, Claude): visitors fade out during a meeting, Journal 7 tabs (open tab shows its name), no Fast-forward row, minigame gauge clear of Lara's corner picture, meadow sign "opens later", Cards dock uses the binder picture.
- Next (roadmap, DESIGN §15): the approved extras in DESIGN §18 (art first), card duels; circus growth (Lantern Lane, Willow Bridge art is staged), circus minigames with Pomni + Jax and Pierrot's stories.
- Playable build: download `RaisingLara.html` from the `play-build` release, or use Claude artifact slug 98751c60-4e41-4679-aa02-dadadb45b7d9.
