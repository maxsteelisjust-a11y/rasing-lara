// The friends and each other (docs/CROSSOVER.md §3): five little scenes, one of them in two parts, that play by themselves when Lara is there and nothing else waits. Extra fun only: no heart, coin, card, item, quest or
// unlock hangs on them, a page in the diary is all they leave behind. Rules: systems/crossover.js, played by scenes/meetingScene.js, test: tools/test_crossover.mjs. The words friends have on a walk: CHATS in data/strolls.js.
// CROSS: day = from this game day, hearts = everybody in a scene has these with Lara, calm = ms she has been standing about before one begins.
// Each scene, in the order they come up:
//   place, hours [from, to), here = who has to be there by their own day, over = who comes over for it (out for that long: the Map and the door notes know),
//   after = what must have happened: quests (their 6-heart one is done, by friend), seen (8 and 10 heart scenes), scenes (of these here; one a day, so that was another day),
//   note = the diary page, steps = as in data/meetings.js and data/circusStory.js, and { held: picture, by, to } goes on to somebody else.
// A `leave` with `visit: true` is how somebody who came over goes home again; whoever is there anyway stays.
// The line rules are docs/VOICES.md (12 words; two swears at most, both the owner's own).
const G = 'gojo', M = 'mahito', V = 'vox', S = 'smg4', P = 'pierrot', B = 'pomni', J = 'jax', X = 'grinch', D = 'max', DUCK = 'duck', BOWL = 'bowl';
const look = (actor, name) => ({ sprite: { actor, name }, quick: true });
const says = (who, ...lines) => ({ say: who, lines });
const DOLL = 'visitors/gojo_sit', BISCUIT = 'items/biscuit';   // held small and the wrong way round he is the present

export const CROSS = { day: 7, hearts: 4, calm: 5000 };

export const CROSS_SCENES = {
  // Lara is asked to watch Mahito. He is flattered.
  eyes_on_you: {
    title: 'Eyes on you', place: 'park', here: [G, M], over: [], after: { quests: [G, M] },
    note: ['👀', 'Lara watched Mahito for Gojo. With both eyes. Gojo got a present out of it, and kept it. As evidence.'],
    steps: [
      { walk: [300, 1250] }, { actor: G, sprite: 'idle', at: [180, 1160], quick: true }, { actor: M, sprite: 'idle', at: [572, 1140] },
      says(G, 'Secret mission, kiddo. Watch stitches for me. Both eyes.', 'I’d do it myself, but, you know.'), { mime: G, show: '👉 🕶️', ms: 1300 },
      { trail: [[400, 1262], [480, 1245]], tip: 'Watch Mahito! Tap the paw prints 🐾' }, { lara: 'look', ms: 1500, line: '👀' },
      look(M, 'surprised'), says(M, '[surprised] Both eyes? Would you like a couple more?'), says(G, 'Two’s plenty. How’d you hear us? I was whispering very loudly.'), look(M, 'idle'), says(M, 'I’m standing next to you.'),
      { move: G, to: [345, 1150], ms: 900 }, look(M, 'gift'), says(M, '[happy] I made him a present.'), look(M, 'idle'), { held: DOLL, by: M, to: G, flip: true, ms: 1500 },
      look(G, 'surprised'), says(G, '[surprised] Why’s my good side on the wrong side?'), says(M, 'You have a good side?'), { lara: 'tilt', ms: 700, line: '?' },
      look(G, 'shy'), says(G, 'I’m keeping this. As evidence.'), { lara: 'happy', ms: 800 },
    ],
  },
  // Mahito can't get through to Gojo. Lara can. They agree on something, once.
  eyes_shut: {
    title: 'Eyes on you, again', place: 'park', here: [G, M], over: [], after: { seen: ['mahito_perfect'], scenes: ['eyes_on_you'] },
    note: ['🤝', 'Gojo and Mahito agreed about something. It was Lara. It won’t happen again.'],
    steps: [
      { walk: [590, 1275] }, { actor: G, sprite: 'idle', at: [240, 1165], quick: true }, { actor: M, sprite: 'idle', at: [585, 1150] },
      { move: M, to: [440, 1160], ms: 1000 }, look(M, 'gift'), { fx: 'gojo_infinity', at: [335, 1080] }, { bonk: M, word: 'tik' }, look(M, 'surprised'),
      says(M, 'So close. What’s in there?'), says(G, 'Me. Sold out.'), look(M, 'idle'),
      { trail: [[470, 1275], [345, 1245]], tip: 'She wants in! Tap the paw prints 🐾' }, { lara: 'lap', ms: 1100, line: 'Slurp!' }, look(G, 'shy'), { fx: 'affection_heart', at: 'lara' },
      look(M, 'surprised'), says(M, '[surprised] She gets in.'), says(G, '[happy] She knocks.'), { lara: 'settle', ms: 900, line: '♥' },
      look(G, 'idle'), says(G, 'Stitches. Not her. Ever.'), look(M, 'sulk'), says(M, 'I’m leaving her alone. She’s about to do something and I haven’t the faintest idea what.'),
      look(G, 'surprised'), says(G, '[surprised] …First sensible thing you’ve ever said.'), look(M, 'disliked'), says(M, '[annoyed] How disgusting. We agree.'),
      look(G, 'idle'), says(G, 'Don’t get used to it. I still deny you exist.'), look(M, 'wave'), says(M, '[happy] Hee hee. Which one of me?'), { lara: 'happy', ms: 800, line: 'Woof!' },
    ],
  },
  // One dog, two directors, and a duck who wasn't asked.
  two_directors: {
    title: 'Two directors', place: 'park', hours: [12, 16], here: [V], over: [S],
    note: ['🎬', 'Vox and SMG4 fought over who got Lara’s best take. Lara barked at a duck. Vox filmed himself watching.'],
    steps: [
      { walk: [375, 1240] }, { actor: S, sprite: 'film', at: [175, 1160] }, { actor: V, sprite: 'talk', at: [572, 1145], fx: 'vox_glitch' },
      says(S, 'Lara, walk in, look left. One clean take before somebody tries to sell us something.'), says(V, 'Look right, darling. That’s where the money is.'), says(S, 'Left.'), says(V, 'Right.'),
      { lara: 'tilt', ms: 900, line: '?' }, { lara: 'settle', ms: 1300, line: 'Hmpf.' },
      look(S, 'celebrate'), says(S, '[happy] Perfect. She’s sat down on the sponsor’s logo. Keep rolling.'), look(V, 'annoyed'), says(V, '[annoyed] She’s on strike. Stop filming before the extras learn how.'),
      look(V, 'talk'), look(S, 'film'), says(V, 'Who’s the star here?'), says(S, 'The dog!'), look(V, 'idle'), says(V, 'Wrong. But I’ll buy the footage.'),
      { actor: DUCK, at: [85, 1275], quick: true }, { move: DUCK, to: [245, 1285], ms: 1300, backwards: true }, { lara: 'startled', ms: 700, line: '!' },
      { bark: 2, at: DUCK, tip: 'A duck! Tap to bark 🐾' }, { leave: DUCK, to: [95, 1330] }, { walk: [150, 1325], run: true }, { lara: 'sniff', ms: 800 },
      look(S, 'filmLow'), says(S, '…Did we get that?'), look(V, 'talk'), says(V, '[happy] Every second, live and exclusive. Shall we discuss your budget?'), look(S, 'idle'), says(S, 'Mate. You’ve just broadcast a close-up of yourself watching a duck.'),
      look(V, 'annoyed'), says(V, '[annoyed] …Kill the mic. Fuck.'), { wait: 700 }, look(S, 'wave'), says(S, 'Noodles?'), look(V, 'liked'), says(V, '[happy] God, yes. You’re paying.'),
      { lara: 'happy', ms: 700, line: 'Woof!' }, { leave: S, to: [60, 1190], visit: true },
    ],
  },
  // It falls on the wrong one. It was funnier.
  perfect_prank: {
    title: 'The perfect prank', place: 'park', hours: [8, 12], here: [J], over: [M, B, G],
    note: ['💦', 'Jax and Mahito pranked Gojo. The water changed its mind and picked Pomni. Lara still got a paw on Gojo’s shoe.'],
    steps: [
      { walk: [440, 1275] }, { actor: BOWL, at: [285, 1160], air: 330, float: true, quick: true }, { actor: M, sprite: 'idle', at: [598, 1140], fx: 'mahito_smoke', quick: true }, { actor: J, sprite: 'prank', at: [478, 1155] },
      { lara: 'look', ms: 900, line: '?' }, says(J, '[happy] Bowl’s up. He walks under, splash. Fluffball, if he asks, you wanted a drink.'), says(M, '[happy] I improved the water.'), look(J, 'idle'), says(J, 'Improved how? I’m standing under it.'), says(M, 'It’s shy now.'),
      { actor: G, sprite: 'idle', at: [75, 1170], quick: true }, { move: G, to: [285, 1165], ms: 1700 }, { tumble: BOWL }, { fx: 'water_splash', at: [285, 850] }, { fx: 'gojo_infinity', at: [285, 960] },
      says(G, 'Morning. Is it raining? Couldn’t tell.'), { move: G, to: [120, 1175], ms: 900, backwards: true },
      { actor: B, sprite: 'wave', at: [285, 1165], quick: true }, says(B, '[happy] Hi! What are we all look…'), { fx: 'water_splash', at: [285, 1010] }, look(B, 'panic'), { shout: 'SPLASH!', sub: '[it was only shy of Gojo]', ms: 1500 },
      { lara: 'shake', ms: 900 }, look(J, 'laugh'), says(J, '[happy] …In my defence, that was funnier.'), look(B, 'sulk'), says(B, '[annoyed] You have until I can feel my hat.'),
      look(J, 'surprised'), { leave: J, to: [690, 1190] }, look(M, 'wave'), says(M, '[happy] The water liked her.'),
      { trail: [[330, 1285], [205, 1255]], tip: 'Gojo’s shoes are very clean… Tap the paw prints 🐾' }, { lara: 'paw', ms: 1000, line: 'Pat.' },
      look(G, 'surprised'), says(G, '[surprised] …On the white part. You waited till I looked at the hat. Ten for timing. Zero for being on my shoe.'), { lara: 'happy', ms: 700, line: 'Woof!' },
      { leave: B, to: [60, 1190], visit: true }, { leave: M, fx: 'mahito_smoke', visit: true }, { leave: G, fx: 'gojo_infinity', visit: true },
    ],
  },
  // An hour of Vox against one small bow.
  one_bow: {
    title: 'One bow', place: 'circus_stage', hours: [12, 18], here: [P], over: [V, J],
    note: ['🙇', 'Vox did a whole hour on the circus stage. Pierrot bowed once. Guess who got the applause.'],
    steps: [
      { walk: [330, 1060] }, { actor: V, sprite: 'glitch', at: [500, 890], fx: 'vox_glitch' }, look(V, 'talk'), says(V, '[happy] An empty stage! How sad for it. I’ve arrived.'),
      look(V, 'celebrate'), { fx: 'confetti', at: [500, 760] }, { shout: '🕐 ➡️ 🕑', sub: '[one whole hour of Vox]', ms: 1900 }, { lara: 'yawn', ms: 1300 },
      look(V, 'idle'), says(V, '[happy] …and that, darlings, is why I’m me.'), { shout: '…', sub: '[silence]', ms: 1500 }, look(V, 'surprised'),
      { actor: P, sprite: 'idle', at: [130, 880], quick: true }, { move: P, to: [290, 880], ms: 1500 }, { held: 'items/forage_rose', by: P, ms: 900 }, look(P, 'wave'), { bark: 2, at: P, still: true, tip: 'He bowed! Tap to cheer for him 🐾', word: 'Woof!' },
      { shout: 'CLAP! CLAP! CLAP!', sub: '[huge applause, behind the curtain]', ms: 1700 }, { fx: 'confetti', at: [290, 740] }, look(P, 'surprised'),
      look(V, 'annoyed'), says(V, '[annoyed] I gave you an hour. He bent over. He didn’t do a fucking thing!'), says(J, '*behind the curtain* Yeah. Best bit.'),
      look(V, 'shy'), { wait: 700 }, says(V, '[shy] Teach me that bow. I’ll double whatever they’re paying you.'), look(P, 'wave'), says(P, '*one bow. Small. From the heart* 🙇'),
      { bonk: V, word: 'ding-dong!' }, look(V, 'surprised'), { shout: '🎵 📺 🎵', sub: '[he played a jingle by accident]', ms: 1500 }, says(V, 'Was that it?'), look(P, 'idle'), says(P, '*wobbles his hand: so-so* 🫱'),
      look(V, 'annoyed'), says(V, 'You’re a cruel man. How much for an exclusive tomorrow?'), look(P, 'celebrate'), says(P, '*closes the curtain on him* 🎭'), { leave: V, fx: 'vox_glitch' },
      { actor: 'jester', sprite: 'annoyed', at: [540, 900], if: 'residents' }, { ...says('jester', '[annoyed] Who let the television in?'), if: 'residents' },
      { actor: 'ticket_master', sprite: 'hush', at: [130, 870], if: 'residents' }, { ...says('ticket_master', 'He had no ticket, sir. I’ve invoiced him.'), if: 'residents' }, { lara: 'happy', ms: 800, line: 'Woof!' },
    ],
  },
  // Two villains compare notes. A dog wins.
  the_meanest: {
    title: 'The meanest', place: 'park', hours: [19, 24], here: [X, D], over: [J],
    note: ['🏆', 'Jax and the Grinch found out who is the meanest of all. It was Max. Then he gave Lara half his biscuit.'],
    steps: [
      { walk: [425, 1265] }, { actor: X, sprite: 'idle', at: [265, 1155], quick: true }, { actor: D, sprite: 'idle', at: [115, 1190], quick: true }, { actor: J, sprite: 'idle', at: [600, 1150] },
      says(J, 'So you’re the big bad. I expected bigger.'), says(X, 'So you’re the rabbit. I expected gravy.'), { lara: 'look', ms: 700 },
      look(J, 'talk'), says(J, 'I sold a man his own hat.'), look(X, 'talk'), says(X, 'I told a choir they were flat. During the solo.'),
      look(J, 'prank'), says(J, 'I told Pomni she was third on the list. She’s spent all week trying to get ahead of two people I made up.'), says(X, 'I returned a gift. Unopened. With notes.'),
      look(J, 'surprised'), says(J, '…Damn. That’s cold.'), look(X, 'liked'), says(X, '[happy] Thank you.'),
      { held: BISCUIT, by: X, to: D, ms: 900 }, look(D, 'talk'), { shout: 'CRUNCH.', sub: '[slowly, looking right at him]', ms: 1900 }, look(X, 'annoyed'),
      says(J, '[surprised] Holy *HONK*. Look at him. Didn’t even blink.'), look(X, 'sulk'), says(X, 'That was my supper.'),
      { bark: 2, at: D, still: true, tip: 'Who wins? Tap to bark for Max 🐾' }, { fx: 'confetti', at: [115, 1080] },
      look(J, 'laugh'), says(J, '[happy] We’ve got a winner.'), look(D, 'celebrate'), says(D, 'Woof! [wag]'), look(X, 'laugh'), says(X, '[happy] I’ve never been so proud. Or hungry.'),
      { held: BISCUIT, by: D, to: 'lara', ms: 700 }, { fx: 'food_crumbs', at: 'lara' }, { lara: 'happy', ms: 1200, line: 'Crunch! ♥' },
      look(J, 'sulk'), says(J, '[annoyed] Aw, come on. You had it won and you went and shared.'), { lara: 'happy', ms: 600 }, { leave: J, to: [690, 1190], visit: true },
    ],
  },
};
