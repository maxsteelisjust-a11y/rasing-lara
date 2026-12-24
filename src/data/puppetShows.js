// Pierrot's puppet stories (DESIGN §7.2): once his quest `after` is done he puts on one short show a game day on the circus Stage. The stories come in this order, then start over.
// Rules: systems/puppetShows.js, reward: ECONOMY.puppets, the way in: ui/puppetTheatre.js + the mask that floats over the Stage (scenes/meetingScene.js, which also plays the steps).
// Each show: { id, title, icon, steps (the step list of data/meetings.js), last: his last word once the curtain is down }.
// His rules (docs/VOICES.md): on stage he is a mime, so a show has picture bubbles only, never a word. `last` is said when the tent is empty and only Lara is there: text = the
// mime, words = the few soft words (at most 12) he says when nobody else is around. Jealous and devoted, never a threat; the goose may lose, nobody gets hurt. One small tap per show at most.
const WHO = 'pierrot', DOG = 'items/puppet_dog', CLOWN = 'items/puppet_clown', GOOSE = 'items/puppet_goose', ROSE = 'items/forage_rose';
const mime = (show, ms = 1300) => ({ mime: WHO, show, ms });
const up = (puppets, ms = 800, out = undefined) => ({ puppets, by: WHO, ms, out });   // out = this one topples off
const he = (name) => ({ sprite: { actor: WHO, name } });
const SEAT = [300, 1090], STAND = [385, 850];   // her front-row seat, and him up on the stage: the puppets beside him stay clear of her, the trunk and the ball
const curtain = (title) => [{ walk: SEAT }, { actor: WHO, sprite: 'wave', at: STAND, fx: 'magic_twinkle' }, { lara: 'look', ms: 200 }, mime(title), he('idle')];
const bows = [he('celebrate'), { fx: 'confetti', at: 'lara' }, { lara: 'happy', ms: 700 }];

export const PUPPET_SHOWS = {
  who: WHO, after: 'pierrot_friend', place: 'circus_stage',
  mark: { at: [360, 620], icon: '🎭' },
  text: {
    title: 'Pierrot’s puppet stories', hint: 'One new story a day. One seat.',
    locked: (quest) => `Finish his quest “${quest}” first`, unmet: 'Somebody keeps puppets in this trunk',
    go: 'Watch the show', now: (title) => `Today: ${title}`, seen: 'The curtain is down. A new story tomorrow',
    town: (back) => `Pierrot is out. Back on the Stage at ${back}`, sleeping: 'Shh… Lara is sleeping 💤 The show can wait',
    starts: (icon, title) => `${icon} ${title}`, note: (title) => `Pierrot played “${title}” for Lara. She had the only seat.`,
    opened: 'Pierrot has more puppet stories: a new one every day on the circus stage. 🎭',
  },
  shows: [
    { // The goose steals a rose that was meant for the dog. Tap to bark.
      id: 'rose', title: 'The Rose Thief', icon: '🌹',
      steps: [
        ...curtain('🎭 🌹'),
        up([CLOWN, ROSE]), mime('🌹 ➡️ 🐶 ♥'),
        up([CLOWN, ROSE, DOG], 1000),
        up([CLOWN, DOG, ROSE, GOOSE], 900), mime('🪿 🌹 ❗❗'),
        he('surprised'),
        { bark: 3, at: `puppet:${GOOSE}`, tip: 'The goose has the rose! Tap to bark! 🐾', turn: false },
        { lara: 'look', ms: 300 },
        up([CLOWN, ROSE, DOG], 1100, GOOSE), mime('🪿 💨'),
        he('liked'), mime('🌹 ♥ 🐶'),
        ...bows,
      ],
      last: { text: '*gives you the rose. There is one bite missing* 🌹 🪿', words: 'For you, little star. The goose had one bite. I apologised.' },
    },
    { // A theatre with one chair. The goose has no ticket. The clown ends up beside her on it.
      id: 'ticket', title: 'One Ticket', icon: '🎫',
      steps: [
        ...curtain('🎪 💺 1'),
        up([GOOSE]), mime('🎫 ❓'),
        { lara: 'tilt', ms: 700, line: '?' },
        he('disliked'), mime('🪿 🚫 🎫'),
        up([], 1000, GOOSE),
        he('idle'), up([DOG], 900), mime('🎫 ✅ ♥'),
        up([CLOWN, DOG], 900), he('shy'), mime('💺 🤡 🐶 ❓'),
        { lara: 'happy', ms: 700, line: 'Woof!' },
        { offer: WHO, img: ROSE, tip: 'Tap to throw him a rose 🌹' },
        he('liked'), mime('💺 ♥ ♥'),
        ...bows,
      ],
      last: { text: '*counts the audience: one. Bows as if it were a thousand* 1️⃣ ♥', words: 'A full house, little star. You filled it.' },
    },
    { // Everybody looks at the dog, so the moon sulks and goes out. Tap the stars to light them.
      id: 'moon', title: 'The Jealous Moon', icon: '🌙',
      steps: [
        ...curtain('🎭 🌙'),
        up([CLOWN]), mime('✨ ❓ 🌙 ❓ ⭐'),
        up([CLOWN, DOG], 900), mime('🐶 ✨ ✨ ✨'),
        he('surprised'), mime('🌙 💢'), mime('🌙 ➡️ 🌑'),
        { lara: 'look', ms: 700, line: '…Oh?' },
        { trail: [[500, 1140], [390, 1280], [190, 1190]], icon: '⭐', tip: 'The moon went out! Tap each star to light it ⭐' },
        { walk: SEAT },
        { lara: 'look', ms: 200 },
        he('liked'), mime('⭐ ⭐ ⭐ 🐶'), mime('🌕 😳 ♥'),
        ...bows,
      ],
      last: { text: '*shrugs up at the moon. He is not sorry at all* 🌙 🐶', words: 'I told the moon you are brighter. It took that badly.' },
    },
    { // The goose wants to be her friend too. The clown keeps standing in between.
      id: 'friends', title: 'Two’s Company', icon: '👀',
      steps: [
        ...curtain('🎭 🐶 ♥ 🤡'),
        up([CLOWN, DOG], 900), mime('♥'),
        up([CLOWN, DOG, GOOSE], 900), mime('🪿 ♥ 🐶 ❓'),
        he('sulk'), mime('👀 …'),
        up([DOG, CLOWN, GOOSE], 1100),
        up([GOOSE, DOG, CLOWN], 1100), mime('❗'),
        up([GOOSE, CLOWN, DOG], 1100), mime('😤'),
        { lara: 'howl', ms: 900, line: 'Woof!' },
        he('shy'), mime('🐶 ♥ 🤡 ➕ 🪿'),
        up([CLOWN, DOG, GOOSE], 1000), mime('… 👍'),
        ...bows,
      ],
      last: { text: '*other friends are allowed. He has counted them. Twice* 👀 🔢', words: 'You may have other friends. I counted them. Twice.' },
    },
    { // The dog goes home for one night. The clown waits up for her, very dramatically.
      id: 'night', title: 'The Longest Night', icon: '⏳',
      steps: [
        ...curtain('🎭 ⏳'),
        up([CLOWN, DOG], 800), mime('🐶 👋 🏠'),
        up([CLOWN], 900), he('sulk'), mime('🌙 ⏳'), mime('⏳ ⏳ ⏳'),
        up([CLOWN, GOOSE], 800), mime('🪿 ❓ 😴'),
        mime('🚫 😴 ♾️'),
        up([CLOWN], 700, GOOSE),
        he('surprised'), mime('☀️ 🐾 ❗❗'),
        up([DOG], 1200, CLOWN), mime('🤡 💫'),
        { lara: 'howl', ms: 800, line: 'Woof!' },
        he('liked'), up([CLOWN, DOG], 900), mime('🐶 ♥ 🤡'),
        ...bows,
      ],
      last: { text: '*it was only one night. He counted every star* 🌙 ⭐', words: 'It was only one night. I counted every star.' },
    },
  ],
};
