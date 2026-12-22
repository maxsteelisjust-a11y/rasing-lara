# Cards: the full design (decided 20 Dec 2026; cards, digs and the binder are built, and the B1 duel engine since 22 Dec, see section 13)
Owner direction: **no elements**; rarity **Common / Rare / Epic / Legendary**; **Legendary = the visitors plus a few
other special things**. Everything else below is my proposal. Rule of thumb for every choice: **simple, cosy,
beginner-friendly**. If a rule needs a paragraph to explain, it is too hard. DESIGN §8 has the short version.

## 1. The idea in one minute
Lara collects **friend cards** (characters from the visitors' worlds, the visitors themselves, little tricks and gifts). Daddy builds a small **deck** of 10.
In a **duel** the two sides take turns putting friends in 3 lanes; at the end of your turn your friends push on whoever
stands across from them. First side to run out of **Hearts** gets sleepy. **Nobody ever loses a card, a coin or a
friend by losing.** A duel lasts about 3–5 minutes.

## 2. Card types (only three)
| Type | What it is | On the table |
|---|---|---|
| **Friend** | a character (a visitor, or a friend from the same shows and stories) with **Power** (how hard it pushes) and **Heart** (how much it can take) | stands in a lane until it naps |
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
| **Zoomies** | takes part in playtime the same turn it arrives (other friends wait one turn: "settling in") |
| **Fluffy** | takes 1 less when pushed (never below 1) |
| **Heal X** | gives X Hearts back (never above full) |
| **Boost +P/+H** | gives Power / Heart (permanent unless the card says "this turn") |
| **Draw X** | take X cards from your deck |
| **Sleepy** | an enemy friend skips its next playtime (it is napping for one turn) |
| **Swap** | swap two friends' lanes (Mahito's prank) |
| **Start of your turn: …** | does something every turn (Starlight Stag, Pierrot, Rose Fairy) |
| **Duo** | Pomni and Jax, or the Grinch and Max: both in play = each +1 Power |
A card's effect is written as data (`when: onPlay | startTurn`, `kind`, `amount`, `target`), so new cards need no new code.

## 5. The first set: "Park Friends", 35 cards
Counts: **12 Common, 8 Rare, 4 Epic, 11 Legendary** (9 visitors incl. the Grinch and Max + 2 specials). Wave 1 (marked **W1**) is the first 12:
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

### Rare (8)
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

### Epic (4)
| Card | Type | ★ | P/H | Text | |
|---|---|---|---|---|---|
| Alastor | Friend | 4 | 4/5 | Start of your turn: **heal 1** to every friend you have. | W1 |
| Caine | Friend | 5 | 5/7 | **Fluffy.** | |
| Vaggie | Friend | 3 | 2/3 | Start of your turn: a friend gets **+1 Heart**. | |
| Wishing Star | Move | 4 | – | **Draw 3.** | |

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
- **Lara is the hero card** (not collectible: always yours). She has **Hearts**: 15 as a puppy, 18 young, 20 grown
  (so growing up helps a little). Her card art uses her pose art.
- **Hero power** (once per turn, no card needed):
  - **Cuddle** (1★): heal 2 Hearts to a friend or to Lara. She has it from her very first duel.
  - **Moon Energy** (2★): a friend gets **+1 Power and +1 Heart** for good. **Gojo teaches it** (friendship 6 hearts
    quest). It is a skill in DESIGN §5.1 terms: unlocked by a story scene, no training minigame in v1.
  - After learning it Daddy chooses which power Lara brings, in the deck screen (one tap). Moon Sprite makes
    whichever one she brings cost 1 less.
- Later idea (not now): the hero card shows the outfit Lara is wearing.

## 7. Battle rules (first draft, kept very small)
**Setup.** 3 lanes on each side, so the cards are big enough to read on a phone. Each side has a hero with Hearts.
Decks are 10 cards. Each side draws **3** to start (the other side draws 4). Lara always goes first against the AI.
**Hand limit 5** (extra draws just wait in the deck).

**Stars ★ (the energy).** Turn 1 gives 1 Star, turn 2 gives 2, and so on up to **5**. Unspent Stars do not carry over.
Card costs and the hero power are paid with Stars.

**A turn has three small steps:**
1. **Start:** draw 1 card, get your Stars, "start of your turn" effects happen.
2. **Play:** tap a card, tap where it goes (a Friend needs an empty lane; a Gift or Move needs a target). Play as many
   as you can pay for, plus the hero power once. A **Hint** button always suggests something.
3. **Playtime:** press the big **End turn** button. Now each of *your* friends (that is not new, napping or asleep)
   gently **pushes** the one across from it: that friend loses Hearts equal to your friend's Power. If the lane across
   is empty, your friend pushes the **hero** instead. **Only the active player pushes, nobody pushes back.**
   A friend with 0 Hearts goes to **nap** (it leaves the lane, goes to the discard pile, and no one is hurt for real).

**Why this is easy to learn:** no choosing who attacks whom (lanes decide), no blocking rules, no hidden tricks. The
choices are *what to play* and *which lane*: big Heart friends in front of the enemy's strongest, Boost the one that will
last, put a friend in an empty lane to push the hero.

**Winning.** The first hero at 0 Hearts gets sleepy and the other side wins. If it is still going after **10 turns each**,
the hero with more Hearts wins (a tie counts as a win for Lara). When the deck runs out, the discard pile is shuffled back
in: nobody runs out of cards.

**Losing is soft.** Lara "needs a cuddle": a kind line, a small treat (5 coins) and a **Try again** button. No card, coin or
friendship is ever lost. Running away from a wild duel ("Run along!") is always allowed and free.

### Helping a beginner
- First duel is a **guided practice with Gojo** (his Hearts 10, tiny deck, tips between turns).
- **Hint** button, **long-press** a card to read it big, effect words explained when tapped.
- **Auto-fill deck** button picks 10 sensible cards from the binder; Daddy can still change them.
- Nothing is timed. The AI never plays in a hurry.

### Opponents (data, `ai` = how it plays)
| Opponent | Hearts | Deck | AI |
|---|---|---|---|
| Gojo's practice | 10 | 6 Commons | **gentle**: plays a random card it can pay for |
| Wild critter (trails) | 8 | 5–6 critter cards | gentle; Lara starts with 2 Stars and 4 cards, so a wild duel is about 2–3 minutes |
| Visitor rematch | 12–18 | their Legendary + Commons/Rares | **clever**: plays the most expensive card it can, uses its hero power |
| Cups (Puppy → Star) | 12, 14, 16, 20 | grows by cup | clever, the last cup **tricky**: aims Sleepy at your biggest friend, picks lanes |

## 8. Collecting (where cards come from)
| Source | What you get | Odds / rule |
|---|---|---|
| **First dig** | the **Starter Deck** from a buried chest: Meadow Bunny ×2, Fluttery Butterfly ×2, Little Hedgehog ×2, Pond Duckling, Garden Mouse, Happy Hop, Cosy Bow (all W1 Commons; after the character swap read it as Tari ×2, Niffty ×2, Gangle ×2, Luigi, Megumi, Happy Hop, Cosy Bow, see the mapping table in section 5) | once |
| **Dig spots** (park, DESIGN §6.2) | a card about 1 dig in 3 (the rest are coins, seeds, forage); **bad-luck guard:** the 5th dig in a row without a card always gives one | Park: Common 70 / Rare 25 / Epic 5. Meadow: 55/35/10. Woods and beyond: 45/40/15. Never Legendary |
| **Wild duel win** | 8–15 coins; a card 4 times in 10 | Common 85 / Rare 15 |
| **Quests** | fixed cards named in the quest (no luck) | per quest |
| **Visitors** | **4 hearts: their Legendary.** 2 hearts: a Rare from their favourites. 6 hearts: an Epic. Plush toys stay as in DESIGN §7 | fixed, never random |
| **Cups** | Puppy Cup: pick 1 of 3 Rares · Garden Cup: pick 1 of 2 Epics · **Moon Cup: Moon Sprite** · Star Cup: pick any Epic. First win only; later wins give coins | fixed or choice |
| **Special quests** | the other Legendary: **Daddy's Warm Hug** (a 7-day care streak, the "I look after her" card) | fixed |
| **Packs (Town shop)** | **Friend Pack = 3 cards for 60 coins**, up to **3 packs a day**; every pack has **at least one Rare or better** | each card: Common 70 / Rare 24 / Epic 6, never Legendary; every 10th pack has an **Epic** |

(Pack price: Daddy's morning gift is 40 coins, so about one pack every day and a half. All numbers will live in
`economy.js` and can be tuned. Odds are **never shown as a trick**: the pack shop just lists them, honest and plain.)

### Duplicates
- Keep any number of copies. A deck may hold **2 copies of a Common or Rare, 1 of an Epic or Legendary.**
- The binder shows how many spares you have. **Trade spares for coins** (button on the card): Common 3, Rare 8,
  Epic 20. **Never above the deck limit** (it only offers copies you cannot use). A Legendary can never be a duplicate:
  you get each exactly once.
- Not now: a "shiny" version for 3 copies (parked in IDEAS).

## 9. Where it lives in the game
- **Lounge = collection area.** Tap the **card binder** or the lounge dock's **Cards** button: the **Collection page** in
  the Journal (grid by rarity, locked cards are soft silhouettes, "7/33", a "!" for new cards, long-press to read).
- **Deck screen** (same page, a tab): 3 deck slots, Auto-fill, Lara's hero power picker.
- **Duels:** from the Visitors dock (park), wild encounters on trails (DESIGN §6.2: the swirl "Lara sniffed out danger!"),
  cups in the Arena. Never random while she is on the way home or hungry; Track skill lowers the chance (DESIGN §6.2).
- **Save:** `cards: { owned: { id: count }, seen: [ids], decks: [[ids] × 3], hero: 'cuddle' | 'moon', pity: { dig: 0, pack: 0 }, packsToday }`.
  A migration adds it. Data: `src/data/cards.js` (id, name, rarity, type, cost, power, heart, keywords, effects, art, text,
  source, wave), opponents in `src/data/duels.js`, odds in `src/data/loot.js` (E3) and prices in `economy.js`.

## 10. Build order (for the park plan; each is one cheap session)
1. **E3** (already planned): `cards.js` for the **12 W1 cards**, binder/Collection page, dig loot, the Starter Deck chest.
2. **B1 Duel engine (BUILT 22 Dec 2026, section 13):** rules in code, 2-player on one screen with a fake opponent, no AI, no art beyond placeholders.
3. **B2 AI + practice with Gojo + deck screen** (needs E4 Gojo; add the **W2** cards and their art).
4. **B3 Packs + coin shop, trade spares** (needs the Town).
5. **B4 Wild duels** on trails (needs E-trails) and **cups** (needs E5).
Don't build B1 before the owner has seen the card frames and the 12 W1 pictures on a phone.

## 11. Decisions the owner can still change (my picks, all small)
- 3 lanes (try it on the phone; 4 would be easy to add).
- Visitor Legendary at **4 hearts**.
- Pack = 60 coins, 3 a day.
- "Nobody pushes back" (a gentler version of Hearthstone's trades). If duels feel too easy, add "pushed friends push back for
  1" later.
- Lara's Hearts grow with her age.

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

## 13. B1 as built (22 Dec 2026) and the open rule questions
Engine `src/systems/duel.js` (pure rules), numbers + words + hero powers + test decks `src/data/duels.js`, screen `src/ui/duel.js`, stand-in `src/systems/duelStandIn.js`, test `tools/test_duel.mjs`.
A new card is only data; a new *kind* of effect is one entry in `KINDS`, a new target one entry in `TARGETS`. Not in B1: Hint, Auto-fill, deck screen, real AI, the loser's treat, Moon Energy picker (the power itself works).
**How Claude read the gaps (owner may change any):**
- "A friend" on a card that is being played = *another* friend; with nobody to help, the friend still arrives and the effect does nothing.
- "Start of your turn: a friend gets…" chooses by itself: the friend with the fewest Hearts (itself included). It first happens the turn after it arrives, and still works while Sleepy (Sleepy only skips the push).
- Extra push power on a small friend is lost (it never spills over to the hero). Friends push from left to right.
- Heal spots only offer somebody who is hurt; a Move, Gift or hero power that would do nothing can't be played (no wasted Stars).
- Swap needs two enemy friends. Any number of Gifts may sit on one friend; they go to the discard pile with it. A card that comes back from the discard pile is fresh.
- Moon Sprite makes Cuddle cost 0. Duo needs both on the same side. Lara is always side one, the tie winner.
**Open questions for the owner:**
1. **Duels almost always reach the 10-turn limit** (in simulated duels, about 7 to 9 in 10; Lara 15 vs 15 Hearts): 3 lanes fill up and block the heroes. A trial with 10 Hearts still often reached it; 4 lanes with 10 Hearts mostly ended around turn 7. Options: keep, fewer Hearts, 4 lanes, or leftover push power spills over to the hero.
2. Costs are listed as 1 to 6 Stars but nobody ever has more than 5. No card costs 6 today: cap costs at 5, or let Stars reach 6? (The checker refuses a live 6.)
3. Should "Start of your turn: a friend gets…" let Daddy choose the friend?
4. Is a free Cuddle every turn (Moon Sprite) fine, or at least 1 Star?
5. All lanes full: may Lara swap a tired friend out for a new one, or must she wait for a nap (today)?
