# Playtest 1: what the owner found on the phone (25 Dec 2026)
The owner played the 25 Dec morning build. **The direction: a story and parody game with some pet care in it. Quicker, less waiting, nothing that feels like a detour.** Causes and numbers below were looked up by the Claude chat; where the game shows something else, trust the game.
**Rule for all of it: no quest, scene, trigger or old save may break.** Every step ends with the tests, and the two paper players (`play_days.mjs`, `test_days.mjs`) get the new day table.

## 1. Bugs and annoyances (first)
**1a. A blurred line and boxed edges under Lara's face. Cause found.** The owner's screenshot: `docs/playtest/blurred_line.webp`. It shows whenever she wears something round her neck, in all 25 pictures with a painted bow (`docs/playtest/neck_patches.webp`).
- `tools/make_bare.py` lays a blurry patch of fur over the painted bow. The patch grows too far (`GROW`) and has a square top: it wipes out her chin line, the edge of an ear and the dark outline of her neck and leaves smudges.
- The collars are cut off in a straight line at the top (`cut` in data/accessories.js, `setCrop` in actors/Lara.js), so there is a ruler-straight edge right under her cheeks.
- Her breathing is **not** the cause, it only makes the edge move. **Breathing and bobbing stay exactly as they are (owner).**
Wanted: her face, chin fluff and ears stay untouched, pixel for pixel, and lie **in front of** the collar, so the collar disappears behind a fluffy chin and never behind a straight line. The patch covers only the painted bow below the chin; where it meets the outside of her neck the plum outline is drawn on. For example one chin line per pose as a small polygon in the data (like `front`), used for the patch and for the collar's upper edge. No blur anywhere.
Look at it: every pose with a neck piece, three collars, a ruff and a charm, four times enlarged, still and in the middle of a breath, also on the minigame stage and in scenes. If a pose can't be made clean this way, leave the painted bow visible under a collar that covers it, and list the pose under Art needed.

**1b. The training ring stands in the way home.** Town is top left, Home bottom left, the ring lies exactly between them (`blocks`, x 0 to 468, y 805 to 1084), so she runs all the way round. Clear the straight way between Town and Home: the ring moves off it (right hand side or further back, whichever leaves the middle open and Mahito's door free), or it stops being a wall and she trots through it. No walk between two exits may be more than a little longer than the straight line. Everything that stands, sits or plays there moves along (scenes, seats, strolls, digs, the tunnel spot, Mahito's line about living next to a tunnel).
**1c. Leaving a place is still hard.** Today: a side edge works only when Daddy points within 80 units of the edge AND she is that near; `down`, doors and arches never react to walking at all, only to a tap on the sign. Wanted: **every** way out works by walking to it, by tapping its sign and by tapping anywhere near its door or edge. The area is clearly bigger (about double at the sides, a good strip at the bottom, a wide half circle round doors and arches; signs and doors at least 64 px to tap). Not by accident: it only counts when Daddy points at the way out, not when she strolls, plays, follows a ball or walks past; a short hold or a second step for a finger that only passes by; coming in never sends her straight back. Try it with thumbs in mind: 50 real leavings per place on paper and by taps, all right at the first try, and 50 walks along the edges without leaving by accident.
**1d. The ring in a minigame cuts into her head.** The closing ring is wiped away where it crosses her face (`keepClear` in `minigames/ringPlan.js`), which looks like clipping, and in games where she watches from the corner a big ring lies over her. Wanted: rings are always whole and never touch her head: smaller start, other place, or she sits further aside. The same for circus acts, cups, the bakery touch and friends' games, at both sizes.
**1e. Settings.** A small ⚙️ button in the top bar right next to the Journal opens Settings at once. The Settings tab leaves the Journal (one place only). The bar must still fit at 360 px with three low needs, the time and five digit coins.
**1f. The doll stand leaves the lounge.** The stand (`plush_shelf`) goes; that corner stays free. The dolls get their own page in the **Collection** (the button is already in the lounge's bar): a shelf with every doll, found or not, how to get it, tap one = Lara plays with it. She can still take them out by herself. Nothing anybody owns is lost; a bought stand is paid back. Texts that name the stand change.

## 2. Sleeping and time
**2a. Long sleep.** Hold a finger on Lara's bed (about half a second, a small ring fills): a card with **"Nap until evening"** (only before 16:00, wakes at 17:00) and **"Long sleep until tomorrow"** (any time, even when she is not tired; wakes about 7:00). A short tap on the bed stays as it is. "Sleep until morning" stays at night. The night screen plays, about 2 seconds, then the new day.
- It uses the way `systems/morning.js` goes: needs never fall under the floor, energy full, nobody wakes up hungry or in a hurry.
- Not during a scene, visit, potty trip, shift, battle or minigame; Lara has to be at home.
- No farming: the morning coins only come if something was done the day before (a meal, lesson, talk, shift, scene…). Good care days are paused by a skipped day, never lost; habits don't fade because of it.
- A skipped day may skip a Card Cup or an hour, but never something for good: whatever was waiting still waits.
**2b. Ordinary sleep and naps** make the time fly while she sleeps (about 20 times), until she is rested or Daddy wakes her.
**2c. Tips.** In the first three days, when What next? has nothing left for today or she is tired: "Done for today? Hold her bed for a long sleep 🌙". Three times at most, never on top of something else, then never again (`data/help.js`). An old save gets it once. One line stays in What next? on empty days.

## 3. Less waiting
Meet somebody or open something nearly every day of the first week:
| | Now | New |
|---|---|---|
| Town and Pierrot (with Sit 1) | day 3 | **day 2** |
| Circus tent, Pomni and Jax (Pierrot 2 hearts or the flyers) | 4 | **3** |
| Vox | 5 | **4** |
| Mahito | 7 | **5** |
| SMG4 | 9 | **6** |
| The Grinch and Max outside the season | 11 | **7** |
| Visits at home | 4 | **3** |
| Friends among themselves (little scenes) | 10 | **7** |
| Card Cup | last 2 of every 7 days | **last 2 of every 5** |
| Movie night and picnic | every 7 days, 3 apart | **every 4, 2 apart** |
| New quests | 1 a day from each friend | **2 a day from each friend** |
Big heart scenes and the circus story stay at one big moment a day: they deserve their own day, and a long sleep brings the next. Friends' hours stay; the nap helps with those. Hearts, prices and prizes stay. If the paper players show days with too much at once, spread them by a day and say so in the log.
Every text that names a day or an hour is checked against the new table ("Come back on day 3", "The town opens on day 3", What next?, quest hints, the Map, door notes).

## 4. Training and minigames: quicker and smoother
**4a. Rings 20% faster everywhere:** closing time and pause x 0.8, first wait 600 → 350 ms. The windows for Perfect, Great and Good keep their milliseconds, so it feels quicker, not harder; a closing ring never takes less than 850 ms. Hold gauges and pauses between steps about 15% quicker. One number for each in the data.
**4b. More XP:** a lesson gives 15, plus 0 / 7 / 15 for one / two / three stars (was 6 plus 0 / 3 / 6): two and a half times as much. A followed scent gives 20 for Track (was 8). Sit 3 takes two or three lessons. XP already earned stays.
**4c. The flow, no new rules:** tap the ring or Train, tap a lesson, it starts: under a second and a half, no tip card once she has done that lesson twice. Steps run into each other without a stop. At the end one small result over the lawn (stars, the XP bar filling, a level up gets its moment) with **Again** and **Done**; Again starts at once, without walking or the picker. Lara goes to the mat by herself and stays there between lessons. Every tap answers at once: sound, a small bounce, her face. No dropped frames at `SLOW_CPU=6`.
**4d.** What depends on it is looked at again: energy per lesson, cups, bakery stars and quests that ask for a level. Nothing may be skipped or blocked because she learns faster.

## 5. Lines
**5a. More than one-liners (owner, 25 Dec 2026).** "Voice lines can be short and snappy, but not every line has to be close to a one-liner. They should have substance." Today `tools/check_content.mjs` stops every line at 12 words, so everybody talks in punchlines. The new standard and one finished example per character: **docs/VOICES.md, "Talks"**. Read it before writing.
- **Length follows the moment** (VOICES.md): short and punchy where that is funnier or she is busy, one to three sentences as the normal size, several bubbles where context or a story needs it. The owner: "somewhere in between. If you need more lines for context do it. If you need it short and punchy do it." Go through the existing lines with that eye too: many were squeezed into 12 words and lost their reason or their joke. Give those room; leave the ones that work.
- **Talks are new:** three to six bubbles with something in them. About four to six for each of the eight friends (Max only listens), about two each for the Jester and the Ticket Master; ten are written. Fewer good ones beat a full list. Spread over the hearts (Jester and Ticket Master: after their first and third story scene).
- When: the first Chat of the day is a talk if there is a new one that fits. After that Chat goes on with short lines as often as Daddy likes; "come back tomorrow" after a single line goes. Each talk is told once, a big one may be mentioned again later.
- **Also richer, without new scenes:** the 2, 4 and 6 heart moments, what a quest is about (why it matters to them) and its thank you, the quiet middle of a visit at home. One or two bubbles in each may be longer and say something real. The joke stays.
- Lara answers in her own short way. She is a puppy: she says little and it is right.
- The checker drops its 12 word rule everywhere. It only stops a bubble over 35 words, and for lines shown while she is busy (battle, minigame, customers, on a walk) one that doesn't fit its bubble or its time on screen. A long bubble must be easy to read at 360 px and with "Bigger text", and wait for a tap.
- Write them one friend at a time, read them all in a row, and throw out what any other friend could have said too.
**5b. To fix.** All 4,455 texts went through an automatic check and about 1,300 of the newest were read: typing and voices are good. Fix these:
- Mahito's first meeting: "Come play again. I'm in the burrow…", but the burrow stays shut until 4 hearts and he is rude through the curtain. Something like "Come play again. Not at my door. That stays shut. Hee hee."
- "training mat" / "park mat" in hints and quests → "training ring".
- Everything that names a day, an hour, the doll stand or the Settings tab and changes with this plan.
- A double space in the circus story ("HONK.  [moved to tears]"); 36 texts with ' instead of ’.
- After the new day table: read each friend's first meeting, quests, scenes and talks in the order they now come. Nobody may mention somebody she has not met yet or something that has not happened.

**5c. Closer to the originals** (owner's wish; Astra read everything as a second reader: docs/LINE_REVIEW_ASTRA.md, checked by the Claude chat). First read "Closer to the originals" in VOICES.md. Go through **all** lines of a friend, not only these, most work first: **Mahito, Pomni, Vox, SMG4, Jax,** then Gojo, Pierrot, the Jester, the Ticket Master, the Grinch, Max. A line that already sounds like them stays, short or long. Astra's "Protect" lines stay word for word. Quests, rewards, conditions and scene steps don't change unless it says so here.
- **It is a story, and everybody has a part** (owner): read **"Their part in the story"** in docs/CHARACTERS.md first. Walk through each friend from the meeting to 10 hearts as one story: meeting, quests, heart moments, 6 heart quest, 8 and 10. Does each step follow from what they want and from the step before? Is the reason said at least once, in their own way? Fix the words where it doesn't. Put a five line summary per friend in the LOG, so the owner can read it as a story.
- **The friendship makes sense step by step** (owner: "it's a progression game to become friends with them"; they enjoy Lara's company and can still mock and tease): **"How the friendship grows"** in CHARACTERS.md. Where a pool has only one set for all hearts, give it an early (0 to 3), a middle (4 to 7) and a late (8 to 10) one, chosen by the hearts she really has; hello, chat and goodbye first. Old saves with high hearts get the late lines at once. Clingy and jealous is Pierrot alone.
- **CHARACTERS.md was rewritten and is the one truth.** Titles and diary notes of scenes follow it too (Mahito's 8 heart scene is no longer about "nothing to fix").
- **Swearing follows the original character** (same section). The checker's limits on how many ("more than one swear", "more than three") go; Gojo, the Ticket Master, Pierrot and Max never swear, and there are no slurs. Gojo has old swears in the game (visitors.js, strolls.js "Being fucking gorgeous.", banter and others): write those lines again without them, just as cocky; the checker then fails on a swear from any of the four.
- **Across the cast:** "tell nobody" and "I don't care" only for Jax. The 4 heart moment gives each friend their own reason for the card (Gojo: a certificate for his student. Vox: merchandise, she gets no percentage. Jax: stole it from himself. SMG4: the wrong picture was printed. The Grinch: evidence that he was here under protest). The digging quests of Gojo, Pomni, SMG4 and the Grinch each say what they are really after, and the thank you shows it.
- **Mahito:** 2, 4, 8 and 10 hearts tell a fascination that grows, not a man who learns to be nice: he finds the trick with her soul (2), tests it (4), is delighted that she surprises him every time (8: he doesn't look for something to fix, he could change her and can't choose what), leaves her as she is because then he would know the ending (10). "I practised being nice" and "mine just sits there" go. First meeting: see 5b.
- **Pomni:** dry and awake, not only scared. "Nobody does that" and "people usually…" go. After the digging quest she is cross, then decides to try again on Thursday; no sudden "I'm sort of glad". Asked about the staff she gives a clear, useful answer first. Laughing is nothing new to her.
- **Vox:** swears like in his own show. Radio breaks his picture, every time, a bit worse. "Like and subscribe" goes to nobody. 4, 6 and 8 hearts each find something else: 4 he offers her a contract; 6 the broadcast nobody watched; 8 what he is without an audience. "Lara Live, episode one" → she has been on air since they met. "Dead air" says "Tonight's": either the visit counts from 18:00 (then the hint says so) or the word goes.
- **SMG4:** what are the props for? A stupid, exact answer. The film night shows two or three ridiculous moments in words. "Are my videos any good?" gets a reason (a comment from this morning). Mario may do anything but eat, most of the time.
- **Jax:** no reassurance after an insult; "a pain in the ass, not a monster" goes. The chew bone gets its payoff. In "Not a rescue" we hear exactly what he did to Pomni.
- **Gojo:** "Being the strongest is lonely" out of ordinary chat, it belongs to 8 hearts. 6 hearts: he saw what she can become, not "you're special". "I let you in… shut up" becomes a proud explanation of how brilliant that was. The digging is a lesson.
- **Pierrot:** in "The missing staff" he says "It was me" and "It gets cold" in front of the Jester; that takes the big moment from the finale. He shows it instead: *points at himself*; the Jester: "You gave it a pillow."; *hugs himself, shivers*; the Jester: "…It does get cold up there." Two spoken variants need others around while he only speaks when alone: change those two. "I was magnificent. You saw." → proud in mime.
- **The Jester:** stays in control. "He burned water" and "I don't have favourites… shut up" go or change. Keeping Pierrot silent is his rule because it works, he explains nothing kind about it. The shared poster is newer than Lara's first visit.
- **The Ticket Master:** exactly ninety rules, rule one is LET THEM IN everywhere ("Rule one: enjoy yourself" → rule two). One punch a day is true, also in his chat. Paw prints stay because of a regulation he made up, not because of his heart. "She waited. I have the hours." goes: nobody makes Daddy feel guilty.
- **The Grinch:** the Christmas meeting has a second opening for when she knows him already. The joke about Max's terrible taste once. Max is never ashamed of being happy.
- **Max:** 4, 6 and 10 hearts: not three times lying down. He is clever: he notices what the Grinch needs before he does, fetches it, shares his hole with her and she jumps in.
- **Not taken over:** the Jester counting eight words stays.

A changed line must fit the scene, the quest and the line before and after it. Lines that work stay as they are.

## 6. Check at the end
A new game and an old save, two game weeks each by taps: once played normally, once with a long sleep every time What next? is empty. A third on paper that long-sleeps three days in a row at every point of the story. Nothing gets stuck, is told twice, overlaps or is lost. New day table into docs/PLAYTHROUGH.md. Every test, the content check, both phone sizes, play build.
