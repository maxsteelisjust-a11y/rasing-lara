# Idea pool
Anyone can add an idea. The owner decides. Yes → moves into DESIGN.md + BOARD.md. No → "Parked".
Format:
```
### Idea title · proposed by Name · date
What: one or two lines.  Why it's fun: one line.  Cost: small / medium / big.
Comments: - Name: +1 / concern …
Owner: (YES / NO / later)
```
Older idea list from the start of the project: DESIGN.md §16 (backlog).

## Waiting for the owner

### Day/night in-game notification motion · proposed by Astra · 2026-12-19
What: owner asked whether daytime vs night-time notifications could be animated without bloating the game. Use the same lavender popup WebP and existing sparkle FX both times. Day: cheerful short bounce and warm sparkles; night: slower gentle float/fade, cool lilac moonlight tint and a few soft twinkles. Read existing game clock phase, animate scale/position/opacity/tint in code (Phaser tweens or CSS transform/opacity), never make separate large sprite frames/GIFs/videos. Keep text readable, respect reduced motion, avoid persistent particles, cap concurrent effects, dispose tweens after fade; verify both phases on the 412×880 phone build. Why it's fun: notifications feel alive and match Lara's room mood. Cost: small; almost no extra art or download size.
Owner: pending confirmation


### Lara's diary page · proposed by Claude · 2026-12-19
What: at the end of each game day, a short diary entry in Lara's voice ("Daddy gave me a new collar!")
built from what happened. Lives in the Journal.  Why it's fun: makes care feel remembered.  Cost: small.
Owner:

### Photo mode · proposed by Claude · 2026-12-19
What: a camera button that hides the HUD, adds a cute frame + stickers, and saves a picture
(saving to the phone works in the APK).  Why it's fun: dress her up and keep the moment.  Cost: medium.
Owner:

### Outfit sets · proposed by Claude · 2026-12-19
What: matching sets (e.g. Moon set: Cloud Moon collar + Starlight charm + halo). Wearing a full set
gives a sparkle and a tiny mood bonus. Pure data in `src/data/accessories.js`.
Why it's fun: a reason to collect.  Cost: small.
Owner:

## Parked
(none yet)

## Merge minigame (owner idea, 20 Dec 2026; Claude recommends YES, low priority)
Suika-style: drop balls into a jar, two the same merge into the next bigger one, a soft overflow line (no game over, "match the top pair to recover").
Owner's video shows a dark CRT look with face balls; we would restyle it pastel. Best homes: the **lounge TV arcade** (daily coin cap) and/or a **Pomni and Jax circus game**.
Chain idea: bunny > hedgehog > duckling > fox > stag > Lara, so it matches the cards. Touch: drag to aim, release to drop. Needs a physics engine (Phaser's Matter, check).
Plan: one Sonnet High session as a new minigame mechanic, after Stage E4. Owner has not said yes yet.

## SMG4 photo shoot and "Blooper reel" (proposed by Claude, 20 Dec 2026; owner has not said yes)
SMG4's signature activity: he asks Lara to pose (Sit, Paw, Jump, a nap) and takes pictures; the snaps collect on a Journal page
called "Blooper reel", with a funny caption per pose and a flash effect. At 10 hearts the best ones play as "Lara: The Movie" on the
lounge TV. Pure data for poses and captions plus one small scene; needs a screenshot or sprite-capture helper. Cost: small to medium.
Until approved, SMG4 uses a plain "Take two!" fetch (same as the orb system). Owner:

## Director brainstorm (Claude, 21 Dec 2026): what is missing or could be added. PROPOSALS ONLY, the owner has not said yes to any of these.
**Must-have practical things (not fun, but they bite later):**
- **Save backup and export** (a file or code the owner can keep). A phone app's browser storage can be wiped by an uninstall; Android backup is not guaranteed. Needed before the APK. (Sonnet Medium)
- **Remove the "everything unlocked for testing" flags** and add a proper hidden **debug panel** (skip day, give coins, unlock) so real progression can be tested and then switched off. (Sonnet Medium)
- **Onboarding / first 10 minutes:** egg hatch, a gentle guided path with Daddy's hint book, hints for every quest in the Journal. The first session decides whether a cosy game feels loved. (Sonnet High, plus a design chat)
- **Sound and music direction:** a cosy soundtrack per place (house, park, circus), soft UI sounds, Lara's barks, a lullaby for sleep, one theme per visitor. Plan the sources now; add in the polish step. Plus haptics.
- **Phone comforts for the APK:** Android back button, battery saver (lower frame rate), text size, reduce motion, a left-handed layout option, notch safe areas, gentle notifications ("Lara is hungry").
**Big engagement ideas (high value):**
- **Daily loop that feels kind:** daily wish from Lara, a morning gift, a streak that never punishes (Daddy's Warm Hug card is the reward). Streak breaks give a free "catch-up" day.
- **Seasons and real-date events:** it is December: a winter/Christmas event (snow in the park, a gift tree, festive outfits and decorations), later Valentine's, spring, Halloween, **Lara's birthday**. Data-only events keyed to the date.
- **Moon phases tied to the real calendar:** the real moon phase boosts **Moon Energy** (stronger at full moon), night stargazing, fireflies. Fits the moon theme and the Gojo mentor story.
- **Visitor group events:** movie night with every friend (SMG4's "Lara: The Movie", heart 10), picnic, circus show, a Vox vs SMG4 "who is the better show-maker" contest. Cheap with the pose kit.
- **Critter friends:** the card animals (bunny, hedgehog, duckling, fox, owl, stag) also live in the park. Befriend them with treats and patience to earn their card, so cards come from the world, not just digging.
- **Visitor costumes for Lara:** earn Pomni's jester hat, Jax's bunny ears, Gojo's blindfold-style ribbon, Pierrot's star hat, SMG4's cap as dress-up at hearts. Cheap, cute, collectible.
- **Visitor-themed home decor** as friendship rewards: Pierrot's circus corner, SMG4's director's chair, Vox's mini TV studio set, Mahito's patchwork cushion.
- **Cooking for friends:** each visitor has a favourite recipe; cooking it raises hearts faster. Ties kitchen, garden and visitors together.
- **Photo mode** with frames and stickers that saves to the phone (also SMG4's Blooper reel). A female-leaning audience loves it.
- **Fishing at the lake** (tiny minigame, gives ingredients) and **hide-and-seek** with Lara in the house.
- **House upgrades as long goals:** an attic nursery, a balcony garden, a bigger kitchen, a library nook; paid with coins and friendship.
- **A gentle overall story:** why do the visitors come? A moon mystery that the seven pieces explain (Moon Sprite, Moon Energy, the circus). Chapters unlock with hearts; no pressure, never dark.
- **An ending that is not an ending:** when Lara is grown, a graduation ceremony and then new stuff (champion cups, puppies, a family album, the Hall of Fame). Decide before the aging step.
**Things I would not add:** multiplayer, timers that punish absence, loot boxes for real money, anything that can make Lara die or leave.
