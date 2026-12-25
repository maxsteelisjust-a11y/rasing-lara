// Get-togethers (DESIGN §18.6): movie night in the lounge and the picnic in the park. Data only; systems/groupEvents.js decides when one can be held and who comes,
// scenes/meetingScene.js plays it (a tap on its mark). Everybody Lara has met comes, nobody else. Numbers (friends needed, hearts, coins, days between): ECONOMY.groupEvents.
// Each event:
//   name, icon (also the mark that floats at `mark`), place (a room or zone), hours [from, to] in minutes, note = the diary line for the first one and for later ones,
//   invite = the diary line and toast once enough friends are close, seats = where they sit, first friend first: [x, y], and true when they face right,
//   screen = a friend who is on the TV instead of in a seat, first = the steps of the first time, again = the later versions, taking turns.
// Steps are the ones of data/meetings.js, and three more:
//   { seats: sprite }   everybody takes a seat        { aside: true }   two of them have a word meanwhile (ASIDES)        { everyone: sprite }   everybody seated changes picture        if: id or [ids], unless: id   only with (without) these friends there
// A step about a friend who is not there is left out by itself, so every version must work with any three of them. A line that names a friend stands in a step with `if` for them.
// About one line each, two at most: the scenes stay short with all seven. They tease each other, never for real (docs/CHARACTERS.md). Pierrot mimes: there is always company.
const POPCORN = { actor: 'popcorn', at: [452, 1262] };
const START_FILM = [
  { lay: 'items/movie_quilt', at: [372, 1252], w: 560 },
  { seats: 'sit' },
  { walk: [345, 1262] },
  { aside: true },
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
  { aside: true },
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
      { say: 'smg4', lines: ['Okay, quiet on set. World premiere. No pressure.', 'Ignore the seat numbers. I printed one ticket per seat and somehow you’re all in B fucking twelve.'] },
      { say: 'jax', lines: ['Anybody in B twelve? I sold that seat eleven times. Scoot.'] },
      { dim: 0.55 },
      { prop: 'tv', state: 'vox', if: 'vox' },
      { say: 'vox', mood: 'happy', lines: ['Good evening. I’ve purchased the first forty minutes of this picture. You’re looking at them.'] },
      { say: 'smg4', if: 'vox', mood: 'annoyed', lines: ['Vox, I’ve cut you down to the bit where you take a breath. Enjoy your two frames.'] },
      { prop: 'tv', state: null, if: 'vox' },
      { title: 'Lara: The Movie', sub: 'A film by SMG4', ms: 2600, if: 'smg4' },
      { title: 'Lara: The Movie', sub: 'Found on a tape with no name', ms: 2600, unless: 'smg4' },
      { title: 'Act one', sub: 'Lara has breakfast', img: 'lara/eat', ms: 2300 },
      { say: 'gojo', lines: ['That breakfast scene took six takes. I know because I ate the first five.'] },
      { say: 'pomni', mood: 'surprised', lines: ['Why’s the music gone nervous? It’s BREAKFAST. What happens at breakfast?'] },
      { title: 'Act two', sub: 'Lara takes a nap. Uncut.', img: 'lara/sleep', ms: 2300 },
      { say: 'jax', mood: 'annoyed', lines: ['Boo. Where’s the explosion? I was promised a damn explosion.'] },
      { say: 'mahito', mood: 'happy', lines: ['Look how loud her soul snores. Best bit so far.'] },
      { title: 'The end', sub: 'Starring: Lara. Also Lara.', img: 'lara/celebrate', ms: 2500 },
      ...APPLAUSE,
      { say: 'pierrot', mood: 'happy', lines: ['*cries into a very long handkerchief, asks for it again* 😭 🔁'] },
      { say: 'vox', mood: 'happy', lines: ['That bark at the end, darling. I’ll buy it. I want people to hear it every time they turn on a set.'] },
      { say: 'smg4', lines: ['[surprised] That bark. That’s the ending. Damn it, I’ve already shown you the ending. Everybody sit down again.'] },
    ],
    again: [
      [
        ...START_FILM,
        { say: 'smg4', lines: ['The sequel. Same dog. Bigger budget. Eleven coins.'] },
        { say: 'mahito', mood: 'happy', lines: ['I know how it ends. Everybody changes. I brought clay.'] },
        { dim: 0.55 },
        { title: 'Lara: The Movie 2', sub: 'Now with a second ball', img: 'lara/pounce', ms: 2600 },
        { prop: 'tv', state: 'vox', if: 'vox' },
        { say: 'vox', mood: 'happy', lines: ['See that second ball? I own the first one. They’ve had to recast.'] },
        { prop: 'tv', state: null, if: 'vox' },
        { say: 'gojo', if: 'smg4', mood: 'annoyed', lines: ['I did my own stunts. SMG4 cut them. All four hours.'] },
        { say: 'gojo', unless: 'smg4', lines: ['Good film. Needs me. Everything needs me, kiddo.'] },
        { say: 'pomni', lines: ['Why’s there a second ball? What happened to the first one? Is the first one okay?'] },
        { title: 'The end', sub: 'The ball did its own stunts', img: 'lara/happy', ms: 2300 },
        ...APPLAUSE,
        { say: 'jax', mood: 'happy', lines: ['I put a scratch on the last reel. That ball’s gonna do its own stunts till Thursday.'] },
        { say: 'pierrot', mood: 'happy', lines: ['*holds up a ten, thinks, draws an eleven* ⭐'] },
      ],
      [
        ...START_FILM,
        { say: 'smg4', lines: ['Director’s cut. I put every nap back in. Somebody said the first one needed more action so I slowed them down.'] },
        { say: 'jax', mood: 'annoyed', lines: ['Who ate my popcorn? Fluffball. Your whole damn face is popcorn.'] },
        { dim: 0.55 },
        { title: 'Lara: The Director’s Cut', sub: 'Four hours. Mostly naps.', img: 'lara/doze', ms: 2600 },
        { prop: 'tv', state: 'vox', if: 'vox' },
        { say: 'vox', mood: 'happy', lines: ['A word from our sponsor: me. Every four minutes, darling.'] },
        { prop: 'tv', state: null, if: 'vox' },
        { say: 'gojo', lines: ['Wake me up when I come on. If I don’t, wake me up anyway. I want to complain.'] },
        { say: 'mahito', mood: 'happy', lines: ['I stitched our blankets together. Nobody leaves early. Hee hee.'] },
        { title: 'The end', sub: 'No, really. Go to bed.', img: 'lara/yawn', ms: 2300 },
        ...APPLAUSE,
        { say: 'pomni', mood: 'happy', lines: ['Four hours. I sat through four hours of a dog sleeping, and somebody’s sewn my blanket to the one next to it. Who’s got scissors?'] },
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
      { say: 'jax', if: 'pomni', mood: 'happy', lines: ['Hey, Pomni. Found the middle of your sandwich. I’m keeping it.'] },
      { say: 'jax', unless: 'pomni', lines: ['I brought sugar. It’s salt. Don’t tell anyone, fluffball.'] },
      { say: 'vox', mood: 'annoyed', lines: ['A picnic. On the ground. Where the ground lives. Charming.'] },
      { say: 'mahito', mood: 'happy', lines: ['The ants are holding hands now. I helped. One long ant.'] },
      { say: 'smg4', lines: ['I set up a camera inside a sandwich for a shot of Lara taking a bite. Nobody touch the one with the red light.'] },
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
      { say: 'jax', mood: 'happy', lines: ['Nice work, fluffball. While you were chasing the goose I had your lunch.'] },
      { say: 'smg4', lines: ['A dog sees off a goose and I’ve got twelve minutes of the inside of a fucking tomato.'] },
      { say: 'mahito', mood: 'happy', lines: ['Its soul went honk. All the way home. Good girl, little one.'] },
    ],
    again: [
      [
        ...START_PICNIC,
        { say: 'gojo', lines: ['See this pudding? I’ve had Infinity up since I sat down. Nobody’s getting a spoon in there.'] },
        { say: 'jax', if: 'gojo', mood: 'happy', lines: ['Cute trick. You’ve been protecting an empty bowl for twenty minutes. Vanilla, right?'] },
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
        { say: 'jax', mood: 'happy', lines: ['I invited the goose. Told it the only way to get a sandwich was to ask nicely. Let’s see how long that lasts.'] },
        { say: 'gojo', lines: ['That goose just bit its own reflection in my shoe. Finally, somebody here willing to fight an equal.'] },
        { say: 'vox', mood: 'annoyed', lines: ['That goose keeps stepping in front of me. Find out who represents it. I want them both on my payroll.'] },
        { say: 'smg4', lines: ['That goose just turned down an interview. It’s got a better agent than I have.'] },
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

// ASIDES: a few words between two of them while everybody finds a seat, one each time, the one heard longest ago (systems/groupEvents.js puts it in at `aside`). Both have to be sitting there.
export const ASIDES = [
  [{ say: 'vox', lines: ['My dear, that off-switch remark tested beautifully.'] }, { say: 'pomni', lines: ['Did you try pressing it?'] }, { say: 'vox', lines: ['We’re putting it on a mug.'] }, { say: 'pomni', lines: ['I’d rather have the switch.'] }],
  [{ say: 'vox', lines: ['You get thirty seconds. No encores.'] }, { say: 'pierrot', lines: ['*bows, points to Vox for the applause* 🙇 👏'] }, { say: 'vox', lines: ['…They’re still clapping. You manipulative little genius.'] }],
  [{ say: 'smg4', lines: ['Found something you missed on your list.'] }, { say: 'pomni', lines: ['If it’s the floor disappearing, turn it over.'] }, { say: 'smg4', lines: ['The list?'] }, { say: 'pomni', lines: ['The floor. It’s on the other side.'] }],
  [{ say: 'smg4', lines: ['Did you replace my script with a pizza menu?'] }, { say: 'jax', lines: ['You read all the way to “extra cheese” before you noticed.'] }, { say: 'smg4', lines: ['It said “Cut into eight”. I thought it was a direction.'] }],
];

export const EVENT_TEXT = {
  title: 'Get-togethers',
  need: (left, hearts) => `${left} more ${left === 1 ? 'friend' : 'friends'} at ${hearts} ♥ and they all come`,
  ready: (where, hours) => `Ready: ${where}, ${hours}`,
  later: (day) => `Again from day ${day}`,
  done: (name, coins) => `💗 ${name}: hearts for everyone${coins ? ` · +${coins} 🪙` : ''}`,
};
