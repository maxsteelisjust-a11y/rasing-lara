# Cards, set 2 — owner-approved (24 Dec 2026)

Nine finished card pictures, 512x512, full background, named like the ones in `assets/cards/`. For Claude to process.

**New pictures for cards that exist (nothing else about them changes):**
- `art_gojo.webp`: Gojo's Legendary card.
- `art_goose_attack.webp`: the Goose, now with a background.

**The old Gojo picture stays in use:** keep today's `assets/cards/art_gojo.webp` under a new name (`art_gojo_day_off.webp`) for a new **Common** friend card, "Gojo's Day Off": simple and light, a small number card with a joke line. It must not count as, or stand in for, his Legendary anywhere (his hearts, decks, presents).

**Seven new cards.** The ideas are a wish, the numbers are Claude's: use effects the engine has where possible, and keep the battles as hard as they are now (`tools/test_duel.mjs`).

| File | Card | Rarity, type | Idea | World |
|---|---|---|---|---|
| `art_jester.webp` | The Jester | Epic, friend | when played, every enemy friend loses 1 Power | the circus (Pierrot) |
| `art_ticket_master.webp` | The Ticket Master | Rare, friend | when played, draw 1 | the circus (Pierrot) |
| `art_golden_ticket.webp` | Golden Ticket | Rare, gift or trick | the next friend you play costs less | the circus (Pierrot) |
| `art_cindy_lou.webp` | Cindy Lou Who | Rare, friend | when played, an enemy friend is Stunned | the Grinch |
| `art_stolen_sack.webp` | Stolen Sack | Common, trick | draw 1, heal Lara a little | the Grinch |
| `art_nanami.webp` | Kento Nanami | Epic, friend | gets stronger the longer the battle lasts (overtime) | Jujutsu Kaisen |
| `art_smg3.webp` | SMG3 | Epic, friend | when played, takes on the Power of an enemy friend | SMG4 |

Where they come from: the two Commons may join the shop pack; Rares and Epics are won, not sold (docs/REFINE_PLAN.md section 8). A binder page that was already full keeps its prize and asks nothing back.
The circus needs its own binder page if Pierrot has none. Every new card needs its moment (`data/cardMoments.js`) and lines.
