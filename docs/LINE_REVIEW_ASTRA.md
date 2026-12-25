# Astra as second reader (25 Dec 2026)
Notes only. What is done with them: docs/PLAYTEST_1.md section 5c (that list decides). Line numbers belong to commit f13ccc6.

Raising Lara — Second reader’s notes

I've read all the requested files, including the ten finished Talks, and checked the characterisation against the original franchises where possible.

My biggest criticism is that too many characters share the same emotional defence mechanism. They do something affectionate, get embarrassed, deny it, then tell Lara not to tell anybody. Individually, these lines are often funny. Collectively, they're making different characters sound like the same writer.

I've prioritised their original personalities over the character sheets wherever they conflict.

All JavaScript filenames below are in src/data/. Line numbers refer to the current repository.

---

1. Gojo — Jujutsu Kaisen

Voice fidelity — 8/10

His arrogance works beautifully. His intelligence and ability to conceal his feelings need more attention.

1. visitors.js:57 — “Being the strongest is lonely. Anyway, look how cool I am.”
   Gojo would bury this feeling considerably deeper, and saying it during ordinary conversation spoils his eight-heart scene.

2. visitors.js:75 — “I don’t say this often… you’re special, Lara.”
   This sounds like a generic protective boyfriend rather than an exceptionally arrogant teacher who recognises potential in someone.

3. closeFriends.js:69–71 — “I let you in. On purpose. Obviously. Shut up.”
   His embarrassment feels more like Jax's, particularly because Gojo understands and controls Infinity well enough to turn this into an elaborate demonstration of his own supposed genius.

4. visitors.js:89–91 — “Dig up two sparkly spots. I’m busy being tall.”
   The joke is good, but the quest lacks a teaching purpose or an ulterior motive for someone with Gojo's abilities.

5. docs/VOICES.md:49–53 — “Best thing I've looked at all week.”
   The blindfold explanation is excellent, but this much emotional honesty at one heart makes the later revelation of his loneliness less meaningful.

Protect: “Teleporting is cardio. Look it up.” That's absolutely him.

---

2. Pierrot — The Freak Circus

Voice fidelity — 8.5/10

Probably the most carefully characterised friend. His obsessive devotion is central to the original character and should remain uncomfortable in a funny way. 

1. docs/VOICES.md:96–100 — “Every one is somebody who came once…”
   This four-heart conversation gives him a sustained monologue before the ten-heart scene celebrates his ability to deliver a single rehearsed sentence.

2. docs/VOICES.md:99 / residentLines.js:80,124–129 — “I never punched it.”
   His treasured unpunched ticket appears to conflict with the Ticket Master's daily punching mechanic unless these are explicitly established as separate tickets.

3. visitors.js:197,199 — “steps between you and the others …Only me?” / “shows it to everyone …Mine.”
   These spoken variants require Lara to be alone with him while simultaneously describing other people being present.

4. circusStory.js:97–98,119–120 — “It was me.” / “It gets cold.”
   Pierrot already speaks in front of the Jester before the finale makes a considerable emotional occasion of lifting his workplace silence rule.

5. visitors.js:227 — “I was magnificent. You saw.”
   This sounds unusually self-satisfied and conversational for Pierrot, particularly compared with his otherwise tentative private speech.

Protect: The plaster, walking backwards into the lamppost, jealousy of the moon and the treasure box. These understand his character extremely well.

---

3. Pomni — The Amazing Digital Circus

Voice fidelity — 6.5/10

She's currently too timid, apologetic and helpless. The original Pomni is also cynical, increasingly assertive, observant and capable of genuine irritation.

1. closeFriends.js:96 / closeScenes.js:118 — “Oh my god. I laughed. Is it fatal?”
   Treating laughter as an unfamiliar bodily function infantilises Pomni and overlooks the sarcastic, occasionally unhinged humour she's already capable of.

2. visitors.js:307,312,316 — “People usually… never mind.” / “Nobody does that.” / “Nobody does that.”
   Repeated abandonment language gives her Pierrot's defining insecurity and neglects the friends who demonstrably care about her.

3. visitors.js:336–338 — “Actually, I’m sort of glad. I’d have missed you.”
   Her desire to escape is fundamental to the original premise, so resolving another failed search with immediate gratitude feels emotionally dishonest. 

4. docs/VOICES.md:77–80 — “When I first got to the circus I didn't unpack.”
   The emotional idea is wonderful, but unpacking implies she arrived with belongings like an ordinary guest, which conflicts with the nature of her arrival in the Digital Circus.

5. circusStory.js:76 — “I didn’t do it! …Did I do it?”
   She's witnessed somebody hiding the staff and has useful information, yet the writing immediately reduces her to another confused panic joke.

Protect: “Pierrot practises being stuck in a box. I gave him tips.” More of this dry, self-aware Pomni.

---

4. Jax — The Amazing Digital Circus

Voice fidelity — 7/10

He needs to be a bigger bastard. His underlying attachment works best when the player has to discover it through his actions.

1. docs/VOICES.md:87 — “I'm putting bees in your bed. Soft ones.”
   Adding “Soft ones” completely disarms a very convincing Jax threat and makes the writer's reassurance audible.

2. visitors.js:354 — “Relax, I’m a pain in the ass, not a monster.”
   Jax volunteering a moral defence of himself feels unusually earnest for someone who enjoys letting people question how awful he is.

3. docs/VOICES.md:83–87 / bigScenes.js:198–202 — “Fine. Five minutes.” / “You’ve got one minute.”
   His seven-heart Talk and eight-heart scene deliver essentially the same emotional breakthrough, with Lara leaning on him and receiving a timed allowance of affection.

4. visitors.js:372–374 — “I need a chew bone. For a thing. Legal.”
   The quest promises a suspicious prank but never reveals what he wanted the bone for, leaving the player without the joke's payoff.

5. closeFriends.js:99–101 / closeScenes.js:128–138 — “Prank went a bit… whatever.”
   The bell reconciliation needs one concrete detail about what Jax actually did to Pomni for his reluctant attempt to fix it to carry weight.

Protect: “Hell no. It’s a bell. Idiot.” Perfectly judged.

---

5. Vox — Hazbin Hotel

Voice fidelity — 6.5/10

He sounds like a television presenter more often than a controlling, insecure media magnate. His polished exterior needs more visible cracks.

1. visitors.js:155 — “That radio fella? Never heard of him. Never. Ahem.”
   His obsessive rivalry with Alastor is reduced to a harmless denial when it should be one of the quickest ways to destroy his carefully maintained composure.

2. visitors.js:183–185 / closeScenes.js:59 / bigScenes.js:77–79 — “My only viewer tonight was you.”
   Four, six and eight hearts all deliver the same discovery that Lara stays when nobody else does, leaving very little emotional escalation.

3. meetings.js:159 / visitors.js:169 — “You’re live, darling.” / “Lara Live, episode one!”
   Lara has already been broadcast and can perform on his show before his four-heart scene introduces its first episode.

4. visitors.js:163 — “And that’s a wrap, darling! Do like and subscribe.”
   This is interchangeable with SMG4 and feels strangely small-scale for a man who believes he controls an entire media empire.

5. closeFriends.js:79–80 — “Tonight’s broadcast is historic, darling.”
   The quest only requires visiting the lounge and has no evening requirement in its data, so his historic evening broadcast can apparently happen over breakfast.

Protect: The entire wooden television Talk in docs/VOICES.md:55–60. His fear of becoming obsolete is far more recognisably Vox than simply wanting applause.

---

6. Mahito — Jujutsu Kaisen

Voice fidelity — 6/10

The character I'd prioritise most. His original personality is driven by childlike curiosity, experimentation and a deeply disturbing lack of ordinary human morality. The official character description specifically emphasises his innocent enthusiasm for experimenting with his abilities. 

1. bigScenes.js:43–46 — “I looked for the bit to fix. …There isn’t one.”
   Mahito doesn't reshape things because he believes they're defective, so discovering that Lara is perfect shouldn't remove his desire to experiment with her.

2. closeFriends.js:22 — “I practised being nice. It itches.”
   This is a generic cartoon villain joke that assumes Mahito understands kindness as a moral standard he ought to achieve.

3. visitors.js:126 — “Yours makes your tail go. Mine just… sits there.”
   This presents him as emotionally empty when he's actually extraordinarily enthusiastic, playful and fascinated by his own experiences.

4. meetings.js:144 — “Come play again. I’m in the burrow, pulling strings.”
   He directs Lara towards a home that remains inaccessible until four hearts and then behaves as though she wasn't invited.

5. docs/VOICES.md:64–67 / bigScenes.js:43–46,61 — “You're the same all the way through.”
   His four-heart Talk has already discovered Lara's exceptional nature, leaving the eight- and ten-heart scenes to repeat the conclusion instead of developing his fascination.

Protect: “I made the burrow beetles dance. They never asked to.” That's precisely the sweet delivery and casually horrible implication he needs.

---

7. SMG4

Voice fidelity — 6.5/10

He currently feels like a conventional film director who occasionally remembers Mario exists. He needs considerably more absurd internet humour, chaotic editing logic and exasperation.

1. bigScenes.js:153–159 — “Starring you. Directed by me. Ruined by Mario.”
   His biggest friendship reward displays a title card without showing a single ridiculous moment from the film or explaining how Mario ruined it.

2. docs/VOICES.md:70–72 — “It was fine. Nobody remembers it.”
   The Talk strongly evokes IT'S GOTTA BE PERFECT, but treating that experience as an ordinary forgotten upload risks trivialising one of his most significant character arcs. 

3. visitors.js:282–284 — “Next video needs props. Sparkly. Buried. Extremely mysterious.”
   Neither the request nor its completion reveals what ridiculous video requires these objects, wasting an obvious opportunity for SMG4-style nonsense.

4. visitors.js:250–251,264,287 / meetings.js:232 — Mario eating spaghetti, furniture and props.
   Almost every reference reduces Mario to eating something, despite the enormous range of disasters SMG4 could plausibly complain about.

5. bigScenes.js:142–145 — “Are my videos any good?”
   This is an important insecurity, but the scene needs a specific reason he's questioning himself today for it to feel personal and earned.

Protect: The park buffering until Lara barks and the stunt being performed while the camera isn't recording. Both are excellent.

---

8. The Grinch

Voice fidelity — 8.5/10

One of the strongest voices, particularly when he's treating ordinary inconveniences as monumental personal injustices.

1. docs/VOICES.md:90–94 — “It was never the singing.”
   Making exclusion the sole explanation for his behaviour diminishes his genuinely entertaining hatred of noise, festivities and other people's excessive enthusiasm, especially in the 2018 interpretation. 

2. meetings.js:306 / visitors.js:398,415 — “Max has terrible taste.”
   His introductory meeting, ordinary chat and four-heart reward all use essentially the same joke about Max preferring Lara.

3. visitors.js:426 — “Max will pretend not to love it.”
   Pretending not to enjoy affection is the Grinch's behaviour, whereas Max is normally quite shameless about showing his delight.

4. visitors.js:431 — “A biscuit! Max, look. …I never said ‘look’.”
   His apparent embarrassment over saying an entirely ordinary word feels like a mechanically added denial without a convincing joke behind it.

5. meetings.js:271,281 — “I’m the Grinch. Criminal mastermind. That’s Max.”
   The Christmas meeting explicitly plays even if Lara already knows them, meaning he can formally introduce himself after they've become close friends.

Protect: “Nobody even breathes festively.” And absolutely keep the terrible handmade hat.

---

9. Max

Voice fidelity — 9/10

His silence works. He doesn't need dialogue or a conventional Talk.

1. visitors.js:464–467 — Curling up, falling asleep against Lara and resting his head on her.
   Three major milestones express essentially the same affection through lying down, leaving little room for Max's intelligence, resourcefulness and loyalty.

2. visitors.js:448,455 — Bringing the Grinch's sock and hiding gifts from him.
   Max's mischievous independence is charming, but his ordinary interactions could better express how closely he watches and understands his owner's moods.

3. visitors.js:466 — “digs a hole, looks at you, digs another beside it”
   This is a lovely setup for a uniquely canine friendship moment that ends before Lara gets to understand or respond to his invitation.

Protect: “drags the Grinch over by one sleeve” is exactly the kind of physical comedy that gives Max a personality without words.

---

10. The Jester — The Freak Circus

Voice fidelity — 7.5/10

His authority is convincing in the main story. His ordinary dialogue sometimes loses that authority to generic comedy.

1. circusStory.js:116–118 — “I had a new one made last week.” / “Two weeks ago, sir.”
   The shared poster can apparently predate Lara's first meeting with the circus, which makes the reveal confusing unless his extraordinary foresight is deliberately established.

2. residentLines.js:27 — “He burned water.” / “It was a difficult water.”
   This makes him sound like a bumbling children's cartoon villain and undermines the composed intelligence that makes his occasional embarrassment funny.

3. residentLines.js:45–46 — “I don’t have favourites. looks at Lara …Shut up.”
   This is almost indistinguishable from Jax's emotional deflection and lacks the Jester's characteristic control over the conversation.

4. residentLines.js:53 — “He’s worth hearing. That’s why.”
   Explaining Pierrot's enforced silence as an affectionate gesture makes the Jester considerably more benevolent than his established controlling personality suggests.

5. residentLines.js:59 / circusStory.js:120 — “Eight words he said.”
   Pierrot actually says eight words if “This is Lara. She came back for me.” is counted together, so the count works, but the Jester's unusually precise recollection feels more like the Ticket Master's defining habit.

Protect: “Then the curtain is sulking.” And the entire Just before the laugh Talk. His interest in controlling the collective breath of five hundred people is exactly right.

---

11. The Ticket Master — The Freak Circus

Voice fidelity — 8/10

Excellent foundation. His most important problems are continuity and occasionally becoming too openly sentimental.

1. docs/VOICES.md:109 / residentLines.js:66,71 — “There are forty-one rules.” / “There are ninety.” / “Rule one: enjoy yourself.”
   Both the number of rules and the wording of his foundational rule directly contradict his finished Talk, which is particularly damaging for a character obsessed with accurate records.

2. docs/VOICES.md:111 / circusStory.js:25–33 — “You arrived without a ticket, without shoes, eating a leaf.”
   His recollection introduces a leaf that never appears during the actual meeting, where Lara instead presents a goose-bitten flyer and licks permanent ink.

3. residentLines.js:80,129 — “I punched your ticket twice.” / “One a day, miss. I made the rule.”
   Breaking his own rule could be a lovely deliberate exception, but the ordinary chat currently claims an extra punch regardless of what actually happened.

4. residentLines.js:77 — “I haven’t the heart to mop.”
   Openly admitting sentiment is less characteristic than inventing an absurd administrative justification for leaving Lara's paw prints untouched.

5. residentLines.js:108 — “She waited. I have the hours.”
   This implies Lara spent the player's entire absence waiting for Daddy, introducing an unexpectedly guilt-inducing interpretation of her independent life.

Protect: “I saw nothing, miss. I wrote it down.” One of the best lines in the entire game.

---

Repeated jokes across the cast

These are the patterns I'd address before adding another large batch of dialogue.

Repeated device	Characters sharing it

Telling Lara to keep affection secret	Gojo, Jax, Grinch, SMG4, Jester
Pretending not to care after visibly caring	Jax, Grinch, Jester, Vox, Mahito
Discovering Lara is the only one who stays	Pierrot, Pomni, Vox
Giving Lara a card of themselves with mock arrogance	Gojo, Vox, Jax, SMG4, Grinch
Digging two sparkly spots	Gojo, Pomni, SMG4, Grinch
Being embarrassed about a genuine compliment	Almost everyone

The repeated mechanics are fine. The characters need different reasons for participating in them.

My priority order for the next writing pass

Priority	Character	Main concern

1	Mahito	Losing his original morality and disturbing curiosity
2	Pomni	Reduced to nervousness and helplessness
3	Vox	Missing volatility, manipulation and ambition
4	SMG4	Missing the absurdity of his own universe
5	Jax	Too many reassurances following his insults
6	Pierrot	Speech progression and continuity
7	Ticket Master	Contradictory rules and ticket history
8	Jester	Maintaining authority through comedy
9	Gojo	Revealing his vulnerability too early
10	Grinch	Repetitive emotional denials
11	Max	More varied physical storytelling

My strongest recommendation is to let every character love Lara for a different, occasionally selfish reason. Mahito should find her fascinating, Vox should initially find her profitable, Jax should find her entertaining, Pierrot should become obsessively attached, and Gojo should see something worth developing.

The player should be able to recognise who's speaking with the portrait, name and pet name removed.

No files were changed, created or committed. This was a read-only editorial review, including the proposed Talks and their intended progression. I haven't run the game, so conditional scene-order observations are based on the supplied data. My confidence in the finer canon details of the Jester and Ticket Master is lower than for the other characters.