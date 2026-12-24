// Get-togethers (DESIGN §18.6): movie night in the lounge and the picnic in the park. Data only; systems/groupEvents.js decides when one can be held and who comes,
// scenes/meetingScene.js plays it (a tap on its mark). Everybody Lara has met comes, nobody else. Numbers (friends needed, hearts, coins, days between): ECONOMY.groupEvents.
// Each event:
//   name, icon (also the mark that floats at `mark`), place (a room or zone), hours [from, to] in minutes, note = the diary line for the first one and for later ones,
//   invite = the diary line and toast once enough friends are close, seats = where they sit, first friend first: [x, y], and true when they face right,
//   screen = a friend who is on the TV instead of in a seat, first = the steps of the first time, again = the later versions, taking turns.
// Steps are the ones of data/meetings.js, and three more:
//   { seats: sprite }   everybody takes a seat        { everyone: sprite }   everybody seated changes picture        if: id or [ids], unless: id   only with (without) these friends there
// A step about a friend who is not there is left out by itself, so every version must work with any three of them. A line that names a friend stands in a step with `if` for them.
// About one line each, two at most: the scenes stay short with all seven. They tease each other, never for real (docs/CHARACTERS.md). Pierrot mimes: there is always company.
const POPCORN = { actor: 'popcorn', at: [452, 1262] };
const START_FILM = [
  { lay: 'items/movie_quilt', at: [372, 1252], w: 560 },
  { seats: 'sit' },
  { walk: [345, 1262] },
  { lara: 'look', ms: 500 },
  POPCORN,
];
const APPLAUSE = [
  { dim: 0 },
  { everyone: 'celebrate' },
  { fx: 'confetti', at: 'lara' },
  { lara: 'happy', ms: 900, line: 'Woof!' },
];
const START_PICNIC = [
  { lay: 'items/picnic_blanket', at: [360, 1262], w: 600 },
  { walk: [360, 1225] },   // first, or whoever sits down at the front hides her at the basket
  { seats: 'sit' },
  { lara: 'happy', ms: 500 },
];

export const GROUP_EVENTS = {
  movie: {
    name: 'Movie night', icon: '🍿', place: 'lounge', hours: [1020, 1290], mark: [400, 1120], screen: 'vox',
    seats: [[314, 850], [402, 850], [490, 850], [592, 1095], [352, 1078], [474, 1098]],   // three up on the sofa, nobody behind the tree or a Friends' corner
    invite: 'Movie night! Her friends come to the lounge, 17:00 to 21:30. Look for the 🍿.',
    note: { first: 'Movie night in the lounge: “Lara: The Movie”. Everybody watched it to the end.', again: 'Another movie night in the lounge. The popcorn is gone.' },
    first: [
      ...START_FILM,
      { say: 'smg4', lines: ['Okay, quiet on set. World premiere. No pressure.', 'Mario ate the tickets. All of them. Just sit.'] },
      { say: 'jax', lines: ['Popcorn’s mine, fluffball. …Fine. You get the ones I drop.'] },
      { dim: 0.55 },
      { prop: 'tv', state: 'vox', if: 'vox' },
      { say: 'vox', mood: 'happy', lines: ['Good evening! Before the film: me. Forty minutes of me, darling.'] },
      { say: 'smg4', if: 'vox', mood: 'annoyed', lines: ['Vox. Get out of my opening credits.'] },
      { prop: 'tv', state: null, if: 'vox' },
      { title: 'Lara: The Movie', sub: 'A film by SMG4', ms: 2600, if: 'smg4' },
      { title: 'Lara: The Movie', sub: 'Found on a tape with no name', ms: 2600, unless: 'smg4' },
      { title: 'Act one', sub: 'Lara has breakfast', img: 'lara/eat', ms: 2300 },
      { say: 'gojo', lines: ['When do I come in? I’m the twist, right? Tell me.'] },
      { say: 'pomni', mood: 'surprised', lines: ['Um, is it scary? The music sounds like somebody trips soon.'] },
      { title: 'Act two', sub: 'Lara takes a nap. Uncut.', img: 'lara/sleep', ms: 2300 },
      { say: 'jax', mood: 'annoyed', lines: ['Boo. Where’s the explosion? I was promised a damn explosion.'] },
      { say: 'mahito', mood: 'happy', lines: ['Look how loud her soul snores. Best bit so far.'] },
      { title: 'The end', sub: 'Starring: Lara. Also Lara.', img: 'lara/celebrate', ms: 2500 },
      ...APPLAUSE,
      { say: 'pierrot', mood: 'happy', lines: ['*cries into a very long handkerchief, asks for it again* 😭 🔁'] },
      { say: 'vox', mood: 'happy', lines: ['I laughed, I wept, I checked my reflection. Splendid, darling.'] },
      { say: 'smg4', lines: ['[shy] Nobody left early. That’s a first. Thanks, legend.'] },
    ],
    again: [
      [
        ...START_FILM,
        { say: 'smg4', lines: ['The sequel. Same dog. Bigger budget. Eleven coins.'] },
        { say: 'mahito', mood: 'happy', lines: ['I know how it ends. Everybody changes. I brought clay.'] },
        { dim: 0.55 },
        { title: 'Lara: The Movie 2', sub: 'Now with a second ball', img: 'lara/pounce', ms: 2600 },
        { prop: 'tv', state: 'vox', if: 'vox' },
        { say: 'vox', mood: 'happy', lines: ['I have the lead this time. The dog plays my hat.'] },
        { prop: 'tv', state: null, if: 'vox' },
        { say: 'gojo', if: 'smg4', mood: 'annoyed', lines: ['I did my own stunts. SMG4 cut them. All four hours.'] },
        { say: 'gojo', unless: 'smg4', lines: ['Good film. Needs me. Everything needs me, kiddo.'] },
        { say: 'pomni', lines: ['Is it okay if I watch through my fingers? And behind you?'] },
        { title: 'The end', sub: 'The ball did its own stunts', img: 'lara/happy', ms: 2300 },
        ...APPLAUSE,
        { say: 'jax', mood: 'happy', lines: ['I swapped the last reel with my own. You’re welcome. Two stars.'] },
        { say: 'pierrot', mood: 'happy', lines: ['*holds up a ten, thinks, draws an eleven* ⭐'] },
      ],
      [
        ...START_FILM,
        { say: 'smg4', lines: ['Director’s cut. I put every nap back in. It’s art.'] },
        { say: 'jax', mood: 'annoyed', lines: ['Who ate my popcorn? Fluffball. Your whole damn face is popcorn.'] },
        { dim: 0.55 },
        { title: 'Lara: The Director’s Cut', sub: 'Four hours. Mostly naps.', img: 'lara/doze', ms: 2600 },
        { prop: 'tv', state: 'vox', if: 'vox' },
        { say: 'vox', mood: 'happy', lines: ['A word from our sponsor: me. Every four minutes, darling.'] },
        { prop: 'tv', state: null, if: 'vox' },
        { say: 'gojo', lines: ['Wake me at my scene. …What do you mean, no scene?'] },
        { say: 'mahito', mood: 'happy', lines: ['I stitched our blankets together. Nobody leaves early. Hee hee.'] },
        { title: 'The end', sub: 'No, really. Go to bed.', img: 'lara/yawn', ms: 2300 },
        ...APPLAUSE,
        { say: 'pomni', mood: 'happy', lines: ['Nobody screamed. Not even me. That was, um, really nice.'] },
        { say: 'pierrot', lines: ['*asleep sitting up, still clapping* 👏 💤'] },
      ],
    ],
  },

  picnic: {
    name: 'Picnic', icon: '🧺', place: 'park', hours: [540, 1080], mark: [560, 1030],
    seats: [[255, 1135, true], [455, 1135], [105, 1175, true], [600, 1175], [350, 1125], [98, 1310, true], [622, 1310]],
    invite: 'A picnic! Her friends come to the park, 9:00 to 18:00. Look for the 🧺.',
    note: { first: 'A picnic in the park with her friends. A goose came too. Lara saw it off.', again: 'Another picnic in the park. There were nearly enough sandwiches.' },
    first: [
      ...START_PICNIC,
      { say: 'gojo', mood: 'happy', lines: ['I brought lunch. I mean I arrived. You’re all welcome.'] },
      { say: 'pomni', lines: ['I made sandwiches! They’re, um, mostly bread. The rest fell off.'] },
      { say: 'jax', if: 'pomni', mood: 'happy', lines: ['Try mine, Pomni. It’s air. I made it myself.'] },
      { say: 'jax', unless: 'pomni', lines: ['I brought sugar. It’s salt. Don’t tell anyone, fluffball.'] },
      { say: 'vox', mood: 'annoyed', lines: ['A picnic. On the ground. Where the ground lives. Charming.'] },
      { say: 'mahito', mood: 'happy', lines: ['The ants are holding hands now. I helped. One long ant.'] },
      { say: 'smg4', lines: ['Mario did the catering. So. There is no catering.'] },
      { say: 'pierrot', if: 'gojo', lines: ['*slides in between Lara and Gojo, one inch at a time* 🌹'] },
      { say: 'gojo', if: 'pierrot', mood: 'annoyed', lines: ['Personal space, clown. I literally invented it.'] },
      { say: 'pierrot', unless: 'gojo', lines: ['*sets a tiny plate for Lara, guards it from everyone* 🍓 ♥'] },
      { actor: 'goose', sprite: 'waddle', at: [600, 1370] },
      { shout: 'HONK!', sub: 'It smelled the sandwiches', ms: 1300 },
      { everyone: 'surprised' },
      { bark: 3, at: 'goose', turn: false, tip: 'The goose wants lunch! Tap to bark' },
      { leave: 'goose', to: [780, 1370] },
      { everyone: 'celebrate' },
      { fx: 'confetti', at: 'lara' },
      { lara: 'happy', ms: 900, line: 'Woof!' },
      { say: 'jax', mood: 'happy', lines: ['Hell yeah, fluffball. Bodyguard of the ham.'] },
      { say: 'smg4', lines: ['Tell me somebody filmed that. …Nobody filmed that.'] },
      { say: 'mahito', mood: 'happy', lines: ['Its soul went honk. All the way home. Good girl, little one.'] },
    ],
    again: [
      [
        ...START_PICNIC,
        { say: 'gojo', lines: ['Nobody touches my pudding. It’s behind infinity.'] },
        { say: 'jax', if: 'gojo', mood: 'happy', lines: ['Pudding’s gone. Infinity tastes like vanilla, by the way.'] },
        { say: 'jax', unless: 'gojo', mood: 'happy', lines: ['Somebody’s lunch said “do not eat”. Great lunch.'] },
        { say: 'pomni', lines: ['No goose today. I checked every bush. Okay, five times.'] },
        { say: 'vox', mood: 'happy', lines: ['I held a sandwich contest. I won. I brought no sandwich.'] },
        { say: 'mahito', lines: ['I gave my sandwich a face. Now nobody can eat it.'] },
        { say: 'smg4', lines: ['Picnic, take two. Same jokes. Better lighting.'] },
        { say: 'pierrot', mood: 'happy', lines: ['*juggles three strawberries, gives you all three* 🍓 🍓 🍓'] },
        { toss: 'items/act_ball_red', over: ['jax', 'pomni', 'gojo', 'smg4', 'pierrot', 'vox', 'mahito'], words: ['bonk', 'boing', 'squeak', 'bonk', 'plop', 'boing'] },
        { everyone: 'celebrate' },
        { lara: 'happy', ms: 1100, line: 'Woof!' },
      ],
      [
        ...START_PICNIC,
        { actor: 'goose', sprite: 'waddle', at: [600, 1370] },
        { shout: 'honk?', sub: 'Politely', ms: 1300 },
        { say: 'pomni', mood: 'surprised', lines: ['The goose is back. It’s being polite. Why is it polite?!'] },
        { say: 'jax', mood: 'happy', lines: ['I invited it. Best guest here. Bites less than most.'] },
        { say: 'gojo', lines: ['Truce, goose. …It bit me. Through infinity. I respect that.'] },
        { say: 'vox', mood: 'annoyed', lines: ['It’s standing on my good side. Damn poultry.'] },
        { say: 'smg4', lines: ['That goose has better ratings than my last three videos.'] },
        { say: 'mahito', mood: 'happy', lines: ['We should keep it. I’ll sew it a little hat.'] },
        { say: 'pierrot', lines: ['*shares his sandwich with the goose, regrets it at once* 🥪'] },
        { sprite: { actor: 'goose', name: 'pay' } },
        { lara: 'happy', ms: 900, line: 'Woof!' },
        { leave: 'goose', to: [780, 1370] },
        { everyone: 'celebrate' },
      ],
    ],
  },
};

export const EVENT_TEXT = {
  title: 'Get-togethers',
  need: (left, hearts) => `${left} more ${left === 1 ? 'friend' : 'friends'} at ${hearts} ♥ and they all come`,
  ready: (where, hours) => `Ready: ${where}, ${hours}`,
  later: (day) => `Again from day ${day}`,
  done: (name, coins) => `💗 ${name}: hearts for everyone${coins ? ` · +${coins} 🪙` : ''}`,
};
