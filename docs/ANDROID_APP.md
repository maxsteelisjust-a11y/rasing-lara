# The Android app (APK)
The game itself is the same as in `RaisingLara.html`. The folder `app/` is only the shell around it (Capacitor). GitHub builds, signs and tests it (`.github/workflows/android-app.yml`) and puts `RaisingLara.apk` beside `RaisingLara.html` in the `play-build` release.

## What must never change (or Lara's save is lost)
1. **The app's name for the phone:** `com.raisinglara.app` (`app/capacitor.config.json`, `app/android/app/build.gradle`).
2. **The page's address inside the app:** `https://localhost` (`server` in `app/capacitor.config.json`). The save belongs to that address.
3. **The key** every app is signed with. The owner has it, GitHub has it as two secrets. Without it no update can ever be installed over the app on the phone.
4. **The rising number:** minutes since 1 January 2026, made by `build.gradle` at every build. Nothing to do by hand.

## The key
- Two repository secrets: `LARA_KEY` (the key file as one long text, base64) and `LARA_KEY_PASSWORD`.
- **This repository is public:** never write the key or its password into a file, a log, a release or a commit. `app/signing_key.sha256` is only the key's fingerprint and may be seen by everyone.
- `tools/sign_app.sh` is the only thing that reads them, in a job of its own. It refuses any other key than the one with that fingerprint, so a wrong paste can't publish an app that doesn't fit.
- Secrets missing: the app is built and tested with a key made on the spot and **not** published; the run says so in yellow.
- Never add a `pull_request` trigger to the workflow.

## How a build goes
`build` (game into `app/www` by `tools/build_app.mjs`, then the app, unsigned) → `sign` → `test` (`tools/test_app.mjs` on three emulators: the Wave 10's screen with Android 15, the Samsung's shape with Android 16 and 17) → `publish` (only from `main`, only with the real key). When an app with the real key is already out, the test installs that one first and updates it, and the save must still be there.
By hand: GitHub → Actions → "Android app" → Run workflow.

## What is different inside the app
- `src/core/phoneApp.js` knows whether the game runs inside the app. Only two places ask: `ui/fullscreen.js` (always full screen, so those two rows are gone from Settings) and `ui/copyCards.js` ("Save the file" goes through `KeepFile.java` into Downloads).
- "Load a copy" uses the phone's own file list. A copy is the same file in both versions, so it goes from the HTML version to the app and back.
- `MainActivity.java`: no bars; the room goes up to the edge and the buttons stand below the camera hole (it measures the hole itself, `tools/build_app.mjs` puts `--hole-top` in place of `env(safe-area-inset-top)`: some web views say it wrong); the keyboard pushes the page up; back = a step back in the page's history, taken by the page (so `src/ui/back.js` decides; a web view's own `goBack()` jumps over steps); the phone's bigger letters don't touch the game (it has "Bigger text").
- No INTERNET permission: the app can't send anything anywhere. Only VIBRATE.
- Needs Android 10 or newer.

## Changing things
- The icon: new pictures in `assets/incoming/final_set/`, then `python3 tools/make_app_icon.py`.
- A newer Capacitor: the four version numbers in `app/package.json` (`npm install` in `app/`, Node 24), and `app/android/variables.gradle` as Capacitor's own template has it.
