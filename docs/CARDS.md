# Cards: the full design (decided 20 Dec 2026; cards, digs and the binder are built, and the B1 duel engine since 22 Dec, see section 13)
Owner direction: **no elements**; rarity **Common / Rare / Epic / Legendary**; **Legendary = the visitors plus a few
other special things**. Everything else below is my proposal. Rule of thumb for every choice: **simple, cosy,
beginner-friendly**. If a rule needs a paragraph to explain, it is too hard. DESIGN §8 has the short version.

## 1. The idea in one minute
Lara collects **friend cards** (characters from the visitors' worlds, the visitors themselves, little tricks and gifts). Daddy builds a small **deck** of 10.
A **duel** is a **moonlight pillow fight at a sleepover**: friends stand in 3 lanes and bop whoever is across from them, the Stars come out one by
one, and the first hero at 0 Hearts falls asleep. It gets late on purpose: from round 6 everybody grows sleepier, so a duel is over in about 5 or 6 turns each
(2 to 3 minutes). **Nobody ever loses a card, a coin or a friend by losing.**

## 2. Card types (only three)
| Type | What it is | On the table |
|---|---|---|
| **Friend** | a character (a visitor, or a friend from the same shows and stories) with **Power** (how hard it bops) and **Heart** (how much it can take) | stands in a lane until it naps |
| **Move** | a little trick, used once | does its thing, then goes to the discard pile |
| **Gift** | a bow, a bell, a collar | sits on one friend and stays until that friend naps |

Every card also has a **cost in Stars ★** (1–6), a **rarity**, a name, a picture and one short line of text (written in
plain words, no jargon). Tags are not used in v1 (keeps text short); the card data leaves room for them later.

## 3. Rarity
| Rarity | Frame | Feel | How you get it |
|---|---|---|---|
| **Common** | sage green | simple friends, plain numbers | digging, wild duels, packs, quests |
| **Rare** | sky blue | one small trick each | digging, wild duels, packs, quests, cups |
| **Epic** | plum + moon | a stronger trick, big stats | digging (rare), packs (rare), cups, friendship gifts |
| **Legendary** | gold star | one special effect, unique, **never random** | **friendship with a visitor**, big cups, special quests. Never in packs or digs |

(The four frames are the staged Astra frames, reused as placeholders: grass = Common, water = Rare, dark/plum = Epic,
star = Legendary. See `ART_WISHLIST.md`.)

### Stat scale (one tiny formula so cards stay fair, tune after playing)
**Budget = 2 × cost + 1 + rarity bonus** (Common +0, Rare +1, Epic +2, Legendary +3). Spend the budget on Power and
Heart (1 point each); small effects cost points too: *Fluffy* 1, *Zoomies* 2, *heal 2* 2, *draw 1* 2, *Sleepy* 2.
Example: a 3★ Common is 3 Power + 4 Heart (budget 7). A 3★ Rare with Zoomies is 3/3 + Zoomies (budget 8).
Cost range per rarity: Common 1–3, Rare 2–4, Epic 3–5, Legendary 2–6. So a Common is never useless, a Legendary is
special because of what it *does*, not because its numbers are huge.

## 4. Words on cards (keep this list short; every effect in the game is one of these)
| Word | Meaning (as written on the card) |
|---|---|
| **Zoomies** | on the turn it arrives it runs past everyone and bops the enemy **hero** |
| **Fluffy** | takes 1 less when bopped (never below 1) |
| **Heal X** | gives X Hearts back (never above full) |
| **Boost +P/+H** | gives Power / Heart (permanent unless the card says "this turn") |
| **Draw X** | take X cards from your deck |
| **Sleepy** | an enemy friend skips its next playtime (it is napping for one turn) |
| **Swap** | swap two friends' lanes (Mahito's prank) |
| **Infinity** | the next hit on this friend does nothing (no spill either), then it is used up (Gojo's Blindfold) |
| **Start of your turn: …** | does something every turn (Starlight Stag, Pierrot, Rose Fairy) |
| **Duo** | Pomni and Jax, or the Grinch and Max: both in play = each +1 Power |
| **Overtime** | from round 4 on +1 Power every round (Nanami; `RULES.overtime`) |
| **loses 1 Power** | every enemy friend, for good, never below 0; a friend with 0 Power rests instead of bopping (the Jester; kind `weaken`) |
| **takes on the Power** | of an enemy friend Daddy chooses, only when it is higher than its own (SMG3; kind `mimic`) |
| **costs 3 less** | the next friend played, this turn or later, never below 0 (Golden Ticket; kind `ticket`) |
A card's effect is written as data (`when: onPlay | startTurn`, `kind`, `amount`, `target`), so new cards need no new code.

## 5. The cards: the first set "Park Friends" (39) and set 2 (8, below the Epics)
Counts: **12 Common, 12 Rare (4 of them the world items), 4 Epic, 11 Legendary** (9 visitors incl. the Grinch and Max + 2 specials). Wave 1 (marked **W1**) is the first 12:
enough for digging, the binder and a first small deck; the rest (W2) arrives with the duels and visitors.
Numbers are P/H = Power/Heart.

### Owner decision (22 Dec 2026): Common, Rare and Epic friends are characters, not animals
Commons, Rares and Epics are **characters from the fandoms we already have** (Jujutsu Kaisen, Hazbin Hotel, The Amazing Digital Circus, SMG4). **Legendary stays the visitors**
(now nine with the Grinch and Max) plus the two specials. Moves and Gifts stay as they are. **Numbers and effects do not change**: each old animal card hands its stats to a character
with a similar feel, so the balance work stays valid. Old card ids are mapped to the new ones in a save migration (owned cards keep their count). **Swap in batches only when the new card art exists**
(the data may wait in the game as `off: true`, see docs/CONTENT_RULES.md; nothing is switched on without the owner's go); until then the old animal card stays in the game.
**Swapped (22 Dec 2026, owner go):** all 17 characters are in the game and the animals are gone (save v18 moves owned copies). The "Old card" column is history.

| Old card (rarity, W1?) | New character (fandom) | ★ | P/H | Text |
|---|---|---|---|---|
| Meadow Bunny (C, W1) | **Tari** (SMG4) | 1 | 1/2 | Shy gamer. |
| Fluttery Butterfly (C, W1) | **Niffty** (Hazbin Hotel) | 1 | 2/1 | Tiny and quick. |
| Little Hedgehog (C, W1) | **Gangle** (Digital Circus) | 2 | 1/3 | **Fluffy.** |
| Busy Bee (C) | **Yuji Itadori** (Jujutsu Kaisen) | 2 | 3/2 | Never stops moving. |
| Pond Duckling (C, W1) | **Luigi** (SMG4) | 2 | 2/3 | Kind and easily fooled. |
| Garden Mouse (C, W1) | **Megumi Fushiguro** (Jujutsu Kaisen) | 3 | 3/4 | Calls his shadow friends. |
| Snuggly Squirrel (C) | **Ragatha** (Digital Circus) | 3 | 2/3 | When played: **heal 2** to Lara. |
| Sleepy Snail (C) | **Kinger** (Digital Circus) | 3 | 1/6 | Sturdy, nervous, wrapped in blankets. |
| Cheeky Fox (R, W1) | **Meggy** (SMG4) | 3 | 3/3 | **Zoomies.** |
| Wise Owl (R, W1) | **Toge Inumaki** (Jujutsu Kaisen) | 3 | 2/4 | When played: an enemy friend is **Sleepy** (a whispered word). |
| Meadow Fawn (R) | **Charlie Morningstar** (Hazbin Hotel) | 2 | 2/2 | When played: **heal 2** to a friend. |
| Rainy Frog (R) | **Zooble** (Digital Circus) | 3 | 2/4 | When played: **draw 1** (swaps parts). |
| Moonlit Cat (R) | **Husk** (Hazbin Hotel) | 4 | 4/5 | **Fluffy** (all feathers and grumbling). |
| Honey Bear (R) | **Panda** (Jujutsu Kaisen) | 4 | 3/4 | When played: **heal 2** to every friend you have. |
| Starlight Stag (E, W1) | **Alastor** (Hazbin Hotel) | 4 | 4/5 | Start of your turn: **heal 1** to every friend (a cheery radio tune). |
| Giant Teddy (E) | **Caine** (Digital Circus) | 5 | 5/7 | **Fluffy** (a huge, bouncy ringmaster). |
| Rose Fairy (E) | **Vaggie** (Hazbin Hotel) | 3 | 2/3 | Start of your turn: a friend gets **+1 Heart**. |
Spread: Jujutsu Kaisen 4, Hazbin Hotel 5, Digital Circus 5, SMG4 3. The tables below show the **old animal names** (kept until the swap); read them with this mapping.

### Visitor gift cards must follow the swap (found in the voice check, 22 Dec 2026)
Six visitor rewards hand over an animal card (five of them name the animal in the line) ("a stag made of starlight", "a wise old owl", "here, a fox!"). When the animals become characters, a visitor must give a character from **their own show** at the **same rarity**, and the line must be rewritten to match. Suggested table (owner can change):
| Visitor, hearts | Old gift | New gift | New line idea |
|---|---|---|---|
| Gojo, 2 | Cheeky Fox (R) | **Panda** (R, his student) | "Meet my student. He's a panda. Yes, really." |
| Gojo, 6 | Starlight Stag (E) | **Alastor** for now (owner, 22 Dec); Nanami as a 5th Epic stays an idea | "A radio demon with antlers. Keeps smiling. Suits you." |
| Mahito, 2 | Wise Owl (R) | **Toge Inumaki** (R) | "He only says rice-ball words. Hee hee. Keep him." |
| Vox, 2 | Cheeky Fox (R) | **Husk** (R, same world) | "Every star needs a grumpy sidekick. Take the bartender." |
| SMG4, 2 | Wise Owl (R) | **Meggy** (R, his show) | "My co-star. Great extra, zero ad-libs." |
| Pierrot, 2 | Starlight Stag (E, gift of a card with a flourish) | **Caine** (Epic; a ringmaster fits the circus. Exception to the own-show rule: Pierrot's source has no cards) | no animal named, his line only says "a card", so only the card id changes |
**What is really in the game today (checked 22 Dec):** 19 cards, of which only **8 animals** (the W1 ones). Only those 8 need an old id to new id migration; the other 9 characters are simply new cards.
**Batch 1 must hold 11 characters:** the 8 W1 swaps plus **Panda, Husk and Caine**, because Gojo, Vox and Pierrot hand those out as soon as the fox and stag are gone. Batch 2 = Yuji, Ragatha, Kinger, Charlie, Zooble, Vaggie.
Gifts at 4 hearts are the visitor's own Legendary card and stay as they are. (Six visitor gifts in all; the table above lists them.)

### Roster pool for later waves (not decided; pick as the decks grow)
- **Jujutsu Kaisen:** Nobara Kugisaki, Kento Nanami, Maki Zenin, Yuta Okkotsu. **Hazbin Hotel:** Sir Pentious, Lucifer (rubber-duck fan), Rosie, Cherri Bomb. **Digital Circus:** Bubble, Queenie, Ribbit.
  **SMG4:** Bob, Saiko, Fishy Boopkins, Melony, SMG3; Mario only as a running gag ("busy with spaghetti"). **New fandoms** when the owner wants (the Grinch's town, more shows).
- **Held back for now (too adult or too dark for a cosy game):** Angel Dust (adult-industry canon), Valentino, Sukuna, Geto, anything from the explicit parts of an 18+ original. The sexual-content red line cannot be overruled; the "too dark" ones can, if the owner wants a gentle chibi take.
- Pierrot's source stays unconfirmed, so no extra cards from it.

### Common (12)
| Card | Type | ★ | P/H | Text | |
|---|---|---|---|---|---|
| Tari | Friend | 1 | 1/2 | Soft and shy. | W1 |
| Niffty | Friend | 1 | 2/1 | Quick but delicate. | W1 |
| Gangle | Friend | 2 | 1/3 | **Fluffy.** | W1 |
| Yuji Itadori | Friend | 2 | 3/2 | Buzz buzz. | |
| Luigi | Friend | 2 | 2/3 | Paddles in. | W1 |
| Megumi Fushiguro | Friend | 3 | 3/4 | Nibbles through the day. | W1 |
| Ragatha | Friend | 3 | 2/3 | When played: **heal 2** to Lara. | |
| Kinger | Friend | 3 | 1/6 | Slow and sturdy. | |
| Happy Hop | Move | 1 | – | Give a friend **+2 Power this turn**. | W1 |
| Warm Cuddle | Move | 1 | – | **Heal 3** to a friend or Lara. | |
| Cosy Bow | Gift | 1 | – | Friend gets **+1 Power, +2 Heart**. | W1 |
| Jingle Bell | Gift | 2 | – | Friend gets **+2 Power, +2 Heart**. | |

### Rare (12)
| Card | Type | ★ | P/H | Text | |
|---|---|---|---|---|---|
| Meggy | Friend | 3 | 3/3 | **Zoomies.** | W1 |
| Toge Inumaki | Friend | 3 | 2/4 | When played: an enemy friend is **Sleepy**. | W1 |
| Charlie Morningstar | Friend | 2 | 2/2 | When played: **heal 2** to a friend. | |
| Zooble | Friend | 3 | 2/4 | When played: **draw 1**. | |
| Husk | Friend | 4 | 4/5 | **Fluffy.** | |
| Panda | Friend | 4 | 3/4 | When played: **heal 2** to every friend you have. | |
| Tickle Time | Move | 2 | – | An enemy friend is **Sleepy**, and **draw 1**. | |
| Golden Collar | Gift | 3 | – | Friend gets **+3 Power, +3 Heart** and **Fluffy**. | |
| Gojo's Blindfold | Gift | 2 | – | Friend gets **+1 Power** and **Infinity**. (World items, live since 22 Dec 2026, section 14.) | |
| Alastor's Microphone | Gift | 2 | – | Friend gets **+1 Power, +1 Heart**; an enemy friend is **Sleepy**. | |
| Gangle's Comedy Mask | Gift | 2 | – | Friend gets **+1 Power, +2 Heart**; **heal 2** to Lara. | |
| SMG4's Blue Cap | Gift | 2 | – | Friend gets **+2 Power, +1 Heart**; **draw 1**. | |

### Epic (4)
| Card | Type | ★ | P/H | Text | |
|---|---|---|---|---|---|
| Alastor | Friend | 4 | 4/5 | Start of your turn: **heal 1** to every friend you have. | W1 |
| Caine | Friend | 5 | 5/7 | **Fluffy.** | |
| Vaggie | Friend | 3 | 2/3 | Start of your turn: a friend gets **+1 Heart**. | |
| Wishing Star | Move | 4 | – | **Draw 3.** | |

### Set 2, eight cards (24 Dec 2026, built the same day; 48 live cards in all)
| Card | Rarity, type | ★ | P/H | Text | Where from |
|---|---|---|---|---|---|
| Gojo's Day Off | Common friend | 2 | 1/4 | a joke line only; has nothing to do with his Legendary | shop, dig spots, Gojo's step 1 |
| Stolen Sack | Common move | 1 | – | **Draw 1**, **heal 1** to Lara | shop, dig spots, the Grinch's step 1 |
| The Ticket Master | Rare friend | 3 | 2/4 | When played: **draw 1** | dig spots, Pierrot's step 2, "One little star" |
| Golden Ticket | Rare move | 1 | – | the next friend you play **costs 3 less** | dig spots, Pierrot's step 2 |
| Cindy Lou Who | Rare friend | 3 | 3/3 | When played: an enemy friend is **Stunned** | dig spots, the Grinch's step 2 |
| The Jester | Epic friend | 4 | 4/4 | When played: every enemy friend **loses 1 Power** | Pierrot's step 3, Pomni's step 4 |
| Kento Nanami | Epic friend | 4 | 3/5 | **Overtime** | Gojo's step 3, Mahito's step 4 |
| SMG3 | Epic friend | 4 | 2/5 | When played: **takes on the Power** of an enemy friend | SMG4's step 3, Vox's step 4 |

The three Epics are wave 2 (won, not dug), so digging doesn't make Lara stronger than before. The friends' own decks stay as they were, on purpose: a battle is as hard as before the set.

### Legendary (11): the visitors and two special things
| Card | Type | ★ | P/H | Text | How you get it | |
|---|---|---|---|---|---|---|
| **Gojo** | Friend | 5 | 6/6 | **Zoomies.** "Throws a sparkly orb right away." | friendship 4 hearts | W1 |
| **Moon Sprite** | Friend | 3 | 3/4 | While in play, Lara's hero power costs 1 less. | win the **Moon Cup** | W1 |
| **Mahito** | Friend | 3 | 3/4 | When played: **swap** two enemy friends' lanes (a prank!). | friendship 4 hearts | |
| **Vox** | Friend | 4 | 3/5 | When played: **draw 2** ("Lara Live!"). | friendship 4 hearts | |
| **Pomni** | Friend | 2 | 1/4 | When played: **heal 3** to a friend. **Duo.** | friendship 4 hearts | |
| **Jax** | Friend | 3 | 4/3 | When played: an enemy friend is **Sleepy**. **Duo.** | friendship 4 hearts | |
| **Pierrot** | Friend | 4 | 4/5 | Start of your turn: a friend gets **+1 Heart**. | friendship 4 hearts | |
| **SMG4** | Friend | 3 | 2/4 | When played: **draw 1**, and a friend gets **+2 Power** this turn. "Take two!" | friendship 4 hearts (added 20 Dec) | |
| **The Grinch** | Friend | 4 | 4/4 | When played: an enemy friend is **Sleepy**, and **draw 1**. "Not in the mood." **Duo** with Max. | friendship 4 hearts (22 Dec) | |
| **Max** | Friend | 2 | 2/3 | **Zoomies.** **Fluffy.** **Duo** with the Grinch. (Barks, never talks.) | friendship 4 hearts (22 Dec) | |
| **Daddy's Warm Hug** | Move | 5 | – | **Heal 4** to Lara and every friend you have. | special quest: a 7-day care streak | |

Visitor cards come at **4 hearts** (heart scene 4, DESIGN §7) because that is reachable in the first week or two and
a cosy game should hand out its stars generously.
*Grinch budget check: cost 4 gives 2x4+1+3 = 12; stats 4+4 = 8, effect worth 4 (Sleepy 2 + draw 1 about 2). Max: cost 2 gives 8; stats 5, Zoomies 2, Fluffy 1. Both are data only until their art exists.*
*SMG4's budget check: cost 3 gives 2×3+1+3 = 10; stats 2+4 = 6, so the effect is worth 4 (draw 1 about 2, +2 Power this turn about 2). Same shape as Vox (draw 2).* Data (when his art exists): `smg4: { name: 'SMG4', rarity: 'legendary', type: 'friend', cost: 3, power: 2, heart: 4, text: 'When played: draw 1. A friend gets +2 Power this turn. "Take two!"', wave: 2, source: 'SMG4’s friendship (4 hearts)', effects: [{ when: 'onPlay', kind: 'draw', amount: 1 }, { when: 'onPlay', kind: 'boost', power: 2, turn: true, target: 'friend' }] }`. Added 21 Dec 2026 (art exists). Never switch a card on before its `cards/art_<id>` exists (`off: true` is fine): the binder would show a broken picture. The plush toys keep their existing quest rewards.

## 6. Lara, the hero
- **Lara is the hero card** (not collectible: always yours). She has **Hearts**: 15 as a puppy, 16 young, 18 grown
  (so growing up helps a little). Her card art uses her pose art.
- **Hero power** (once per turn, no card needed):
  - **Cuddle** (1★): heal 2 Hearts to a friend or to Lara. She has it from her very first duel.
  - **Moon Energy** (2★): a friend gets **+1 Power and +1 Heart** for good. **Gojo teaches it** (friendship 6 hearts
    quest). It is a skill in DESIGN §5.1 terms: unlocked by a story scene, no training minigame in v1.
  - After learning it Daddy chooses which power Lara brings, in the deck screen (one tap). Moon Sprite makes
    whichever one she brings cost 1 less.
- Later idea (not now): the hero card shows the outfit Lara is wearing.

## 7. Battle rules (FINAL, owner handed the decisions to Claude 22 Dec 2026: fun, challenging, one theme, never dragging)
**Theme: a moonlight pillow fight at a sleepover.** Everything has a cosy name: friends *bop*, 0 Hearts = asleep, Stars come out, bedtime ends the fight. Use these words in every text.
**Setup.** 3 lanes on each side, decks of 10. Lara goes first and draws 3, the other side draws 4 and has 1 extra Star on its first turn. The first hand always holds a friend
that can be played on turn 1. **Hand limit 5** (extra draws wait in the deck). An empty deck is refilled from the discard pile.
**Stars ★.** 2 on turn 1, one more every turn, up to **6**. Unspent Stars do not carry over. Cards cost 1 to 6.
**A turn:**
1. **Start:** draw 1 card, get your Stars, "start of your turn" effects happen (they choose the friend with the fewest Hearts by themselves).
2. **Play, in any order:** cards; the hero power once; **scoot** once (free: move a friend to another lane, or let two of them trade places). All lanes full? A new friend may take
   somebody's place, who then goes to bed. **Hint** always suggests a good move.
3. **End turn = pillow fight:** each of your friends, also the new ones, bops the one across. **Power that is left over tumbles on to the hero**; an empty lane across = the hero takes it all.
   Only the active player bops, nobody bops back.
**Bedtime.** From **round 6** both heroes lose 1 Heart at the start of the round, then 2, then 3… No duel can last more than about 10 rounds.
**Winning.** The first hero at 0 Hearts falls asleep. Both in the same moment = Lara wins.
**What makes it a challenge:** the lane you choose is the target you hit; scooting dodges or lines up; big hits spill over; you race to win before bedtime or to be the healthier one when it comes.
**First hand.** Before turn 1 Daddy may mark cards of his first hand and swap them: they go back, the deck is shuffled, he draws as many. Once a battle, never the opponent, not in Gojo's lesson. Measured with `tools/test_duel.mjs` (`NO_SWAP=1` = without): the opponents stay as hard as they were.

**Losing is soft.** Lara "needs a cuddle": a kind line, a small treat (5 coins, not in the test duel) and a **Try again** button. Running away ("Run along!") is always allowed and free.

**Why these numbers** (thousands of simulated duels between equal thinkers, 22 Dec 2026; repeat with `tools/test_duel.mjs`): the first draft ran into its 10-turn limit 7 to 9 times in 10. Bopping on arrival, left-over
Power and bedtime brought it to 5 or 6 turns. Without the extra first Star the side that starts won 8 in 10 equal duels, with it about 6. Every live card wins 44 to 58% of the duels
it is in, so card numbers stay as they are.

### Helping a beginner
- First duel is a **guided practice with Gojo** (his Hearts 10, tiny deck, tips between turns).
- **Hint** button, **long-press** a card to read it big, effect words explained when tapped.
- **Auto-fill deck** button picks 10 sensible cards from the binder; Daddy can still change them.
- Nothing is timed. The AI never plays in a hurry.

### Opponents (data: `LEVELS` + each one's Hearts and deck in `data/duels.js`)
They think by trying moves out on a copy of the table (`systems/duelAI.js`). They never see Lara's hand or the next card. More Hearts or a better deck = harder.
| Opponent | Hearts | Deck | Level | A decent player wins |
|---|---|---|---|---|
| Practice Bear (test duel) | 15 | Commons | **gentle**: often just plays something | almost always |
| Vox (test duel) | 15 | friends from Hazbin Hotel + Vox | **clever**: good plays, now and then a slip | about 7 in 10 |
| Mahito (test duel) | 14 | friends from Jujutsu Kaisen + Mahito's swap | **tricky**: plans the whole turn, hardly ever slips | about 5 in 10 |
| Gojo's lesson | 10 | 8 cheap cards; Lara gets a lent deck | gentle, with tips | nearly always (96%) |
| Visitors | per friend and step, see below | their own world + their Legendary | gentle, clever, tricky, tricky | see below |

**Fair for an ordinary player (owner, 25 Dec 2026).** The numbers are for somebody who sees the obvious and makes mistakes, 600 battles each: step 1 with the Starter Deck and with Auto-fill after 12 finds, steps 2 and 3 after 12 finds, step 4 (Friend's rules) after 45.
| Friend | Hearts, steps 1 to 4 | Starter Deck | Gentle | Clever | Tricky | Friend's rules |
|---|---|---|---|---|---|---|
| Gojo | 10, 12, 12, 14 | 77% | 91% | 63% | 58% | 56% |
| Mahito | 9, 11, 10, 11 | 73% | 93% | 64% | 54% | 57% |
| Vox | 10, 14, 13, 16 | 83% | 96% | 58% | 60% | 54% |
| Pomni | 8, 16, 15, 14 | 75% | 98% | 64% | 58% | 57% |
| Jax | 9, 13, 13, 13 | 72% | 98% | 63% | 57% | 57% |
| Pierrot | 9, 11, 11, 11 | 72% | 92% | 66% | 62% | 54% |
| SMG4 | 10, 16, 14, 13 | 68% | 94% | 61% | 59% | 60% |
| The Grinch & Max | 9, 12, 11, 12 | 72% | 96% | 66% | 58% | 62% |
| **Everybody** | | **74%** | **95%** (was 92) | **63%** (was 52) | **58%** (was 30) | **57%** (was 36) |

A decent player (thinks like a Clever opponent) gets 98, 76, 70 and 67%. **Goals:** Starter Deck at least 65%, Clever 60 to 65%, Tricky and Friend's rules 55 to 60%, every friend by themselves and at most 5 points outside; `tools/test_duel.mjs` fails otherwise. The lever is `hearts` per friend in `data/duelFoes.js`. Tricky now slips once in ten moves; the Hint button never does. One card of Mahito's deck was swapped (a second Megumi became Gojo's Day Off).
**Bad luck helper:** two losses in a row against the same friend on the same step and they start with 2 Hearts less, after three with 3 less, until Lara wins (`EASIER` in `data/duels.js`, shown on the page before the battle). Prizes stay the same. **After a loss** one line at the most says what really happened (empty lanes at the end, Stars left over, healing not used, Sudden Death).
**The Card Cup,** a whole try of three wins in a row: Paper 43%, Ribbon 40%, Lantern 40%, Moonlit 36%.

| Later | Hearts | Deck | Level | |
|---|---|---|---|---|
| Wild critter (trails) | 8 | Commons and Rares | gentle | |
| Cups (Puppy → Star) | 12, 14, 16, 18 | grows by cup | clever, the last cup tricky | |

## 8. Collecting (where cards come from)
**Reworked 24 Dec 2026 after `docs/REFINE_PLAN.md` section 8** (the plan). Wild duels, meadow and trails are dropped. Every card says in its data where it comes from.
| Source | What you get | Odds / rule |
|---|---|---|
| **First dig** | the **Starter Deck** from a buried chest: Meadow Bunny ×2, Fluttery Butterfly ×2, Little Hedgehog ×2, Pond Duckling, Garden Mouse, Happy Hop, Cosy Bow (all W1 Commons; after the character swap read it as Tari ×2, Niffty ×2, Gangle ×2, Luigi, Megumi, Happy Hop, Cosy Bow, see the mapping table in section 5) | once |
| **Dig spots** (park, DESIGN §6.2) | a card in 40 of 100 digs (34 coins, 26 a little treasure; no seeds, owner 25 Dec 2026); **bad-luck guard:** the 5th dig in a row without a card always gives one | Park: Common 70 / Rare 25 / Epic 5. Meadow: 55/35/10. Woods and beyond: 45/40/15. Never Legendary |
| **Quests** | fixed cards named in the quest (no luck) | per quest |
| **Visitors** | **4 hearts: their Legendary.** 2 hearts: a Rare from their favourites. 6 hearts: an Epic. Plush toys stay as in DESIGN §7 | fixed, never random |
| **Cups** | Puppy Cup: pick 1 of 3 Rares · Garden Cup: pick 1 of 2 Epics · **Moon Cup: Moon Sprite** · Star Cup: pick any Epic. First win only; later wins give coins | fixed or choice |
| **Seven good care days** | the other Legendary: **Daddy's Warm Hug** (in the game "Daddy's Got You") | fixed. `data/careDays.js` (what a day needs), `systems/careDays.js`; a missed day only pauses the count |
| **Friend Packs (binder and Curio Shop, one shared limit)** | **3 different cards for 60 coins, one pack a day** | the 20 cards with `shop: true` only: 14 Commons and 6 Rares (Meggy, Toge, Charlie, Zooble, Tickle Time, Golden Collar). About every second pack holds a Rare; cards she doesn't have yet come more often (`ECONOMY.packs.wanted`). No Epics |
| **Battles, first win of a step** | choose 1 of 3 cards (`prizes` per friend in `data/duelFoes.js`) | step 1 Commons, step 2 Rares, steps 3 and 4 the item of a world or an Epic. Never a Legendary |
| **Battles, first win of the day against a friend** | half the time a Common or Rare of their deck or choices, on top of the coins | Common 70 / Rare 30, two a day in all (`ECONOMY.duels.rematch`, `systems/battleCards.js`) |

When she owns every copy a deck can use of all of them, the packs are **sold out** and stay so for these cards (`cards.packs.gone` = their ids), whatever happens to the copies later. Shop cards that come later open the shop again **for the new ones alone**: smaller packs, 20 coins a card. Rules `systems/packs.js`, numbers `ECONOMY.packs`, words `data/reveals.js`.
**New cards in an old save** (set 2): a battle step whose prize got a new card can be won once more for it (`again` in the friend's record, filled by a save step; "New cards here!" before the battle). An Epic that can no longer be won anywhere is found by digging (`cards.missed`). So every card can be got in every save; `tools/test_cards.mjs` looks at each one.
**Friend's rules** = the fourth step of every friend: one silly rule each, the same for both sides (`data/friendRules.js`, switches read by `systems/duel.js`), shown on the page before the battle and behind the sign on the table. Won about half the time with a good deck (`tools/test_duel.mjs`); `tools/test_battle_screen.mjs` plays all of them by taps.
**The Card Cup** (`data/cardCup.js`, `systems/cardCup.js`, `ui/cardCup.js`, sign on the stage `scenes/cupSign.js`): on the circus stage, open on days 4 and 5 of every five, one try a day, three battles against three different friends, saved between battles (`state.cardCup`). Ranks Paper, Ribbon, Lantern, Moonlit = battle steps 1 to 4. First win: a pack, any Rare, any Epic, one Legendary made shiny; a trophy each (`systems/cosy.js` trophies). Always called "the Card Cup": the dog-show and circus cups are something else.
**Choosing a card** (`systems/prizes.js` + `ui/cardPick.js`): a prize may be "choose one of these". It waits in `cards.picks` until Daddy chooses; the button is on top of the binder.
The old promise of an Epic in every tenth pack ended in save v46: whoever had started towards the next one chooses an Epic she is missing.

### The binder, shiny cards and spares (BUILT 24 Dec 2026)
- **A page per world** (`data/cardPages.js`, `ui/binderPage.js`); every live card is on exactly one page. A full page pays 5 coins per card, once (`systems/cardPages.js`, `ECONOMY.cardPage`), and stays paid when a new card joins it. The circus has its own page, "The Moonlit Circus" (Pierrot moved there).
- **How to get it**: under every missing card the surest way, a tap tells all of them. Worked out from the data (`systems/cardWays.js`), nothing to write with a new card; the checker fails when a card can't be got.
- **Shiny**: the third copy of a Common, Rare or Epic (`SHINY_COPIES`), saved in `cards.shiny`. Looks only: `.sheen` in `ui/cards.css`, moving only in the binder and on big cards. A Legendary is one copy for ever and turns shiny in the Card Cup.
- **Spares** = copies after the third. They are kept until Daddy trades them, on the big card or all at once: Common 3, Rare 8, Epic 20 coins.

## 9. Where it lives in the game
- **Lounge = collection area.** Tap the **card binder** or the lounge dock's **Cards** button: the **Collection page** in
  the Journal (grid by rarity, locked cards are soft silhouettes, "7/33", a "!" for new cards, long-press to read).
- **Deck screen** (BUILT, tab **Decks** next to the binder): 3 deck slots, Auto-fill, Lara's hero power. A deck fills itself (and picks up new cards) until it is changed by hand.
- **Battle** (BUILT, third tab): every visitor with their step, mat and rewards. The same battle opens from the Visitors page and from talking to a visitor.
- **Later duels:** wild encounters on trails (DESIGN §6.2: the swirl "Lara sniffed out danger!"),
  cups in the Arena. Never random while she is on the way home or hungry; Track skill lowers the chance (DESIGN §6.2).
- **Save (v22):** `cards.packs` = `{ day, today, opened }`, `cards.decks` = 3 × `{ auto, cards }`, `cards.deck` = the open one, `cards.hero`; `duels: { lesson, foes: { id: { best, wins, losses, winDay, loseDay } } }`.
  A migration adds it. Data: `src/data/cards.js` (id, name, rarity, type, cost, power, heart, keywords, effects, art, text,
  source, wave), opponents in `src/data/duels.js`, odds in `src/data/loot.js` (E3) and prices in `economy.js`.

## 10. Build order (for the park plan; each is one cheap session)
1. **E3** (already planned): `cards.js` for the **12 W1 cards**, binder/Collection page, dig loot, the Starter Deck chest.
2. **B1 Duel engine (BUILT 22 Dec 2026, section 13):** rules in code, 2-player on one screen with a fake opponent, no AI, no art beyond placeholders.
3. **Final rules + opponents + Hint (BUILT 22 Dec 2026, sections 7 and 13).**
   **B2 Into the real game (BUILT 22 Dec 2026, section 13):** deck screen + Auto-fill, first duel = guided practice with Gojo, visitors invite Lara to a pillow fight, small rewards, the care bonus (section 13); more W2 cards as their art arrives.
4. **B3 Packs, trade spares (BUILT 22 Dec 2026, in the binder, section 14).**
5. **B4 Wild duels** on trails (needs E-trails) and **cups** (needs E5).
Don't build B1 before the owner has seen the card frames and the 12 W1 pictures on a phone.

## 11. Decisions the owner can still change (my picks, all small)
- Visitor Legendary at **4 hearts**. Pack = 60 coins, 1 a day.
- Everything in section 7: it is all numbers in `data/duels.js`, except the bop, scoot and bedtime rules themselves.

## 12. Art still needed (also in `ART_WISHLIST.md`, "Park pack + Cards")
Sizes follow the house lesson: real size from the start.
| Tier | What | Size | Count |
|---|---|---|---|
| **C1 Card frames** | 4 rarity frames (Common sage, Rare sky, Epic plum+moon, Legendary gold star) + card back. DONE: the owner supplied the final four rarity frames; the old staged element frames were placeholders and are replaced. Empty art window and empty stat banners, no text | 700×980 | 5 |
| **C2a W1 card art** (22 Dec: the animal pictures are replaced by characters) | square picture for the art window: **Tari, Niffty, Gangle, Luigi, Megumi, Meggy, Toge, Alastor, Panda, Husk, Caine** (new), Happy Hop, Cosy Bow, Gojo (orb), Moon Sprite (the animal art stays until each swap), **+ Lara hero (not a card)** | 512 px | 13 (3 images of 4–5) |
| **C2b W2 card art** | **Yuji, Ragatha, Kinger, Charlie, Zooble, Vaggie** (new), Warm Cuddle, Jingle Bell, Tickle Time, Golden Collar, Wishing Star, Mahito, Vox, **Pomni (alone)**, **Jax (alone)**, Pierrot, **the Grinch**, **Max**, Daddy's Warm Hug | 512 px | 22 |
| **C3 Card extras** | closed Friend Pack, pack-opening glow, new-card sparkle, 4 rarity gems | 256 px | 1 image |
| **C4 Duel table** | board backdrop: a cosy picnic blanket / lounge rug with three soft lane slots per side, day look (night optional later) | 1254×1254 | 1 |
| **C5 Duel UI pieces** | Power icon (small paw or sparkle), Heart icon, Star ★ gem (full / empty), Cuddle icon, Moon Energy icon, End-turn button, Hint icon, lane glow, nap "Zzz" (exists as `fx/sleep_zs`) | 256 px | 1 image, 4×4 |
Notes for whoever makes the art: card art is **pastel, cute, Light-Lara style**, one subject on a soft background so it reads
small. Visitors can start from their existing portraits (`assets/visitors/`: gojo, gojo_throw_orb, mahito_smirk, vox_smug,
pierrot_bow); **Pomni and Jax need separate pictures** (we only have them as a pair, `duo`). Duel opponents reuse visitor art.

## 13. As built (22 Dec 2026) and what comes next
Engine `src/systems/duel.js` (pure rules), opponents + Hint `src/systems/duelAI.js`, numbers + words + hero powers + test decks and opponents `src/data/duels.js`, screen `src/ui/duel.js`, test `tools/test_duel.mjs`.
A new card or opponent is only data; a new *kind* of effect is one entry in `KINDS`, a new target one entry in `TARGETS`. While a duel is open the room behind it rests (`scenes.rest`): no drawing, game time stands still.
**Small print:** "a friend" on a card being played = *another* friend; with nobody to help, the friend still arrives. Sleepy only skips the next pillow fight. A Move, Gift or hero power that would do nothing can't be played.
Swap needs two enemy friends. Any number of Gifts on one friend; they leave with it. Moon Sprite makes Cuddle free. Duo needs both on the same side.
**B2 as built (22 Dec 2026):** `data/duelFoes.js` = `FOE_HEARTS`, the three `STEPS`, every visitor's deck and Gojo's `LESSON`; `data/banter.js` = trash talk and when it is said; `systems/decks.js` = decks + Auto-fill;
`systems/battles.js` = who can be battled, steps, mats, care bonus, payouts; screens `ui/deckPage.js`, `battlePage.js`, `duelMenu.js` (before / after), `duelTalk.js` (bubbles + tips), `duel.js` (only the table).
- **Steps:** beating one opens the next; an easier one may always be picked again. **Rewards** (`ECONOMY.duels`): first win of the day against a visitor 8 / 12 / 16 coins + 2 friendship, more wins that day 3; first time beaten +15;
  first loss of the day 5, then 1; the lesson 20. The first win also gives the mat of that world.
- **Hero power** Moon Energy is learned at 6 hearts with Gojo. **Empty deck places** are filled with lent Starter cards, so she can always battle.
- **Auto-fill** wants three friends for 1 or 2 Stars, then the biggest cards, at most 3 Moves and Gifts. Picking cheap or rare cards first was far weaker, and worse the more cards she owned; the duel test now guards that.
- **Banter:** big moments only, at most 95 letters (that fits the bubble), two quiet rounds between taunts, bubbles never block a tap or a turn.
- **A new visitor** needs one entry in `FOES` and one in `BANTER` (the checker fails without). **The Grinch and Max are one opponent:** `pal: 'max'` in his `FOES` entry puts Max beside him; Max has banter (barks only) but no battle of his own.

**What was decided for B2 (all built):**
- **Care helps:** if none of Lara's needs is low she starts a duel with **+2 Hearts** ("cosy and well looked after"). Never a penalty.
- **Friends are the opponents:** a visitor with 2 hearts or more can be invited to a pillow fight, playing cards from their own world. The first ever duel is the guided practice with Gojo.
- **Rewards stay small and kind:** a win = coins + a little friendship with that visitor, a loss = the soft treat; card prizes stay where section 8 puts them.
- **Battle banter (owner 22 Dec 2026):** opponents taunt and there is encouragement during duels: trash-talk humour, crude-but-cute, light swearing only when it earns it. Lines are data, per visitor, in that visitor's own voice (`docs/CHARACTERS.md`, `docs/VOICES.md`), original (no quotes from their shows). Short bubbles on big moments only (start, big bop, friend asleep, near loss, win, loss), never blocking a turn and not every turn.
- **Battle words (owner 22 Dec 2026, replaces the pillow-fight / sleepover wording everywhere above):** too soft. It is a normal **card battle**: friends
  *attack / hit*, 0 Hearts = **knocked out**, late-game drain = **Sudden Death**, Sleepy = **Stunned**, Fluffy = **Tough**. Lara loves praise: the hero power
  Cuddle becomes **Good Girl!**, the Warm Cuddle move becomes **That's My Girl!**, and Daddy cheers her on big moments (`data/praise.js` style). Zoomies stays.
  Only names and text change: ids, numbers, rules and art stay. **Built 22 Dec 2026:** all player text is in `TALK`, `CHEER`, `WORDS`, `POWERS` (ids unchanged); foes show the hero power as "a pep talk"; Daddy’s Warm Hug became Daddy’s Got You.

**Table mats and duel art (BUILT 22 Dec 2026):** `MATS` in `data/duels.js` = five mats: the free pillow quilt, and Blossom yard (Gojo or Mahito), Hotel lounge (Vox), Big top (Pomni or Jax), Edit studio (SMG4). The pick is saved (`settings.duelMat`, save v20) and changes looks only, never rules. `win` is data only: the test duel offers all five.
In the real game a mat is locked until one of its visitors is beaten (the test duel still offers all five). The 12 duel pictures are `ICONS` + `MARKS` (a sign written in a duel line is drawn as its picture).
The five Move and Gift cards are **live** and come out of dig spots (Warm Cuddle, Jingle Bell common; Tickle Time, Golden Collar rare; Wishing Star epic). The two test decks were not changed.
- **Card fun must stay (owner 22 Dec 2026):** collecting (binder, new "!", copies), big picture cards, hold any card to see it big (also mid-battle), and
  battling. Every card change or new screen keeps all four. The cards in Lara's hand are bigger since B2 (105 px wide on 360x820, they were about 63).

## 14. "Cards feel special" (owner 22 Dec 2026; BUILT the same day)
**As built:** effects and lines per card = `data/cardMoments.js` (drawn by `ui/cardMoment.js`), reveals per rarity + pack texts = `data/reveals.js` (`ui/cardReveal.js`), packs = `systems/packs.js`, trading = `systems/cards.js`,
numbers = `ECONOMY.packs` and `RARITY.spare`. Everything on screen moves by transform and opacity only, at most 8 flying things per card. A new friend or Gift card needs its own entry in `cardMoments.js` (the checker insists).
- **Add-on (Gift) rule from now on:** general ones are Lara's own things (Cosy Bow, Jingle Bell, Golden Collar); each world also gets a famous item of its
  own, with its own small power: Gojo's Blindfold, Alastor's Microphone, Gangle's Comedy Mask, SMG4's Blue Cap. A new world brings its item too.
- Cards feel unique and interactive: each character gets a signature effect on screen and a short own-voice line when played (data, light for the Wave 10).
- Rewards look great: flip and sparkle reveals that grow with rarity.
- Collection: card packs bought with coins (from the binder, not waiting for the Town shop), trade spare copies.
