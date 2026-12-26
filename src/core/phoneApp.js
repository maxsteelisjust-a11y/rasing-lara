// The Android app around the game (folder app/, docs/ANDROID_APP.md): are we inside it, and what only the app can do. In a browser nothing here is used.
const app = globalThis.Capacitor;

export const inApp = app?.getPlatform?.() === 'android';

/** Put a text file into the phone's Downloads. Resolves with the name it got there; fails when the phone won't keep it. */
export const toDownloads = async ({ name, text }) => (await app.nativePromise('KeepFile', 'toDownloads', { name, text })).name;
