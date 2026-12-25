// What the Jester and the Ticket Master say (docs/VOICES.md, their last three sections: the owner's lines stand first in each pool, more in the same voice after them). Who says what when: systems/residents.js.
// A line is a string of at most 12 words; a list of strings = one after another in the same breath. '[mood] …' = the face for it (neutral, happy, annoyed, laugh, surprised); '[staff] …' = the Jester's
// puppet staff squeaks it while he looks away. { say, if, met }: if = only when that is true (IFS in systems/residents.js),
// met = only once Lara knows that friend. No line comes back before its pool has been heard to the end.
export const RESIDENT_LINES = {
  jester: {
    hello: [
      'You’re late. I hadn’t started. Obviously.', 'Ah. My little act. And the one who carries things.', '[happy] Smile. That wasn’t a request.', 'Don’t wander off. I’d find you. It would be embarrassing.',
      'You again. Good. I’d only have sent someone.', 'Little act. Handler. In that order.', 'I heard paws. I didn’t look up. I’m looking up now.',
    ],
    idle: [
      'My circus. My rules. My dog, if you’re careless.', 'Applause is free. So is the exit.', 'I don’t get nervous. I give nervous.', 'I gave everyone here their job. Nobody has complained twice.',
      'I speak nine languages. ‘No’ is my favourite in all of them.', 'I tell the stories here. A man once told me how mine should end. He sells programmes now. Outside.',
      'I don’t make mistakes. I make rehearsals.', ['Boat trips. I like boat trips.', '[annoyed] Tell anyone and you’ll swim.'], 'I know ‘sit’ in nine languages. She ignored all nine.', 'The moon works for me. Nobody has told it yet.',
    ],
    petted: [
      '[annoyed] Do not pet the ringmaster.', '[annoyed] Hands off. …Paws are under review.', 'She may. You may not. It’s a dog matter.', '[surprised] That was a pat. I’m choosing to forget it.',
      '[annoyed] Handler. That hand has a budget. You’ve spent it.', '[surprised] The hat has bells. The bells told on you.',
    ],
    money: [
      ['Who bought eleven balloons? I know who.', '[happy] I want him to say it.'], 'The moon is not in the budget. The lantern is. Barely.', 'Popcorn is an expense. Joy is an expense. Next.',
      'I counted it twice. It didn’t grow. Rude.', ['Forty coins for glitter.', '[annoyed] I found it. All of it. In my hat.'],
    ],
    morning: ['[annoyed] Forty-one, forty-two… Speak and I start again.', 'Lara may stay. She can’t count. I checked.', 'We are rich in applause. That’s the bad news.', 'Shh. The coins are nervous before noon.'],
    staff: [
      '[staff] He practises that smile. Every morning. For an hour.', ['[staff] You smell.', 'I said nothing.'], ['[staff] He likes the dog! He likes the dog!', '[annoyed] Quiet. You’re wood.'], '[staff] Your hair, handler. Was it a dare?',
      ['[staff] He wrote about the dog! Four pages!', '[annoyed] It’s a contract.'],
      ['[staff] He talks to me when you’re gone!', '[annoyed] I talk near you.'], ['[staff] He named a star after the dog!', 'It was late for work. Now it answers to her.'],
    ],
    before: [
      'Break a leg. Not mine.', 'Impress me. Others have tried.', 'Tail up. Chin up. Standards up.', '[happy] If you fall, fall magnificently.',
      'The house is full. Or she is. Same applause.', 'Lights. Silence. That was for you, handler.', 'No pressure, little act. That’s a lie. Lots. Go.',
    ],
    won: [
      '[happy] Adequate. *claps for a full minute*', '[happy] I knew. I always know. Well done.', 'Again. I wasn’t moved. Again.', ['[happy] Fine. She’s better than the last three.', 'They were human.'],
      '[laugh] Did you hear that? Nobody coughed. Nobody dared.', '[happy] Somebody write that down. No. Carve it.',
    ],
    lost: [
      'You lost. Beautifully. Never do it again.', 'The judge blinked. I’ll have a word with his eyelids.', 'Bad night. Good dog. Next.', 'I’ve seen worse. I’ve hired worse.',
      '[happy] Everybody falls. Few look that good doing it.', 'Second tonight. First tomorrow. I’ve seen the schedule.',
    ],
    puppetBefore: ['I tell it better. Go on, though.', 'If I’m in it, make me taller.', 'One seat, I hear. I brought my own.'],
    puppetAfter: ['[annoyed] I’m taller than that.', 'The goose was miscast. The rest was… fine.', 'I didn’t laugh. That was the tent.'],
    sweet: [
      '[surprised] She sat on my foot. Nobody move.', '[annoyed] Stop licking the ringmaster. …I didn’t say now.', 'She isn’t afraid of me. How damn irritating.', ['Favourites are for people who can’t decide.', '[happy] *looks at Lara* I decided.'],
      '[surprised] One paw. On the good coat. …Leave it.', '[happy] Warm little thing. I’ll put her down as heating.',
    ],
    needs: [
      { say: 'Mud. On my stage. Bold choice.', if: 'dirty' }, { say: '[happy] Asleep in the front row. Best review all year.', if: 'sleepy' }, { say: 'Feed the act, handler. She’s eyeing the clown.', if: 'hungry' },
      { say: 'That coat had a colour yesterday. Find it.', if: 'dirty' }, { say: 'She yawned at me. Nobody yawns at me. Bed.', if: 'sleepy' }, { say: 'Her stomach growled. Nicely timed. Now feed it.', if: 'hungry' },
    ],
    people: [
      'They’re all idiots. Mine, though.', ['My clown doesn’t talk at work. My rule.', '[happy] When he’s silent, four hundred people lean forward. Try that with words.'], ['The Ticket Master runs this place. I run him.', 'He thinks it’s the other way round. I encourage that.'],
      'My clown practised one bow for a week. It shows.', { say: ['The nervous one counts the exits.', 'I had one more built. It leads back in.'], met: 'pomni' }, { say: 'The rabbit steals. Badly. I let him think he’s good.', met: 'jax' },
    ],
    bye: ['Dismissed. Come back. That’s also an order.', 'Go. I’ll tell the tent to be quiet. It listens. Take notes, handler.', 'Go home. Eat. Sleep. Rehearse being small.', 'Mind the last step. She’s expensive. …I checked.'],
    after: [
      '[happy] My clowns, plural.', '[laugh] He bowed first. I won.', 'She has a poster. I have a bill for a poster.', '[happy] Come in. That’s her place. Somebody was sitting in it. Was.',
      'Eight words he said. He’s been insufferable since. So have I.', ['[staff] He tucks me in now!', '[annoyed] Wood warps. It’s maintenance.'], 'Rehearsal at nine. Both of them. Wear the good hat.', '[happy] I turned my back for a minute. Best minute all year.', { say: ['[staff] He told you himself! Brave clown!', 'He did. I looked at him for one whole minute. He’s still recovering.'], if: 'told' }, { say: 'Found in a blanket, you said. I let you have that one. I’m counting.', if: 'found' },
      ['The headline and her clown.', '[annoyed] I had the sign repainted. He cried on it. It’s water-based.'], 'Two on one poster. Half the paper. I’m a genius.',
    ],
  },

  ticket_master: {
    hello: [
      'Ticket, please. No? I kept yours. Alphabetically.', { say: 'Good evening, miss. Paws, please. Thank you. The other two.', if: 'evening' }, 'Welcome. The rules are on the wall. There are ninety.', 'You’re four minutes early, sir. I’ve made a note. A nice one.',
      { say: 'Good morning, miss. The espresso and I have been up for hours.', if: 'morning' }, '[happy] Miss. Sir. You’re both on the list. Twice, for safety.', 'Welcome back, miss. I’ve dusted your spot.',
    ],
    idle: [
      'I colour every ticket by hand. This one took a feeling.', 'There is a spreadsheet, sir. You’re in it. Column G. You’ve gone up twice, and down once, for the whistling.', 'I don’t sleep. I have espresso and a purpose.', { say: '[annoyed] No running. No shouting. No Jax. That’s rule nine.', met: 'jax' },
      'I’ve read the ethics book twice. We’re fine. Mostly.', 'Rule one is very short, miss. “Let them in.” I’ve spent eighty-nine rules recovering from it.',
      'Rule forty: no juggling in the queue. There was an incident.', 'The management thinks he hired me. I let him.', 'I count the stars at closing. One was late. We spoke.', 'Stripes must line up. I measured the tent. It has apologised.',
      'Nine languages, he says. I check the spelling.', ['Tea for Pierrot. Four sugars.', '[happy] He believes I haven’t noticed.'], { say: ['Gojo told me a story once.', 'I corrected the dates. All of them.'], met: 'gojo' },
    ],
    mess: [
      '[annoyed] Popcorn. On my floor. I’ll need a moment.', { say: '[annoyed] Is that mud, miss? How… seasonal.', if: 'dirty' }, '[annoyed] Someone moved my pen. I’m not upset. I’m listing suspects.', '[surprised] Please don’t lick the rope. It’s been sorted.',
      '[happy] Paw prints. A perfect row. Rule nineteen: evidence is not to be mopped.', '[annoyed] Glitter is forever, miss. I’ve accepted that. On paper.',
    ],
    kind: [
      'Row one, seat one. It has a cushion. That’s a safety measure.', '[happy] I’ve put you down as staff, miss. It’s the only way to give a dog a chair.', '[happy] You may sit with me, miss. It’s allowed. I changed the rule.', 'The muffin is for inspection. She has inspected it. Good.',
      '[happy] I’ve filed you under ‘essential’. It’s a very short list.', 'This cushion was spare. I sewed it last night. Spare.', '[happy] I saved the last muffin. It was going to be lonely.',
    ],
    work: [
      'One moment, miss. This ticket is still drying.', '[happy] I’ve wiped the rope. You may be proud of it.', 'The lion wants a refund. The lion works here.',
      'Rope wiped. Pens straight. The evening may begin.', '[happy] One star per ticket. Two on yours. The stencil slipped.', 'Forty-one tickets. Forty-one stars. I do sleep, sir. Thursdays.',
    ],
    bye: [
      { say: 'Goodnight, miss. I’ll do the lights. I always do the lights.', if: 'evening' }, 'Safe home, sir. The third lamp on your street flickers. I’ve written to it.', 'Until tomorrow, miss. I’ve pencilled you in. In ink.', 'The gate will be here, miss. So will I. That’s certain.',
    ],
    after: [
      '[happy] Two seats, front row. Permanently. I used the good ink.', 'The poster is straight. I check it hourly.', ['He spoke, miss. I wrote down every word.', '[happy] It didn’t take long. I read it often.'],
      'The goose renewed his seat. Row three. Paid in buttons.', 'Nobody else sits there, miss. Yours and his. I guard it.', 'The management hums now. I’ve noted the tune.', '[happy] There’s tea for two backstage. It used to be one.',
      'Attendance is up. Sulking is down. I drew a graph.', 'Pierrot asked for a second poster. For home. By mime. Twice.', '[surprised] The dust came back, miss. When I looked at the poster.',
    ],
  },
};

// CHAT: the pools a chat draws from, all of them together. urgent = said before any other as soon as one of them is true; after = once the story is over, every other time while one of them is new;
// morning = what he rather says while he counts the money on his trunk.
export const CHAT = {
  jester: { pools: ['idle', 'people', 'staff', 'money'], morning: ['morning', 'money'], urgent: ['needs'], after: ['after'] },
  ticket_master: { pools: ['idle', 'mess', 'kind', 'work'], urgent: [], after: ['after'] },
};

// NOTES: he writes everything down, so what he says at the daily punch is true (systems/ticket.js finds out; tools/test_circus_story.mjs). {…} is filled in. In this order of importance; `news` ones go
// before the everyday ones.
export const NOTES = {
  away: { news: true, lines: ['{days} days, sir. Somebody asked for your seat. He’s been spoken to.', '{days} days without you, sir. I kept the seat warm.'] },
  cup: { news: true, lines: ['[happy] First place. I’d left room for it on the list.', '[happy] A cup, miss. I had already dusted the shelf.'] },
  won: { news: true, lines: ['[happy] You beat {friend}. I’ve filed it under ‘finally’.', '[laugh] {friend} lost to a puppy. I framed the page.'] },
  trick: { news: true, lines: ['[happy] She can do ‘{skill}’ now. I added a column.', '[happy] ‘{skill}’, says my list. Underlined. By me.'] },
  furniture: { news: true, lines: ['New: {furniture}. Good. The room was untidy without it.', '{furniture}, I hear. Straight, I hope. I could come and check.'] },
  visitor: { news: true, lines: ['{friend} was at your house. Do count the spoons.', '{friend} came to see you, miss. I have the guest list.'] },
  lost: { news: true, lines: ['{friend} won. I checked {their} sleeves. Twice.', '{friend} won. It happens. I’ve asked for a recount.'] },
  oops: { news: true, lines: ['[happy] We won’t mention the rug, miss. It’s in the file.', 'An accident at home, miss. Everybody’s file has that page.'] },
  bath: { lines: ['[happy] Freshly washed. Thank you. Truly. Thank you.', '[happy] A bath today. I could smell the shampoo from the lane.'] },
  late: { lines: ['It’s past her bedtime. I made a chart. It’s laminated.', 'It’s late, miss. I didn’t see you. Officially.'] },
  place: { lines: ['{place}, {time}. You brought some of it with you.', '{place} first, then us. I’m not offended. I noted it.'] },
  meal: { lines: ['{food}. There’s a little on your chin, miss.', '{food}, all of it. I’ve updated the chart.'] },
  quiet: { lines: ['A quiet day, miss. Those fit on one line.', '[happy] Nothing to report, miss. I reported it anyway.'] },
};

// PUNCH: the word that goes with the hole. n = only for that one. again = she has had today's.
export const PUNCH = [
  { say: 'Punch four. A good one. Slightly left.', n: 4 }, { say: 'Half a card, miss. The other half is looking forward to it.', n: 5 }, { say: 'Nine. I’ve sharpened the pencils. No reason.', n: 9 },
  { say: ['[laugh] Ten, miss. A full card.', '[happy] I’ll allow myself a smile. There.'], n: 10 },
  '[happy] Punched, miss. The hole is round. I’m pleased.', 'There. One more star. Please don’t eat this one.', 'Hold still. Not you, miss. The ticket.', '[happy] A clean punch. They call me the Ticket Master, miss.',
];
export const PUNCH_AGAIN = ['One a day, miss. I made the rule. It’s a good rule.', 'Punched already. I remember. I remember everything, miss.', 'Tomorrow, miss. The puncher rests at night. I oil it.'];
