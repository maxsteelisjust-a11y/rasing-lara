// The customers of her jobs in town and what they say in the bakery (at the Noodle Bar: data/noodleLines.js) (docs/TOWN_PLAN.md "Parody town"; lines: docs/BAKERY_LINES.md). FOLK = the townsfolk: affectionate parodies of characters from Lara's card binder,
// never visitors (no hearts, no quests; the owner's rule: no animal townsfolk) mild swearing and crude humour welcome as in the docs/VOICES.md house rules (owner 22 Dec 2026). Every line is original, at most 12 words, and nobody is named on screen.
// Each: gag = the running joke (scenes/shopGags.js acts it out), greedy = always wants another topping, extra = a piece only they order, size = height next to Lara, lines:
// hello (walking in), order (with the picture bubble), happy (2 or 3 stars), wrong (1 star), and rarely `joke`, said instead of hello (jokeAt 'in') or on the way out ('out').
// GUEST_LINES = the visitors as plain customers, let in by systems/guests.js only (same house rules); a line that names another visitor is
// { text, needs: id }. Pierrot is silent, so his "lines" are gestures. Pictures: townsfolk/<id>_waiting, _happy, _grumpy.
export const JOKE_CHANCE = 0.3;

export const FOLK = {
  yuji: {
    size: 1.5, gag: 'thanks', greedy: true,
    hello: ['Lara! You got a JOB? That’s so cool!', 'I ran here. Twice. Long story.'],
    order: ['This one! And could you make it, like, enormous?', 'I skipped lunch. And second lunch. Help me out?', 'This, please! With more on it. Then more on that.'],
    happy: ['I’d fight anyone for this. Politely. Thank you!', 'Thanks, Lara! I’m telling my whole class!', 'Whoa! Thank you! Thank you! Okay, one more thank you!'],
    wrong: ['Wrong one! Eh, I’ve eaten way weirder. Trust me.', 'Not what I said, but food is food! Thanks, Lara!'],
    joke: '*bows* Thank you! *bows to the bread too*', jokeAt: 'out',
  },
  panda: {
    size: 1.55, gag: 'normal',
    hello: ['Yes, I’m a panda. Yes, I pay.', 'Hey, fluffball in an apron. Looking sharp.', 'Hello. I am a perfectly normal customer.'],
    order: ['This. Skip the bamboo joke, I’ve heard it.', 'One human bread, please. For a human. Me.'],
    happy: ['Damn, that’s good. You’re the favourite employee now.', 'Excellent. I will eat this normally. With hands.', 'Not one bamboo joke. I respect that.'],
    wrong: ['That’s not mine. I’m telling your dad. Kidding.', 'A normal customer would complain. So. Hmph.'],
    joke: '*poses* Admire me while you wrap it. Free.', jokeAt: 'in',
  },
  gangle: {
    size: 1.4, gag: 'mask',
    hello: ['*happy mask* Hiii! I’m great! Super great!', 'Oh, a puppy! Today might actually be okay!'],
    order: ['This one, please! Unless that’s annoying! Is it?', 'I practised this order at home. Twice!'],
    happy: ['Perfect! I’m happy and the mask isn’t even helping!', 'You got it right! The mask is staying on!', 'Oh! It’s so pretty! I might draw it!'],
    wrong: ['*mask cracks* It’s fine. Everything’s fine. It’s… fine.', 'I’m fine. My ribbons are just a little damp.'],
    joke: 'I drew you in an apron. Don’t look. Okay, look.', jokeAt: 'out',
  },
  kinger: {
    size: 1.45, gag: 'hide',
    hello: ['AH! A dog! …Oh. A dog. Lovely.', 'Have we met? Either way, I’ve brought a beetle.'],
    order: ['This one. Hurry, I think the ceiling’s watching.', 'Is that bread looking at me? I’ll take it.'],
    happy: ['*calm* Warm bread, little one. Hold on to days like this.', 'Kindness is like dough. Rest it, and it grows.', 'Funny. I only feel lost until somebody hands me cake.'],
    wrong: ['Wrong one? Good. Now they can’t predict us.', 'Mistakes are only recipes nobody wrote down yet.'],
    joke: '*hides under the counter* Carry on without me!', jokeAt: 'in',
  },
  niffty: {
    size: 1.2, gag: 'clean',
    hello: ['Hi! You’re shedding! I LOVE it! I’ll get it!', 'Ooh, crumbs! Nobody move! Those are mine!'],
    order: ['That one! On the cleanest plate you’ve ever licked!', 'I’ll wait! I’ll wipe! Waiting is wiping!'],
    happy: ['Yummy yummy! And only fourteen crumbs! I counted!', 'So neat! So tidy! I could polish it!'],
    wrong: ['Wrong! That’s okay! I love fixing messes! Heehee!', 'Messy! Messy order! …Can I clean it up?'],
    joke: '*stabs a crumb with a toothpick* Got him.', jokeAt: 'out',
  },
  husk: {
    size: 1.55, gag: 'tip', extra: 'milk',
    hello: ['Great. A cheerful employee.', 'Don’t wag at me. I haven’t had coffee.'],
    order: ['This. And warm milk. Tell anyone, you’re dead to me.', 'Long night. Warm milk. No small talk.'],
    happy: ['…Damn. That’s actually good. Don’t get smug.', 'Good milk. I never said that.'],
    wrong: ['Yeah, that’s about my luck. Gimme.', 'Not it. I’ve had worse luck today, though.'],
    joke: '*slides a fat tip over* Buy a toy. Shut up.', jokeAt: 'out',
  },
  luigi: {
    size: 1.5, gag: 'shiver',
    hello: ['Oh! Hello! Is it safe? It smells safe.', 'You noticed me first! Nobody ever does that!', 'H-hello! Is the oven… looking at me?'],
    order: ['This one, please. If nobody else wants it.', 'Excuse me, please. Very sorry. One of these?'],
    happy: ['Oh, wonderful! I’m planting you a flower. A big one!', 'Thank you so much! And thank the oven. From here.', 'So kind! I was only scared the whole time!'],
    wrong: ['That’s okay! I’m used to it. Really. *sniff*', 'Oh, no no, it’s my fault! Sorry! Sorry, oven!'],
    joke: '*the oven dings* AAH! …I meant to do that.', jokeAt: 'in',
  },
  tari: {
    size: 1.45, gag: 'duck',
    hello: ['Lara! Player two has entered the bakery!', 'Ooh, hi! Wait, is that a new duck?'],
    order: ['This one! Sorry, I paused. This one!', 'I had an order. Then I saw the little duck.'],
    happy: ['Critical hit! I’m giving you all the stars.', 'So good! Bye, Lara! Bye, tiny duck!'],
    wrong: ['Aw, missed combo. It’s okay, we respawn!', 'Not quite! It’s okay, the duck forgives you.'],
    joke: '*introduces the shelf duck* He’s on your team now.', jokeAt: 'in',
  },
};

export const GUEST_LINES = {
  pierrot: {
    order: ['*mimes the food, a heart, then points only at you*', '*was here before you opened. waves.*'],
    happy: ['*presses it to his chest, refuses to eat it* ♥', '*bows so low he finds a crumb. Keeps it*'],
    wrong: ['*eats it anyway, without blinking, watching you* ♥', '*one single tear. a big bow.*'],
    joke: '*glares at the next customer, smiling very wide* 💢', jokeAt: 'out',
  },
  gojo: {
    order: ['This, kiddo. And one more. I’m worth it.', 'I’ll take the left side. Of the shop.'],
    happy: ['Flawless. Obviously you learned from watching me.', 'Too sweet? Kiddo, that’s not a thing.'],
    wrong: ['Wow. Bold. Weak, but bold. I’ll still take it.', 'I see everything, and I did not see my order.'],
    joke: '*already eating the display* What? I’m taste-testing.', jokeAt: 'in',
  },
  mahito: {
    order: ['Make it this shape, little one. I want it to wobble.', 'Bread is just dough that gave up. Give me one!'],
    happy: ['You didn’t flinch once. Neither did the bun. It should have.', 'It had a nicer shape inside. I looked.'],
    wrong: ['Wrong! Ooh, look at your face. What a shape.', 'I asked for one thing and got another. How human.'],
    joke: '*squishes a bun* Listen. It’s trying to say “again”.', jokeAt: 'out',
  },
  vox: {
    order: ['Cheapest bun, darling. Flawless. We’re live.', 'Darling, nobody buys bread. They buy the ad.'],
    happy: ['Five screens out of five! You’re welcome, bakery.', 'Now THAT sells. Mention my name.'],
    wrong: ['Viewers, one bite could close this place. Shall we find out after the break?', 'We’ll fix it in the edit. We always do.'],
    joke: 'This bite is sponsored by me. Buy me.', jokeAt: 'out',
  },
  pomni: {
    order: ['Um, that one. No! Wait. The simple one. Sorry!', 'Okay. It’s bread. Bread is safe. This one, please.'],
    happy: ['It’s just normal bread! I could cry! I might!', 'It’s exactly what I ordered. I had a whole argument ready.'],
    wrong: ['Is this a trick? Lara, is this part of it?!', 'That’s not mine. I know because I rehearsed the order in line.'],
    joke: '*checks the door still opens* Okay. Good. Good.', jokeAt: 'in',
  },
  jax: {
    order: ['This one, fluffball. Don’t screw it up. Or do.', 'I’d like to speak to the dog in charge.'],
    happy: ['Huh. Edible. I’m honestly kinda disappointed.', 'Terrible service. Same time tomorrow.'],
    wrong: ['HA! You idiot. I’m getting in the other line to complain about you.', 'Wow. Wrong. You’re my favourite employee.'],
    joke: '*swaps the salt and sugar labels* I saw nothing.', jokeAt: 'out',
  },
  smg4: {
    order: ['One of these. Look hungry… no, that’s my job.', 'One bun, and I need it to look amazing on camera.'],
    happy: ['Holy shit, first take! Thumbnail! Don’t move!', 'Great bun. Now again, but with emotion.'],
    wrong: ['Cut! Cut! What the hell was that? Take two!', 'Not my order. My life in one bun, honestly.'],
    joke: '*films the toaster* It’s called B-roll, legend.', jokeAt: 'out',
  },
};

// Daddy cheering her on during a shift (his lilac bubble over Lara).
export const DADDY = {
  start: ['Apron on. Go get ’em, Lara!', 'Tail up, baby. Customers!'],
  good: ['That’s my girl!', 'Look at you, earning money!'],
  wrong: ['Oops. No worries, sweetheart. Next one.'],
  end: 'All done. So damn proud of you.',
};

// Customers out for a walk (scenes/strollers.js): only dressing, never tappable. place = where, after = the meeting that must have
// played first, lanes = heights (room y) they walk along, max = how many at once, first / every = seconds (random between) until the
// first one and between them, speed = room units a second at full size, pause = how often one stops to look in a window, and where (x, on the first lane), how long.
export const STROLL = {
  place: 'town', after: 'pierrot', lanes: [815, 990], max: 2, first: [3, 8], every: [14, 34], speed: 85,
  pause: { chance: 0.5, at: [250, 420], ms: [1800, 3600] },
};
