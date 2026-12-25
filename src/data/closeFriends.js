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
    { text: 'Mahito waved at me with both hands. Cute. I was watching the third one.', from, needs: 'mahito' },
    { text: 'Vox wanted the spotlight on him, so I moved. You should’ve seen his face when the light followed me.', from, needs: 'vox' },
    { text: 'I told the Grinch a joke. He aged. Worth it.', from, needs: 'grinch' },
  ],
  mahito: [
    { text: 'Will you hide something for me? I want to catch my soul doing that little jump yours does. It’s very hard to sneak up on yourself.', from },
    { text: 'Jax and I need a third person. Can you look sorry for something you haven’t done yet?', from, needs: 'jax' },
    { text: 'Gojo smiled at me. I counted my fingers. Twice.', from, needs: 'gojo' },
  ],
  vox: [
    { text: 'I named a camera after you. The good one.', from },
    { text: 'Pierrot got a standing ovation for thirty seconds of silence. I had to buy the theatre to get the bastards to sit down.', from, needs: 'pierrot' },
    { text: 'SMG4 says he won’t sell me his little show. Delightful. Let’s see what his landlord wants for the building.', from, needs: 'smg4' },
    { text: 'Pomni said I had a face with an off switch. I ran it as a teaser. She wants a retraction. That’s tomorrow’s teaser.', from, needs: 'pomni' },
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
    { text: 'Gojo photobombed nine shots. I filmed an empty room to prove he was doing it. He held up a ten.', from, needs: 'gojo' },
    { text: 'Vox offered me airtime. I asked for final cut. He sent me a contract where the word “my” changes meaning halfway down the page.', from, needs: 'vox' },
    { text: 'Jax offered to do my stunts. On me.', from, needs: 'jax' },
    { text: 'Pomni and I compared worries. She won. Now I’m worried.', from, needs: 'pomni' },
  ],
  pomni: [
    { text: 'I made a list of safe things. It’s you. That’s it.', from },
    { text: 'Jax held a door for me. Then let go. Progress!', from },
    { text: 'SMG4 and I compared lists of things that could go wrong. We both have longer lists now.', from, needs: 'smg4' },
    { text: 'Pierrot practises being stuck in a box. I gave him tips.', from, needs: 'pierrot' },
    { text: 'Vox said I had a face for radio. I said he had a face with an off switch.', from, needs: 'vox' },
  ],
  jax: [
    { text: 'Told Pomni I taught you to say her name. She spent an hour on the floor going “Pomni. Pomni.” Then I gave her a treat.', from },
    { text: 'Mahito and I swapped every sock in town. I did left and right. He did socks and ducks. I’m wearing sandals.', from, needs: 'mahito' },
    { text: 'See the button under the table? You get to press it. Wait till the guy says “At least it can’t get any worse.”', from },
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
    ask: ['Nobody can touch me, kiddo. Physics cries about it.', 'Train Come to level 2 at the training ring in the park, then come talk to me. You get one try. You’ll miss.'],
    need: { skill: 'come', level: 2 }, found: 'gojo_boop', hint: 'Train Come in the training ring to level 2, then talk to Gojo.',
    done: ['[surprised] …You slowed down before I did it.', 'I let your nose through Infinity. Exactly the nose, nothing else. One wet dot on my trousers. Beautiful work by me.', 'But I never told you when I’d let you through. You watched my hand instead of listening to me. Do that more often.', '[happy] Come by my academy, kiddo. Best teacher alive. Me.'],
    reward: { points: 10, coins: 40 } },
  mahito: { id: 'mahito_ducks', title: 'One duck too many', gate: { hearts: 6 },
    ask: ['I made your duck into three ducks. Hee hee.', 'Then they wandered off. Would you find all three in the park for me, little one?', 'They all think they’re the original. I told them separately.'],
    need: { find: 'duck', count: 3 }, found: 'mahito_squeak', hint: 'Find 3 ducks in the park.',
    done: ['[surprised] Oh! So THAT’S what it feels like!', '[happy] Being the toy. Awful. Do it again.'],
    reward: { points: 10, coins: 40 } },
  vox: { id: 'vox_dead_air', title: 'Dead air', gate: { hearts: 6 },
    ask: ['Go home to your lounge, darling. I’ve bought every second on every station for the biggest broadcast in history.', 'Watch it. When they ask where you were, I want a better answer than “licking the sofa”.'],
    need: { visit: 'lounge' }, found: 'vox_one_viewer', hint: 'Go to the lounge at home and watch Vox’s big broadcast.',
    done: ['[annoyed] Zero. I bought every fucking screen in town and the only one that worked was in your house.', '[happy] You had the remote right there, darling. You could’ve turned me off. …How was the tie?', 'Come to my studio. Your name’s on the door. Under mine.'],
    reward: { points: 10, coins: 40 } },
  pierrot: { id: 'pierrot_moon', title: 'Under one moon', gate: { hearts: 6 },
    ask: [{ text: '*two small figures, a bridge, one moon* 🌉 🌙', words: 'The bridge. Only us. Nobody else. Nobody.' }],
    need: { visit: 'circus_willow_bridge' }, found: 'pierrot_moonlight', hint: 'Walk to Willow Bridge, on the way to the circus.', nudge: '*draws a bridge in the air, then one moon* 🌉 🌙',
    done: [{ text: '*points at the moon, then at you* 🌙 👀 ♥', words: '[shy] Even the moon looks at you.' }, { text: '*allows the moon one single look* ☝️ 🌙', words: '[happy] I will allow it. Once.' }],
    reward: { points: 10, coins: 40 } },
  smg4: { id: 'smg4_stunt', title: 'Stunt double', gate: { hearts: 6 },
    ask: ['I need a stunt double. Mario’s stuck in a vending machine.', 'Train Jump to level 2 at the training ring in the park, then come see me. One take, legend. I’m out of money.'],
    need: { skill: 'jump', level: 2 }, found: 'smg4_one_take', hint: 'Train Jump in the training ring to level 2, then talk to SMG4.',
    done: ['[surprised] Perfect take! Best I’ve ever… it wasn’t recording. Shit.', '[happy] You know what? I saw it. That counts.', 'Come round to the Edit Bay. You can help me pick which of the forty shots of my thumb goes in the trailer.'],
    reward: { points: 10, coins: 40 } },
  pomni: { id: 'pomni_laugh', title: 'Was that me?', gate: { hearts: 6, earned: true },   // earned: her juggling act is open for sure
    ask: ['Jax says I juggle like a falling cupboard.', 'Will you do my juggling act with me? Pick Acts at the circus. Two stars or better and he can shove that cupboard right up his *HONK*. Oh god, that was loud.'],
    need: { act: 1, game: 'juggle', stars: 2 }, found: 'pomni_first_laugh', hint: 'Get 2 stars or more in Pomni’s juggling (Acts, at the circus).',
    done: ['[surprised] Was that ME? Oh my god, that came out right in his face.', '[laugh] I was going to wait till he turned round, but look at him. He actually thought we’d drop everything.', '[happy] Lara, can we do it again? I want him to know the second one’s on purpose.'],
    reward: { points: 10, coins: 40 } },
  jax: { id: 'jax_bell', title: 'Not a rescue', gate: { hearts: 6, met: 'pomni' },
    ask: ['I took a bell off Pomni’s hat. Tied it to a string. Every time she yelled “Hello?” I rang it a little farther down the road.', 'She’s hiding somewhere in Lantern Lane, on the way to the circus. Go find her, fluffball. She’s stopped answering me.'],
    need: { visit: 'circus_lantern_lane' }, found: 'jax_not_sorry', hint: 'Look for Pomni in Lantern Lane, on the way to the circus.',
    done: ['[annoyed] You tell anyone, fluffball, and I glue your bowl shut.', '[annoyed] …Did she call me an idiot yet? She usually does it twice.'],
    reward: { points: 10, coins: 40 } },
};

// LATER_QUESTS: one more after the 6-heart quest, at the very end of a friend's list (an old save that had finished it gets this one too).
export const LATER_QUESTS = {
  jax: { id: 'jax_landing', title: 'Somebody’s crooked hurdle', gate: { hearts: 6, met: 'pomni' },
    ask: ['That hurdle in the park? Crooked. Embarrassing. Not my problem.', 'Go check the training ring in the park. Alone. I’m not doing a damn tour.'],
    need: { visit: 'park' }, found: 'jax_soft_side', hint: 'Look at the training ring in the park.',
    done: ['Tell Pomni and I’ll saw it in half. Slowly.', '[shy] …Land on the soft side, idiot.'],
    reward: { points: 10, coins: 40 } },
};
