// What Lara does at the painted pieces of a room (data/rooms.js `painted` says where they are; scenes/cosySpots.js plays it, systems/cosy.js picks one when she decides by herself).
// Each spot: weight = how often she picks it on her own (before Daddy's habits, see COSY), hours = [from, to] in minutes she goes there by herself (over midnight is fine),
//   gain = needs it does good (once, at the end), daddy = what happens when Daddy taps it, own = what she does by herself (one of the lists), late = instead of both between these hours ({ hours, steps }),
//   show = the TV: a show from data/tvShows.js plays on its screen.
// Steps: { pose, ms (or [min, max]), line: [one of these], fx, times (repeat it), cuddle: true (a real cuddle, CUDDLE in data/ring.js) }.
// COSY: she favours the spots Daddy uses most. pull = how much more often she goes to a spot that gets all his taps (3 = four times as often),
//   sure = how many taps it takes to be sure of his taste, keep = what is left of a tap a game day later (so it drifts along with him), most = the most taps that are remembered.
export const COSY = { pull: 3, sure: 5, keep: 0.8, most: 12 };

export const HOME_SPOTS = {
  sofa: {
    weight: 4, gain: { affection: 2 },
    daddy: [{ cuddle: true }, { pose: 'happy', ms: 1300, fx: 'belly_hearts' }, { pose: 'settle', ms: [6000, 9000], line: ['Stay here, Daddy~', 'Best spot in the house.', '*wiggles into the cushion*'] }],
    own: [
      [{ pose: 'happy', ms: 1500 }, { pose: 'settle', ms: [9000, 15000], line: ['Mine. All of it.', 'Soft…'] }],
      [{ pose: 'stretch', ms: 1500 }, { pose: 'belly', ms: [5000, 8000], line: ['*upside down* The room is funny!'] }, { pose: 'settle', ms: [4000, 7000] }],
      [{ pose: 'idle', ms: 2500 }, { pose: 'tilt', ms: 1800, line: ['Daddy? There’s room for you.'] }, { pose: 'settle', ms: [6000, 10000] }],
    ],
  },
  tv: { weight: 3, hours: [420, 1320], gain: { fun: 3 }, show: true },
  fire: {
    weight: 3, hours: [1020, 420], gain: { energy: 4 },
    daddy: [{ pose: 'happy', ms: 1200, line: ['Warm paws!', 'Toasty~'] }, { pose: 'settle', ms: [7000, 10000] }],
    own: [[{ pose: 'settle', ms: [6000, 9000] }]],
    late: { hours: [1020, 420], steps: [{ pose: 'yawn', ms: 1500, line: ['The fire is so warm…', 'Just five minutes…'] }, { pose: 'settle', ms: 1300 }, { pose: 'sleep', ms: 2600, fx: 'sleep_zs', times: 6 }, { pose: 'wake', ms: 1200 }, { pose: 'stretch', ms: 1400 }] },
  },
  window: {
    weight: 3, hours: [420, 1050], gain: { fun: 2 },
    daddy: [{ pose: 'look', ms: [2500, 3500], line: ['Birdie! I saw a birdie!', 'The garden is so pretty.', 'A butterfly! Look, Daddy!'] }, { pose: 'tilt', ms: 1600 }, { pose: 'look', ms: [3000, 5000] }],
    own: [
      [{ pose: 'look', ms: [5000, 8000] }, { pose: 'tilt', ms: 1700, line: ['That squirrel again…'] }, { pose: 'look', ms: [4000, 7000] }],
      [{ pose: 'look', ms: [6000, 9000], line: ['The flowers are waving at me.'] }, { pose: 'happy', ms: 1500 }],
    ],
    late: { hours: [1140, 360], steps: [{ pose: 'look', ms: [3500, 5000], line: ['The moon is watching us.', 'So many stars…'] }, { pose: 'howl', ms: 1500, line: ['Awoo~'] }, { pose: 'settle', ms: [3000, 5000] }] },
  },
};
