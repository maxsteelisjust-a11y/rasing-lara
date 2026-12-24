# Raising Lara — brief for Claude (read this first, every session)

A cosy pet simulator. Daddy (the player) raises Lara, a pink fluffy puppy, from egg to adult.
Personal project, never published. Owner works ONLY from a Samsung phone. Final target: Android APK.
Full design lives in DESIGN.md — read only the section you need. The town and shops: docs/TOWN_PLAN.md (read only the part your task names).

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
src/core/             state, save (+ saveSteps = the steps for old saves, saveClean = repairs a loaded save, copies = a copy Daddy keeps), settings (the settings at work), sound (plays the sounds and the music), clock (day/night), event bus, asset loader (one always-running loader scene), scene manager (one move at a time, repairs itself), walk (dry ground round water, and round the big pieces on the park's lawn: `blocks`), content (the `off` switch + item `uses`, see docs/CONTENT_RULES.md), layout (room safe-zone geometry for the checker, docs/ROOM_LAYOUT.md), random (weighted luck)
src/systems/          seasons (today's season, data/seasons.js), whereabouts (where every friend is right now, one place at a time, and why not; data/timetables.js), strollPlan (free spots and ways for friends on foot, pure), help (how often a help card or how-to line still shows), presentJob (the Grinch's Christmas job), needs, decor (furniture per slot), wallet (coins), nextSteps (the Journal's What next? hints, data/nextSteps.js), fridge, cooking, bowls, care (bath/brush),
                      rewards (star bonus for care minigames), skills (XP, levels, gates, training), cards (owned, new,
                      spares, shiny, trading), packs (Friend Packs), prizes (cards waiting to be chosen) + battleCards (cards won in battles), cardWays (how to get a card), cardPages (full binder pages), cardCup (the Card Cup), dig (crack per zone, loot rolls, starter chest), friends (hearts, quests), meetings
                      (meeting triggers + results), potty (trip, reward, oops), memories (today, for her dreams), careDays (good care days), when (named conditions) + todayIdeas + openings (what is new, told once), duel (card duel rules, pure) + duelAI (opponents, Hint), decks (3 decks, Auto-fill), battles (who can be battled, steps, mats, payouts), cups (dog-show + circus gates, rounds, rosettes, prizes, cap lifts), places (zones that must be earned: `opens`), guests (who may show up in town + lines that name a friend), shiftJob (rules of ANY job in town, pure) + bakery (adds the stars) + noodleBar + jobs (job by place) + shiftPay (pay-out), acts (circus acts: locks, levels, paid shows, pure) + actShow (plays and pays one), puppetShows (Pierrot's daily story), residents (the Jester and the Ticket Master: who is where at the circus, what they say, today's little moment) + circusStory ("One little star") + ticket (Lara's punch card), bigScenes (8 and 10 heart scenes), playShow (a friend's own game), bloopers (SMG4's reel), presents (friends' house pieces and costumes), groupEvents (movie night, picnic: who comes, when, how often), morning (skip the rest of the night), sounds (what is heard when, how often; the music follows the light), cosy (her own spots at home, the rhythm of her day, cookie jar, TV shows, shelf trophies, closest friends; pure), visits (who knocks, when, how long) + atHome (who is at the house, where), notices (what friends comment on); later: aging, garden, shop…
src/actors/           Lara.js = Lara's rig (poses, accessories on anchors, carried toy), laraLook.js = soft
                      outline + rim light + shadow, brain.js = her behaviour, petting.js = petting spots, praise, sleeping cuddle, toyPlay.js = toy games, speechBubble.js = the bubble Lara and visiting friends share
src/scenes/           Boot (loading), Room (every home room, from data/rooms.js; runs as 'Room' + 'RoomB' so the
                      next room slides in) + roomCamera, roomInput (touch), roomProps (furniture in slots),
                      roomBackdrop (shell, lanterns, particles), roomExits (doors/edges), roomPainted (tappable painted furniture + what changes on it), cosySpots (her spots played out, asking, the door ask) + spotActs + burrowActs (their little scenes), roomVisit (a friend's visit to the house: bubbles, the thing to tap, goodbye), roomLamp, roomBedtime (lights out) + dreamBubble, roomBowls, roomPotty (potty trip + oops),
                      roomCare (eating, fridge door, stove, after-bath), plushShelf, needBubble (low need by Lara),
                      digSpots (sparkle crack outside), creek (Willow Bridge's stepping stones), digAction (tap-to-dig), figures (people standing in a place: draw, walk, pose, take over from a scene; the class under visitors and residents), visitors (friends in a zone) + strolls (they walk about and say a word) + friendBubble, clearView (whoever hides Lara is see-through; geometry core/cover.js), doorNote (the note when nobody is home), burrowDoor (Mahito's front door in the park, his hello inside),
                      residents (the Jester and the Ticket Master, their moments, jealous Pierrot, posters), meetingScene + sceneProps + sceneGames + sceneCircus + sceneDogs (meeting, quest and story scenes), presentJobScenes (🎁 marks, the Christmas job), questItems (lost things to find), shopFloor + shopGags (any job's counter, customers, goose), townSigns (stars on the street) + helpPaper (Help wanted) + noodleLantern (the way into the Noodle Bar), townShops (the two shop windows + markers), strollers (customers walking past in town); the Moonlit Circus (Tent Gate + Stage)
                      the Town street, the bakery, the Noodle Bar, the friends' places and the Grinch's mountain are room-shaped zones in data/zones.js; Trails… get their own scene later
src/minigames/        shared minigame engine (overlay scene), rating, feedback kit, look (colours + bold lines), stageWindow (frame, background, progress bar), stageLara (her spots, face, reactions), ringPlan (ring sizes, pure), mechanics/ (ring, stir, rub,
                      hold, trace, juggle, hats), stageGuest (a friend on the stage), stageMeter (a big number: ratings), actPlans (what a circus act will do, pure), food (what cooking changes), surprise (a small one now and then) — see docs/MINIGAMES.md
src/ui/               hud (slim top bar: face → needs card, coins, sun/moon, Journal cover with "!"), dock (5 slots,
                      zone-aware from data/zoneDocks.js), ring (tap Lara: pet, cuddle, treat, play, talk; data/ring.js), icon
                      (picture-or-emoji for buttons),
                      journal + journalPages (one book: profile, diary, collection, settings…; data/journal.js),
                      sheets (dress-up, decorate, toys, map, care, kitchen = fridge + Market + food menu, bowls
                      prompt, training = skill picker, cups = cup picker, dog-show or circus, acts + acts.css = circus acts, puppetTheatre = Pierrot's card in it), cupShow + cups.css (the stage show), cardView + cards.css (one card in HTML), cardsPage (tabs) + binderPage (a page per world) + cardPick (choose a card), cardCup (the Card Cup) + duelTable (what every card-battle screen shares), toast (messages: toast = an answer, news = waits its turn), back (the phone's back button), ask (one question on a card), settings + copyCards (Settings page), openingNews,
                      cardReveal + reveal.css (finds, packs), cardMoment + cardMoments.css (a played card's effect + line), duel + duel.css (the card table), duelMenu (before/after a battle), duelTalk (taunts, cheers, tips), deckPage, battlePage, dialogue + dialogue.css (visitor panel), visitorTalk, residentTalk (the two of the circus) + ringmaster (the Jester's word before and after a show) + ticketCard + ticket.css (her ticket), friendsPage, visitSign + visits.css (the knock at the door, the sign with their room), waiting (the small sign while the next place loads), morningOffer (Sleep until morning), partyNews (get-together invitations), shift + shiftEnd + shiftTwists + shift.css (a shift at any job and the visitors' twists), bakerySheet + noodleSheet (job sheets) + jobPaper (paper notes), shopSheet + curioSheet + shops.css (the town shops), reel + reel.css (Blooper reel), trophySheet (the lounge's cup shelf), full screen
src/data/             all content tables (timetables = each friend's day in three versions, strolls = walking pace, what friends say on the way and about the training ring, door notes, help = how often help shows, shops = the two town shops' recipes and words, zones + zonesFriends = places outside the house, poses, accessories, needs, rooms, furniture, toys, food, recipes, care,
                      minigames, praise, duels (duel rules, words, hero powers, test decks, texts), duelFoes (visitor decks, steps, Gojo's lesson), banter (trash talk), acts (the two circus acts: rounds, cheats, lines), puppetShows (Pierrot's stories), residents + residentLines (the Jester and the Ticket Master: day, spots, every line) + circusMoments (their little moments, jealous Pierrot) + circusStory ("One little star"), closeFriends + closeScenes (6-heart quests, closer lines), bigScenes (8 and 10 hearts), presents (what friends say with a present), presentJob (the Christmas job), groupEvents (movie night and picnic scenes), playGames (Mahito's string, Lara Live, the Grinch's nap, Max's play), bloopers, regulars (the visitors' twists at her jobs), visits (friends at the house), notices (what they notice), homeSpots (where she likes to be at home, in the park's tunnel and in Mahito's burrow, what she asks for, her daily rhythm), burrow (what he calls through the curtain, his hello), tvShows (the lounge TV), careDays + careMenu (good care days, the Care menu), friendRules + cardCup + cardPages (cards), openings (news of what opens), settings (the Settings page), sounds (every sound: file, loudness, how often, when), surprises (in the minigames), cardMoments (effect + lines per card), shift (what every job shares + what a job's fields mean), bakery (pieces, stars, touches, B.'s notes), townsfolk (the customers + their bakery lines), noodleBar + noodleLines (the evening job), reveals (reveal per rarity, pack + spare texts), economy = every price/reward number, camera = world size + zoom + follow, roomFit = exit sign + visitor size numbers, sky, speech…)
tools/rig.html        dev page: every pose wearing accessories, to tune anchors in data/lara.js
tools/test_save_migration.mjs  loads an old save in headless Chrome and checks it upgrades (see its header)
tools/game_page.mjs   helper of the browser tests: opens the game at phone size with a chosen save, taps, waits (starts its own server and Chrome)
tools/play_weeks.mjs  plays whole game days by taps (new, late or old save) and lists every odd thing: `node tools/play_weeks.mjs new 14`, about 12 minutes a day, in the background; before a big change goes out
tools/test_busy_taps.mjs  Daddy taps about while she is busy (potty, a drink, the orb, on her way to a friend) and tools/test_reopen.mjs  the game closed in the middle of everything, 1 to 2 minutes each: run after touching roomInput, visitors, care or a scene
tools/play_days.mjs   the first weeks on paper (what is new on which day, coins): `node tools/play_days.mjs`; tools/test_days.mjs keeps them to their promises, run after touching prices, rewards or what opens when
tools/test_cards.mjs   where cards come from, the Card Cup, binder, good care days, plain Node: `node tools/test_cards.mjs`
tools/test_battle_screen.mjs  Friend's rules and the Card Cup on the real screen, about a minute: `node tools/test_battle_screen.mjs`
tools/test_screens.mjs  every screen at both phone sizes (small letters, small buttons, cut-off words, the back button), about a minute per size: `node tools/test_screens.mjs 360`, run after touching a screen; its measuring eye: screen_look.mjs
tools/test_settings.mjs  every setting, copies, start over (on its own, 90 seconds) · tools/test_back.mjs  back button and messages
tools/test_in_view.mjs  nobody hides Lara: every scene, seat and stroll on paper, then the park, the picnic and a tap behind a friend in the game (about a minute), run after touching scenes, seats, strolls or visitors. Any browser test on a slow computer: `SLOW_CPU=6 node tools/test_….mjs`
tools/test_sound.mjs  the sound table, the sliders, first tap, background, sleeping, loops (up to 5 minutes), run after touching sounds or news they hear
tools/test_minigame_play.mjs  every minigame played to its end with its surprises (`… 1/2` and `… 2/2` side by side), run after touching src/minigames/
tools/play_bot.mjs    a player who taps: talks, every minigame move, card battles (Hint), shifts, cups, scenes, the Map; for browser tests, on top of game_page.mjs
tools/test_quests.mjs   every quest of every friend by the rules: asked, done bit by bit, closed and opened at each step, paid once, all of them together, hours in hints, nothing under a mark: `node tools/test_quests.mjs`, run after touching quests, friends.js, timetables or zones
tools/test_whereabouts.mjs  friends' days (one place at a time, at most three together, room for all of them in the park and in town, door notes), plain Node: `node tools/test_whereabouts.mjs`, run after touching timetables, zones or meetings
tools/test_moves.mjs   moving between places in headless Chrome: quick double moves, every exit, slow or missing pictures, a room that breaks: `node tools/test_moves.mjs`, run after touching core/scenes.js, core/assets.js, Room.js or exits
tools/test_day.mjs    day and night (light share, coming back after a long time away, sleep until morning), plain Node: `node tools/test_day.mjs`
tools/check_content.mjs  content checker (ids, off content, item uses, art, one-owner rewards, quests, town guests + name leaks, room safe zone): `node tools/check_content.mjs`, run after any data change
tools/test_guests.mjs    guest rule test (nobody in town before earned), plain Node: `node tools/test_guests.mjs`
tools/test_bakery.mjs   bakery rules + money table test, plain Node: `node tools/test_bakery.mjs`
tools/test_noodle.mjs   Noodle Bar (opening, hours, shared shifts, same pay), plain Node: `node tools/test_noodle.mjs`
tools/test_shops.mjs    town shop rules (no repeats, owned never, hold, nothing before earned), plain Node: `node tools/test_shops.mjs`
tools/test_acts.mjs     circus acts (locks, paid shows, fairness, money against the bakery), plain Node: `node tools/test_acts.mjs`
tools/test_creek.mjs    Willow Bridge water and bridge walk, stepping stones, the circus chain both ways + opening, plain Node: `node tools/test_creek.mjs`
tools/test_park.mjs     the park's ring and burrow (she walks round them, nothing stands or lies in them, the middle is open), Mahito's burrow (4 hearts, inside, his game), plain Node: `node tools/test_park.mjs`, run after touching the park, core/walk.js or a scene there
tools/test_puppets.mjs  Pierrot's puppet stories (one a day, silent on stage), plain Node: `node tools/test_puppets.mjs`
tools/test_circus_story.mjs  the Jester and the Ticket Master on paper (days, story, ticket, old saves), plain Node · tools/test_circus_play.mjs  the same by taps, the game closed after every part (three minutes; one run: `… 360 story1`), run after touching residents, figures or a scene
tools/test_close_friends.mjs  6-heart quests, 8 / 10 heart scenes (one a day, order, old saves), closer talk, plain Node: `node tools/test_close_friends.mjs`
tools/test_friend_places.mjs  the three friends' places (opening, who is home, what moved), own games, Blooper reel, plain Node: `node tools/test_friend_places.mjs`
tools/test_friend_rewards.mjs  friends' presents, Friends' corners, movie night and picnic (who, when, 7 days, coins once), plain Node: `node tools/test_friend_rewards.mjs`
tools/test_christmas.mjs  season dates, The Present Job (0 to 7 friends, rewards once), the Grinch and Max, plain Node: `node tools/test_christmas.mjs`
tools/test_lounge.mjs    her lounge spots (favourites, hours, tree), TV shows, trophies, photos, old saves, plain Node: `node tools/test_lounge.mjs`
tools/test_spots.mjs     her spots in bedroom, kitchen and bathroom, every spot's steps, cookie jar, daily rhythm + door asks, plain Node: `node tools/test_spots.mjs`
tools/test_visits.mjs    friends at the house (who, when, how often, leaving, nothing blocked) and what they notice, plain Node: `node tools/test_visits.mjs`
tools/test_house.mjs     bedroom + kitchen + bathroom (painted taps, open fridge, lit stove, on screen, she never stands in a piece or a bowl), potty lines, shelf cups, plain Node: `node tools/test_house.mjs`
tools/test_minigames.mjs  rings (meet exactly, inside the window, off her face), lines on her fur, tuned numbers unchanged, plain Node: `node tools/test_minigames.mjs`
tools/check_fit.py      every wearable on every pose: painted bow hidden, eyes + ear bows clear (marks in tools/lara_marks.json)
tools/make_bare.py      makes assets/bare/<pose>.webp, the fur patch over her painted neck bow (run after new pose art)
tools/test_duel.mjs     duel rules + match length + difficulty test, plain Node, about 10 seconds: `node tools/test_duel.mjs`, run after touching the duel engine or duel data
tools/make_manifest.py  rebuilds assets/manifest.js after adding/removing images or sounds (python3 tools/make_manifest.py)
tools/trace_assets.mjs  walks every screen in headless Chrome, records which images load (+ screenshots); --check = fail on a 404.
                      Findings: docs/CLEANUP_REPORT.md (+ picture sheets in docs/cleanup_shots/)
assets/<group>/       webp images: lara, rooms, scenery (outdoor props), items, furniture, accessories, visitors, townsfolk, fx, particles, ui, cards, mats (duel tables), bare (bow patches, made by tools/make_bare.py), sounds (.ogg)
assets/manifest.js    generated list of every image (name → file, w, h, frames) and sound
assets/incoming/      owner's new art waiting to be processed (see its README + ART_GUIDE.md)
docs/reference/       reference images (pose sheets, minigame + dialogue style); not game art
docs/MINIGAMES.md     minigame engine, mechanics, rating, feedback kit (read before building any minigame)
docs/CARDS.md         the card game: cards, rarity, duel rules, odds, art list (read before any card work)
docs/TOWN_PLAN.md     town, bakery, shops: rules, numbers, art batches, build steps T1–T5
docs/CHARACTERS.md    the visitors (seven plus the Grinch and Max): personality, likes, never-lists, heart ladders; docs/VOICES.md = line standard (read before ANY visitor text)
docs/director/       private planning notes for the Claude chat. Code, Astra and other helpers: skip this folder
docs/TEAM.md          how helpers work together; docs/BOARD.md the to-do list in order (finished: docs/BOARD_HISTORY.md, look-up only), docs/LOG.md diary, docs/IDEAS.md ideas
ART_GUIDE.md          look, palette, character-vs-world rule, how new art is made and processed
```
Rooms = an empty portrait picture pair (`rooms/<place>_day` / `_night`, 1080x2400 shown 720 x 1600 units) + furniture slots filled from data; props are sized
as a share of Lara's height, never baked into the room. fx sheets are 8 frames of 96×96.
Full-screen layout: the canvas is as tall as the screen; the camera shows ~85% of the room's width (Zoom slider in
Journal → Settings, 50–100%), glides sideways when Lara nears a screen edge and follows her up and down. Hold a piece of furniture = Decorate.
Accessories: only pastel pieces that match Light Lara (the dark collars collar0–11 were removed from the assets).

## Status
Older status entries: docs/STATUS_HISTORY.md (read only if a task needs the history).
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
- Night plan, Run 2 (24 Dec 2026, Claude; docs/NIGHT_PLAN.md, all choices under its "Decisions"): friends arrive every other day, one new quest a day per friend, What next? always knows something, openings told once (`data/openings.js`); the day table is in docs/PLAYTHROUGH.md, made by `tools/play_days.mjs`.
  Settings are data (`data/settings.js`, at work in `core/settings.js`): bigger text, less effects, a copy to save and load (`core/copies.js`). Messages: `toast()` answers a tap at once, `news()` waits its turn (`ui/toast.js`). The phone's back button closes screens: every new screen marks a button with `data-back` (`ui/back.js`).
  Minigames: food changes (`minigames/food.js`), Lara watches and joins in, small surprises (`data/surprises.js`); times and stars unchanged. Save **v51**. Tested 360x820 + 412x880, not yet on the real phone.
- Sound (24 Dec 2026, Claude; board step S): one table, `data/sounds.js` (SOUNDS = files, loudness, how often; WHEN = what happened → which sound; MUSIC = the two tunes), rules `systems/sounds.js`, player `core/sound.js` (Web Audio, wakes on the first tap, sleeps in the background or when both are off).
  Everything else only tells the bus what happened. New news for it: `tap` (a painted thing), `lara:pose`, `lara:asks`, `fx`, `spot:act`, `minigame:hit` / `sound` / `result`, `duel:step` / `over`, `card:turned`, `find:shown`. A new screen: its class in the 'screen' line.
  Settings `sfx`, `sfxOn`, `music`, `musicOn` (row kind 'volume'). Run `node tools/test_sound.mjs` after changes there. Save stays **v51**. Tested 360x820 + 412x880, not yet heard on the real phone.
- Lara is always to be seen (24 Dec 2026, Claude; numbers VIEW in `data/roomFit.js`): friends on foot step aside (`scenes/strolls.js` makeWay, `systems/strollPlan.js` aside / shades), anybody else in front of her is see-through (`scenes/clearView.js`), a tap behind a friend who stays put goes beside them (`Room.openPoint`). In a scene she walks to her place before others sit down in front. `src/main.js` `fps` keeps the game's time true on a slow phone (Phaser's own numbers gave slow motion after every start).
- Part A of the board (24 Dec 2026, Claude; choices in docs/LOG.md). **A1, cards set 2:** eight new cards (docs/CARDS.md §5 "Set 2"), 48 in all; a new shop card opens a sold-out shop again for itself alone (`cards.packs.gone`), a prize that gets a new card can be won once more in an old save (`again` in the friend's record). Save **v52**. **A2, the Jester and the Ticket Master** run the circus (REFINE_PLAN §9): he on the Stage with an inspection at the gate twice a day, the Ticket Master at his booth; thirteen little moments, a punch card, the story "One little star" in four scenes, posters, jealous Pierrot (a tap makes it good), the Jester as host of acts, circus cups, puppet stories and the Card Cup. No hearts, no quests: nothing of Pierrot's waits for them. The tent also opens only with the flyers found. After a scene friends walk home from where it ended (`figures.js takeOver`). Save **v53**.
  **A3, the new park** (REFINE_PLAN §10): the training ring (left) and Mahito's front door (right) are `painted` pieces of data/zones.js (`pieces` = laid over the picture, `blocks` = the ground they take: a new big thing outside needs both); she sits on the mat for lessons and now and then trots through the tunnel; friends beside the ring have an opinion (`OPINIONS`, data/strolls.js). **Mahito's burrow** (`mahito_burrow`) opens at 4 hearts, before that he is rude through the curtain (`data/burrow.js`); six things to tap (`HOME_SPOTS`, a step's `host` = whoever lives there says a word), his string game (`here` in data/playGames.js). Jax has one more quest (`LATER_QUESTS`), the new Card Cup trophies are in. Save **v54**.
- Next: the list on `docs/BOARD.md`, from the top. The cards you win and the whole `docs/NIGHT_PLAN.md` are done; the owner plays them. Parked and dropped things stand on the board too (the meadow and trails are dropped).
- Playable build: download `RaisingLara.html` from the `play-build` release, or use Claude artifact slug 98751c60-4e41-4679-aa02-dadadb45b7d9.
