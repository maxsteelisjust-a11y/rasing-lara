# Pierrot's first meeting: the goose really bullies him (P11)
The owner, 26 Dec 2026: "make it clear when you discover him, the goose attacks him just a little more to hurt him, so that you need to bark him away and put a band-aid on him. It doesn't have to change all too much, just to make it clear that you're helping him, without breaking or adding to his quest line."

## The original, and what we take from it
In *The Freak Circus* a man harasses Pierrot in the street while he hands out flyers. The player steps in and can offer him a bandage; that one small kindness is why he chooses them. Ours is the same scene with a goose for the man: **bullied → Lara steps in → plaster → he has chosen her.** Only funny: pecks, stars, a red finger. No blood.

## What is unclear today (played by taps at 360x820)
- The goose stops beside him and never touches him. He goes on grinning with his flyers.
- The sore finger shows only when the goose is already gone, for a second, and then he stands there with crossed arms and a grin.
So it looks like a loud goose, not like somebody who needs help.

## The change: only the middle of `pierrot` in src/data/meetings.js
Only steps that exist, only pictures that exist. These lines take the place of everything from `{ actor: 'goose', … }` up to (not including) `{ sprite: { actor: 'pierrot', name: 'plaster' } }`:

```js
      { actor: 'goose', sprite: 'charge', at: [690, 880] },
      { move: 'goose', to: [505, 880], ms: 420 },
      { sprite: { actor: 'pierrot', name: 'surprised' }, quick: true },
      { papers: [420, 790], n: 7 },
      { bonk: 'pierrot', word: 'peck!' },
      { sprite: { actor: 'goose', name: 'honk' } },
      { shout: 'HONK.', sub: '[extremely rude]', ms: 1700 },
      { sprite: { actor: 'pierrot', name: 'shy' }, quick: true },
      { sprite: { actor: 'goose', name: 'charge' }, quick: true },
      { move: 'goose', to: [560, 880], ms: 260 },
      { move: 'goose', to: [490, 878], ms: 200 },
      { bonk: 'pierrot', word: 'peck!' },
      { move: 'pierrot', to: [385, 860], ms: 350 },
      { move: 'goose', to: [525, 880], ms: 220 },
      { move: 'goose', to: [455, 878], ms: 200 },
      { sting: 'pierrot' },
      { sprite: { actor: 'goose', name: 'honk' } },
      { mime: 'pierrot', show: '🪿 💢 🥺', ms: 1700 },
      { walk: [200, 900] },
      { mime: 'pierrot', show: '🐶 ❓', ms: 1300 },
      { bark: 4, at: 'goose', turn: false, tip: 'The goose is hurting him! Tap to bark 🐶' },
      { sprite: { actor: 'goose', name: 'waddle' } },
      { leave: 'goose', to: [810, 900], carry: 'flyer' },
      { walk: [215, 892] },
      { sting: 'pierrot' },
      { mime: 'pierrot', show: '☝️ 🤕', ms: 1500 },
      { offer: 'pierrot', img: 'items/plaster', tip: 'Put a plaster on his sore finger 🩹' },
```

What Daddy sees: the goose runs into him, *peck!*, he throws his hands up and the flyers fly · it comes back twice more, he shrinks away towards Lara and holds his hand · he looks to her for help · she barks it off him · he shows the sore finger · Daddy puts the plaster on.
Small shifts of a place or a time are fine if it looks better. No new step kinds, no new logic.

## Must stay as it is
- The beginning (flyer, `🎪 🌙 ❓`) and everything from the plaster on (he looks at it too long, bows, gives the flyer, waves, walks backwards into the lamp).
- **He doesn't say one word.** Only pictures.
- `trigger`, `auto`, `again`, `result`: the first heart, 15 coins, the diary line, "Lost flyers" starting, the bakery that hires afterwards. No save step.
- His quests, the later goose scenes and the keepsake ("in his hat when the goose robbed him") already fit.

## Tried out by the director chat (in a copy, 26 Dec 2026)
Played to the end by taps at 360x820 and 412x880, no errors, about 7 seconds longer. Afterwards the save is the same as with today's scene (met, 10 points, first quest running, +15 coins). Closed in the middle and opened again: nothing given, the scene starts again and pays once. Content check, test_quests, test_bakery, test_guests, test_circus_story, test_chapters pass.
Not tried: the `again` version for old saves (same steps), a real phone.

## Check
The scene by taps at 360x820, then 412x880; `again` once; closed in the middle once. Content check, `test_quests`, `test_bakery`, `test_guide`, `test_save_migration`. Bring `docs/voices/script/07_pierrot.md` (tools/voice_script.mjs) and docs/TOWN_PLAN.md section 3 up to date.
