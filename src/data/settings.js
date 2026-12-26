// The Settings sheet (ui/settings.js draws it, core/settings.js puts it to work): every row in its group, with its words. kind: 'switch' = on or off, 'slider' (range = its lowest, highest and step),
// 'volume' = a slider with a speaker beside it that switches it off and on (`on` = the name of that switch), 'choice' = pick one, 'button' = does something (`act` in ui/settings.js). key = the name in state.settings; NORMAL = what a new game has and "Back to normal settings" brings back.
// Adding a setting: a line in NORMAL, a row here, and whatever reads it. `extra: true` groups sit folded under "Extras" at the bottom: things only for testing.
import { ZOOM } from './camera.js';
import { SIZE } from './lara.js';
import { VISITORS as GUEST } from './roomFit.js';
import { SPEEDS } from './sky.js';

export const NORMAL = { fullscreen: true, zoom: ZOOM.default, bigText: false, lessEffects: false, speed: 10, odin: true, guide: true, laraSize: null, visitorSize: null,
  sfx: 0.7, sfxOn: true, music: 0.5, musicOn: true };   // a size of null = the game's own size, also when that changes later

export const RANGES = { zoom: ZOOM, laraSize: { ...SIZE, own: SIZE.base }, visitorSize: { ...GUEST.size, own: GUEST.size.base }, sfx: { min: 0, max: 1, step: 0.05 }, music: { min: 0, max: 1, step: 0.05 } };

const percent = (v, own) => `${Math.round(v * 100)}%${v === own ? ' · normal' : ''}`;

const loud = (v, on) => (on && v ? `${Math.round(v * 100)}` : 'off');

export const GROUPS = [
  { id: 'sound', title: 'Sound', rows: [
    { kind: 'volume', key: 'sfx', on: 'sfxOn', text: 'Sound effects', says: loud, sample: true },      // sample = a soft tap when the slider is let go
    { kind: 'volume', key: 'music', on: 'musicOn', text: 'Music', says: loud },
  ] },
  { id: 'screen', title: 'Screen', rows: [
    { kind: 'button', act: 'full', text: 'Full screen', button: '⛶ Full screen' },
    { kind: 'switch', key: 'fullscreen', text: 'Full screen by itself', note: 'On your first tap when the game opens' },
    { kind: 'slider', key: 'zoom', text: 'Zoom', low: 'close by', high: 'whole room', says: (v) => (v >= ZOOM.max ? 'whole room' : `${Math.round(v * 100)}% of the room`) },
    { kind: 'switch', key: 'bigText', text: 'Bigger text', note: 'In the book, the cards and what everyone says' },
    { kind: 'switch', key: 'lessEffects', text: 'Less effects', note: 'If the game feels slow: fewer sparkles, less battery' },
  ] },
  { id: 'lara', title: 'Lara', rows: [
    { kind: 'choice', key: 'speed', text: 'How fast her day goes by', options: SPEEDS },
    { kind: 'switch', key: 'odin', text: 'Odin at home', note: 'Off: he sleeps somewhere else, and nothing happens to him' },
  ] },
  { id: 'help', title: 'Help', rows: [
    { kind: 'switch', key: 'guide', text: 'The little guide 🧭', note: 'Says now and then what to do next. The Journal always knows' },
    { kind: 'button', act: 'help', text: 'Explain the games and tips again', button: '💡 Show help again' },
  ] },
  { id: 'save', title: 'Save', info: 'The game saves by itself, every 10 seconds and when you leave.', rows: [
    { kind: 'button', act: 'saveNow', text: '', live: 'saved', button: '💾 Save now' },
    { kind: 'button', act: 'copy', text: 'Keep a copy somewhere safe, or take Lara to another phone', button: '📤 Save a copy' },
    { kind: 'button', act: 'load', text: 'Go on with a copy you kept', button: '📥 Load a copy' },
    { kind: 'button', act: 'putBack', text: '', live: 'safety', button: '↩ Put it back' },
    { kind: 'button', act: 'reset', text: 'Begin again with a new Lara', button: 'Start over', danger: true },
  ] },
  { id: 'normal', rows: [
    { kind: 'button', act: 'normal', text: 'Lara and everything you have stay as they are', button: '🌸 Back to normal settings' },
  ] },
  { id: 'extras', title: 'Extras', extra: true, info: 'Only for testing the game.', rows: [
    { kind: 'slider', key: 'laraSize', text: 'Lara’s size', low: 'small', high: 'big', says: percent },
    { kind: 'slider', key: 'visitorSize', text: 'Friends’ size', low: 'small', high: 'big', says: percent },
    { kind: 'button', act: 'fill', text: 'Fill everything Lara needs', button: '💗 Fill' },
    { kind: 'button', act: 'unlock', text: 'Have every accessory', button: '🎀 Unlock' },
    { kind: 'button', act: 'practice', text: 'Try every minigame move', button: '🎯 Practice' },
    { kind: 'button', act: 'duel', text: 'A card battle without prizes', button: '🃏 Try a battle' },
  ] },
];

/** The small cards that ask something. about = { day, coins, when } of the game they speak of. */
export const ASK = {
  about: (g) => `day ${g.day}, ${g.coins} coins`,
  safety: (g) => `The game from before is kept: ${ASK.about(g)}`,
  saved: (ago) => `Last saved ${ago}`,
  copy: { title: 'Save a copy', text: (g) => `A copy of Lara as she is now: ${ASK.about(g)}. A file is easiest. If your phone won’t keep it, copy it as text and paste that into a note or a mail to yourself.`,
    file: '📄 Save the file', words: '📋 Copy as text', fileDone: 'Saved. Look in your Downloads for:', fileNot: 'Your phone wouldn’t keep the file. Copy it as text instead.', wordsDone: 'Copied. Paste it into a note and keep all of it.', wordsBy: 'Hold the text, choose “Select all”, then “Copy”.' },
  load: { title: 'Load a copy', text: 'Choose the file you kept, or paste the text here.', file: '📂 Choose the file', paste: 'Paste the text here', go: 'Use this text' },
  bad: { empty: 'There is nothing here yet.', broken: 'This isn’t a copy of Raising Lara, or a part of it is missing. Nothing was changed.', newer: 'This copy comes from a newer version of the game. Get the newest game first. Nothing was changed.' },
  use: { title: 'Load this copy?', text: (g, now) => `It is from ${g.when}: ${ASK.about(g)}. Your game of now (${ASK.about(now)}) is kept, and Settings can put it back.`, yes: 'Load it', no: 'Keep playing' },
  putBack: { title: 'Put it back?', text: (g, now) => `You go on from ${ASK.about(g)}. Your game of now (${ASK.about(now)}) is kept in its place.`, yes: 'Put it back', no: 'Keep playing' },
  reset: { title: 'Start over?', text: (now) => `Lara begins again on day 1. All of this goes: ${ASK.about(now)}, her friends, cards and presents.`, yes: 'Start over…', no: 'Keep Lara' },
  resetSure: { title: 'Are you really sure?', text: 'This is the last question. The game starts again right away.', yes: 'Yes, begin again', no: 'No, keep Lara' },
  normal: { title: 'Back to normal settings?', text: 'Only the settings change. Lara, your coins and everything you have stay.', yes: 'Yes', no: 'No' },
  full: 'Your phone is full: no safety copy could be kept, so nothing was changed.',
  close: 'Close',
};
