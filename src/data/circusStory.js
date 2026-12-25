// "One little star" (docs/REFINE_PLAN.md §9): the story of the Moonlit Circus in four scenes, one a game day at most, always in this order, never missed. It hangs on Pierrot's story and never the other way round:
// goose → flyers → the tent → scene 1 → … his quest "The smallest show" → scenes 2, 3 and 4. Rules: systems/circusStory.js, played by scenes/circusScenes.js + scenes/meetingScene.js, test: tools/test_circus_story.mjs.
// STORY: { id, title, needs (what it waits for: quest = that one is done, hours, apart = game days since the scene before), parts, note (diary) }.
// A part is one little scene in one place: { place, at (its "!"), auto (it starts by itself), steps, hint (What next?) }. A story closed between two parts goes on with the next one.
// Steps as in data/meetings.js, and the circus's own (scenes/sceneCircus.js):
//   { held: picture, by, ms }  held up over somebody      { give: picture, to }  goes from Lara to them     { call: words, at }  a bubble out of nowhere (behind a curtain, the back row)
//   { ticket: 'colour' | 'stamp' }  her ticket is coloured in, stamped     { poster: picture, at, w }  goes up on the wall     { spot: true | false }  all dark but for a light on Lara
//   { about: actor } turns their back, or round again
//   { ask: { who: lines }, tip }  tap each of them to ask, in any order     { pull: actor, to }  Lara brings somebody along by the sleeve     { pick: [{ id, label, steps }], by }  Daddy chooses what happens
// if: 'flyers' | 'noFlyers' (Pierrot has his flyers back) or a friend's id (Lara knows them): a step is left out when that is not so. `quiet` = nobody else is there: Pierrot may use words.
const J = 'jester', T = 'ticket_master', P = 'pierrot';
const look = (actor, name) => ({ sprite: { actor, name }, quick: true });
const BOOTH = [268, 900], WALL = [545, 560];                          // where the Ticket Master stands anyway; the wall by the trunk
const says = (who, ...lines) => ({ say: who, lines });

export const STORY = [
  {
    id: 'ticket', title: 'Ticket, please', needs: {},
    note: ['🎫', 'The Ticket Master made Lara a ticket of her own. There was a rule against dogs. There is a new rule now.'],
    parts: [{
      place: 'circus_gate', at: [392, 1040], auto: true, hint: 'Somebody stands by the ticket booth at the circus now. Go and show him Lara.',
      steps: [
        { walk: [410, 1040] }, { actor: T, sprite: 'idle', at: BOOTH, quick: true }, { lara: 'look', ms: 300 },
        look(T, 'offer'), says(T, 'Ticket, please.'),
        { held: 'items/flyer', by: 'lara', ms: 1500 }, { give: 'items/flyer', to: T }, look(T, 'hush'),
        says(T, 'This flyer has been bitten.', '*turns it over* By a goose.', '[annoyed] *sighs* We know the goose.'),
        { ...says(T, '[surprised] So you’re the one who brought them back. All four.', 'I’d written them off.'), if: 'flyers' },
        { ...says(T, 'There were four of these, once.', '[annoyed] I keep an empty folder for them.'), if: 'noFlyers' },
        look(T, 'annoyed'), says(T, '[annoyed] Still. Rule thirty-one. No dogs.'),
        { lara: 'idle', ms: 1100 }, look(T, 'surprised'), says(T, '[surprised] …She’s sitting very nicely.', '*turns a page* Nobody here sits nicely.'),
        look(T, 'hush'), { ticket: 'colour' },
        says(T, 'Rule thirty-one, a. One dog. This one.'), { ticket: 'stamp' },
        { lara: 'lap', ms: 1000, line: 'Slurp!' }, look(T, 'surprised'), says(T, '[surprised] That was permanent ink, miss.', 'So was the ticket.'),
        { call: 'Who is it?', at: [380, 640], ms: 1700 },
        look(T, 'hush'), says(T, 'Nobody, sir.'), { lara: 'happy', ms: 700, line: 'Woof!' }, look(T, 'offer'), says(T, '[happy] *holds the curtain open for her*'),
      ],
    }],
  },
  {
    id: 'headline', title: 'The headline', needs: { quest: 'pierrot_friend', apart: 1 },
    note: ['⭐', 'The Jester made Lara his headline act. Pierrot clapped, and folded up his old poster very, very small.'],
    parts: [{
      place: 'circus_stage', at: [440, 760], hint: 'There is a light on at the circus stage. Look for the “!”.',
      steps: [
        { walk: [330, 1040] }, { poster: 'items/poster_pierrot', at: WALL, w: 150 },
        { lara: 'bow', ms: 800 }, { lara: 'celebrate', ms: 1000, line: 'Ta-da!' }, { fx: 'magic_twinkle', at: 'lara' },
        { call: '…clap.    …clap.', at: [560, 800], ms: 1700 }, { lara: 'startled', ms: 700, line: '?!' },
        { actor: J, sprite: 'clap', at: [520, 900], fx: 'magic_twinkle' }, says(J, 'Little act. Again.'),
        { lara: 'celebrate', ms: 1000, line: 'Ta-daaa!' }, { fx: 'confetti', at: 'lara' }, look(J, 'idle'), says(J, '[happy] Hm. You’re the headline now.'),
        { actor: T, sprite: 'idle', at: [205, 860] }, says(T, 'Pierrot is the headline, sir.', 'It’s on the poster. In colour.'), says(J, 'Then colour another.'),
        look(T, 'offer'), { poster: 'items/poster_lara', at: WALL, w: 150 }, { lara: 'look', ms: 900, line: '!' },
        { actor: P, sprite: 'surprised', at: [345, 840] }, { wait: 500 }, look(P, 'wave'), says(P, '*claps for you. Bows. Bows again. Stays down a little long* 👏'),
        look(P, 'sulk'), says(P, '*folds his old poster very, very small* 📄'), { leave: P, to: [120, 720] },
        says(J, '[staff] Ooh. He’s sulking.', '[annoyed] Pierrot doesn’t sulk.'), look(T, 'hush'), says(T, 'He’s behind the curtain, sir.'),
        look(J, 'annoyed'), says(J, '[annoyed] Then the curtain is sulking.'), { lara: 'tilt', ms: 800, line: '…' },
      ],
    }],
  },
  {
    id: 'staff', title: 'The missing staff', needs: { apart: 1 },
    note: ['🪄', 'The Jester’s staff was gone. Lara found it in bed, with a flower and a very small pillow. It wasn’t the goose.'],
    parts: [
      { place: 'circus_stage', at: [440, 760], hint: 'The Jester is very quiet today. Look for the “!” on the circus stage.',
        steps: [
          { walk: [330, 1040] }, { actor: J, sprite: 'noStaff', at: [520, 900] }, { actor: T, sprite: 'idle', at: [205, 860], quick: true }, { actor: P, sprite: 'shy', at: [345, 840], quick: true },
          says(J, 'My staff is gone.'), { wait: 900 }, says(J, '[annoyed] Nobody laugh. I can’t do the voice without it.'),
          look(T, 'offer'), says(T, 'Last seen 21:40, sir. One clue.'), { held: 'items/forage_feather', by: T, ms: 1500 },
          says(J, '[annoyed] The goose.'), look(P, 'wave'), says(P, '*nods. Nods harder. Mimes a very big goose* 🪿'),
          look(T, 'hush'), { wait: 1100 }, says(T, 'How thorough.'), { lara: 'sniff', ms: 1000, line: 'Sniff…' },
        ],
        done: 'Ask around at the Tent Gate: who saw the Jester’s staff?' },
      { place: 'circus_gate', at: [380, 1010], hint: 'The Jester’s staff is missing. Ask at the Tent Gate who saw it.',
        steps: [
          { walk: [380, 1040] }, { actor: T, sprite: 'idle', at: BOOTH, quick: true }, { actor: 'pomni', sprite: 'shy', at: [210, 1140], quick: true, if: 'pomni' }, { actor: 'jax', sprite: 'idle', at: [610, 1130], quick: true, if: 'jax' },
          { ask: {
            pomni: ['[surprised] I saw the staff. Somebody tucked it under something. There was a flower right next to it.', '[annoyed] No, I didn’t stick around to ask who. It’s a stick that talks. I ran.'],
            jax: ['Somebody stole the Jester’s staff? Damn. I had dibs.', 'Heard somebody humming it a lullaby. You know, to get the stick to shut up. Lemme know if it works.'],
            [T]: ['*looks at Pierrot’s trunk. Then at the ceiling*', 'I saw nothing, miss. I wrote it down.'],
          }, tip: 'Ask everybody! Tap whoever has a ❓' },
          { actor: 'goose', sprite: 'steal', at: [610, 1290], flip: false }, { move: 'goose', to: [330, 1290], ms: 1900 }, { lara: 'look', ms: 300 }, { shout: 'HONK.', sub: '[not him this time]', ms: 1500 },
          { leave: 'goose', to: [90, 1330] }, { lara: 'tilt', ms: 900, line: 'Hm…' },
        ],
        done: 'It isn’t the goose. Lara smells flowers… back to the circus stage!' },
      { place: 'circus_stage', at: [215, 990], hint: 'Lara has a scent: flowers, from the trunk on the circus stage.', quiet: true,
        steps: [
          { trail: [[500, 1160], [360, 1230], [240, 1120], [200, 1010]], tip: 'She has the scent! Tap each paw print 🐾', icon: '🐾' },
          { lay: 'items/staff_in_bed', at: [165, 1050], w: 150 }, { fx: 'magic_twinkle', at: [165, 1010] }, { walk: [325, 1080] }, { lara: 'startled', ms: 800, line: '!!' },
          { wait: 500 }, { actor: P, sprite: 'surprised', at: [440, 960] }, { lara: 'look', ms: 700 }, look(P, 'sulk'),
          says(P, 'It was not the goose.', 'He took my poster.', 'So I took his friend.'), { lara: 'paw', ms: 800 }, look(P, 'shy'),
          says(P, '*looks at the pillow*', '[shy] I was going to give him back. …He had not finished his nap.'),
          { pick: [
            { id: 'found', label: 'I’ll say we found it.', steps: [
              { lara: 'happy', ms: 600, line: 'Woof.' }, { actor: J, sprite: 'noStaff', at: [565, 880] }, look(P, 'idle'), look(J, 'surprised'), says(J, 'Found it. In a blanket. With a pillow.'),
              look(J, 'idle'), { wait: 1500 }, says(J, '*looks at Pierrot for a long time*', '[happy] Careless of it.'), look(P, 'shy'),
            ] },
            { id: 'told', label: 'Tell him. We’ll come with you.', steps: [
              { lara: 'happy', ms: 600, line: 'Woof.' }, { actor: J, sprite: 'noStaff', at: [565, 880] }, look(P, 'shy'), says(P, '*points at himself. Very slowly. With one finger* 🎭'), look(J, 'surprised'), says(J, '[surprised] …', 'You gave it a pillow.'),
              says(P, '*hugs himself, shivers, straightens the pillow* 🥶'), look(J, 'idle'), says(J, '…It does get cold up there.'),
            ] },
          ], by: P },
          { ...says(J, '[staff] I had a lovely time.') }, look(J, 'annoyed'), { lara: 'celebrate', ms: 900 },
        ] },
    ],
  },
  {
    id: 'star', title: 'One little star', needs: { apart: 1, hours: [17, 23] },
    note: ['🌟', 'One little star. And her clown. Pierrot said it out loud, in front of a full house: “This is Lara. She came back for me.”'],
    parts: [{
      place: 'circus_stage', at: [440, 760], hint: 'Tonight is the night at the circus. Be on the stage between 17:00 and 23:00.',
      steps: [
        { walk: [330, 1040] }, { dim: 0.35 }, { actor: J, sprite: 'bow', at: [540, 900] }, { actor: T, sprite: 'idle', at: [205, 860], quick: true },
        says(J, '[happy] Tonight: the headline! Small. Furry. Mine.'), look(T, 'offer'), says(T, 'Ours, sir. It’s in the contract.'), look(J, 'clap'),
        { spot: true }, { lara: 'look', ms: 1300 }, { lara: 'tilt', ms: 1200, line: '…?' }, { spot: false },
        { walk: [120, 1100] }, { actor: P, sprite: 'surprised', at: [100, 1060], quick: true }, { pull: P, to: [380, 1040] }, { spot: true }, { lara: 'happy', ms: 900, line: 'Woof!' },
        look(J, 'idle'), look(P, 'shy'), { wait: 1400 }, { spot: false }, look(J, 'annoyed'), says(J, '[annoyed] You think I can’t count my own damn sticks, clown?'),
        look(P, 'sulk'), says(P, '*holds out the tiny folded poster* 📄'), look(J, 'idle'), says(J, 'Put that away. I had a new one made this morning.'),
        { poster: 'items/poster_both', at: [545, 590], w: 165 }, { fx: 'confetti', at: [545, 470] }, { lara: 'celebrate', ms: 1000 }, look(P, 'surprised'),
        look(T, 'hush'), says(T, 'The night before last, sir. I have the receipt.'),
        says(J, 'My rule says you don’t speak at work.', '*turns his back* I’m not at work. For one minute.'), { about: J }, { wait: 1200 },
        { spot: true }, look(P, 'liked'), says(P, 'This is Lara.', 'She came back for me.'), { lara: 'happy', ms: 1000 }, { fx: 'confetti', at: 'lara' }, { spot: false },
        { call: 'HONK. [moved to tears]', at: [560, 1330], ms: 2000 }, { about: J }, look(J, 'surprised'), says(J, '[surprised] Who let the goose in?'),
        look(T, 'offer'), says(T, 'He has a ticket, sir. He paid in buttons.'), { ticket: 'punch' },
        says(T, '[happy] Admit one little star. And her clown.', '*wipes his eye* Dust. I’ll have it removed.'),
        look(J, 'clap'), says(J, '[happy] Beautiful. Horrible. Everybody out.'), { dim: 0 }, { wait: 700 }, look(J, 'idle'), says(J, '*stays*'), { lara: 'happy', ms: 800 },
      ],
    }],
  },
];
/** Pictures that hang for a while: from the end of scene `from` to the end of scene `to` (null = for good). The last one stands on its own legs at the Tent Gate. */
export const POSTERS = [
  { zone: 'circus_stage', img: 'items/poster_lara', at: WALL, w: 150, from: 'headline', to: 'star' },
  { zone: 'circus_gate', img: 'items/poster_both', at: [112, 800], w: 100, from: 'star', to: null, stands: true },
];

export const STORY_TEXT = {
  ticketGot: '🎫 Lara has her own ticket! Look in the Journal: Friends.',
  done: (title, coins) => `🌟 ${title} · +${coins} 🪙`,
};
