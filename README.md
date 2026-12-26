# Raising Lara

A cosy pet simulator: Daddy raises Lara, a pink fluffy puppy.

- Start here: CLAUDE.md (rules and map), DESIGN.md (the plan), WORKFLOW.md (how we work from a phone)
- Play: open index.html from any static host (GitHub Pages or a Claude artifact)

- Phone build: download `RaisingLara.html` from the [latest play release](https://github.com/maxsteelisjust-a11y/rasing-lara/releases/tag/play-build) and open it in a browser. It works offline. Keep the same filename and location when replacing it; local-file save behavior varies between Android browsers.
- Android app: `RaisingLara.apk` in the same release. How it is built, and the key it needs: docs/ANDROID_APP.md
- Build/test (helpers): `npm install --no-save --no-package-lock esbuild@0.25.12 playwright-core@1.56.1`, `node tools/build_play.mjs`, then `CHROME_BIN=/path/to/chrome node tools/test_play_build.mjs`. The normal source game still needs no build step.
