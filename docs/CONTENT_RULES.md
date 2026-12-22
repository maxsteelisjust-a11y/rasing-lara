# Content rules: ready but off, and items used only where they belong (owner, 22 Dec 2026)
Read this before adding any card, item, visitor, quest, place or reward. Goal: new things can wait in the data, finished, without touching the live game,
and nothing ever gives, asks for or uses an item it was not meant for.

## 1. Ready but off
- New content is added with `off: true`. Off = **invisible everywhere**: not in the binder or its totals, digs, packs, shops, gifts, rewards, quests, sheets, map, Friends page or starter deck. No silhouettes either.
- Switching on = removing `off` from the item, or from a whole batch at once. Nothing else should need editing.
- Cards switch on by **batch**: `CHARACTER_BATCH_OFF` in `src/data/characterCards.js` (set a batch to `false`). Other content: remove `off: true` from the item.
- Off content is still checked (section 3), so mistakes show up early. Missing art is allowed only while it is off.
- One filter does this for everybody: `src/core/content.js` (`isOn`, `liveIds`, `liveEntries`, `liveValues`, `canUse`), never a separate `if` in each screen. Already wired in: binder + totals, dig card/find pools, `cards.add`, Friends page, visitors in the park/circus, meetings, quests (an off quest ends the chain), fridge stock + Market + recipes, gifts, toys + plush shelf, cups lists, map zones.
- Live content never points at off content. Off content may point at live or off content.
- Saves: switching something on never removes or renames what the player owns. An id is never reused for something else.

## 2. Every item says what it is for
- Each item lists its uses: `uses: ['feed', 'gift', 'cook', 'quest', 'plant', 'sell', 'craft', 'wear', 'place']` (only those that apply). A screen or mechanic offers an item only if its own use is on that list.
- Example: flour is for cooking and gifts, so Lara can't be fed raw flour; seeds are for planting; a moonstone is not food, so no visitor can be "fed" one.
- A mechanic that is not built yet (garden, shop, crafting) still gets its use listed now; the item just is not offered there until the mechanic exists.
- Done for foods (`food.js`), finds (`loot.js`) and toys (`toys.js`); the screens that offer an item check `canUse(item, use)`: fridge Give/"for cooking", `give()`, visitor gifts, `friends.gift`. Vocabulary also has `play` (toys). `pending: 'why'` on a reward (3 plushes, Daddy's Warm Hug) = its source is not built yet; the checker lists it as waiting.
- **Record today's behaviour first:** the first pass writes down what each item can already do. It changes nothing for the player. Anything odd goes on a list for the owner.
- Quests ask only for things the player can get at that moment (live, sold or found somewhere already open). Item names in lines must match the real item name.
- A gift line names a food only if that is true for every food in its list. A reward goes to one owner: each plush, visitor card and cup prize has exactly one source.

## 3. The checker
`node tools/check_content.mjs` (plain Node, no browser, a few seconds). Run it after any data change; it fails with a plain list when:
an id does not exist · live content points at off content · an item is used somewhere its `uses` does not allow · live art is missing · a one-owner reward has two sources or none · a quest needs something the player cannot get yet · two things share an id. It also prints **notes** that never fail it: waiting rewards, off cards without art, and quest lines that name the wrong food.

## 4. Waiting to come online
| What | State | Turn on when |
|---|---|---|
| 17 character cards (CARDS.md section 5) | **in the game as data, all off** (`src/data/characterCards.js`, batch 1 = 11 cards, batch 2 = 6; `replaces` on the 8 that swap) | the owner says so and their art is in; animals stay live until then. Switching on also needs the owned-card migration in `save.js` and the gift swaps |
| Visitor gift swaps (Gojo, Mahito, Vox, SMG4, Pierrot) | listed in CARDS.md section 5 | together with card batch 1. Today's gifts stay |
| The Grinch + Max + Christmas (visitors, 2 cards, plush, tree slot, 3 dress-up pieces, snow, 2 meetings) | **built, all off** with the one switch `CHRISTMAS_OFF` in `src/data/seasons.js`; tree, plush and the 3 dress-up pieces use placeholder pictures | the owner says go (flip the switch) and the Christmas art block is in |
| Later Moves/Gifts and duel-only effects | design only | with the duel engine |
| Seeds, forage finds, `items/` pictures | already found or stored | garden, crafting or shop exists |

## 5. Odd item uses found on the first pass (22 Dec 2026, for the owner; nothing was changed)
1. **Raw ingredients can be given to visitors as gifts** (flour, eggs, chicken, rice, carrot…). Some visitors like or dislike ingredients on purpose (Gojo likes honey, Mahito likes berries and pumpkin, Vox dislikes flour and egg), so this works, but a plain "gift" screen showing raw flour is odd.
2. **Drinks can be given to visitors** (Fresh water, Puppy milk); Mahito dislikes water.
3. **Raw ingredients cannot be fed to Lara** (correct); dishes cannot be gifted (they are not in the food list).
4. Seeds and forage finds (7 kinds) **do nothing yet**: they are only collected and shown in the Journal. Their `uses` (plant / cook / gift / craft) are my suggestion for later.
5. "Wild berries" (a find) and "Berries" (a Market ingredient) are **two different items** with no link between them.
6. Three plushes (Mahito, Pierrot, Vox) and Daddy's Warm Hug have **no way to be earned yet** (their quests are not written). The plushes start in the bag while we test.
7. The Pomni & Jax plush came from quest `jax_snack` but was labelled `duo_friend` (label fixed, nothing else changed). SMG4's plush has no shelf pad and lives in the toy basket.
8. Jax's quest text asks for a "bone biscuit" but only the Chew bone counts (the checker lists it; fixed in "Visitor line fixes").
