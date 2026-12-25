# Status history: older CLAUDE.md status entries, moved word for word, oldest first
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
- Grinch + Max + Christmas, built but **OFF** (22 Dec 2026, Claude): Astra's art processed (`visitors/grinch*` 12 poses, `max*` 7, heads, portraits, duo, `cards/art_grinch|max`). One switch `CHRISTMAS_OFF` in `data/seasons.js`
  hides all of it: visitors grinch + max (quests, hearts, plush), the 2 Legendary Duo cards, 3 dress-up pieces, the lounge tree slot (`season: 'christmas'`), park snow, and 2 meetings (`grinch_christmas` from 24 Dec to 6 Jan,
  `grinch_bench` the rest of the year). `systems/seasons.js` = today's season; meetings take `season` / `offSeason`, results `acc`. Tree, scarf, hat, antlers, plush use placeholder pictures. Checker now also reads off visitors.
  Game plays the same with it off (binder 19, toys 12). To go live: flip `CHRISTMAS_OFF`, owner says go.
- Room safe zone (22 Dec 2026, Claude): rule in docs/ROOM_LAYOUT.md, checked by `tools/check_content.mjs` through `core/layout.js` (numbers `SAFE` in data/roomFit.js; manifest now stores each picture's `ink` box): everything tappable fully on screen (camera centred + at home), no tappable overlaps (signs swept over the camera, any dig spot, visitors by hours), clear of bar + dock, every Decorate option tried.
  Fixed by data only: bedroom bed/lamp/basket + Lounge sign (up beside the arch), lounge plush shelf + edge signs, kitchen signs, bathroom tub; park re-laid (5 dig spots, 7 visitor spots, burrow smaller + moved, kit moved, Town/Meadow signs up; Mahito's meeting follows the burrow); a few Decorate pieces made smaller (burrow, tunnel, poles, signpost, crate den).
- Card swap (22 Dec 2026, Claude): owner's go. **17 character cards are live** (Jujutsu Kaisen, Hazbin, Digital Circus, SMG4), the 8 animal cards are gone; save **v18** moves owned copies (counts kept), **v19** hands out the new gift card for every visitor gift already claimed. Visitor gifts: Gojo Panda + Alastor (for now), Mahito Toge, Vox Husk, SMG4 Meggy, Pierrot Caine.
  Batch-2 cards are diggable; binder 28 cards. Tested 360x820 + 412x880.
- Card duels, final rules + real opponents (22 Dec 2026, Claude; the owner handed over the decisions): a **moonlight pillow fight at a sleepover** (say bop, asleep, bedtime). 5 or 6 turns each: friends bop on arrival, left-over Power hits the hero, one free scoot a turn, bedtime from round 6.
  `systems/duel.js` = rules (pure), `systems/duelAI.js` = opponents + Hint, `data/duels.js` = all numbers, `ui/duel.js` = screen. Journal → Settings → "Try a duel (test)": 3 opponents (Practice Bear easy, Vox fair, Mahito hard), 2 fixed decks, no prizes, nothing saved. The room rests behind it (`scenes.rest`).
  Rules docs/CARDS.md §7, next steps §13. After any change to a card or duel number run `node tools/test_duel.mjs` (checks length + difficulty). Tested 360x820, 412x880, 360x640.
- Duel art + table mats (22 Dec 2026, Claude): 5 mats (`assets/mats/`, `MATS` in data/duels.js, picker on the test duel's first screen, saved, looks only; `win` = who must be beaten, not enforced until real duels), the 12 duel icons, and **Warm Cuddle, Jingle Bell, Tickle Time, Golden Collar, Wishing Star are live** (digs; binder 33). Save **v20**. Tested 360x820 + 412x880.
- Sharper lines + battle words (22 Dec 2026, Claude): every visitor rewritten sharper, Mahito = smiling puppet master; duels are a normal card battle (Sudden Death, Stunned, Tough, Good Girl!, That’s My Girl!),
  Daddy cheers Lara on big moments (`CHEER` in data/duels.js), Duo + Gift icons in. Words only, no rule or id change.
- Card battles in the real game (22 Dec 2026, Claude): Journal → Cards = Binder / Decks / Battle (also a Battle button on the Visitors page and in a visitor's talk). Gojo's lesson first, then every visitor with 2 hearts, own world deck, 3 steps (Gentle, Clever, Tricky).
  Data `data/duelFoes.js` + `data/banter.js`, rewards `ECONOMY.duels`, systems `decks.js` + `battles.js`. Care bonus +2 Hearts, mats are won, bigger hand cards. Save **v21**. Details CARDS §13. Tested 360x820, 412x880.
  Before `CHRISTMAS_OFF` is flipped: Grinch + Max need a deck and banter (the checker says so).
- Cards feel special (22 Dec 2026, Claude): 4 world Gift cards live (Blindfold with the new word **Infinity**, Microphone, Comedy Mask, Blue Cap; binder 37, in the visitors' decks too). Every friend has an own effect + line when played
  (`data/cardMoments.js`, `ui/cardMoment.js`), reveals grow with rarity (`data/reveals.js`, `ui/cardReveal.js`), **Friend Packs** in the binder (`systems/packs.js`, `ECONOMY.packs`: 60 coins, 3 a day), spare copies are kept and
  traded in the binder. Clever + Tricky eased (`hearts` per visitor in `data/duelFoes.js`; the duel test now demands about half / 1 in 4 with a small collection). Taunts never cover a lane. Save **v22**. Tested 360x820, 412x880, 360x640.
- Petting and bedtime (22 Dec 2026, Claude): stroke her head, ears, chin, belly (she rolls over) or tail (startled); spots per pose in `data/petting.js`, behaviour `actors/petting.js`. Daddy praises her (after a good petting,
  the new Praise ring button, or "good girl" in Talk). Bedroom lamp = lights out: room dims, she goes to bed, dream bubbles show today (`systems/memories.js`, `data/bedtime.js`), hold a finger on her = cuddle bonus. Save **v23**.
  Astra's art is in (Praise icon, `lara/startled`, `ear_scratch`, `sleep_smile`, 4 dream pictures). Christmas still off (flip `CHRISTMAS_OFF` when the owner says). Tested 360x820 + 412x880 in headless Chrome, not yet on the real phone.
- Town T1 (22 Dec 2026, Claude): **the town street** (`town` in data/zones.js): opens day 3 + Sit; park Town sign says why it is shut. Pierrot's first meeting moved there (silent; goose, bark, one-tap plaster), quest 1 = find 4 flyers (`need.find`, data/questItems.js), handed in on the spot, 2 hearts opens the circus.
  Guest rule `systems/guests.js` + `data/guests.js`; a line naming a friend is `{ text, needs }`. Save **v24** (old saves keep all, see "The goose is back" once). Shops shut, bakery art waits for T2. Tested 360x820 + 412x880.
  Then: Pierrot says no word anywhere until quest 2 (`silent` in data/visitors.js, checked; old words saved in docs/VOICES.md). T2 customers = parody townsfolk (new TOWN_PLAN), no animals.
- Town T2 (22 Dec 2026, Claude): **Lara's Bakery** (`bakery` in data/zones.js): Help wanted paper in the window after Pierrot's scene, then shifts: order → tray → one touch → bell. Rules `systems/bakery.js` (pure), pay `bakeryShift.js`,
  screen `ui/shift.js` + `scenes/bakeryRoom.js`, data `data/bakery.js` + `data/townsfolk.js` (8 parody customers), numbers `ECONOMY.bakery`. 5 stars need points + Come 1, Sit 3, a Puppy Cup, a Garden Cup. Morning coins 40 → 20 after the first shift.
  After any bakery change run `node tools/test_bakery.mjs` (rules + money within 20% of TOWN_PLAN §7). Save **v25**. Choices made: TOWN_PLAN §5 "As built". Tested 360x820 + 412x880, not yet on the real phone.
- Town T3 (22 Dec 2026, Claude): **Bow Shop** (tap its window; opens after her first shift; 4 things a day, hold one) and **Curio Shop** (third shutter; opens on her first dig find; sells finds, Mahito's reshaping once Mahito qualifies,
  Friend Packs). Rules `systems/bowShop.js` + `curio.js`, data `data/shops.js`, test `node tools/test_shops.mjs`. New games no longer start with the 15 shop pieces. Every wearable refitted: under a collar or ruff the painted bow is
  patched out (`assets/bare/`, `tools/make_bare.py`); after any anchor or fit change run `python3 tools/check_fit.py`. Save **v26**. Tested 360x820 + 412x880, not yet on the real phone.
- Visitors 35% bigger (22 Dec 2026, Claude): all seven (Grinch + Max unchanged). Park re-laid for them (spots, training corner, dig spots), meeting scenes re-blocked so Lara stands beside, never in front;
  talk and play distances now come from the picture's width (`besideGap` in scenes/visitors.js); the talk panel moves to the top when the visitor stands low. Grinch + Max now come 22:00–24:00. Tested 360x820 + 412x880, not yet on the real phone.
- Full town and circus (22 Dec 2026, Claude): 17 floor props (`assets/scenery/`, `scenery` in data/zones.js), camera closer and far end bigger in the town and circus, Lara walks + runs 30% faster,
  parody customers stroll in town (`scenes/strollers.js`, `STROLL` in data/townsfolk.js, not tappable). New meeting step `look` (camera looks up, used for Jax on the roof). Fill rule in docs/ROOM_LAYOUT.md. Tested 360x820 + 412x880, not yet on the real phone.
- Visitor size (22 Dec 2026, Claude): the seven now stand 15% over their first size (the 35% was too big; camera, depth, speed, props kept). Journal → Settings → **Visitor size (test)**, original to +35%: `VISITORS.size` in `data/roomFit.js`,
  data sizes are the first ones again, Grinch + Max `fixedSize`. The safe-zone check uses +35%. Save **v27**. Tested 360x820 + 412x880, not yet on the real phone. When the owner picks a number, lock it in and remove the slider.
- Town T4 (22 Dec 2026, Claude): the visitors' **bakery twists** (`data/regulars.js`, `ui/shiftTwists.js`), 3 new surprises, **all visitor quests** (needs `serve`, `great`, `clean`, `goose`, `craft`, `visit`; `gate`), the **Goose Attack** card,
  pizza / spaghetti / ramen (learned from quests), signature treats on the bakery counter, **Pierrot talks** after quest 2, only when alone with her (`{ text, words }`). Also: town + circus big furniture removed, messier digging. Save **v28**. Tested 360x820 + 412x880, not yet on the real phone.
- Circus Acts (23 Dec 2026, Claude): the **Acts** button: Pomni's juggling + Jax's hat shuffle (`data/acts.js`, rules `systems/acts.js`, `actShow.js`, sheet `ui/acts.js`, planners `minigames/actPlans.js`). Opens by the guest rule, shut while that friend is in town,
  2 paid shows a day each, then free for fun; numbers `ECONOMY.acts`. After any acts or bakery pay change run `node tools/test_acts.mjs` (fairness + money). T4 art in (puppets, rubber chicken, red ball). Save **v29**. Tested 360x820 + 412x880, not yet on the real phone.
- Minigame clarity (23 Dec 2026, Claude): every shared minigame redrawn (cooking, care, training, cups, bakery touches, circus acts; card battles untouched). Bold code-drawn rings, traces, gauges and a speed guide round the bowl; gold + thicker = "now";
  painted backgrounds, thick progress bar, hit / miss marks, Lara reacts. Look `minigames/look.js`, window `stageWindow.js`, Lara `stageLara.js`, ring size `ringPlan.js`, spots on her body `SPOTS` in data/lara.js. Timing, scoring and rewards unchanged.
  After any minigame, SPOTS or bakery touch change run `node tools/test_minigames.mjs`. No save change. Tested 360x820 + 412x880, not yet on the real phone.
- Town T5 (23 Dec 2026, Claude): the **Noodle Bar** (`noodle_bar` in data/zones.js), the evening job, 18:00–21:00 from 4 bakery stars: tap the lantern in town (`scenes/noodleLantern.js`). One shift engine for all jobs: `systems/shiftJob.js`, list `jobs.js`;
  a new job = its data (fields explained in `data/shift.js`), a small ShiftJob and a zone. Shifts per day, pay and star points are shared with the bakery (`ECONOMY.bakery`, `state.bakery`); quests count at the bakery only. Data `data/noodleBar.js` + `noodleLines.js`. Visitors with other hours at one job: `at` in data/guests.js (SMG4, 20–21 at the Noodle Bar).
  After any job change run `node tools/test_bakery.mjs` and `node tools/test_noodle.mjs`. Save **v30**. As built: TOWN_PLAN §8. Tested 360x820 + 412x880, not yet on the real phone.
- Playthrough + puppet stories (23 Dec 2026, Claude): a new save played to day 11, findings and owner decisions in `docs/PLAYTHROUGH.md`. New games say hello and the Journal's Lara page has **What next?** (`data/nextSteps.js`: add a step for every new unlock).
  **Pierrot's puppet stories**: 5 short shows on the circus Stage, one a game day after `pierrot_friend` (`data/puppetShows.js`, rules `systems/puppetShows.js`, played by `scenes/meetingScene.js`, card in the Acts sheet `ui/puppetTheatre.js`). A new story = data only.
  After any change run `node tools/test_puppets.mjs`. Save **v31**. Tested 360x820 + 412x880, not yet on the real phone.
- Playthrough decisions (23 Dec 2026, Claude): Gojo's card lesson from day 2 (`LESSON.day`); the circus tent from day 4 (a place that has appeared stays, `state.unlocked.rooms`); Pomni's quest "Looking for the exit" from day 8
  (quest gate `day`); once the Noodle Bar hires, one of the 3 shifts is only for it (`keeps` in data/noodleBar.js); new games don't own the three plush prizes. Egg: waits for the growing-up update. Save **v32**. Tested 360x820 + 412x880, not yet on the real phone.
- Circus growth (23 Dec 2026, Claude): the circus is now Park ⇄ **Willow Bridge** ⇄ **Lantern Lane** ⇄ Tent Gate. Water is not walkable (`creek` in data/zones.js, `core/walk.js`); stepping stones hop at Jump 3 with a one-time skill gate hint (`scenes/creek.js`).
  Lantern Lane is decoration only. All three open with the gate (`opens: { place }`). Save **v33**. Run `node tools/test_creek.mjs` after circus zone changes. Tested 360x820 + 412x880, not yet on the real phone.
- Friends update A + B (23 Dec 2026, Claude): all seven friends to 10 hearts: 6-heart quests + closer lines (`data/closeFriends.js`), their scenes (`closeScenes.js`), the 8 and 10 heart scenes (`bigScenes.js`, rules `systems/bigScenes.js`: one a game day, in order, never missed; 💗 over the head).
  Own games: Follow the string, Lara Live (`data/playGames.js`, `systems/playShow.js`). Three places (Map, invitation after the 6-heart quest): Gojo's academy, Lara Live studio, SMG4's Edit Bay (`opens: { quest }`, the friend's `den`), Blooper reel (`data/bloopers.js`, `ui/reel.js`).
  A new 6-heart quest goes at the END of a chain (saves count). Run `node tools/test_close_friends.mjs` and `node tools/test_friend_places.mjs` after friend changes. Save **v35**. Tested 360x820 + 412x880, not yet on the real phone.
- Friend rewards + get-togethers (23 Dec 2026, Claude): each friend gives a house piece at 4 hearts and a costume at 6 (`unlock: { visitor, hearts }` in furniture / accessories, words `data/presents.js`, rules `systems/presents.js`; old saves get theirs with one message).
  House pieces stand in the **Friends' corners** (slot type `friend`, `once`: may be empty, one corner at a time; scenery there has `unless`). **Movie night** (lounge 🍿 17:00–21:30) and **picnic** (park 🧺 9:00–18:00): `data/groupEvents.js`, `systems/groupEvents.js`, numbers `ECONOMY.groupEvents`.
  Three friends at 4 hearts, only met friends come, coins once, then every 7 game days for hearts. A new version = data only. Run `node tools/test_friend_rewards.mjs` after any change there. Save **v36**. Tested 360x820 + 412x880, not yet on the real phone.
- Christmas: the Grinch + Max (23 Dec 2026, Claude; Refine step 1): on by itself 20 Dec to 6 Jan. **The Present Job**: `data/presentJob.js`, `systems/presentJob.js`, `scenes/presentJobScenes.js`; festive spot and look: `festive` in data/visitors.js, `systems/whereabouts.js`. `loner` = no town, presents or get-togethers.
  One battle for the two (`pal` in data/duelFoes.js), the nap game and Max's play (`data/playGames.js`), 8 and 10 heart scenes. Max only ever barks (the checker looks).
  After any change there run `node tools/test_christmas.mjs`. Save **v37**. Tested 360x820 + 412x880, not yet on the real phone.
- The Grinch's mountain (23 Dec 2026, Claude; Refine step 1b): `grinch_ledge` + `grinch_den` in data/zones.js, open once "One guest" is asked (`opens: { asked }`). He and Max then live in the den (`den.moves` in data/visitors.js, `systems/whereabouts.js`); the nap game and his 8-heart scene are there.
  Snow by code: `ambient.seasonal` (outdoor, Christmas) or `ambient.snow` (the ledge); never indoors. Wall decorations: `walls` in data/rooms.js (the lounge fairy lights, season only). Run `node tools/test_christmas.mjs` after changes. No save change (v37). Tested 360x820 + 412x880, not yet on the real phone.
- Lounge overhaul (23 Dec 2026, Claude; Refine step 2, first room): Astra's repaint with the furniture painted in. `painted` in data/rooms.js = tap boxes, played by `scenes/roomPainted.js` (TV picture, trophies, photos); loose sofa, TV and shelf binder removed.
  Her spots: `data/homeSpots.js` (sofa, TV, fire, window), rules `systems/cosy.js` (goes alone, prefers what Daddy uses, `state.cosy`), played by `scenes/cosySpots.js`. A new show = data only (`data/tvShows.js`). Meeting step `{ up: 'sofa' }` seats someone.
  Left shelf = cups won, frames = two closest friends (hearts), right small shelf stays empty for keepsakes. Rug slot, two fairy-light strands. Run `node tools/test_lounge.mjs` after changes. Save **v38**. Tested 360x820 + 412x880, not yet on the real phone.
- Kitchen repaint + bathroom move (24 Dec 2026, Claude; Refine step 2): Astra's fitted kitchen, fridge, sink, stove, table and cushion painted in (`painted` in data/rooms.js); the loose copies and stools are gone. The whole width is on screen (`wider: 0.15`).
  New for painted pieces: `looks` = pictures over the painting (fridge `open`, stove `lit`), `front` = a cut-out Lara can walk behind (the table); both crossfade day / night (`scenes/roomPainted.js`). Her bowls also stand in the kitchen (same food as the bedroom's).
  Bathroom (old art until its revamp): tub under the window, toilet in the nook, the floor starts in front of both. Seven little cups on the lounge shelf (`SHELF` in data/cups.js, `shelf` in data/circusCups.js).
  Run `node tools/test_house.mjs` after changes there. Save **v39**. Tested 360x820 + 412x880, not yet on the real phone.
- Bedroom + bathroom repaint, tap-tap potty (24 Dec 2026, Claude; Refine step 2 done): Astra's bedroom and the owner's bathroom at the lounge's scale, whole width on screen. Bedroom: den under the window, lamp by the shelf, bigger bowls, basket and rug, open middle.
  Bathroom: tub and toilet are `painted` (`stand` = floor in front, `seat` = on the toilet, `looks.foam`); the loose ones are gone. Lara climbs into bed from the front, and `standPoint` in Room.js keeps Daddy's taps out of furniture.
  Potty (`scenes/roomPotty.js`): on the seat every tap fills a bar (`ECONOMY.potty.taps` / `stages`, lines in `SPEECH.potty`); no clock, no failing, no oops during a trip. Run `node tools/test_house.mjs` after changes there. Save **v40**. Tested 360x820 + 412x880, not yet on the real phone.
- House alive + bathroom rug (24 Dec 2026, Claude): bedroom, kitchen and bathroom use the lounge's spot system: `data/homeSpots.js` (every spot, `WISHES` = what she asks for, `RHYTHM` = her day), places in `painted` (data/rooms.js), rules `systems/cosy.js`, little scenes `scenes/spotActs.js`.
  One cookie a game day (`state.cookie`); a second tap while she asks gives the cookie, yarn or treat. She may ask at a door (exit `ask`), never leaves by herself (`exits.letGo`). A new spot = data + a painted box, maybe one act.
  Bathroom: rug slot, cream rug free for all (60 coins back), softer floor light (`rooms/bathroom_*`, floor pixels only). Run `node tools/test_spots.mjs` after changes there. Save **v42**. Tested 360x820 + 412x880, not yet on the real phone.
- Friends come to the house (24 Dec 2026, Claude; Refine step 3): one knock a game day from day 4, friends with 2 hearts, their hours, only while Lara and Daddy are free; whoever she has not seen longest first. They stay one game hour; leaving the house ends it. All of it is `data/visits.js` (8 visits, 2 versions each: a new one = data only).
  Rules `systems/visits.js` + `systems/atHome.js` (at the house = not in the park or town), played by `scenes/roomVisit.js`, knock card and sign `ui/visitSign.js`, numbers `ECONOMY.visits`. Jax leaves the lid at once for a potty trip (`way`).
  They notice their presents, a new trick, a cup, a dirty Lara: `data/notices.js`, `systems/notices.js`, at the start of a talk and during a visit. A new friend needs a visit and two lines per thing (the checker looks).
  Run `node tools/test_visits.mjs` after changes there (it also checks nobody blocks the fridge, bed, potty, bath, bowls or an exit). Save **v43**. Tested 360x820 + 412x880, not yet on the real phone.
- Night plan, Run 1 and the quests (24 Dec 2026, Claude; docs/NIGHT_PLAN.md, all choices under its "Decisions"): moving never gets stuck; bright 7:00 to 19:00, daylight after a long absence, **Sleep until morning** (`data/sky.js`); bedroom and park rearranged with clear middles.
  Friends live by a timetable (`data/timetables.js`, `systems/whereabouts.js`, never in two places, at most three together) and **walk about** in the park and in town (`stroll` in data/zones.js, `scenes/strolls.js`); a note on the door when nobody is home, faces on the Map.
  Help cards and how-to lines stop after a few times (`data/help.js`; Settings: "Show help again"). Card battles: choose your first hand once (`duel.swap`).
  Part 8, the quests: all played through; a quest with a scene is handed in at `friends.sceneAt`. Run `node tools/test_whereabouts.mjs`, `test_quests`, `test_moves`, `test_day` after changes there. Save **v45**. Tested 360x820 + 412x880, not yet on the real phone.
- Cards you win (24 Dec 2026, Claude; REFINE_PLAN §8, docs/CARDS.md §8): one Friend Pack a day (the shop cards, then sold out), choose 1 of 3 for a beaten step (`systems/battleCards.js`, `prizes.js`), a fourth step with **Friend's rules** (`data/friendRules.js`), the **Card Cup** on the last two of every seven days (`data/cardCup.js`, `systems/cardCup.js`),
  a binder page per world with "how to get it" worked out from the data (`data/cardPages.js`, `systems/cardWays.js`), shiny third copies. Seven good care days (`data/careDays.js`; a missed day only pauses) give "Daddy's Got You". How a battle plays is unchanged.
  Run `node tools/test_cards.mjs`, `test_duel` and `test_battle_screen` after changes there. Save **v50**. Tested 360x820 + 412x880, not yet on the real phone.
