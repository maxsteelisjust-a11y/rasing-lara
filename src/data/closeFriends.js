// The close-friend update (docs/FRIENDS_PLAN.md §3), words for the seven friends and the Grinch from 6 hearts on. CLOSER = more everyday lines: something of their own and what they say about each other ({ text, from: hearts }; needs = another
// friend Lara has to know first), CLOSE_QUESTS = their 6-heart quest, LATER_QUESTS = one more after that (Jax). data/visitors.js puts both in place: a quest always goes at the END of its chain, because a save remembers
// how far along the chain it is. Fields: data/visitors.js. The little scenes these quests play: data/closeScenes.js; the 8 and 10 heart scenes: data/bigScenes.js.
const from = 6;

export const CLOSER = {
  grinch: [
    { text: 'I don’t miss you. I counted. Eleven times today.', from },
    { text: 'Pierrot sat with me. We said nothing. Best talk ever.', from, needs: 'pierrot' },
    { text: 'Vox asked for an interview. I gave him a door.', from, needs: 'vox' },
    { text: 'That television said hello. I said no.', from, needs: 'vox' },
    { text: 'The nervous one apologised to my chair. I like her.', from, needs: 'pomni' },
    { text: 'The tall one waved. Blindfolded. At a tree.', from, needs: 'gojo' },
  ],
  gojo: [
    { text: 'I bragged about you at work. For three hours.', from },
    { text: 'Mahito waved at me. I waved harder. I’m watching him.', from, needs: 'mahito' },
    { text: 'Vox says he’s the star. Cute. I’ve met you.', from, needs: 'vox' },
    { text: 'I told the Grinch a joke. He aged. Worth it.', from, needs: 'grinch' },
  ],
  mahito: [
    { text: 'I practised being nice. It itches.', from },
    { text: 'Jax and I have a plan. You’re excused from it.', from, needs: 'jax' },
    { text: 'Gojo smiled at me. I counted my fingers. Twice.', from, needs: 'gojo' },
  ],
  vox: [
    { text: 'I named a camera after you. The good one.', from },
    { text: 'Pierrot got more applause than me. He didn’t even speak!', from, needs: 'pierrot' },
    { text: 'SMG4 edits in his pyjamas. I edit in silk, darling.', from, needs: 'smg4' },
    { text: 'That jester girl screamed on my show. Ratings doubled, darling.', from, needs: 'pomni' },
    { text: 'The Grinch asked me to whisper. Whisper! Me!', from, needs: 'grinch' },
  ],
  pierrot: [
    { text: '*holds up a calendar: a tiny paw on every day* 🗓️ ♥', words: 'I saved today for you. Also tomorrow.', from },
    { text: '*mimes a loud TV, then switches it off* 📺 🤫', words: 'Vox talks. I clap. He thinks it is for him.', from, needs: 'vox' },
    { text: '*bows to a camera, then to you, much lower* 🎥 ♥', words: 'SMG4 says “action”. I only act for you.', from, needs: 'smg4' },
    { text: '*holds up one sock, points at the circus gate* 🧦 😠', words: 'Jax took one sock. Only one. Who does that.', from, needs: 'jax' },
  ],
  smg4: [
    { text: 'I cut everybody today. Couldn’t cut you. Deeply unprofessional.', from },
    { text: 'Gojo photobombed nine shots. He waved in all of them.', from, needs: 'gojo' },
    { text: 'Vox offered me airtime. I’d rather film Mario chewing.', from, needs: 'vox' },
    { text: 'Jax offered to do my stunts. On me.', from, needs: 'jax' },
    { text: 'Pomni and I compared worries. She won. Now I’m worried.', from, needs: 'pomni' },
  ],
  pomni: [
    { text: 'I made a list of safe things. It’s you. That’s it.', from },
    { text: 'Jax held a door for me. Then let go. Progress!', from },
    { text: 'SMG4 worries about everything too. We compared lists. So nice.', from, needs: 'smg4' },
    { text: 'Pierrot practises being stuck in a box. I gave him tips.', from, needs: 'pierrot' },
    { text: 'Vox says I have a face for radio. Is that… good?', from, needs: 'vox' },
  ],
  jax: [
    { text: 'I told Pomni you’re my dog now. She cried. Win.', from },
    { text: 'Me and Mahito swapped every sock in town. Not yours.', from, needs: 'mahito' },
    { text: 'I kept your spot warm. With my foot. Shut up.', from },
    { text: 'I swapped SMG4’s script for a pizza menu. Better film.', from, needs: 'smg4' },
    { text: 'The Grinch called me a nuisance. Nicest thing all week.', from, needs: 'grinch' },
  ],
};

export const CLOSE_QUESTS = {
  grinch: { id: 'grinch_guest', title: 'One guest', gate: { hearts: 6 },
    ask: ['I allow one guest a year. Congratulations. It’s exhausting.', 'My mountain. Wipe your paws. And no singing.'],
    need: { visit: 'grinch_ledge' }, found: 'grinch_one_guest', hint: 'Visit the Grinch on his mountain (Map).',
    done: ['You came. You sat. You left hair. Fine.', '[shy] Same guest next year. I hate paperwork.'],
    reward: { points: 10, coins: 40 } },
  gojo: { id: 'gojo_touch', title: 'Nobody touches me', gate: { hearts: 6 },
    ask: ['Nobody can touch me, kiddo. Physics cries about it.', 'Learn Come to level 2. Then try. You’ll fail. Adorably.'],
    need: { skill: 'come', level: 2 }, found: 'gojo_boop', hint: 'Train Come on the park mat to level 2, then talk to Gojo.',
    done: ['[surprised] …Huh. You touched me.', 'I let you in. On purpose. Obviously. Shut up.', 'Tell nobody. Especially not the panda.', '[happy] Come by my academy, kiddo. Best teacher alive. Me.'],
    reward: { points: 10, coins: 40 } },
  mahito: { id: 'mahito_ducks', title: 'One duck too many', gate: { hearts: 6 },
    ask: ['I made your duck into three ducks. Hee hee.', 'Then they wandered off. Find them, little one.', 'I may have miscounted. How exciting.'],
    need: { find: 'duck', count: 3 }, found: 'mahito_squeak', hint: 'Find 3 ducks in the park.',
    done: ['[surprised] Oh! So THAT’S what it feels like!', '[happy] Being the toy. Awful. Do it again.'],
    reward: { points: 10, coins: 40 } },
  vox: { id: 'vox_dead_air', title: 'Dead air', gate: { hearts: 6 },
    ask: ['Tonight’s broadcast is historic, darling. Watch from your lounge.', 'Everyone will be watching. Everyone. Probably.'],
    need: { visit: 'lounge' }, found: 'vox_one_viewer', hint: 'Go to the lounge at home and watch Vox’s big broadcast.',
    done: ['[annoyed] That was a technical rehearsal. Nobody saw a damn thing.', '[happy] You stayed on my channel, darling. Good taste. That’s all.', 'Come to my studio. Your name’s on the door. Under mine.'],
    reward: { points: 10, coins: 40 } },
  pierrot: { id: 'pierrot_moon', title: 'Under one moon', gate: { hearts: 6 },
    ask: [{ text: '*two small figures, a bridge, one moon* 🌉 🌙', words: 'The bridge. Only us. Nobody else. Nobody.' }],
    need: { visit: 'circus_willow_bridge' }, found: 'pierrot_moonlight', hint: 'Walk to Willow Bridge, on the way to the circus.', nudge: '*draws a bridge in the air, then one moon* 🌉 🌙',
    done: [{ text: '*points at the moon, then at you* 🌙 👀 ♥', words: '[shy] Even the moon looks at you.' }, { text: '*allows the moon one single look* ☝️ 🌙', words: '[happy] I will allow it. Once.' }],
    reward: { points: 10, coins: 40 } },
  smg4: { id: 'smg4_stunt', title: 'Stunt double', gate: { hearts: 6 },
    ask: ['I need a stunt double. Mario’s stuck in a vending machine.', 'Jump level 2, legend. One take. I’m out of money.'],
    need: { skill: 'jump', level: 2 }, found: 'smg4_one_take', hint: 'Train Jump on the park mat to level 2, then talk to SMG4.',
    done: ['[surprised] Perfect take! Best I’ve ever… it wasn’t recording. Shit.', '[happy] You know what? I saw it. That counts.', 'Come round to my Edit Bay, legend. Mind the spaghetti.'],
    reward: { points: 10, coins: 40 } },
  pomni: { id: 'pomni_laugh', title: 'Was that me?', gate: { hearts: 6, earned: true },   // earned: her juggling act is open for sure
    ask: ['Jax says I juggle like a falling cupboard.', 'Do one show with me? A good one? Please?'],
    need: { act: 1, game: 'juggle', stars: 2 }, found: 'pomni_first_laugh', hint: 'Get 2 stars or more in Pomni’s juggling (Acts, at the circus).',
    done: ['[surprised] What was that noise? Was that ME?', '[surprised] Oh my god. I laughed. Is it fatal?', '[shy] Do I… have more of those?'],
    reward: { points: 10, coins: 40 } },
  jax: { id: 'jax_bell', title: 'Not a rescue', gate: { hearts: 6, met: 'pomni' },
    ask: ['So Pomni’s hiding. Prank went a bit… whatever.', 'Lantern Lane. I’m not worried. I’m bored. Move.'],
    need: { visit: 'circus_lantern_lane' }, found: 'jax_not_sorry', hint: 'Look for Pomni in Lantern Lane, on the way to the circus.',
    done: ['[annoyed] You tell anyone, fluffball, and I glue your bowl shut.', '[shy] …She okay? I don’t care. Just asking.'],
    reward: { points: 10, coins: 40 } },
};

// LATER_QUESTS: one more after the 6-heart quest, at the very end of a friend's list (an old save that had finished it gets this one too).
export const LATER_QUESTS = {
  jax: { id: 'jax_landing', title: 'Somebody’s crooked hurdle', gate: { hearts: 6, met: 'pomni' },
    ask: ['That hurdle in the park? Crooked. Embarrassing. Not my problem.', 'Go look at it, fluffball. Don’t bring friends.'],
    need: { visit: 'park' }, found: 'jax_soft_side', hint: 'Look at the training ring in the park.',
    done: ['Tell Pomni and I’ll saw it in half. Slowly.', '[shy] …Land on the soft side, idiot.'],
    reward: { points: 10, coins: 40 } },
};
