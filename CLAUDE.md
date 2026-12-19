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
8. Test in headless Chrome at 412x880 (phone) and look at a screenshot before saying it's done.
9. At the end of a session, update the "Status" section below in 3–6 lines.
10. **Commit straight to `main`** with a clear message (solo project, no pull requests needed).
    Owner works from a phone: never ask them to run commands; do it yourself.
11. Owner is a beginner: explain results in plain words, short, no jargon.

## Tech
- Phaser 3 (vendored in `lib/phaser.min.js`), plain ES modules, **no build step**.
  World/animation = Phaser canvas. Menus, HUD, journal = HTML/CSS overlay in `src/ui/`.
- Runs from any static host (Claude artifact link / GitHub Pages). Later wrapped with Capacitor → APK.
- Save = `localStorage` key `raisingLara.save`, versioned, with migrations in `src/core/save.js`.

## Map
```
index.html            loads lib + src/main.js, holds UI overlay root
src/main.js           boots Phaser, registers scenes
src/core/             state, save, clock (day/night), event bus, asset loader
src/systems/          needs, aging, (later: skills, garden, quests, shop, battle…)
src/scenes/           one Phaser scene per place (Home, Park, Town, Trail…)
src/ui/               HUD, menus, journal (DOM + style.css)
src/data/             all content tables
assets/<group>/       webp images: lara, rooms, items, furniture, accessories, visitors, fx, ui
assets/manifest.js    generated list of every image (name → file, w, h, frames)
```
Room art comes in pairs: `<room>_day` / `<room>_night`. fx sheets are 8 frames of 96×96.

## Status
- Session 1 (Dec 2026): dark assets removed; 270+ images sorted & renamed out of the old 60 MB
  single file; design doc written; Phaser skeleton with bedroom, day/night crossfade, Lara idle,
  petting reaction and needs HUD. Next: Roadmap step 1 (foundation) in DESIGN.md.
- Playable build lives in Claude artifact slug 98751c60-4e41-4679-aa02-dadadb45b7d9
  (only the files the game currently uses are uploaded there; the zip holds everything).
