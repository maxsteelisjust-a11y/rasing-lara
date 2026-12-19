# Task board
Claim a task by putting your name in brackets, push that change, then start. Tick `[x]` when done.
Format: `- [ ] [Name] task — where it's described`. No name = free to take. Owner can reorder anything.

## Now (owner decisions waiting to be built on top of step 1)
- [ ] [Claude] Camera: less zoomed in (~70% of room width), dead-zone follow, Zoom setting Close/Normal/Wide — DESIGN §4.0
- [ ] [Claude] Tap-to-move + hold-to-follow; remove drag-to-look from `src/scenes/Room.js` + `roomCamera.js` — DESIGN §4.0
- [ ] [Claude] Lara ~20% smaller + depth scaling check; Lara size slider in Settings (test, then lock) — DESIGN §3.6
- [ ] [Claude] Lara sits in the room: plum outline, room light tint, contact shadow, rim light — ART_GUIDE "Characters vs. world"
- [ ] [ ] Fitting room in Settings: pick pose + item, drag/pinch/rotate, Save + Copy numbers — DESIGN §4.0
- [ ] [Claude] Process the art inbox (`assets/incoming/`): den sheet, care/toy items, kitchen props, fx/icons, pixel bedroom, park — assets/incoming/README.md

## Next (roadmap step 2: care loop, house)
- [ ] [ ] Minigame engine + feedback kit (praise bubbles from src/data/praise.js, combo, stars, no fail) + first mechanics; build before bath/brush/cooking — docs/MINIGAMES.md
- [ ] [Claude] Room shell + slots system: rooms.js slots, furniture.js, swap sprites, tap handlers (basket, fridge, stove, table) — DESIGN §10.1
- [ ] [Claude] Slots with 3 variants + unlock sources (shop / friendship / quest / explore); rug swap flattened to floor perspective — DESIGN §4.8, §10.1
- [ ] [ ] Bowls fill 50% only + cooldown; kitchen prompt when she needs more — DESIGN §4.8
- [ ] [Claude] Home button (any room/park → bedroom) + hold-to-walk room edge slide — DESIGN §4.8
- [ ] [ ] Fridge Market menu, food menu on stove/table with buy-missing, cooking minigame (full restore, star quality) — DESIGN §4.8, §9
- [ ] [Claude] Toy basket: Lara pulls out a favourite toy; tap opens toy sheet → fetch/tug — DESIGN §10.1, §4.6
- [ ] [Claude] Bedroom remake on the shell (needs shell + props art, see ART_WISHLIST); kitchen with table, fridge, stove — DESIGN §10.1
- [ ] [ ] Room exits + smooth slide between rooms (bedroom ↔ living ↔ kitchen ↔ bathroom) — DESIGN §4.0, §6
- [ ] [ ] Feeding + water bowl — DESIGN §4.1
- [ ] [ ] Bath scene (scrub, rinse, towel, shake) — DESIGN §4.2
- [ ] [ ] Brushing — DESIGN §4.3
- [ ] [ ] Potty — DESIGN §4.4
- [ ] [ ] Sleep via lamp + dream bubbles, cuddle bonus — DESIGN §4.5
- [ ] [ ] Petting zones (head, ears, chin, belly, tail) — DESIGN §3.4, §4.7
- [ ] [ ] Sickness + conditions with effects — DESIGN §3.2
- [ ] [ ] Egg hatch + ages (puppy → young → grown) — DESIGN §3.3
- [ ] [ ] Content: foods table, more speech lines, daily wish — DESIGN §3.4, §4.1

## Later (roadmap steps 3–8)
- [ ] Skills data + park training area: Sit/Wait/Paw, Come, Jump, Agility, Track, Dig, Swim, Performance minigames — DESIGN §5.1
- [ ] Cups: staged dog-show on the park stage, tier gates on skill levels, prizes — DESIGN §5.2
- [ ] `src/data/economy.js` with the tuning numbers + diminishing returns — DESIGN §13
- [ ] Zones data (`zones.js`): Park → Meadow → Woods → Deep woods → Lake, skill-gated obstacles, dig spots, villager homes + teleport map, friend-quest item spawns — DESIGN §5.3, §6.2
- [ ] Lounge: cosy room + egg incubator + companion swap — DESIGN §4.8, §8
- [ ] Combat (later): encounter swirl, elements triangle + light/dark, Gojo teaches Moon Energy — DESIGN §8
- [ ] Park + first visitor (Gojo chain), dialogue panel — DESIGN §6, §7
- [ ] Garden + cooking (+ cooking minigames) — DESIGN §9
- [ ] Town: shops, decorating, jobs, competitions — DESIGN §6.1, §10
- [ ] Trails, companions, battles — DESIGN §6.2, §8
- [ ] Sound, haptics, notifications, APK — DESIGN §15 step 8

## Done
- [x] [Astra] Recoloured all 44 feedback/UI pieces in owner's preferred lavender theme; included exact approved Good girl! hero and archived the five superseded sheets (Dec 2026)
- [x] [Astra] Generated art batch 3: 44 minigame feedback/UI pieces, six empty bowls and six kitchen decorations (art inbox; Dec 2026)
- [x] [Astra] Generated 21 separate bedroom decor and toy sprites (art inbox; Dec 2026)
- [x] [Astra] Generated matching bedroom shell day/night PNGs (staged in art inbox; Dec 2026)
- [x] [Astra] Play-build GitHub Action: tested single-file HTML and automated latest Release (Dec 2026)
- [x] [Claude] `tools/make_manifest.py` regenerates `assets/manifest.js` (Dec 2026; the manifest said "generated" but no script existed)
- [x] [Claude] Step 1 Foundation: rig, needs, save v2, clock, HUD v2, full screen (Dec 2026)
- [x] [Claude] Design notes: controls, build order, art guide, art inbox (Dec 2026)
