// The short, silly shows on the lounge TV (tap the TV, or Lara puts it on by herself; scenes/cosySpots.js plays them, the screen is scenes/roomPainted.js).
// Each show: title = the line Daddy reads while it starts, if = only once this friend is met, scenes = what is on, in order:
//   { on: picture emoji on the screen (or state: 'vox' = one of the TV's own screen pictures, data/rooms.js), glass = the screen's colour, pose + line = what Lara does with it, ms (default SCENE_MS) }.
// All our own shows, nothing from real television. About 8 seconds each, last scene = the joke. Never mean, never scary.
export const SCENE_MS = 1900;

export const TV_SHOWS = [
  { id: 'duck_chef', title: 'Cooking with a Duck. Today: anything but eggs.', scenes: [
    { on: '🦆🍳', glass: 0xfff0c2, pose: 'look' }, { on: '🥚', glass: 0xffe2d0, pose: 'tilt', line: 'Uh oh.' }, { on: '🦆❗', glass: 0xffc9c9, pose: 'startled' }, { on: '🥗', glass: 0xd9f2d0, pose: 'happy', line: 'Salad. Phew.' }] },
  { id: 'weather', title: 'The weather. Sunny, with a chance of treats.', scenes: [
    { on: '☀️', glass: 0xbfe3ff, pose: 'look' }, { on: '🌧️', glass: 0xb9c3e6, pose: 'tilt' }, { on: '🦴🦴', glass: 0xbfe3ff, pose: 'happy', line: 'It’s raining bones!' }, { on: '☂️🐶', glass: 0xffd9ec, pose: 'paw', line: 'I don’t need an umbrella!' }] },
  { id: 'stick', title: 'Stick: The Documentary. Part nine of forty.', scenes: [
    { on: '🌳', glass: 0xd9f2d0, pose: 'look' }, { on: '🌿', glass: 0xe9f7d8, pose: 'look', line: 'Oooh. A stick.' }, { on: '🌿', glass: 0xe9f7d8, pose: 'tilt', line: 'Still the stick.' }, { on: '🌿✨', glass: 0xfff0c2, pose: 'happy', line: 'What an ending!' }] },
  { id: 'cat', title: 'A cat. Sitting. Live.', scenes: [
    { on: '🐈', glass: 0xe7dcff, pose: 'look', line: '…' }, { on: '🐈', glass: 0xe7dcff, pose: 'startled', line: 'It looked at me!' }, { on: '🐈', glass: 0xffd9ec, pose: 'howl', line: 'WOOF!' }, { on: '🛋️', glass: 0xe7dcff, pose: 'happy', line: 'I won!' }] },
  { id: 'snails', title: 'The snail race. We are now in day three.', scenes: [
    { on: '🐌 🐌', glass: 0xd9f2d0, pose: 'look', line: 'Go, go, go!' }, { on: '🐌 🐌', glass: 0xd9f2d0, pose: 'idle' }, { on: '🐌  🐌', glass: 0xd9f2d0, pose: 'yawn' }, { on: '🏁🐢', glass: 0xfff0c2, pose: 'tilt', line: 'Who’s that?!' }] },
  { id: 'biscuit', title: 'The Great Biscuit Mystery. The butler is a dog.', scenes: [
    { on: '🍪', glass: 0xfff0c2, pose: 'look', line: 'Biscuit!' }, { on: '🌑', glass: 0x8d86b8, pose: 'startled', line: 'Who turned it off?' }, { on: '🍽️', glass: 0xfff0c2, pose: 'tilt', line: 'It’s gone!' }, { on: '🐶💦', glass: 0xffd9ec, pose: 'happy', line: 'It wasn’t me either!' }] },
  { id: 'tennis', title: 'Ball tennis. Nobody ever gives the ball back.', scenes: [
    { on: '🎾    ', glass: 0xd9f2d0, pose: 'look' }, { on: '    🎾', glass: 0xd9f2d0, pose: 'tilt' }, { on: '🎾    ', glass: 0xd9f2d0, pose: 'look', line: 'Throw it HERE!' }, { on: '🐶🎾', glass: 0xffd9ec, pose: 'celebrate', line: 'Finally! A dog!' }] },
  { id: 'sheep', title: 'Counting Sheep. The final. It’s very close.', scenes: [
    { on: '🐑', glass: 0xe7dcff, pose: 'look', line: 'One…' }, { on: '🐑🐑', glass: 0xd6d0f5, pose: 'yawn', line: 'Two…' }, { on: '🐑🐺🐑', glass: 0xc3bdec, pose: 'doze' }, { on: '🐺💤', glass: 0xc3bdec, pose: 'settle', line: 'Everybody won…' }] },
  { id: 'vox_ad', if: 'vox', title: 'Vox: “We interrupt your nap for something better. Me.”', scenes: [
    { on: '🌼', glass: 0xd9f2d0, pose: 'look' }, { state: 'vox', pose: 'startled' }, { state: 'vox', pose: 'tilt', line: 'You again!' }, { on: '🌼', glass: 0xd9f2d0, pose: 'happy', line: 'Bye, Vox!' }] },
];
