// What friends say about Odin when they visit the house (docs/REFINE_PLAN.md §11): at most one line a visit, in their own voice (docs/VOICES.md, 12 words at most), and what they do when he begs from them.
// ODIN_SEEN: the lines take turns. scene = what he does meanwhile: 'stare' (he looks at them until they give up), 'nod' (Max and he: sniff, nod, done), else he just sits there.
// Pierrot is silent: { text: the mime, words: said alone with Lara }. BEGS: { line, gives: he gets something }. NOTES: the diary, now and then, one line a day at most. LARA: what she says to him or about him.
export const ODIN_SEEN = {
  gojo: { lines: ['That dog looked at me. I moved. First time ever.', 'He’s not impressed by me. I respect that. I hate it.', 'He thinks he’s the strongest. I’ll give him this, he’s got my facial expression down.'] },
  mahito: { lines: ['I’ve made that face before. It’s very hard to keep it up when somebody squeaks a toy.', 'His soul is a perfect cube. Which way up do you suppose he is?', 'I asked his soul a question. It yawned.'] },
  vox: { lines: ['I gave him my best smile. Nothing. Is he broken, darling?', 'Three cameras on him. Not one blink. What’s his secret?', 'He won’t react. To ME. Turn him off and on again.'] },
  pierrot: { lines: ['*bows to Odin. Waits. Odin does not bow back. Bows deeper* 🎩', { text: '*offers Odin an invisible flower. Odin sits on it* 🌹', words: 'He sat on my flower. …I think he liked it.' }] },
  pomni: { lines: ['He’s so calm. If I sit next to him, I’m calm.', 'He doesn’t blink much. Weirdly, that helps.', 'Is he okay? He looks how I feel. But peaceful.'] },
  jax: { scene: 'stare', lines: ['I had a prank ready. He’s staring. …Fine. No prank.', 'Stop looking at me like that. I didn’t do anything. Yet.', 'He knows. How the hell does he know?'] },
  smg4: { lines: ['That face! He’s the villain. Or the butler. He’s hired.', 'He fainted on cue. One take! Mario needs forty.', 'I wrote him a part. He ate the script. Improvement.'] },
  grinch: { scene: 'nod', lines: ['That one doesn’t smile. Finally. Somebody with standards.', 'We looked at each other for ten minutes. I blinked first. Hmph.', 'No tail wagging. No singing. I like him. Damn it.'] },
};

export const BEGS = {
  smg4: { line: 'Don’t. Not the eyes. …Okay, one fry. Legend.', gives: true },
  jax: { line: 'Gimme that face all you want. I ate yours first.' },
  grinch: { line: 'My onion. Mine. Look somewhere else, you furry little judge.' },
  gojo: { line: 'He’s using my own trick on me. …Take the cake, kid.', gives: true },
  pomni: { line: 'Oh no. He’s sad. Is it me? Here! Take it!', gives: true },
  vox: { line: 'Those eyes would sell anything, darling. No.' },
  mahito: { line: 'He wants my biscuit. He wants it with his whole soul.' },
  pierrot: { line: '*breaks an invisible biscuit in two, gives Odin the bigger half* 🍪' },
};

export const NOTES = {
  food: ['Odin: fed. Odin: says he wasn’t.', 'Odin ate his dinner. He has already forgotten it.'],
  muddy: ['Odin: washed. Odin: offended.', 'Odin had a bath. Lara had one too, afterwards.'],
  brush: ['Odin was brushed until he fell over.', 'Odin: brushed. Shiny. Still not smiling.'],
  nails: ['Odin’s nails are short again. He fainted, for the look of it.', 'Four paws, four little clips, one very big drama.'],
  ears: ['Odin’s ears are clean. His back leg wanted to join in.', 'Odin can hear the fridge from every room again.'],
  poorly: ['Odin had a quiet day in his blanket. Lara lent him her toy.', 'Odin wasn’t himself. Daddy tucked him in, Lara stayed close.'],
  joke: 'Odin has a new idea. Nobody taught him.',
};

export const LARA = {
  thief: ['Hey! That’s my toy!', 'Odin! Mine!'],
  bed: ['Daddy. He’s in my bed.', 'That’s… my bed, Odin.'], bedOk: ['Okay. We can share.', 'Fine. You’re warm.'],
  wet: ['Odin! I was DRY!', 'Eek! Now I’m wet too!'],
  hunt: ['Where’s my toy?', 'It was right here…', 'Did you see it, Odin?'], found: ['It was behind you! The whole time!', 'Odin! You knew!'],
  faint: ['Odin? …Odin?', 'Is he okay, Daddy?'], fine: ['Oh. He’s fine.', 'He does that.'],
  shadow: ['Is somebody behind me?', 'Hmm? Who’s there?'], shadowOh: ['Oh. Only you.', 'You were there all the time!'],
  ghost: ['What are you looking at?', 'What is it, Odin?'], ghostOh: ['There’s nothing there. …Right?', 'I don’t see it. I don’t LIKE it.'],
  boo: ['Eek! Odin!', 'Don’t DO that!'], sofa: ['I was sitting there!', 'I only got up for a second.'],
  sick: ['You can have my toy, Odin.', 'I’ll stay with you.'], copy: ['He did it too! Sort of.', 'Nearly, Odin. Nearly.'],
};
