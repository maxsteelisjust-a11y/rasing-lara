// What the Noodle Bar's customers say (docs/TOWN_PLAN.md §8; the same rules as data/townsfolk.js and docs/VOICES.md: original lines, at most 12 words, nobody named
// on screen, mild swears as a punchline). The first eight are the bakery's parody townsfolk (looks and gags: FOLK in data/townsfolk.js), the other seven are the
// visitors, who only ever come by the guest rule (data/guests.js: hearts, stars and their hours in town). A line that names a visitor is { text, needs: id }.
// Fields: hello (townsfolk only), order, happy (2 or 3 stars), wrong (1 star), joke + jokeAt 'in' (instead of hello) or 'out'. Pierrot only mimes.
export const NOODLE_LINES = {
  yuji: {
    hello: ['Lara! You work nights too? You’re a legend!', 'I smelled broth from three streets away. I sprinted.'],
    order: ['Biggest bowl you’ve got! Then that again, please!', 'All the toppings! Okay, these toppings. Then all!'],
    happy: ['Best thing that ever happened to my face! Thank you!', 'Thanks, Lara! I’m drinking the broth! And the bowl!'],
    wrong: ['Not mine, but it’s dinner, so I’ve already won!', 'Wrong one? Too late, I ate it. Thank you!'],
    joke: '*bows* Thank you! *bows to the soup, gets soup nose*', jokeAt: 'out',
  },
  panda: {
    hello: ['Table for one normal man. In a fur coat.', 'Evening, fluffball. I don’t shed. You shed.'],
    order: ['This. With a fork. I’ve got paws, dammit.', 'That one. And call me “sir”. People are staring.'],
    happy: ['Straight to my hips. Worth it. Damn good.', 'Ten out of ten. I could hibernate in that.'],
    wrong: ['That’s not it. A normal man would cry now.', 'Wrong dinner. I’m eating it. Respectfully.'],
    joke: '*slurps for a full minute, no blinking* Normal.', jokeAt: 'out',
  },
  gangle: {
    hello: ['*happy mask* Dinner! Dinner can’t hurt anybody! Right?', 'Hi, Lara! It’s so warm here. My ribbons love it!'],
    order: ['This one, please! I brought a bib. For the mask!', 'Could I have this? I’ll be so quiet about it!'],
    happy: ['Warm all the way down! I’m smiling underneath too!', 'It’s perfect! I’m writing it a very small poem!'],
    wrong: ['*steam fogs the mask* Not mine… it’s fine, I can’t see.', 'I’m not crying. It’s the onions. There are no onions.'],
    joke: '*dips a ribbon in by accident* That’s… a noodle now.', jokeAt: 'out',
  },
  kinger: {
    hello: ['AH! Worms! …Oh. Noodles. Carry on. Lovely.', 'It’s dark out. The dark was very polite today.'],
    order: ['This one. And don’t let it look at me.', 'That, please. My beetle will share. He won’t.'],
    happy: ['*calm* A warm supper is a hug you can eat.', 'Eat slowly, little one. Nice evenings don’t mind waiting.'],
    wrong: ['Not mine? Splendid. Somebody else is eating my doom.', 'A wrong supper still warms the right hands.'],
    joke: '*hides from the steam* It knows my name!', jokeAt: 'in',
  },
  niffty: {
    hello: ['Steam! Steam cleans EVERYTHING! Hi! Hi hi!', 'Ooh, slurpers! Splashes! I brought four cloths!'],
    order: ['That one! Extra slippery! I like to chase it!', 'This! And if you spill it, I win!'],
    happy: ['Not one drop spilled! You’re my new best friend!', 'So shiny! I can see my eye in it!'],
    wrong: ['Wrong one! Heehee! Can I drop it? I’ll mop!', 'Messy, messy! I’m not even angry! I’m THRILLED!'],
    joke: '*spears a runaway noodle* Nobody leaves dirty. Nobody.', jokeAt: 'out',
  },
  husk: {
    hello: ['Open late. Good. So is my bad mood.', 'Nobody talks to me till the plate’s empty.'],
    order: ['That. And warm milk. Judge me and I’ll bite.', 'This one. The milk is medicinal. Shut up.'],
    happy: ['…Hell. I’d lose a bet over that one.', 'Best thing I’ve had all week. Don’t wag about it.'],
    wrong: ['Wrong one. Figures. The house always wins.', 'Not it. Whatever. I’ve eaten worse in nicer places.'],
    joke: '*hides a fat tip under the plate* It fell there.', jokeAt: 'out',
  },
  luigi: {
    hello: ['Oh! Good evening! Is that steam… or somebody?', 'It’s dark outside, so I ran in. Hello!'],
    order: ['This one, please! It smells like home. Nearly.', 'Could I have this? I’ll blow on it. Twice.'],
    happy: ['Delicious! Don’t tell my brother, he’ll eat the pot.', 'So warm! I’ve stopped shaking! Well, my hat has.'],
    wrong: ['Oh no, please, keep smiling! I’ll eat it! Happily!', 'It’s all right! I never get mine first. *sniff*'],
    joke: '*a pot lid rattles* GHOST! …Lid. I said lid.', jokeAt: 'in',
  },
  tari: {
    hello: ['Lara! Late-night side quest? I’m in!', 'Hi! The duck works nights too? Aww!'],
    order: ['This one! It looks like a healing item!', 'I’ll take… ooh, duck. Sorry! This one!'],
    happy: ['Full health! I think I levelled up!', 'So good! I saved the duck a tiny bite!'],
    wrong: ['Hm, wrong drop! It’s fine, loot is loot.', 'Aw, a glitch! A really tasty one, though!'],
    joke: '*gives the duck a tiny napkin* He’s formal tonight.', jokeAt: 'in',
  },

  pierrot: {
    order: ['*mimes a very long noodle, a heart, then you*', '*has kept this seat warm since lunch. waves.*'],
    happy: ['*slurps without one sound, hand on his heart* ♥', '*ties the last bite in a bow and keeps it* 🎀'],
    wrong: ['*eats it, smiling, eyes a little too wide* ♥', '*a tear drops in the plate. he salutes you.*'],
    joke: '*moves every other seat further away from you* 💢', jokeAt: 'out',
  },
  gojo: {
    order: ['This, kiddo. My student swears by it. Impress me.', 'Dinner before dessert. I’m basically an adult now.'],
    happy: ['Strongest dinner in town. Second strongest thing in here.', 'My student will be so jealous. I’m sending him pictures.'],
    wrong: ['Weak, kiddo. Brave, but weak. I’m still finishing it.', 'Not mine. Lucky for you, nothing can touch me.'],
    joke: '*tips sugar in it* What? Now it’s perfect.', jokeAt: 'in',
  },
  mahito: {
    order: ['Long, soft and no bones. I’ve met people like that.', 'Tie mine in a knot, little one. Surprise me.'],
    happy: ['It wriggled all the way down. It’s still deciding.', 'Ooh, I’m all warm inside. Is that why everybody keeps eating?'],
    wrong: ['Not mine! Ooh, let’s see what it turns into.', 'You mixed it up. And humans cry over that? Fascinating.'],
    joke: '*builds a tiny noodle man* He has your eyes.', jokeAt: 'out',
  },
  vox: {
    order: ['Cheapest one, darling. Make it look expensive. We’re live.', 'Dinner for me and two million viewers. This, darling.'],
    happy: ['THAT is primetime dinner. Applause! Somebody! Anybody!', 'Exquisite, darling. I’ll tell them I cooked it.'],
    wrong: ['Mic off. What the fuck is this, a cry for help?', 'Wrong dinner on live television. Roll the adverts.'],
    joke: '*steam on his screen* I’m not crying. It’s moisture damage.', jokeAt: 'out',
  },
  pomni: {
    order: ['Um. Dinner. Dinner is normal. This one, please?', 'This one! I worked a till once. I’m so sorry.'],
    happy: ['It’s warm and nothing jumped out! Thank you, Lara!', 'Okay. Okay! That’s the nicest dinner I’ve ever held.'],
    wrong: ['Oh *HONK*, is it moving?! …That was my mouth. That noise came out of my mouth.', 'Wrong order. I’ve worked a till. I’m blaming the till.'],
    joke: '*counts the exits, then the noodles* Fine. We’re fine.', jokeAt: 'in',
  },
  jax: {
    order: ['This one, fluffball. Is dog hair extra, or free?', 'I’m a paying customer. Allegedly. That one.'],
    happy: ['Damn, it’s good. Now I can’t complain. Thanks a lot.', 'Not bad, fluffball. I’ll only prank one table.'],
    wrong: ['HA! Whose dinner is this? Don’t tell them. I’m eating.', 'Wrong one. Chaos with sauce. I love it here.'],
    joke: '*blows bubbles in the broth, holding eye contact*', jokeAt: 'out',
  },
  smg4: {
    order: ['One of these. Steam, you’re doing great. Hold it.', 'This one. Quick, before the idiot smells it.'],
    happy: ['Cut! Print it! Best dinner shot I’ve ever had!', 'Perfect noodles. I got the shot. Why the hell’s the steam in focus instead?'],
    wrong: ['Wrong prop! Who’s running this set? …Me. Shit.', 'Not in the script. Eh. I’ll eat the rewrite.'],
    joke: '*films one noodle for ten minutes* Slow cinema, legend.', jokeAt: 'out',
  },
};
